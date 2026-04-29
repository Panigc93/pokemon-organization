# Pokemon Real Data & Sprites (Gen 1-3) — Design Spec

## Goal

Reemplazar las 6 especies y 8 moves custom con datos reales de Pokemon Gen 1-3 (386 Pokemon) obtenidos de PokeAPI GraphQL. Descargar y bundlear todos los sprites localmente. Mostrar sprites reales en la BattleScene.

## Architecture

### Fuente de datos
Una sola query GraphQL a `https://beta.pokeapi.co/graphql/v1beta` devuelve los 386 Pokemon con:
- id, nombre inglés, nombre español
- Stats: hp, attack, defense, speed (baseStats)
- Tipos: uno o dos
- Primeros 4 moves de nivel (learnset firered-leafgreen; fallback emerald para los que tienen 0)
- Por cada move: name, power, accuracy, pp, type

### Fuente de sprites
GitHub raw del repo oficial PokeAPI/sprites:
- **Batalla (frente):** `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/{id}.png`
- **Batalla (espalda):** `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/back/{id}.png`
- **Icono overworld:** `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/versions/generation-vii/icons/{id}.png`

## File Structure

### Scripts (build-time, se ejecutan una vez)

| Archivo | Responsabilidad |
|---------|----------------|
| `scripts/fetch-pokemon-data.ts` | Query GraphQL → genera `src/data/pokemon-species.ts` y `src/data/pokemon-moves.ts` |
| `scripts/download-sprites.ts` | Descarga sprites front + back + icons para IDs 1-386 → `public/assets/sprites/` |

### Datos generados

| Archivo | Descripción |
|---------|-------------|
| `src/data/pokemon-species.ts` | 386 entradas `SpeciesData` con datos reales |
| `src/data/pokemon-moves.ts` | Catálogo de moves reales usados por Gen 1-3 |

### Archivos de juego modificados

| Archivo | Cambio |
|---------|--------|
| `src/data/species.ts` | Eliminado — reemplazado por `pokemon-species.ts` |
| `src/data/moves.ts` | Eliminado — reemplazado por `pokemon-moves.ts` |
| `src/Pokemon.ts` | Añadir `readonly id: number` y `readonly sprite: string` |
| `src/scenes/BootScene.ts` | Precargar los 386 sprites front (key: `pk_{id}`) y back (key: `pk_back_{id}`) |
| `src/scenes/BattleScene.ts` | Mostrar sprite del Pokemon en su panel en lugar de panel vacío |
| `src/data/encounter-tables.ts` | Usar IDs reales de Pokemon para Vallecas |
| `src/npc/TrainerNPC.ts` | Usar IDs reales para los Pokemon de trainers |

### Assets descargados

```
public/assets/sprites/
  pokemon/
    {1..386}.png          # sprites frente (batalla)
    back/
      {1..386}.png        # sprites espalda (batalla jugador)
  icons/
    {1..386}.png          # iconos overworld (descargados, no usados aún)
```

## Interfaces

### MoveData (en pokemon-moves.ts)
```typescript
type PokemonType = 'normal' | 'fire' | 'water' | 'grass' | 'electric' | 'ice' |
  'fighting' | 'poison' | 'ground' | 'flying' | 'psychic' | 'bug' | 'rock' |
  'ghost' | 'dragon' | 'dark' | 'steel'

export interface MoveData {
  id: number
  name: string        // nombre inglés de PokeAPI (tackle, thunder-shock, etc.)
  power: number       // 0 si status move
  accuracy: number    // 0-100
  pp: number
  type: PokemonType
}
```

### SpeciesData (en pokemon-species.ts)
```typescript
export interface SpeciesData {
  id: number
  name: string        // nombre español
  types: PokemonType[]
  baseStats: BaseStats   // hp, attack, defense, speed (igual que ahora)
  moveIds: number[]   // IDs de moves en MOVES record (4 moves nivel)
  sprite: string      // 'assets/sprites/pokemon/{id}.png'
}
```

### Pokemon.ts (campos añadidos)
```typescript
readonly id: number     // species.id
readonly sprite: string // species.sprite
```

## Scripts de build

### fetch-pokemon-data.ts

```
1. Query GraphQL (una llamada) → 386 Pokemon con todos sus datos
2. Para Pokemon con 0 moves en firered-leafgreen → segunda query con emerald
3. Para Pokemon sin ningún move → asignar [33] (tackle) como fallback
4. Construir Map<moveId, MoveData> con todos los moves únicos referenciados
5. Escribir src/data/pokemon-species.ts (SPECIES: Record<number, SpeciesData>)
6. Escribir src/data/pokemon-moves.ts (MOVES: Record<number, MoveData>)
```

### download-sprites.ts

```
1. Para IDs 1..386: descargar front, back, icon en paralelo (10 concurrent)
2. Guardar en public/assets/sprites/ con estructura descrita arriba
3. Saltar si el archivo ya existe (idempotente)
4. Reportar progreso y errores al final
```

Añadir a package.json:
```json
"fetch-pokemon": "tsx scripts/fetch-pokemon-data.ts",
"download-sprites": "tsx scripts/download-sprites.ts"
```

## BattleScene: sprites visuales

**Posición enemy sprite:** centro del enemyPanel (x≈400, y≈150), escala 2×
**Posición player sprite:** centro del playerPanel (x≈400, y≈420), escala 2× (usar back sprite)

El enemy Pokemon usa front sprite (key `pk_{id}`).
El player Pokemon usa back sprite (key `pk_back_{id}`).

La imagen se crea en `create()` y se destruye/recrea si la escena se reinicia.

## Tablas de encuentro

Reemplazar speciesIds custom (1,2,5) por Pokemon temáticamente apropiados para Vallecas:
- Comunes: Rattata (19), Pidgey (16), Meowth (52)
- Raros: Machop (66), Mankey (56)

Los trainers "Agente García" y "Brigada Anti-Disturbios" usarán:
- Agente García → Growlithe (58), nivel 5
- Brigada Anti-Disturbios → Machop (66), nivel 7

## Lo que NO cambia

- BattleEngine (cálculo de daño)
- GameState
- Sistema de HP, turnos, victoria/derrota
- PlayerController, VallecasMap
- Todos los tests existentes (97 tests deben seguir pasando)

## Tests

Los tests actuales usan species 1-6 y moves 1-8. Al reemplazar los archivos:
- `src/data/species.ts` → actualizar imports en tests a `pokemon-species.ts`
- `src/data/moves.ts` → actualizar imports en tests a `pokemon-moves.ts`
- Los tests de GameState y BattleEngine no dependen de IDs específicos → siguen pasando sin cambio
- Tests de Pokemon.ts (si los hay) pueden necesitar ajuste de IDs

## Orden de implementación

1. Scripts de build (fetch + download) — sin tocar el juego todavía
2. Verificar datos generados manualmente
3. Reemplazar species.ts y moves.ts
4. Actualizar Pokemon.ts
5. Actualizar BootScene (preload sprites)
6. Actualizar BattleScene (mostrar sprites)
7. Actualizar encounter-tables y TrainerNPC
8. Pasar todos los tests
