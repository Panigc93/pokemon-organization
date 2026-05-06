# Pokémon Político — Estado del Proyecto

> Última actualización: 2026-05-06

---

## Qué es esto

ROM hack de **Pokémon FireRed** ambientado en España. El jugador recorre el país, organiza comunidades y derrota a los caciques de cada región. El mapa inicial es **Vallecas** (Madrid).

Stack: pokefirered decomp (C + GBA scripting) + Porymap + mGBA + WSL Ubuntu.

Diseño completo del mundo → ver [`WORLD_DESIGN.md`](./WORLD_DESIGN.md)  
Mapa visual de Vallecas → ver [`vallecas-mapa.html`](./vallecas-mapa.html) (abrir en navegador)

---

## Estado actual

### ✅ Completado

| Tarea | Detalle |
|-------|---------|
| Pipeline de build | Script `build-and-copy.sh` en WSL compila y copia el .gba al escritorio automáticamente |
| Mapa Vallecas | PalletTown rediseñado en Porymap: hierba alta, estadio, mercado, plaza, parque, charca, casas, valla perimetral |
| Nombre del mapa | Aparece "VALLECAS" en pantalla al entrar al mapa |
| Batallas en hierba | Metatile de hierba con `MB_TALL_GRASS` + encuentros configurados en `wild_encounters.json` |
| Pokémon en hierba | Rattata, Pidgey, Oddish, Nidoran, Caterpie, Weedle, Spearow, Ekans — niveles 2-7 |
| Diálogo de Emilio | NPC con texto político en español (equivalente al Profesor Oak) |
| Sprite protagonista | `player_walk_rayo.png` convertido a 4bpp GBA y reemplaza el sprite de Red |
| Colisiones Vallecas | Script Python aplica colisiones correctas (valla impassable, hierba passable) antes de cada build |

### 🔄 En progreso

| Tarea | Estado |
|-------|--------|
| Layout de Vallecas | Mapa funcional pero pendiente de refinamiento — ver diseño propuesto en `vallecas-mapa.html` |
| Plaza central | Existe en el mapa pero necesita reposicionarse al centro geográfico |
| Casa del desahucio | Concepto definido, pendiente de colocar con señalización visual clara |

### 📋 Pendiente

| Tarea | Prioridad |
|-------|-----------|
| NPC con evento de desahucio en la plaza | ALTA — es el inciting incident de la historia |
| Jefe del barrio (Cacique local) en el Estadio | ALTA — primer combate de jefe |
| Rival "Marcos" — primer encuentro | ALTA |
| Conexión Vallecas → Sol (ruta norte) | ALTA |
| Sistema de organización (contador de militantes) | MEDIA |
| Resto de ciudades de España | BAJA (post-demo) |

---

## Historia — Inicio en Vallecas

El jugador sale de casa y encuentra en la **plaza** que están desahuciando a una familia del barrio. Furgoneta del banco, comisión judicial, muebles en la calle.

**Emilio** (el mentor) está intentando organizar a los vecinos. Tutorial de organización: recorrer el barrio, convencer a vecinos de que vayan a la plaza. Cada NPC tiene su razón para no querer meterse.

En el **mercado** aparece el **rival Marcos** (abogado del fondo buitre) que también está convenciendo a gente de que "el proceso es legal".

Si consigues suficiente gente → el desahucio se para ese día. Pero el cacique tiene más recursos. Emilio explica que esto pasa en toda España → empieza el viaje.

Todos los enfrentamientos son **batallas Pokémon**.

---

## Elementos del mapa de Vallecas

| Elemento | Función en el juego |
|----------|---------------------|
| **Plaza central** | Donde ocurre el desahucio — escena principal del inicio |
| **Mercado Municipal** | Hub de NPCs, primer encuentro con Marcos |
| **Estadio de Vallecas** | Primer gimnasio — el Cacique lo ha tomado, hay que recuperarlo |
| **Casa del jugador** | Spawn inicial |
| **Casa de Emilio** | Recibes el primer Pokémon |
| **Casa desahuciada** | Marcada visualmente diferente, activa el evento |
| **Parque + Charca** | Zona de entrenamiento, Pokémon de agua, exploración tranquila |
| **Hierba alta (norte)** | Encuentros salvajes, niveles 2-7 |
| **IES / Colegio** | Edificio de barrio, NPCs de contexto |
| **Polideportivo** | Edificio de barrio |

---

## Pipeline de desarrollo

### Compilar y probar

```bash
# En WSL (terminal Ubuntu en Windows)
bash /home/zg1000/pokefirered/build-and-copy.sh
```

Esto:
1. Convierte el sprite del protagonista si `player_walk_rayo.png` ha cambiado
2. Aplica las colisiones correctas al mapa (ver abajo)
3. Compila con `make -j4`
4. Copia `pokefirered.gba` al escritorio de Windows

Luego abrir el .gba en mGBA (File → Open o recargar el reciente).

### Flujo Porymap → build

**Importante:** Porymap sobrescribe `map.bin` cada vez que guardas. El script re-aplica las colisiones antes del `make`, así que el .gba siempre tiene las colisiones correctas aunque Porymap las muestre mal.

Para ver las colisiones correctas **en Porymap**:
1. Ejecutar `python3 /home/zg1000/fix_collisions.py` en WSL
2. Cerrar Porymap **sin guardar**
3. Reabrir Porymap → guardar inmediatamente (Ctrl+S)

### Archivos clave del decomp

```
/home/zg1000/pokefirered/
├── data/maps/PalletTown/
│   ├── map.json          ← layout (editado por Porymap)
│   ├── scripts.inc       ← scripts de NPCs y eventos
│   ├── text.inc          ← textos de diálogos
│   └── events.inc        ← posición de NPCs, warps, triggers
├── data/layouts/PalletTown/
│   └── map.bin           ← datos binarios del mapa (tiles + colisiones)
├── data/tilesets/primary/general/
│   └── metatile_attributes.bin  ← comportamientos de metatiles (hierba, agua, etc.)
├── src/data/wild_encounters.json ← encuentros salvajes por mapa
└── graphics/object_events/pics/people/
    └── red_normal.png    ← sprite overworld del protagonista
```

### Scripts de utilidades

| Script | Ubicación | Qué hace |
|--------|-----------|----------|
| `build-and-copy.sh` | `/home/zg1000/pokefirered/` | Build completo + copia a Windows |
| `fix_collisions.py` | `/home/zg1000/` | Re-aplica colisiones correctas en map.bin |
| `convert_sprite.py` | `/home/zg1000/` | Convierte PNG del protagonista a 4bpp GBA |

---

## Sistema de colisiones

El mapa usa un sistema de colisiones personalizado porque Porymap mantiene las colisiones del mapa original (PalletTown) que no corresponden al nuevo diseño.

**Metatiles impassable** (lista en `fix_collisions.py`):
- `{231, 236, 237, 244, 245, 214, 215}` — tiles de valla perimetral
- `{44, 45, 47, 52, 53, 54, 55}` — tiles de cuerpo de edificio

**Metatile 13** — hierba alta configurada con `MB_TALL_GRASS` en `metatile_attributes.bin` para activar encuentros salvajes.

---

## Sprite del protagonista

Fuente: `public/assets/sprites/overworld/player_walk_rayo.png`

El sprite tiene 3×3 frames (9 total), cada frame 16×32px. El script `convert_sprite.py`:
1. Lee el PNG fuente (RGBA)
2. Reordena los frames al formato GBA (fila caminar frente → lado → espalda)
3. Cuantiza a 4bpp usando la paleta de referencia de Red
4. Escribe PNG indexado 4bpp en `graphics/object_events/pics/people/red_normal.png`

---

## Cómo colocar edificios en Porymap

Los edificios en GBA se componen de múltiples metatiles. Las opciones:

1. **Copiar de otro mapa**: abrir un mapa existente (ej. ViridianCity), hacer click derecho + arrastrar sobre el edificio en el **mapa** → Ctrl+C → pegar en Vallecas
2. **Prefabs**: una vez colocado un edificio, seleccionarlo → pestaña Prefabs → botón `+` para guardarlo y reutilizarlo
3. **Tileset manual**: seleccionar múltiples metatiles del panel derecho arrastrando, luego pintar en el mapa

El tileset primario es `gTileset_General`, secundario `gTileset_CableClub`.

---

## Herramientas

| Herramienta | Versión | Uso |
|-------------|---------|-----|
| Porymap | 6.3.1 | Editor de mapas GBA |
| mGBA | latest | Emulador GBA para testing |
| WSL Ubuntu | 20.04 | Entorno de compilación |
| agbcc | — | Compilador C para GBA (en `/home/zg1000/agbcc/`) |
| Python 3 + Pillow | — | Conversión de sprites |

---

## Recursos de diseño

- `docs/WORLD_DESIGN.md` — diseño completo del mundo, ciudades, historia, mecánicas
- `docs/vallecas-mapa.html` — mapa visual propuesto de Vallecas (abrir en navegador)
- `docs/superpowers/specs/` — especificaciones técnicas por hito
- `docs/superpowers/plans/` — planes de implementación por hito
