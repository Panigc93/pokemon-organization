# Pokemon Político — Diseño del juego

**Fecha:** 2026-04-29  
**Estado:** Borrador aprobado  
**Stack:** Phaser.js 3 + TypeScript + Tiled + Vite

---

## Concepto

RPG de exploración y estrategia ambientado en España contemporánea. Mecánicas base de Pokemon (exploración overworld, combate por turnos, captura de criaturas) combinadas con una capa de conquista territorial y gestión organizativa inspirada en Pokemon Conquest y Persona.

El jugador es un militante de una organización socialista que empieza desde cero en Vallecas (Madrid) y debe hacer crecer la organización frente a antagonistas activos: ultraderecha, policía, gobierno y poderes económicos.

El juego no es parodia. Trata la política de izquierdas con la misma seriedad narrativa que un RPG trata su lore.

---

## Protagonista

Personaje predefinido con trasfondo propio: joven de Vallecas, familia obrera, historia personal vinculada a la organización (se revela durante el juego). Narrativa intensa y personal.

**Customización al inicio:**
- Nombre y aspecto visual
- **Perfil de origen** (afecta stats iniciales y primer militante disponible):
  - Sindicalista — bonus en batallas en zonas industriales, acceso a HQ sindical desde el inicio
  - Estudiante activista — mayor velocidad de reclutamiento en universidades
  - Periodista — fog of war reducido sobre otras facciones
  - Abogado laboralista — militants detenidos se liberan más rápido

---

## Tres capas de juego

### 1. Exploración (overworld Pokemon clásico)

Mapa de España dividido en regiones. Las ciudades grandes se dividen en barrios que funcionan como ciudades pequeñas independientes.

**Madrid:**
- Vallecas (zona inicial)
- Lavapiés
- Carabanchel
- Hortaleza

Cada barrio/ciudad tiene:
- Pokemon salvajes en zonas urbanas, periféricas, industriales y naturales
- Entrenadores antagonistas (policía, ultraderecha, lobbistas)
- Espacios especiales (ver sección Espacios)
- NPCs reclutables con quests propias
- Zonas bloqueadas según control de territorio

### 2. Combate (Pokemon por turnos clásico)

Sistema de batalla Pokemon estándar sin modificaciones de mecánica.

**Adición: Militantes como generales (estilo Pokemon Conquest)**  
Cada militante reclutado puede asignarse como general activo. Da un bonus pasivo a tu equipo durante la batalla:
- Sindicalista: +10% ataque en zonas industriales
- Abogado: si un Pokemon cae KO en zona con ley anti-protesta activa, no se cuenta como derrota (detención → liberación)
- Periodista: ves los moves del rival antes de que los ejecute
- Activista estudiantil: +15% velocidad de captura en zonas universitarias

**Consecuencias territoriales del combate:**
- Ganar batalla en territorio = acumulas influencia allí
- Perder = puedes perder influencia o control de zona
- Derrota en tu territorio con un Ateneo = el Ateneo queda vulnerable a ataque

**Items de combate:** sin cambios. Poción es poción, Revivir es Revivir.

### 3. Organización (pantalla estratégica)

Pantalla separada accesible desde el menú principal. Dos subpantallas:

**A) Tu organización**
- Mapa visual de territorios bajo tu influencia (verde = fuerte, amarillo = disputado, rojo = en riesgo)
- Lista de militantes: nombre, perfil, estado (disponible / en misión / detenido), bonus pasivo
- Recursos: financiación, material impreso, locales activos
- Nivel de red de comunicación (ver sección Redes)
- Moral interna (afecta rendimiento en batalla; cae con derrotas, sube con victorias y eventos)

**B) Inteligencia de facciones (fog of war)**
Lo que ves depende de tu nivel de red y militantes con perfil periodista.

| Facción | Info visible al inicio | Info con red nivel 2+ |
|---|---|---|
| Gobierno | Leyes activas | Presupuesto seguridad, operativos planeados |
| Policía | Zonas de patrulla | Operativos en curso, detenciones recientes |
| Ultraderecha | Territorios activos | Grupos específicos, líderes, próximos eventos |
| Otras orgs | Presencia general | Militantes clave, alianzas, recursos |

---

## Sistema de Poder

Métrica global visible en la pantalla de org:

```
Poder = (militantes × 1) + (territorios × 5) + (bastiones derrotados × 10) + (nivel_red × 15)
```

Las facciones antagonistas también tienen poder calculado con la misma fórmula.

**Umbrales de respuesta antagonista:**
- Tu poder supera 50 → la policía lanza operativo en tu zona principal
- Tu poder supera 100 → el gobierno aprueba legislación específica contra tu org
- Tu poder supera 200 → la ultraderecha se coordina a nivel nacional
- Tu poder supera el poder del Estado → condición de victoria Contrapoder

---

## Condiciones de victoria

El jugador elige implícitamente su camino según sus acciones. Las tres condiciones pueden coexistir y una partida puede acabar por cualquiera de ellas.

| Camino | Condición | "Elite 4" equivalente |
|---|---|---|
| **Electoral** | Ganar elecciones generales | Presidentes autonómicos → ministros → presidente del gobierno |
| **Contrapoder** | Poder del jugador supera poder total del Estado en el sistema | Conquistar bastiones institucionales: sindicatos mayoritarios, medios, universidades, municipios clave |
| **Confrontación directa** | Derrotar al presidente del gobierno en combate Pokemon | Cadena de batallas contra cargos del gobierno en orden ascendente |

---

## Antagonistas activos

Los antagonistas no esperan — tienen su propia IA estratégica basada en reglas.

**Ultraderecha**
- Intentan expandirse por territorios con baja presencia de izquierdas
- Si controlan un barrio → generan entrenadores nuevos cada X días
- Pueden atacar tus Ateneos directamente (evento de crisis)

**Policía**
- Refuerzan zonas tras incidentes (batalla perdida por ti = más patrullas)
- Pueden detener militantes aleatoriamente en zonas que no controlas
- Operativos especiales si tu poder cruza umbrales

**Gobierno**
- Aprueba leyes que modifican reglas del mundo (ley anti-manifestación → bonus a policía en batallas callejeras)
- Controla medios mainstream → reduce tu capacidad de reclutamiento en zonas sin red alternativa
- Puede congelar tu financiación si superas cierto poder

**Poderes económicos**
- Financian a otras facciones (multiplican su poder)
- Tienen influencia en zonas industriales y de negocios
- Pueden comprar locales que tú necesitas antes de que los consigas

---

## Espacios

Reemplazan y amplían los Centros Pokemon y Tiendas clásicas.

| Espacio | Equivalente | Función |
|---|---|---|
| **Ateneo / Centro Social** | Centro Pokemon | Cura equipo gratis · genera recursos pasivos · puede ser atacado |
| **Imprenta / Librería** | Tienda | Compra panfletos, material, recursos organizativos |
| **Piso franco / Okupa** | Refugio oculto | La policía no puede entrar · puede ser desalojado · genera contactos locales |
| **Sede sindical** | Base de territorio | Controlarla = territorio tuyo · genera militantes reclutables con el tiempo |
| **Comisaría / Juzgado** | Zona hostil | Militantes detenidos acaban aquí · misión para liberarlos · infiltración posible |
| **Asamblea de barrio** | Evento periódico | Ocurre cada X días · asistir = reclutamiento masivo posible · no ir = otro grupo gana influencia |

---

## Recursos organizativos

Gestionados desde la pantalla de org, no desde el inventario de combate.

- **Panfletos** — aumentan probabilidad de reclutamiento en una zona durante X días
- **Financiación** — moneda org (colectas, cuotas, crowdfunding en el juego)
- **Material de documentación** — reduce represión policial en zona (los filmas)
- **Radio libre / fanzines** — controlan narrativa en territorio, contrarrestan propaganda del gobierno
- **Material de autodefensa** — bonus en batallas callejeras contra ultraderecha

---

## Red de comunicación

Infraestructura que construyes progresivamente durante la partida.

Un **turno de org** equivale a un día en el juego. Cada día puedes ejecutar un número limitado de acciones estratégicas (reclutar, asignar militante, lanzar campaña de panfletos, etc.) determinado por tu nivel de red.

| Nivel | Nombre | Efecto |
|---|---|---|
| 0 | Boca a boca | 1 acción de org por día · solo tu zona local |
| 1 | Radio libre | Alertas en tu región · 2 acciones de org por día |
| 2 | Red cifrada | Coordinar 2 territorios simultáneamente · fog of war reducido · 3 acciones por día |
| 3 | Red internacional | Alianzas con orgs europeas · acceso a recursos externos · misiones internacionales · 4 acciones por día |

La policía puede intentar infiltrar o cortar tu red — evento de crisis detectado mediante misión de contraespionaje.

---

## Sistemas procedurales (sin API externa)

Toda la variedad del juego se genera mediante sistemas deterministas.

**Diálogos NPC** — árboles de diálogo con variables de contexto:
```
"[nombre_npc] de [zona] (perfil: [sindicalista/estudiante/vecino]): 
 [frase_base_perfil] + [modificador_evento_activo] + [modificador_poder_jugador]"
```

**Eventos de noticias** — plantillas con combinación de variables:
```
"[facción] [acción] en [región] — consecuencia: [efecto_en_mapa]"
Ejemplo: "Gobierno aprueba ley anti-huelga en Cataluña — policía reforzada en 3 ciudades"
```

**Backstories de militantes** — generación combinatoria al reclutar:
- Pool de nombres, orígenes, motivaciones, historias previas
- Miles de combinaciones únicas por partida

**Comportamiento antagonista** — IA basada en reglas con umbrales:
- Si `poder_jugador > X` → facción escala respuesta
- Si `territorio_perdido` → facción expande hacia zonas adyacentes
- Si `Ateneo_atacado` → evento de crisis en pantalla de org

---

## Stack técnico

| Componente | Tecnología |
|---|---|
| Motor de juego | Phaser.js 3 |
| Lenguaje | TypeScript |
| Editor de mapas | Tiled |
| Bundler / dev server | Vite |
| Sin dependencias de API externa en runtime | — |

---

## Punto de inicio

**Vallecas, Madrid.** Zona tutorial natural: barrio obrero con fuerte tradición organizativa, espacios accesibles, antagonistas presentes pero manejables. La "República Independiente de Vallecas" como primera zona bajo tu influencia.

El juego arranca con un evento narrativo personal que introduce al protagonista y explica por qué se une a la org — antes de que el jugador tome el control.
