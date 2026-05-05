# Vallecas Hito 1 — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Tener Vallecas jugable en el emulador con mapa propio, diálogo de Emilio en español y batallas en hierba alta funcionando.

**Architecture:** Modificamos los archivos del decomp pokefirered directamente — textos en `.inc`, mapa en Porymap (genera `map.json`), sprite como PNG indexado. El flujo es editar → `make -j4` en WSL → verificar en mGBA.

**Tech Stack:** pokefirered decomp (C + GBA scripting), Porymap 6.3.1, mGBA, WSL Ubuntu (zg1000), Python/PIL (incluido en devkit para sprites).

---

## Archivos clave

| Archivo | Qué hace |
|---------|----------|
| `data/maps/PalletTown/text.inc` | Textos de todos los NPCs del mapa |
| `data/maps/PalletTown/scripts.inc` | Scripts de eventos y NPCs |
| `data/maps/PalletTown/map.json` | Layout del mapa (editado por Porymap) |
| `data/maps/PalletTown/events.inc` | Posición y configuración de NPCs/eventos |
| `src/data/region_map/region_map_entry_strings.h:9` | Nombre del mapa que aparece en pantalla al entrar |
| `graphics/object_events/pics/people/red_normal.png` | Sprite overworld del protagonista |

---

## Task 0: Instalar mGBA

**Files:**
- No modifica archivos del proyecto

- [ ] **Descargar mGBA**

  Ir a https://mgba.io/downloads.html → descargar "Windows (64-bit)" → extraer en `C:\Users\Pani\Desktop\mGBA\`

- [ ] **Verificar que abre**

  Ejecutar `mGBA.exe` → File → Open → seleccionar `C:\Users\Pani\Desktop\pokefirered_base.gba`
  
  Esperado: el juego original de FireRed arranca, se ve la pantalla de intro de Nintendo/Game Freak.

---

## Task 1: Verificar pipeline completo

**Files:**
- Crea: `/home/zg1000/pokefirered/build-and-copy.sh`

- [ ] **Abrir terminal WSL**

  En Windows: Win+R → `wsl` → Enter. Se abre bash como zg1000.

- [ ] **Compilar el decomp**

  ```bash
  cd /home/zg1000/pokefirered
  make -j4
  ```
  
  Esperado: compila durante ~2 minutos y termina con `pokefirered.gba` sin errores. Si hay error de `agbcc not found`, ejecutar primero: `export PATH=$PATH:/home/zg1000/agbcc/bin`

- [ ] **Crear script de compilación rápida**

  ```bash
  cat > /home/zg1000/pokefirered/build-and-copy.sh << 'EOF'
  #!/bin/bash
  export PATH=$PATH:/home/zg1000/agbcc/bin
  cd /home/zg1000/pokefirered
  make -j4 && cp pokefirered.gba /mnt/c/Users/Pani/Desktop/pokefirered.gba && echo "✓ Listo en el escritorio"
  EOF
  chmod +x /home/zg1000/pokefirered/build-and-copy.sh
  ```

- [ ] **Probar el script**

  ```bash
  bash /home/zg1000/pokefirered/build-and-copy.sh
  ```
  
  Esperado: compila y copia. En Windows, `pokefirered.gba` aparece/actualiza en el escritorio.

- [ ] **Abrir el .gba en mGBA**

  En mGBA: File → Open → `C:\Users\Pani\Desktop\pokefirered.gba`
  
  Esperado: mismo juego original de FireRed funcionando.

- [ ] **Verificar Porymap**

  Abrir `C:\Users\Pani\Desktop\porymap\porymap.exe` → File → Open Project → navegar a `\\wsl$\Ubuntu\home\zg1000\pokefirered`
  
  Esperado: Porymap carga y muestra el árbol de mapas (Pallet Town, Route 1, etc.)

- [ ] **Commit de setup**

  En WSL:
  ```bash
  cd /home/zg1000/pokefirered
  git add build-and-copy.sh
  git commit -m "build: add build-and-copy.sh script"
  ```

---

## Task 2: Renombrar el mapa a Vallecas

**Files:**
- Modifica: `src/data/region_map/region_map_entry_strings.h:9`

El nombre que aparece en pantalla al entrar al mapa ("PALLET TOWN" en negro sobre blanco) se define aquí.

- [ ] **Editar el nombre del mapa**

  Abrir en WSL:
  ```bash
  nano /home/zg1000/pokefirered/src/data/region_map/region_map_entry_strings.h
  ```
  
  Línea 9, cambiar:
  ```c
  // ANTES:
  static const u8 sMapsecName_PALLET_TOWN[] = _("PALLET TOWN");
  
  // DESPUÉS:
  static const u8 sMapsecName_PALLET_TOWN[] = _("VALLECAS");
  ```

- [ ] **Compilar y verificar**

  ```bash
  bash /home/zg1000/pokefirered/build-and-copy.sh
  ```
  
  En mGBA: recargar el .gba (File → Recent o reabrir). Caminar hacia el borde del mapa y volver → debe aparecer el banner "VALLECAS" en pantalla.

- [ ] **Commit**

  ```bash
  cd /home/zg1000/pokefirered
  git add src/data/region_map/region_map_entry_strings.h
  git commit -m "map: rename Pallet Town to Vallecas"
  ```

---

## Task 3: Diseñar el layout de Vallecas en Porymap

**Files:**
- Modifica: `data/maps/PalletTown/map.json` (a través de Porymap, no editar manualmente)

- [ ] **Abrir el mapa en Porymap**

  En Porymap: árbol de mapas → Pallet Town → doble clic. Se abre el editor del mapa.

- [ ] **Ampliar el área de hierba alta**

  El mapa original tiene hierba alta en la parte norte. Objetivo: crear una zona de ~8×6 tiles de hierba alta en la esquina noroeste del mapa.
  
  - En Porymap, seleccionar el tileset de hierba alta (tile con el comportamiento MB_GRASS o similar)
  - Pintar un bloque rectangular de ~8 columnas × 6 filas en la zona norte-oeste
  - Los tiles de hierba alta en FireRed son los que tienen comportamiento `MB_TALL_GRASS` — en Porymap se ven como hierba más alta que el suelo normal

- [ ] **Añadir casa del jugador**

  - Buscar en la paleta de tiles un edificio pequeño (casa de 2 pisos estilo FireRed)
  - Colocarlo en la zona sur-este del mapa
  - Asegurarse de que la puerta tenga el tile de entrada correcto (behaviour de entrada)

- [ ] **Verificar colisiones**

  En Porymap, activar la vista de colisiones (View → Show Collision).
  - Hierba alta = passable (el jugador puede entrar)
  - Edificios = impassable (el jugador no puede atravesarlos)
  - Bordes del mapa = bloqueados excepto la salida norte

- [ ] **Guardar en Porymap**

  Ctrl+S en Porymap. Esto actualiza `data/maps/PalletTown/map.json`.

- [ ] **Compilar y verificar en mGBA**

  ```bash
  bash /home/zg1000/pokefirered/build-and-copy.sh
  ```
  
  En mGBA: el mapa debe mostrar la hierba alta en la zona nueva y el jugador no puede atravesar los edificios.

- [ ] **Commit**

  ```bash
  cd /home/zg1000/pokefirered
  git add data/maps/PalletTown/
  git commit -m "map: redesign PalletTown as Vallecas (tall grass zone + house)"
  ```

---

## Task 4: Escribir el diálogo de Emilio en español

**Files:**
- Modifica: `data/maps/PalletTown/text.inc`

El juego tiene el texto de Oak en inglés. Lo reemplazamos por Emilio en español. Los textos usan `\n` para salto dentro del cuadro y `\p` para nueva página (avanzar con A). `$` termina el string.

- [ ] **Abrir text.inc**

  ```bash
  nano /home/zg1000/pokefirered/data/maps/PalletTown/text.inc
  ```

- [ ] **Cambiar el texto de aviso de hierba**

  Líneas de `PalletTown_Text_OakDontGoOut` y `PalletTown_Text_OakGrassUnsafeNeedMon`:

  ```
  PalletTown_Text_OakDontGoOut::
      .string "EMILIO: ¡Álex, espera!\n"
      .string "¡No salgas por ahí!$"
  
  PalletTown_Text_OakGrassUnsafeNeedMon::
      .string "EMILIO: Llevan años destrozando\n"
      .string "el barrio. Ya es suficiente.\p"
      .string "Pero para organizarse hay\n"
      .string "que ir preparado.\p"
      .string "Toma, llévate esto.$"
  ```

  Límite de caracteres por línea: ~35 caracteres antes del `\n` para que no se corte en pantalla.

- [ ] **Compilar y verificar**

  ```bash
  bash /home/zg1000/pokefirered/build-and-copy.sh
  ```
  
  En mGBA: intentar salir del mapa por la hierba sin Pokémon. Debe aparecer Emilio con el texto en español.

- [ ] **Commit**

  ```bash
  cd /home/zg1000/pokefirered
  git add data/maps/PalletTown/text.inc
  git commit -m "text: translate Oak/Emilio dialogue to Spanish"
  ```

---

## Task 5: Verificar que la hierba alta lanza batallas

Esta tarea solo verifica — no requiere modificar código si el mapa se diseñó correctamente en Task 3.

- [ ] **Conseguir un Pokémon**

  En mGBA: iniciar una partida nueva, recibir el Pokémon inicial de Emilio (proceso normal del juego), salir al overworld.

- [ ] **Pisar la hierba alta**

  Caminar hacia la zona de hierba alta pintada en Task 3.
  
  Esperado: aparece la pantalla de batalla con un Pokémon salvaje de nivel bajo.

- [ ] **Si NO aparece batalla: verificar tile behaviours**

  En Porymap, seleccionar un tile de hierba alta del mapa → ver en el panel inferior qué behaviour tiene. Debe ser `MB_TALL_GRASS` (o `MB_LONG_GRASS`). Si tiene otro behaviour, reemplazar los tiles usando la paleta correcta.

  Recompilar tras cualquier cambio.

---

## Task 6: Importar el sprite del protagonista

**Files:**
- Modifica: `graphics/object_events/pics/people/red_normal.png`

El sprite del protagonista en el overworld es `red_normal.png`. Vamos a reemplazarlo con `player_walk.png` del proyecto Phaser, adaptado al formato GBA.

- [ ] **Verificar dimensiones del sprite original**

  ```bash
  wsl -e bash -c "python3 -c \"from PIL import Image; img=Image.open('/home/zg1000/pokefirered/graphics/object_events/pics/people/red_normal.png'); print(img.size, img.mode)\""
  ```
  
  Anota las dimensiones y el modo. El sprite de FireRed es palette-indexed (modo `P`), fondo transparente = color índice 0.

- [ ] **Copiar el sprite del proyecto Phaser a WSL**

  ```bash
  wsl -e bash -c "cp /mnt/c/Users/Pani/Desktop/pokemon-organization/public/assets/sprites/overworld/player_walk.png /home/zg1000/player_walk_original.png"
  ```

- [ ] **Verificar dimensiones del sprite custom**

  ```bash
  wsl -e bash -c "python3 -c \"from PIL import Image; img=Image.open('/home/zg1000/player_walk_original.png'); print(img.size, img.mode)\""
  ```
  
  El sprite del proyecto Phaser tiene 9 frames en grid 3×3. El decomp espera un formato específico de 4 direcciones. Si las dimensiones no coinciden exactamente con `red_normal.png`, habrá que redimensionar o reorganizar los frames — **esto se verifica en el siguiente paso antes de reemplazar nada**.

- [ ] **Comparar layouts**

  Abrir ambas imágenes para compararlas visualmente:
  - `C:\Users\Pani\Desktop\pokemon-organization\public\assets\sprites\overworld\player_walk.png` (el tuyo)
  - Copiar `red_normal.png` a Windows para verlo: `wsl -e bash -c "cp /home/zg1000/pokefirered/graphics/object_events/pics/people/red_normal.png /mnt/c/Users/Pani/Desktop/red_normal_original.png"`
  
  Si los frames tienen el mismo tamaño y organización (16×32 por frame, grid similar), el reemplazo es directo. Si no, necesitas ajustar el sprite en un editor de pixel art (Aseprite, LibreSprite) para que tenga el mismo layout que `red_normal.png`.

- [ ] **Convertir a paleta indexada y reemplazar**

  Cuando el sprite esté listo con el layout correcto, convertir y reemplazar:
  
  ```bash
  wsl -e bash -c "
  python3 << 'EOF'
  from PIL import Image
  
  # Abre el sprite custom
  img = Image.open('/home/zg1000/player_walk_original.png').convert('RGBA')
  
  # Convierte a paleta indexada de 16 colores (formato GBA)
  img_p = img.convert('P', palette=Image.ADAPTIVE, colors=16)
  
  # Guarda en la ruta del decomp
  img_p.save('/home/zg1000/pokefirered/graphics/object_events/pics/people/red_normal.png')
  print('Guardado correctamente')
  EOF
  "
  ```

- [ ] **Compilar y verificar**

  ```bash
  bash /home/zg1000/pokefirered/build-and-copy.sh
  ```
  
  En mGBA: el personaje que camina por Vallecas debe mostrar el sprite custom. Verificar que las animaciones de caminar en las 4 direcciones se ven correctas.
  
  Si los colores se ven mal (fondo no transparente, colores incorrectos): el orden de la paleta necesita ajuste. El color índice 0 debe ser el color de fondo/transparente. Ajustar en Aseprite o con PIL antes de volver a convertir.

- [ ] **Commit**

  ```bash
  cd /home/zg1000/pokefirered
  git add graphics/object_events/pics/people/red_normal.png
  git commit -m "sprite: replace Red with custom protagonist sprite"
  ```

---

## Verificación final del Hito 1

- [ ] El juego compila sin errores con `bash build-and-copy.sh`
- [ ] Al entrar al mapa aparece el banner "VALLECAS"
- [ ] Emilio tiene diálogo en español
- [ ] La hierba alta lanza batallas con Pokémon salvajes
- [ ] El sprite del protagonista en el overworld es el custom

---

## Notas para el siguiente hito

- La carpeta del mapa sigue llamándose `PalletTown/` en el decomp — no hace falta renombrarla, es un detalle interno invisible en el juego.
- Los textos en GBA usan el charset propio de FireRed. Las tildes (á, é, ñ) pueden no estar disponibles — si un caracter no aparece, hay que usar la versión sin tilde o añadir el glifo al charset (trabajo extra, se decide después).
- El sprite del protagonista puede necesitar ajustes de paleta — esto es normal en el primer intento.
