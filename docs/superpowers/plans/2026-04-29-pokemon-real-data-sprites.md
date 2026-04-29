# Pokemon Real Data & Sprites (Gen 1-3) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Reemplazar las 6 especies y 8 moves custom con datos reales de 386 Pokemon (Gen 1-3) via PokeAPI GraphQL, descargar sprites localmente, y mostrar sprites en BattleScene.

**Architecture:** Una query GraphQL devuelve todos los datos en una sola llamada; un script separado descarga los 386 sprites en bulk. Se reemplazan `species.ts` y `moves.ts` con archivos generados. BootScene precarga los 386 sprites; BattleScene los muestra en los paneles de batalla.

**Tech Stack:** TypeScript, tsx, Phaser 3, PokeAPI GraphQL (`beta.pokeapi.co/graphql/v1beta`), native `fetch` (Node 18+), `fs`

---

## File Map

| Acción | Archivo |
|--------|---------|
| CREATE | `scripts/fetch-pokemon-data.ts` |
| CREATE | `scripts/download-sprites.ts` |
| MODIFY | `package.json` |
| CREATE (generated) | `src/data/pokemon-species.ts` |
| CREATE (generated) | `src/data/pokemon-moves.ts` |
| DELETE | `src/data/species.ts` |
| DELETE | `src/data/moves.ts` |
| MODIFY | `src/Pokemon.ts` |
| MODIFY | `src/BattleEngine.ts` |
| MODIFY | `src/battle/EnemyAI.ts` |
| MODIFY | `src/SaveSystem.ts` |
| MODIFY | `src/WildEncounter.ts` |
| MODIFY | `src/scenes/BattleScene.ts` |
| MODIFY | `src/scenes/BootScene.ts` |
| MODIFY | `src/scenes/OverworldScene.ts` |
| MODIFY | `src/state/GameState.ts` |
| MODIFY | `src/data/encounter-tables.ts` |
| MODIFY | `tests/pokemon.test.ts` |
| MODIFY | `tests/battle-engine.test.ts` |
| MODIFY | `tests/game-state.test.ts` |
| MODIFY | `tests/enemy-ai.test.ts` |

---

## Task 1: Script fetch-pokemon-data.ts

Descarga todos los datos de Gen 1-3 en una sola query GraphQL y genera los archivos de datos TypeScript.

**Files:**
- Create: `scripts/fetch-pokemon-data.ts`
- Modify: `package.json`

- [ ] **Step 1: Crear el script**

```typescript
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
```

- [ ] **Step 2: Añadir script a package.json**

En `package.json`, añadir a `scripts`:
```json
"fetch-pokemon": "tsx scripts/fetch-pokemon-data.ts"
```

- [ ] **Step 3: Ejecutar el script**

```bash
npm run fetch-pokemon
```

Expected output:
```
Fetching Gen 1-3 Pokemon from PokeAPI GraphQL...
Fallback (emerald) for: deoxys-normal
✓ pokemon-species.ts (386 especies)
✓ pokemon-moves.ts (N moves)
```

- [ ] **Step 4: Verificar archivos generados**

```bash
head -15 src/data/pokemon-species.ts
head -15 src/data/pokemon-moves.ts
grep -c "^  [0-9]" src/data/pokemon-species.ts   # debe ser 386
```

Expected: primer entry `1: { id: 1, name: 'Bulbasaur', types: ['grass', 'poison'], ...`

- [ ] **Step 5: Commit**

```bash
git add scripts/fetch-pokemon-data.ts src/data/pokemon-species.ts src/data/pokemon-moves.ts package.json
git commit -m "feat: add PokeAPI GraphQL fetch script and generated Gen 1-3 data"
```

---

## Task 2: Script download-sprites.ts

Descarga los 386 sprites front, back e icons de PokeAPI sprites a `public/assets/sprites/`.

**Files:**
- Create: `scripts/download-sprites.ts`
- Modify: `package.json`

- [ ] **Step 1: Crear el script**

```typescript
// scripts/download-sprites.ts
import fs from 'fs'
import path from 'path'

const BASE = 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon'
const OUT = path.resolve('public/assets/sprites')

async function downloadFile(url: string, dest: string): Promise<void> {
  if (fs.existsSync(dest)) return
  const res = await fetch(url)
  if (!res.ok) {
    console.warn(`  SKIP ${url} (${res.status})`)
    return
  }
  const buf = Buffer.from(await res.arrayBuffer())
  fs.mkdirSync(path.dirname(dest), { recursive: true })
  fs.writeFileSync(dest, buf)
}

async function downloadBatch(
  tasks: Array<{ url: string; dest: string }>,
  concurrency = 15,
): Promise<void> {
  for (let i = 0; i < tasks.length; i += concurrency) {
    await Promise.all(tasks.slice(i, i + concurrency).map(t => downloadFile(t.url, t.dest)))
    const done = Math.min(i + concurrency, tasks.length)
    process.stdout.write(`\r  ${done}/${tasks.length} sprites`)
  }
  console.log()
}

async function main() {
  const ids = Array.from({ length: 386 }, (_, i) => i + 1)

  const tasks = ids.flatMap(id => [
    { url: `${BASE}/${id}.png`,      dest: path.join(OUT, 'pokemon', `${id}.png`) },
    { url: `${BASE}/back/${id}.png`, dest: path.join(OUT, 'pokemon', 'back', `${id}.png`) },
    { url: `${BASE}/versions/generation-vii/icons/${id}.png`, dest: path.join(OUT, 'icons', `${id}.png`) },
  ])

  console.log(`Descargando ${tasks.length} sprites (${ids.length} Pokemon × 3)...`)
  await downloadBatch(tasks)
  console.log('✓ Sprites descargados en public/assets/sprites/')
}

main().catch(err => { console.error(err); process.exit(1) })
```

- [ ] **Step 2: Añadir script a package.json**

En `package.json`, añadir a `scripts`:
```json
"download-sprites": "tsx scripts/download-sprites.ts"
```

- [ ] **Step 3: Ejecutar el script**

```bash
npm run download-sprites
```

Expected: progreso hasta 1158/1158 sprites (~20MB descargados).

- [ ] **Step 4: Verificar sprites**

```bash
ls public/assets/sprites/pokemon/ | wc -l     # debe ser 386
ls public/assets/sprites/pokemon/back/ | wc -l # debe ser ~386
ls public/assets/sprites/icons/ | wc -l        # debe ser ~386
```

- [ ] **Step 5: Añadir sprites al .gitignore (son assets generados)**

En `.gitignore`, añadir:
```
public/assets/sprites/pokemon/
public/assets/sprites/icons/
```

- [ ] **Step 6: Commit**

```bash
git add scripts/download-sprites.ts package.json .gitignore
git commit -m "feat: add sprite download script (run npm run download-sprites to get assets)"
```

---

## Task 3: Migrar imports y corregir tests

Reemplaza todas las importaciones de `species.ts`/`moves.ts` por los nuevos archivos generados. Borra los archivos custom. Actualiza los tests.

**Files:**
- Delete: `src/data/species.ts`, `src/data/moves.ts`
- Modify: `src/BattleEngine.ts`, `src/battle/EnemyAI.ts`, `src/SaveSystem.ts`, `src/WildEncounter.ts`, `src/scenes/BattleScene.ts`, `src/scenes/OverworldScene.ts`, `src/state/GameState.ts`
- Modify: `tests/pokemon.test.ts`, `tests/battle-engine.test.ts`, `tests/game-state.test.ts`, `tests/enemy-ai.test.ts`

- [ ] **Step 1: Actualizar imports en src/ (7 archivos)**

`src/BattleEngine.ts` — cambiar:
```typescript
import { MoveData } from './data/moves'
```
por:
```typescript
import { MoveData } from './data/pokemon-moves'
```

`src/battle/EnemyAI.ts` — cambiar:
```typescript
import { MoveData } from '../data/moves'
```
por:
```typescript
import { MoveData } from '../data/pokemon-moves'
```

`src/SaveSystem.ts` — cambiar:
```typescript
import { SPECIES } from './data/species'
```
por:
```typescript
import { SPECIES } from './data/pokemon-species'
```

`src/WildEncounter.ts` — cambiar:
```typescript
import { SPECIES } from './data/species'
```
por:
```typescript
import { SPECIES } from './data/pokemon-species'
```

`src/Pokemon.ts` — cambiar:
```typescript
import { SpeciesData, BaseStats } from './data/species'
import { MoveData, MOVES } from './data/moves'
```
por:
```typescript
import { SpeciesData, BaseStats } from './data/pokemon-species'
import { MoveData, MOVES } from './data/pokemon-moves'
```

`src/scenes/BattleScene.ts` — cambiar:
```typescript
import { MoveData } from '../data/moves'
import { SPECIES } from '../data/species'
```
por:
```typescript
import { MoveData } from '../data/pokemon-moves'
import { SPECIES } from '../data/pokemon-species'
```

`src/scenes/OverworldScene.ts` — cambiar:
```typescript
import { SPECIES } from '../data/species'
```
por:
```typescript
import { SPECIES } from '../data/pokemon-species'
```

`src/state/GameState.ts` — cambiar:
```typescript
import { SPECIES } from '../data/species'
```
por:
```typescript
import { SPECIES } from '../data/pokemon-species'
```

- [ ] **Step 2: Borrar archivos custom**

```bash
rm src/data/species.ts src/data/moves.ts
```

- [ ] **Step 3: Actualizar tests/pokemon.test.ts**

Reemplazar el archivo completo:

```typescript
import { describe, it, expect } from 'vitest'
import { Pokemon } from '../src/Pokemon'
import { SPECIES } from '../src/data/pokemon-species'
import { MOVES } from '../src/data/pokemon-moves'

describe('Pokemon', () => {
  const bulbasaur = () => new Pokemon(SPECIES[1], 5) // Bulbasaur: hp:45 atk:49 def:49 speed:45

  describe('constructor', () => {
    it('calcula maxHp correctamente a nivel 5', () => {
      // floor(2*45*5/100) + 5 + 10 = 4 + 15 = 19
      const p = bulbasaur()
      expect(p.stats.maxHp).toBe(19)
    })

    it('currentHp empieza en maxHp', () => {
      const p = bulbasaur()
      expect(p.currentHp).toBe(p.stats.maxHp)
    })

    it('asigna los 4 primeros moves', () => {
      const p = bulbasaur()
      expect(p.moves).toHaveLength(4)
      expect(p.moves[0].id).toBe(33) // tackle es el primer move de Bulbasaur (level-up firered-leafgreen)
    })

    it('calcula stats de ataque a nivel 5', () => {
      // floor(2*49*5/100) + 5 = 4 + 5 = 9
      const p = bulbasaur()
      expect(p.stats.attack).toBe(9)
    })
  })

  describe('takeDamage', () => {
    it('reduce currentHp', () => {
      const p = bulbasaur()
      const prev = p.currentHp
      p.takeDamage(5)
      expect(p.currentHp).toBe(prev - 5)
    })

    it('no baja de 0', () => {
      const p = bulbasaur()
      p.takeDamage(9999)
      expect(p.currentHp).toBe(0)
    })
  })

  describe('heal', () => {
    it('sube currentHp', () => {
      const p = bulbasaur()
      p.takeDamage(5)
      p.heal(3)
      expect(p.currentHp).toBe(p.stats.maxHp - 2)
    })

    it('no supera maxHp', () => {
      const p = bulbasaur()
      p.heal(9999)
      expect(p.currentHp).toBe(p.stats.maxHp)
    })
  })

  describe('isAlive', () => {
    it('true cuando currentHp > 0', () => {
      expect(bulbasaur().isAlive()).toBe(true)
    })

    it('false cuando currentHp == 0', () => {
      const p = bulbasaur()
      p.takeDamage(9999)
      expect(p.isAlive()).toBe(false)
    })
  })

  describe('hpRatio', () => {
    it('es 1 al inicio', () => {
      expect(bulbasaur().hpRatio).toBe(1)
    })

    it('es 0 cuando muerto', () => {
      const p = bulbasaur()
      p.takeDamage(9999)
      expect(p.hpRatio).toBe(0)
    })

    it('es 0.5 a la mitad de HP', () => {
      const p = bulbasaur()
      p.takeDamage(Math.floor(p.stats.maxHp / 2))
      expect(p.hpRatio).toBeGreaterThan(0)
      expect(p.hpRatio).toBeLessThan(1)
    })
  })

  describe('MOVES data', () => {
    it('tackle (id=33) tiene power 40', () => {
      expect(MOVES[33].power).toBe(40)
    })

    it('leech-seed (id=73) tiene accuracy 90', () => {
      expect(MOVES[73].accuracy).toBe(90)
    })
  })
})
```

- [ ] **Step 4: Actualizar tests/battle-engine.test.ts**

Reemplazar el archivo completo:

```typescript
import { describe, it, expect } from 'vitest'
import { BattleEngine } from '../src/BattleEngine'
import { Pokemon } from '../src/Pokemon'
import { SPECIES } from '../src/data/pokemon-species'
import { MOVES } from '../src/data/pokemon-moves'

describe('BattleEngine', () => {
  // Bulbasaur (SPECIES[1]): hp:45, atk:49, def:49, speed:45
  // Ivysaur (SPECIES[2]): hp:60, atk:62, def:63, speed:60
  const attacker = () => new Pokemon(SPECIES[1], 10)
  const defender = () => new Pokemon(SPECIES[2], 10)

  describe('calculateDamage', () => {
    it('devuelve 0 para moves sin power', () => {
      const a = attacker()
      const d = defender()
      expect(BattleEngine.calculateDamage(a, d, MOVES[45])).toBe(0) // growl power=0
    })

    it('devuelve al menos 1 para moves con power', () => {
      const a = attacker()
      const d = defender()
      expect(BattleEngine.calculateDamage(a, d, MOVES[33])).toBeGreaterThanOrEqual(1) // tackle
    })

    it('más power = más daño (vine-whip 45 > tackle 40)', () => {
      const a = attacker()
      const d = defender()
      const damageTackle   = BattleEngine.calculateDamage(a, d, MOVES[33]) // power 40
      const damageVineWhip = BattleEngine.calculateDamage(a, d, MOVES[22]) // power 45
      expect(damageVineWhip).toBeGreaterThan(damageTackle)
    })

    it('calcula daño correcto con fórmula Gen 1', () => {
      // atk Bulbasaur lv10 = floor(2*49*10/100)+5 = 14
      // def Ivysaur lv10  = floor(2*63*10/100)+5 = 17
      // tackle power=40: floor((6*40*14)/17/50)+2 = floor(3360/850)+2 = 3+2 = 5
      const a = attacker()
      const d = defender()
      expect(BattleEngine.calculateDamage(a, d, MOVES[33])).toBe(5)
    })
  })

  describe('executeTurn', () => {
    it('aplica daño al defensor', () => {
      const a = attacker()
      const d = defender()
      const prevHp = d.currentHp
      BattleEngine.executeTurn(a, d, MOVES[33])
      expect(d.currentHp).toBeLessThan(prevHp)
    })

    it('devuelve TurnResult correcto', () => {
      const a = attacker()
      const d = defender()
      const result = BattleEngine.executeTurn(a, d, MOVES[33])
      expect(result.attackerName).toBe('Bulbasaur')
      expect(result.defenderName).toBe('Ivysaur')
      expect(result.moveName).toBe('tackle')
      expect(result.damage).toBeGreaterThanOrEqual(1)
      expect(result.defenderHpAfter).toBe(d.currentHp)
      expect(result.defenderFainted).toBe(false)
    })

    it('marca defenderFainted cuando HP llega a 0', () => {
      // Charmander (SPECIES[4]) lv100 vs Bulbasaur lv1
      // ember (id=52) power=40; Charmander lv100 atk=109, Bulbasaur lv1 def=5, maxHp=11 → fainted
      const a = new Pokemon(SPECIES[4], 100)
      const d = new Pokemon(SPECIES[1], 1)
      const result = BattleEngine.executeTurn(a, d, MOVES[52]) // ember
      expect(result.defenderFainted).toBe(true)
      expect(d.currentHp).toBe(0)
    })

    it('move con power 0 aplica 0 daño', () => {
      const a = attacker()
      const d = defender()
      const prevHp = d.currentHp
      const result = BattleEngine.executeTurn(a, d, MOVES[45]) // growl
      expect(result.damage).toBe(0)
      expect(d.currentHp).toBe(prevHp)
    })
  })

  describe('playerGoesFirst', () => {
    it('jugador va primero si tiene más speed', () => {
      // Charmeleon (SPECIES[5]) speed=80 vs Ivysaur (SPECIES[2]) speed=60
      const fast = new Pokemon(SPECIES[5], 10)
      const slow = new Pokemon(SPECIES[2], 10)
      expect(BattleEngine.playerGoesFirst(fast, slow)).toBe(true)
    })

    it('enemigo va primero si tiene más speed', () => {
      const slow = new Pokemon(SPECIES[2], 10)
      const fast = new Pokemon(SPECIES[5], 10)
      expect(BattleEngine.playerGoesFirst(slow, fast)).toBe(false)
    })

    it('jugador va primero en empate de speed', () => {
      const p1 = new Pokemon(SPECIES[1], 10)
      const p2 = new Pokemon(SPECIES[1], 10)
      expect(BattleEngine.playerGoesFirst(p1, p2)).toBe(true)
    })
  })
})
```

- [ ] **Step 5: Actualizar tests/game-state.test.ts**

Solo cambiar la línea del nombre:
```typescript
// Antes:
expect(p.name).toBe('Panfletero')
// Después:
expect(p.name).toBe('Bulbasaur')
```

- [ ] **Step 6: Actualizar tests/enemy-ai.test.ts**

Cambiar import y tipo:
```typescript
// Antes:
import { MoveData } from '../src/data/moves'
// Después:
import { MoveData } from '../src/data/pokemon-moves'
```

Y en `makeMoves`:
```typescript
// Antes:
type: 'directo' as const,
// Después:
type: 'normal' as const,
```

- [ ] **Step 7: Ejecutar tests**

```bash
npm test
```

Expected: todos los tests pasan (97+ tests).

- [ ] **Step 8: Commit**

```bash
git add -A
git commit -m "feat: replace custom species/moves with real Gen 1-3 Pokemon data"
```

---

## Task 4: Añadir id y sprite a Pokemon.ts

El `id` de especie es necesario para saber qué sprite cargar en la BattleScene.

**Files:**
- Modify: `src/Pokemon.ts`
- Test: `tests/pokemon.test.ts`

- [ ] **Step 1: Escribir tests que fallan**

Añadir a `tests/pokemon.test.ts` dentro del `describe('constructor')`:

```typescript
it('tiene id de especie', () => {
  const p = new Pokemon(SPECIES[1], 5)
  expect(p.id).toBe(1)
})

it('tiene ruta de sprite', () => {
  const p = new Pokemon(SPECIES[1], 5)
  expect(p.sprite).toBe('assets/sprites/pokemon/1.png')
})
```

- [ ] **Step 2: Ejecutar tests para verificar que fallan**

```bash
npm test -- tests/pokemon.test.ts
```

Expected: FAIL — `p.id` no existe, `p.sprite` no existe.

- [ ] **Step 3: Implementar los cambios en Pokemon.ts**

Añadir los dos campos `readonly` al cuerpo de la clase (después de `readonly moves`):

```typescript
readonly id: number
readonly sprite: string
```

Y en el constructor, después de `this.moves = ...`:

```typescript
this.id = species.id
this.sprite = species.sprite
```

- [ ] **Step 4: Ejecutar tests para verificar que pasan**

```bash
npm test -- tests/pokemon.test.ts
```

Expected: PASS todos los tests.

- [ ] **Step 5: Ejecutar suite completa**

```bash
npm test
```

Expected: todos los tests pasan.

- [ ] **Step 6: Commit**

```bash
git add src/Pokemon.ts tests/pokemon.test.ts
git commit -m "feat: add id and sprite fields to Pokemon class"
```

---

## Task 5: BootScene — precargar sprites

Phaser necesita que los sprites estén cargados antes de usarlos en BattleScene.

**Files:**
- Modify: `src/scenes/BootScene.ts`

- [ ] **Step 1: Actualizar BootScene.ts**

Reemplazar el método `preload()` completo:

```typescript
preload(): void {
  this.load.image('tileset-vallecas', 'assets/tilesets/vallecas.png')
  this.load.image('player', 'assets/sprites/player.png')
  for (let id = 1; id <= 386; id++) {
    this.load.image(`pk_${id}`, `assets/sprites/pokemon/${id}.png`)
    this.load.image(`pk_back_${id}`, `assets/sprites/pokemon/back/${id}.png`)
  }
}
```

- [ ] **Step 2: Ejecutar tests**

```bash
npm test
```

Expected: todos los tests pasan (BootScene test solo verifica la key, no preload).

- [ ] **Step 3: Verificar en browser**

```bash
npm run dev
```

Abrir http://localhost:5173. El juego debe cargar sin errores en consola. Puede tardar un par de segundos más al inicio mientras carga 772 imágenes.

- [ ] **Step 4: Commit**

```bash
git add src/scenes/BootScene.ts
git commit -m "feat: preload all Gen 1-3 sprites in BootScene"
```

---

## Task 6: BattleScene — mostrar sprites de Pokemon

Mostrar el sprite front del enemigo y el sprite back del jugador en sus respectivos paneles.

**Files:**
- Modify: `src/scenes/BattleScene.ts`

- [ ] **Step 1: Añadir campos privados para los sprites**

En la clase `BattleScene`, junto a los otros campos privados (después de `playerHitFlash`):

```typescript
private enemySpriteImg!: Phaser.GameObjects.Image
private playerSpriteImg!: Phaser.GameObjects.Image
```

- [ ] **Step 2: Crear los sprites en create()**

En `BattleScene.create()`, después de crear `this.playerHitFlash`, añadir:

```typescript
this.enemySpriteImg = this.add.image(200, 140, `pk_${this.enemyPokemon.id}`)
  .setScale(1.5)
  .setDepth(2)
this.playerSpriteImg = this.add.image(600, 400, `pk_back_${this.playerPokemon.id}`)
  .setScale(1.5)
  .setDepth(2)
```

- [ ] **Step 3: Ejecutar tests**

```bash
npm test
```

Expected: todos los tests pasan (BattleScene test solo verifica la key).

- [ ] **Step 4: Verificar en browser**

Iniciar el juego con `npm run dev`, provocar un combate (moviéndose por la hierba o acercándose a un entrenador). Los sprites del Pokemon deben aparecer en sus paneles. El sprite del enemigo aparece arriba-izquierda, el del jugador abajo-derecha.

- [ ] **Step 5: Commit**

```bash
git add src/scenes/BattleScene.ts
git commit -m "feat: display real Pokemon sprites in BattleScene"
```

---

## Task 7: Actualizar encounter-tables con IDs reales

Reemplazar los speciesIds custom (1,2,5 = Panfletero/Huelguista/Oportunista) con Pokemon reales.

**Files:**
- Modify: `src/data/encounter-tables.ts`

- [ ] **Step 1: Actualizar la tabla de encuentros**

Reemplazar el contenido de `src/data/encounter-tables.ts`:

```typescript
import { EncounterTable } from '../WildEncounter'

// Pokemon apropiados para calles de Vallecas (Gen 1-3)
export const VALLECAS_ENCOUNTERS: EncounterTable[] = [
  { speciesId: 19,  minLevel: 3, maxLevel: 5, weight: 30 },  // Rattata — muy común
  { speciesId: 16,  minLevel: 3, maxLevel: 5, weight: 25 },  // Pidgey — común
  { speciesId: 52,  minLevel: 4, maxLevel: 6, weight: 20 },  // Meowth — común
  { speciesId: 56,  minLevel: 4, maxLevel: 6, weight: 15 },  // Mankey — poco frecuente
  { speciesId: 66,  minLevel: 5, maxLevel: 7, weight: 10 },  // Machop — raro
]
```

- [ ] **Step 2: Ejecutar tests**

```bash
npm test
```

Expected: todos los tests pasan.

- [ ] **Step 3: Verificar en browser**

Iniciar el juego, moverse por la hierba. Los encuentros deben mostrar Rattata, Pidgey, Meowth, Mankey o Machop con sus sprites reales.

- [ ] **Step 4: Commit**

```bash
git add src/data/encounter-tables.ts
git commit -m "feat: update Vallecas encounter table with real Gen 1-3 Pokemon"
```
