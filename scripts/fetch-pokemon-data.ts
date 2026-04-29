// scripts/fetch-pokemon-data.ts
import fs from 'fs'
import path from 'path'

const GQL_URL = 'https://beta.pokeapi.co/graphql/v1beta'

async function gqlQuery(query: string): Promise<unknown> {
  const res = await fetch(GQL_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query }),
  })
  if (!res.ok) throw new Error(`HTTP ${res.status} ${res.statusText}`)
  const json = await res.json() as { data?: unknown; errors?: unknown }
  if (json.errors) throw new Error(JSON.stringify(json.errors))
  return json.data
}

const MAIN_QUERY = `{
  pokemon_v2_pokemon(where: {id: {_lte: 386}}) {
    id name
    pokemon_v2_pokemonstats { base_stat pokemon_v2_stat { name } }
    pokemon_v2_pokemontypes { pokemon_v2_type { name } }
    pokemon_v2_pokemonspecy {
      pokemon_v2_pokemonspeciesnames(
        where: {pokemon_v2_language: {name: {_eq: "es"}}}
      ) { name }
    }
    pokemon_v2_pokemonmoves(
      where: {
        pokemon_v2_versiongroup: {name: {_eq: "firered-leafgreen"}},
        pokemon_v2_movelearnmethod: {name: {_eq: "level-up"}}
      },
      order_by: {level: asc}, limit: 4
    ) {
      move_id
      pokemon_v2_move { name power accuracy pp pokemon_v2_type { name } }
    }
  }
}`

function fallbackQuery(ids: number[]): string {
  return `{
    pokemon_v2_pokemon(where: {id: {_in: [${ids.join(',')}]}}) {
      id
      pokemon_v2_pokemonmoves(
        where: {
          pokemon_v2_versiongroup: {name: {_eq: "emerald"}},
          pokemon_v2_movelearnmethod: {name: {_eq: "level-up"}}
        },
        order_by: {level: asc}, limit: 4
      ) {
        move_id
        pokemon_v2_move { name power accuracy pp pokemon_v2_type { name } }
      }
    }
  }`
}

interface GqlMove {
  move_id: number
  pokemon_v2_move: { name: string; power: number | null; accuracy: number | null; pp: number; pokemon_v2_type: { name: string } }
}
interface GqlPokemon {
  id: number
  name: string
  pokemon_v2_pokemonstats: Array<{ base_stat: number; pokemon_v2_stat: { name: string } }>
  pokemon_v2_pokemontypes: Array<{ pokemon_v2_type: { name: string } }>
  pokemon_v2_pokemonspecy: { pokemon_v2_pokemonspeciesnames: Array<{ name: string }> }
  pokemon_v2_pokemonmoves: GqlMove[]
}

async function main() {
  console.log('Fetching Gen 1-3 Pokemon from PokeAPI GraphQL...')
  const data = await gqlQuery(MAIN_QUERY) as { pokemon_v2_pokemon: GqlPokemon[] }
  const allPokemon = data.pokemon_v2_pokemon

  const noMoves = allPokemon.filter(p => p.pokemon_v2_pokemonmoves.length === 0)
  if (noMoves.length > 0) {
    console.log(`Fallback (emerald) for: ${noMoves.map(p => p.name).join(', ')}`)
    const fb = await gqlQuery(fallbackQuery(noMoves.map(p => p.id))) as { pokemon_v2_pokemon: GqlPokemon[] }
    for (const fbp of fb.pokemon_v2_pokemon) {
      const orig = allPokemon.find(p => p.id === fbp.id)!
      orig.pokemon_v2_pokemonmoves = fbp.pokemon_v2_pokemonmoves
    }
  }

  // Moves deduplicados por move_id por Pokemon
  const movesMap = new Map<number, { id: number; name: string; power: number; accuracy: number; pp: number; type: string }>()
  for (const p of allPokemon) {
    const seen = new Set<number>()
    p.pokemon_v2_pokemonmoves = p.pokemon_v2_pokemonmoves.filter(m => {
      if (seen.has(m.move_id)) return false
      seen.add(m.move_id)
      return true
    })
    for (const m of p.pokemon_v2_pokemonmoves) {
      if (!movesMap.has(m.move_id)) {
        const mv = m.pokemon_v2_move
        movesMap.set(m.move_id, {
          id: m.move_id,
          name: mv.name,
          power: mv.power ?? 0,
          accuracy: mv.accuracy ?? 100,
          pp: mv.pp,
          type: mv.pokemon_v2_type.name,
        })
      }
    }
  }

  // Fallback move para Pokemon sin moves (tackle id=33)
  if (!movesMap.has(33)) {
    movesMap.set(33, { id: 33, name: 'tackle', power: 40, accuracy: 100, pp: 35, type: 'normal' })
  }
  for (const p of allPokemon) {
    if (p.pokemon_v2_pokemonmoves.length === 0) {
      p.pokemon_v2_pokemonmoves = [{ move_id: 33, pokemon_v2_move: { name: 'tackle', power: 40, accuracy: 100, pp: 35, pokemon_v2_type: { name: 'normal' } } }]
    }
  }

  const speciesLines = allPokemon.map(p => {
    const sm: Record<string, number> = {}
    for (const s of p.pokemon_v2_pokemonstats) sm[s.pokemon_v2_stat.name] = s.base_stat
    const esName = p.pokemon_v2_pokemonspecy.pokemon_v2_pokemonspeciesnames[0]?.name ?? p.name
    const types = p.pokemon_v2_pokemontypes.map(t => `'${t.pokemon_v2_type.name}'`).join(', ')
    const ids = p.pokemon_v2_pokemonmoves.map(m => m.move_id).join(', ')
    return `  ${p.id}: { id: ${p.id}, name: '${esName}', types: [${types}], baseStats: { hp: ${sm['hp']}, attack: ${sm['attack']}, defense: ${sm['defense']}, speed: ${sm['speed']} }, moveIds: [${ids}], sprite: 'assets/sprites/pokemon/${p.id}.png' },`
  })

  const sortedMoves = [...movesMap.values()].sort((a, b) => a.id - b.id)
  const movesLines = sortedMoves.map(m =>
    `  ${m.id}: { id: ${m.id}, name: '${m.name}', power: ${m.power}, accuracy: ${m.accuracy}, pp: ${m.pp}, type: '${m.type}' },`
  )

  const speciesFile = `// AUTO-GENERATED by scripts/fetch-pokemon-data.ts — do not edit manually

export type PokemonType = 'normal' | 'fire' | 'water' | 'grass' | 'electric' | 'ice' | 'fighting' | 'poison' | 'ground' | 'flying' | 'psychic' | 'bug' | 'rock' | 'ghost' | 'dragon' | 'dark' | 'steel' | 'fairy'

export interface BaseStats {
  hp: number
  attack: number
  defense: number
  speed: number
}

export interface SpeciesData {
  id: number
  name: string
  types: PokemonType[]
  baseStats: BaseStats
  moveIds: number[]
  sprite: string
}

export const SPECIES: Record<number, SpeciesData> = {
${speciesLines.join('\n')}
}
`

  const movesFile = `// AUTO-GENERATED by scripts/fetch-pokemon-data.ts — do not edit manually
import type { PokemonType } from './pokemon-species'

export interface MoveData {
  id: number
  name: string
  power: number
  accuracy: number
  pp: number
  type: PokemonType
}

export const MOVES: Record<number, MoveData> = {
${movesLines.join('\n')}
}
`

  const outDir = path.resolve('src/data')
  fs.writeFileSync(path.join(outDir, 'pokemon-species.ts'), speciesFile)
  fs.writeFileSync(path.join(outDir, 'pokemon-moves.ts'), movesFile)
  console.log(`✓ pokemon-species.ts (${allPokemon.length} especies)`)
  console.log(`✓ pokemon-moves.ts (${movesMap.size} moves)`)
}

main().catch(err => { console.error(err); process.exit(1) })
