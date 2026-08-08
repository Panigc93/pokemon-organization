# CONTEXT — Pokémon Político (para Claude)

> Este documento describe el estado actual del proyecto al completo. Léelo entero antes de tocar nada.

---

## Qué es esto

Un RPG de mundo abierto al estilo Pokémon, ambientado en Madrid, con humor político. El jugador recorre los barrios de Madrid, habla con NPCs con diálogos de sátira política, entra en hierba alta donde aparecen "Pokémon políticos" (Enchufemon, Corrupteon, Lobbysta…) y en el futuro combatirá contra ellos.

No es un clon de Pokémon con assets robados. Los sprites son de fansites de overworld sprites (magiscarf, shawn_tiles), los Pokémon son inventados con nombres políticos españoles, y el mundo son barrios reales de Madrid.

---

## Stack técnico

- **Phaser 3.90.0** — motor de juego
- **TypeScript** — estricto, compilado con `tsc`
- **Vite 8** — bundler/dev server (`npm run dev` → localhost:5173)
- **Canvas**: 800×600px, `pixelArt: true`, `roundPixels: true`
- No hay backend. Todo persiste en `localStorage`.

---

## Estructura de ficheros relevante

```
src/
  main.ts                  — configuración Phaser, registro de escenas
  scenes/
    BootScene.ts           — precarga de assets (activa al arrancar)
    TestScene.ts           — ESCENA PRINCIPAL ACTIVA del overworld
    EditorScene.ts         — editor de mapas por tiles
    OverworldScene.ts      — overworld legacy (64KB, no se usa ahora)
    BattleScene.ts         — sistema de combate (WIP, no activo)
    UIScene.ts             — UI overlay (HUD, no activo aún)
  BattleEngine.ts          — lógica de combate
  Pokemon.ts               — clase Pokemon con stats/movimientos
  data/
    encounter-tables.ts    — tablas de encuentros por zona
    locations.ts           — datos de zonas
public/
  assets/
    sprites/overworld/     — sprites PNG de personajes (overworld)
    tilesets/              — grass_sheet.png, magiscarf.png, shawn_tiles.png, tall_grass.png
    backgrounds/           — fondos de batalla
```

---

## Escenas — cuál hace qué

| Escena | Estado | Función |
|--------|--------|---------|
| `BootScene` | Activa, funciona | Precarga todos los assets y lanza TestScene |
| `TestScene` | **ESCENA PRINCIPAL** | Overworld jugable, NPCs, hierba, encuentros |
| `EditorScene` | Activa, funciona | Editor de mapas tile-by-tile |
| `OverworldScene` | Legacy, ignorar | Overworld antiguo, más complejo, no se usa |
| `BattleScene` | WIP | Sistema de combate en desarrollo |
| `UIScene` | Placeholder | HUD futuro |

Al arrancar: `BootScene` → precarga → `TestScene`.
Desde TestScene, pulsando **E** se abre el `EditorScene` encima (la TestScene se pausa).

---

## TestScene — el overworld actual

### Constantes clave

```typescript
const TS         = 16    // tamaño de tile en píxeles
const COLS       = 50    // columnas del mapa
const ROWS       = 40    // filas del mapa
const CHAR_TILES = 1.5   // altura de TODOS los personajes en tiles
```

`CHAR_TILES` es LA variable maestra de escala de personajes. Si se cambia, afecta a jugador y todos los NPCs automáticamente. No tocar los `setScale()` individuales.

### Método `charScale(key, frame?)`

```typescript
private charScale(key: string, frame: string | number = '__BASE'): number {
  const fr = this.textures.get(key).get(frame)
  return fr.realHeight > 0 ? (TS * CHAR_TILES) / fr.realHeight : 1
}
```

Calcula la escala para que cualquier sprite quede exactamente `CHAR_TILES` tiles de alto. Se usa en jugador, sprint ghost y todos los NPCs.

### Cámara

- Zoom: **4** (campo de visión estrecho, estilo GBA)
- Sigue al jugador con lerp 0.12
- Bounds: 0,0 → COLS×TS, ROWS×TS (800×640px de mundo)
- Hay una segunda cámara `uiCamera` (zoom=1, sin scroll) que renderiza el HUD y diálogos fijos en pantalla

### Movimiento del jugador

- Tile-by-tile: el jugador se mueve de tile en tile, no libremente
- Teclas: flechas o WASD
- Sprint: Shift (duration 200ms vs 300ms normal)
- Al hacer sprint aparece un ghost semitransparente azul
- `isMoving` bloquea nuevo movimiento hasta terminar el tween
- Frames del sprite `player_walk`:
  - Row 0 (down): frames 0,1,2 → idle=1, pasos=[0,2]
  - Row 1 (up): frames 3,4,5 → idle=4, pasos=[3,5]
  - Row 2 (left/right): frames 6,7,8 → idle=6, pasos=[7,8] (right usa flipX)

### Mapa

Al iniciar TestScene, busca datos en localStorage (`poke_politico_maps_v1`) para la zona actual. Si existen, renderiza el mapa del editor. Si no, genera proceduralmente:
- `drawGround()`: hierba aleatoria con `grass_sheet` (4 variantes ponderadas: 55%/20%/15%/10%)
- `placeTrees()`: árboles en bordes densos + 25 interiores aleatorios. Los árboles bloquean 2 tiles (base del árbol)
- `placeTallGrass()`: zona de hierba alta cols 3-14, rows 3-12 (esquina superior-izquierda)

### NPCs procedurales (hardcoded en TestScene)

4 NPCs fijos en la pradera por defecto:
- `npc_acetrainer_m_walk` (animado) en tile 23,15
- `ow_scientist` en 33,10
- `ow_gentleman` en 30,22
- `ow_youngster` en 7,22

Los NPCs del editor (guardados en localStorage) también se cargan y añaden a `npcList`.

### Sistema de diálogo

- Espacio = hablar (si el jugador está mirando hacia un NPC adyacente)
- `isFacingNpc()`: busca tile delante del jugador en `npcList`
- `paginateText()`: divide el texto en páginas de 3 líneas usando wrapping real de Phaser
- El cuadro de diálogo es un Graphics con borde blanco, interior blanco-crema, bandas rojas a los lados y un emblema central (corona de laurel + estrella roja) — todo dibujado con primitivas Phaser, sin imagen
- Posición fija en canvas: y=510 a y=598, centrado en x=400

### Encuentros en hierba alta

- Al pisar hierba alta: 12.5% de probabilidad por paso
- Flash blanco (4 destellos) → diálogo de encuentro con texto como "¡Un Enchufemon salvaje (Nv.4 · Tipo Normal) aparece entre la hierba!"
- Los encuentros son por zona (ver `ZONE_ENCOUNTERS` en TestScene.ts)
- Cooldown de 1.5s entre encuentros
- **No hay combate real aún** — el encuentro solo muestra el diálogo

### Transiciones de zona

- Al llegar al borde del mapa, `tryZoneTransition()` busca en `ZONE_CONNECTIONS` si hay zona adyacente
- Fade negro (300ms) → `scene.restart({ zone: target, enterX, enterY })`
- El jugador aparece en el borde opuesto de la zona destino
- Se muestra un banner de zona ("ÁREA · Nombre") que entra por la izquierda y sale

### localStorage

- `poke_politico_maps_v1` — mapas del editor (todas las zonas)
- `poke_politico_player_v1` — posición guardada del jugador `{ zone, tileX, tileY }`

---

## EditorScene — el editor de mapas

### Cómo se abre

Desde TestScene, tecla **E**. TestScene se pausa, EditorScene se lanza encima. Al salir del editor (ESC o E dentro del editor), se guarda en localStorage y se reinicia TestScene con la zona actual.

### Layout

- Canvas 800×600
- Área del mapa: 0-619px (620px de ancho)
- Panel lateral: 620-800px (180px)
- Cámara mapa: zoom inicial 2, scroll con rueda/drag botón derecho/medio, bounds = mapa
- Cámara UI: zoom=1, fija, solo ve el panel

### Categorías de paleta (tabs)

| Índice | Nombre | Contenido |
|--------|--------|-----------|
| 0 | Suelo | `grass_sheet` + 25200 frames de magiscarf (paginado) |
| 1 | Terreno | Selección curada de `shawn_tiles` |
| 2 | NPCs | 23 sprites de overworld de NPCs |
| 3 | Edif | Stamps definidos por el usuario (inicialmente vacío) |
| 4 | Deco | Árboles, vallas, decos de magiscarf |
| 5 | Borrar | Borrador |

### Stamps (edificios)

Los stamps son regiones rectangulares del tileset magiscarf. Antes estaban hardcodeados con coordenadas incorrectas. Ahora el usuario los define mediante el selector de tileset (ver abajo).

Un stamp se almacena como:
```typescript
interface BuildingStamp {
  id: string; label: string
  srcRow: number; srcCol: number  // tile de origen en magiscarf
  cols: number; rows: number      // dimensiones en tiles
}
```

Al colocar un stamp en el mapa, se expande tile a tile: cada tile del stamp se guarda en el floorGrid como un frame de magiscarf calculado con `srcRow * 120 + srcCol`.

### Selector de tileset (`+ Definir nuevo`)

En la pestaña Edif aparece el botón "+ Definir nuevo". Al pulsarlo:

1. `enterTilesetPick()`: muestra el tileset magiscarf completo (`'__BASE'` frame, 1920×3360px) en el área del mapa. Camera bounds → 1920×3360, zoom=2. Grid del mapa se oculta.
2. El usuario arrastra con click izquierdo para seleccionar una región rectangular (snapping a grid de 16px). Rectángulo naranja semitransparente muestra la selección.
3. Al soltar: `exitTilesetPick(true, endWorld)` calcula srcRow/srcCol/cols/rows, crea el stamp y lo añade a `customStamps`. Vuelve al mapa, pestaña Edif, con el nuevo stamp seleccionado.
4. **ESC** o **E** cancela sin crear stamp.

Los stamps usan RGBA transparente de magiscarf → si se seleccionan tiles con fondo transparente en el tileset, aparecen sin fondo en el mapa.

### Zonas del editor

18 zonas definidas en `ZONES[]`:
- Barrios: Vallecas, Carabanchel, Lavapiés, La Latina, Puerta del Sol, Gran Vía, El Retiro, Chueca, Salamanca, Moncloa, Malasaña, Congreso, Barajas, Palacio Real
- Rutas: Ruta 1·Vallecas–Sol, Ruta 2·Sol–Gran Vía, Ruta 3·Malasaña–Retiro, Ruta 4·Salamanca–Moncloa

Cada zona tiene su propio floorGrid + objGrid. Se cambia con flechas `<` `>` en el panel. Al cambiar zona se guarda la actual en memoria (no en localStorage hasta pulsar S).

### Controles del editor

| Tecla | Acción |
|-------|--------|
| Click izq | Pintar / colocar |
| Click der (sin mover) | Borrar tile |
| Click der + drag | Pan de cámara |
| Rueda | Zoom (0.5–6) |
| S | Guardar en localStorage |
| D | Descargar backup JSON |
| E / ESC | Salir del editor → volver al juego |
| Flechas | Mover cámara |

---

## Tilesets y assets

### magiscarf.png
- 1920×3360px, RGBA (fondo transparente donde corresponde)
- 120×210 tiles de 16×16px
- `MAGISCARF_COLS = 120`
- Frame number = `row * 120 + col`
- Se usa para suelo, edificios (stamps), decoración

### grass_sheet.png
- 4 tiles de hierba (16×16 cada uno, 1 fila horizontal)
- Frames 0-3 con variación visual

### shawn_tiles.png
- Spritesheet 16×16, 21 columnas
- Terreno tipo RPG clásico (árboles, rocas, agua, nieve…)

### tall_grass.png
- Imagen única (hierba alta)

### Sprites de personajes
Todos en `public/assets/sprites/overworld/`. Spritesheets con frames de 16×32 o 16×48px según el sprite. Se escalan via `charScale()`.

Nombres de key de texture = nombre del fichero sin extensión:
- `player_walk` — el jugador (9 frames: 3 rows × 3 cols)
- `ow_cooltrainer`, `ow_scientist`, `ow_gentleman`, etc. — NPCs estáticos
- `npc_acetrainer_m_walk` — NPC animado

---

## Pokémon políticos (los "monstruos")

No son Pokémon reales. Son inventados con nombres de sátira política española:

| Nombre | Tipo | Zona típica |
|--------|------|-------------|
| Enchufemon | Normal | Todas las zonas |
| Corrupteon | Siniestro | El Retiro, Moncloa, Congreso |
| Lobbysta | Oscuro | Salamanca, Moncloa, Congreso |
| Malversaur | Veneno | Moncloa, Congreso, Barajas |
| Evasor | Fantasma | Carabanchel, Barajas, rutas |
| Clientelicus | Psíquico | Vallecas, Carabanchel, Rutas |
| Turismofago | Normal | Lavapiés, La Latina, Gran Vía |
| Gentrificax | Hada | Lavapiés, Gran Vía |
| Manifestachu | Eléctrico | Puerta del Sol |
| Decretatops | Psíquico | Moncloa |
| Realemon | Psíquico | Palacio Real |
| ... y muchos más | | Ver `ZONE_ENCOUNTERS` en TestScene.ts |

---

## Mapa de zonas y conexiones

```
Palacio Real ←→ Moncloa ←→ Malasaña ←→ Chueca ←→ Salamanca ←→ Barajas
                    ↓          ↑             ↓           ↓
               Ruta 4     Ruta 3        Puerta del Sol ← Congreso
                               ↓              ↓
                           El Retiro       Lavapiés ←→ La Latina
                                              ↓
                                         Carabanchel
                                              ↓
                                          Vallecas
                                              ↓
                                        Ruta 1 → Sol
```

Los barrios más "peligrosos" (niveles altos) son Moncloa, Congreso y Palacio Real.

---

## Estado actual del proyecto

### Funciona

- Overworld completo: movimiento tile a tile, sprint, colisiones, sombra del jugador
- Cambio de zona con fade y transición correcta
- Hierba alta con encuentros aleatorios (solo diálogo, sin combate)
- NPCs con diálogo paginado, el NPC se gira hacia el jugador
- Editor de mapas completo: pintar, borrar, pan, zoom, guardado, backup JSON
- Selector de tileset por drag-to-select para definir stamps sin fondo
- Guardado de posición del jugador en localStorage
- Guardiado de mapas por zona en localStorage
- Banner de zona animado

### En desarrollo / pendiente

- **Combate real**: `BattleScene.ts` existe pero no se lanza. Hay `BattleEngine.ts` y `Pokemon.ts` con lógica básica pero no integrada con TestScene.
- **OverworldScene**: escena legacy mucho más compleja (NPCs con IA, tiendas, etc.) — está pausada, no se usa.
- **UIScene**: HUD con datos del jugador/equipo — placeholder.
- Capturar Pokémon
- Sistema de equipo del jugador
- Gimnasios / jefes políticos

---

## Cosas que NO romper

1. `CHAR_TILES = 1.5` — no cambiar escalas individuales de sprites, todo pasa por `charScale()`
2. `setZoom(4)` en la cámara de TestScene — fue el resultado de varios ajustes del usuario
3. El cuadro de diálogo con el emblema (Graphics puro) — es diseño aprobado por el usuario
4. El botón `+ Definir nuevo` en pestaña Edif es la única forma de crear stamps — no restaurar los BUILDING_STAMPS hardcodeados (tenían coordenadas incorrectas)
5. Los dos sistemas de cámara en TestScene (main + uiCamera) — cada objeto solo debe estar visible en una de las dos
6. localStorage key `poke_politico_maps_v1` — no cambiar el nombre sin migrar los datos

---

## Cómo arrancar en local

```bash
npm install
npm run dev
# → http://localhost:5173
```

Para empezar en pradera limpia (sin mapa del editor): abrir DevTools → Application → localStorage → borrar `poke_politico_maps_v1`.
