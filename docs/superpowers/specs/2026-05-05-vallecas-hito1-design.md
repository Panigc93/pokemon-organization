# Spec: Hito 1 — Vallecas mínimo viable + primera batalla

**Fecha:** 2026-05-05  
**Objetivo:** Tener Vallecas jugable en el emulador con al menos una batalla funcionando.

---

## Stack y pipeline

```
Porymap (Windows)
    ↓ edita mapas
pokefirered decomp
    en WSL: /home/zg1000/pokefirered/
    ↓ make -j4
pokefirered.gba
    ↓ copiar a Windows
mGBA (emulador Windows)
    ↓ probar
```

**Ciclo de trabajo:** editar en Porymap o en C → compilar en WSL → abrir .gba en mGBA → verificar.

### Emulador: mGBA

- Descargar desde mgba.io (versión Windows, portable)
- Abrir el .gba directamente: File → Open
- Para recargar tras recompilar: File → Recent (o reabrir el mismo archivo)
- mGBA soporta guardado en archivo `.sav` junto al .gba — persiste entre recargas

### Script de compilación rápida

Para no escribir los comandos a mano cada vez, usaremos un script en WSL:

```bash
# En WSL: /home/zg1000/pokefirered/build-and-copy.sh
cd /home/zg1000/pokefirered
make -j4 && cp pokefirered.gba /mnt/c/Users/Pani/Desktop/pokefirered.gba
echo "✓ Compilado y copiado al escritorio"
```

Ejecutar desde WSL: `bash build-and-copy.sh`

---

## Sesión 1 — Verificar pipeline completo

**Objetivo:** Confirmar que todo el stack funciona antes de tocar nada.

### Pasos

1. Abrir terminal WSL
2. `cd /home/zg1000/pokefirered && make -j4`
3. Verificar que termina sin errores y genera `pokefirered.gba`
4. Copiar el .gba al escritorio de Windows
5. Abrir en mGBA — debe arrancar el juego original de FireRed
6. Abrir Porymap → File → Open Project → `\\wsl$\Ubuntu\home\zg1000\pokefirered`
7. Verificar que Porymap muestra los mapas del juego

**Criterio de éxito:** FireRed original arranca en mGBA y Porymap ve todos los mapas.

---

## Sesión 2 — Vallecas en Porymap

**Objetivo:** Diseñar el layout mínimo de Vallecas sobre el mapa de Pallet Town.

### Qué construir

- Renombrar el mapa a "Vallecas" en Porymap (Map Properties → Name)
- Layout mínimo:
  - Casa del jugador (tile de entrada funcional)
  - Zona de hierba alta: bloque de ~6×5 tiles al norte
  - NPC Emilio: posicionado frente a la hierba alta
  - Salida norte del mapa (conexión con ruta hacia Sol — puede ir a mapa vacío por ahora)
- Colisiones correctas (hierba alta = passable, edificios = impassable)

### Lo que NO hace falta en esta sesión

- Estadio del Rayo, Mercado, diseño completo del barrio
- Más de un NPC
- La conexión real con Sol

**Criterio de éxito:** En Porymap, el mapa se llama Vallecas, tiene hierba alta y un NPC colocado.

---

## Sesión 3 — Scripts en C: Emilio y hierba alta

**Objetivo:** Emilio tiene diálogo. La hierba alta lanza batallas. Todo funciona en el emulador.

### Diálogo de Emilio

Editar el script del NPC de Oak en `data/maps/PalletTown/scripts.inc` (o el equivalente):

```
- "¡Álex! Llevas años viendo cómo destrozan el barrio."
- "Ha llegado la hora de organizarse. Toma, tu primer Pokémon."
- [Entrega el Pokémon inicial]
```

El Pokémon inicial que da Emilio: se elige entre los tres starters de FireRed (Bulbasaur, Charmander, Squirtle). No se modifica nada, solo se cambia el texto del diálogo.

### Hierba alta

La hierba alta en FireRed ya lanza batallas por defecto si el tile tiene el comportamiento correcto. En Porymap: el tileset de hierba alta ya tiene el behavior `MB_LONG_GRASS` o `MB_GRASS` — solo hay que colocarlo bien.

**Criterio de éxito:** 
- Hablar con Emilio → texto político → recibe Pokémon
- Pisar hierba alta → pantalla de batalla con Pokémon salvaje de FireRed

---

## Sesión 4 — Importar sprite del protagonista

**Objetivo:** El personaje que se mueve en Vallecas es el sprite custom, no el de FireRed.

### El sprite

- Fuente: `public/assets/sprites/overworld/player_walk.png` (ya existe en el proyecto Phaser)
- Formato: 9 frames, 3 filas × 3 columnas, cada frame ~16×32px
- El decomp usa su propio formato de spritesheet para el overworld

### Proceso

1. Exportar el sprite en el formato correcto para pokefirered (paleta indexada de 16 colores, fondo = color 0)
2. Reemplazar `graphics/object_events/pics/people/red/` con el nuevo sprite
3. Recompilar y verificar en mGBA que las animaciones de caminar funcionan

**Criterio de éxito:** El personaje que se mueve en Vallecas es el protagonista custom.

---

## Criterio de éxito global del Hito 1

- [ ] El juego compila y abre en mGBA
- [ ] El mapa inicial se llama Vallecas y tiene el layout básico
- [ ] Emilio tiene diálogo en español con tono político y entrega un Pokémon
- [ ] La hierba alta lanza batallas con Pokémon salvajes
- [ ] El sprite del protagonista es el custom (player_walk.png)

---

## Qué viene después (Hito 2)

Con el pipeline validado y Vallecas funcionando, el siguiente paso es:
- Ampliar Vallecas con el diseño completo del barrio (Estadio del Rayo, Casa del Pueblo, etc.)
- Crear el jefe del barrio (combate de entrenador, no salvaje)
- Conectar Vallecas con Sol (primer cambio de mapa)
