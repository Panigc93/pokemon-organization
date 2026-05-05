# Pokémon Político — Diseño del Mundo

## La Historia

**El jugador** es Álex (nombre customizable), joven organizador de Vallecas que lleva años viendo cómo su barrio y el resto de España se pudre bajo la corrupción, el enchufismo y el poder del Establishment.

Un día, el viejo militante **Emilio** (equivalente al Profesor Oak) le encomienda una misión: recorrer España entera, organizar la resistencia en cada ciudad, derrotar a los caciques locales y sus líderes regionales — y finalmente enfrentarse a **La Cúpula del Régimen** en Madrid, el corazón del poder.

**El rival** es Marcos, hijo de un político de Salamanca que también quiere cambiar las cosas pero por la vía institucional. Os cruzaréis en cada ciudad, a veces ayudando, a veces compitiendo.

**El enemigo** es el **Partido del Statu Quo (PSQ)** — una red de caciques, lobbistas, banqueros y políticos corruptos con tentáculos en cada rincón de España.

---

## Mapa General de España

```
                                        [BILBAO]──[DONOSTIA]
                                           │           │
[SANTIAGO]──────────────────────────[PAMPLONA/IRUÑA]  │
    │                                      │           │
    └──────[A CORUÑA]                   [ZARAGOZA]─────┘
                                           │      \
                                     [BARCELONA]  [BALEARES]
                                           │       (ferry/vuelo)
              [BURGOS]──────────────[ZARAGOZA]
                  │
         [VALLECAS/MADRID]──────────[VALENCIA]──[MURCIA]
                  │                                 │
               [SEVILLA]                        [MÁLAGA]
                  │                                 │
             [SEVILLA]──────────────────────[GRANADA]
                  │
               [CÁDIZ]
                  │
            [CANARIAS]  (zona final opcional)
```

### Mapa visual geográfico

```
╔══════════════════════════════════════════════════════════════╗
║                                                              ║
║  [SANTIAGO]        [BILBAO]─Ruta Cantábrica─[DONOSTIA]       ║
║       \   Ruta Atlántica  |      /                           ║
║    [A CORUÑA]        [PAMPLONA/IRUÑA]                        ║
║                      N-1  |  N-2                             ║
║        [BURGOS]──N-1──[ZARAGOZA]──N-2──[BARCELONA]           ║
║            |               |                                 ║
║           N-1             N-2                                ║
║            |               |                                 ║
║         [MADRID]──N-3──[VALENCIA]──Autopista Med.──[MURCIA]  ║
║            |  \               \                      |       ║
║           AVE  Autopista Sur   ferry            Autopista Med║
║            |         \                               |       ║
║         [SEVILLA]  [GRANADA]──────────────────[MÁLAGA]       ║
║            |                                              ║
║         [CÁDIZ]                    ~~ [BALEARES] ~~          ║
║                                    (ferry desde Valencia/BCN) ║
║                       ~~ [CANARIAS] ~~                       ║
╚══════════════════════════════════════════════════════════════╝
```

### Rutas de España

| Ruta | Conecta | Nivel | Tipo |
|------|---------|-------|------|
| **N-1 Norte** | Madrid ↔ Burgos ↔ Bilbao | 10–22 | Meseta castellana, ventas, puestos de control PSQ |
| **N-2 Noreste** | Madrid ↔ Zaragoza ↔ Barcelona (bifurca a Pamplona) | 12–25 | Campos, polígonos, peajes |
| **N-3 Este** | Madrid ↔ Valencia | 13–23 | Huerta, camino naranja, contraband en Cuenca |
| **AVE Sur** | Madrid ↔ Sevilla (directa, solo con pase AVE) | — | Tren rápido, sin encuentros, solo NPCs de vagón |
| **Autopista Mediterránea** | Valencia ↔ Murcia ↔ Málaga ↔ Granada | 15–28 | Costa, chiringuitos, zonas de construcción ilegal |
| **Autopista Sur** | Sevilla ↔ Granada ↔ Málaga | 14–22 | Olivares, latifundios, braceros |
| **Ruta Atlántica** | Santiago ↔ A Coruña | 18–25 | Costa gallega, mariscos, niebla siempre |
| **Ruta Cantábrica** | Bilbao ↔ Donostia ↔ Pamplona | 20–30 | Costa vasca, autopistas de peaje privatizadas |
| **Ruta Ebro** | Zaragoza ↔ Pamplona (norte) | 22–28 | Ribera del Ebro, regadíos, tranquilidad aparente |

*Las rutas con encuentros tienen hierba alta / zonas industriales / solares. Las rutas AVE/Ferry no tienen encuentros pero sí eventos de NPC.*

---

## Estructura del Juego

### Inicio: Vallecas (Madrid)
El jugador empieza en Vallecas. Aquí es el tutorial, consigues tu primer Pokémon de mano de Emilio, y derrotas al Cacique Local. Madrid completo está disponible desde el principio pero los barrios del poder (Congreso, Moncloa, Palacio Real) están bloqueados hasta el final.

### El Viaje por España
Tras completar Vallecas, Emilio te dice que el PSQ opera en toda España. Tienes que organizar la resistencia ciudad a ciudad. El orden es libre en buena parte, aunque hay ciudades que requieren cierto número de insignias para entrar.

### El Final: La Cúpula en Madrid
Al conseguir las 8 Insignias Regionales, el paso a Moncloa se abre. Allí está La Cúpula (Elite Four). Al derrotarlos, el Palacio Real desbloquea al Campeón Final.

---

## Las 8 Insignias Regionales

| # | Ciudad | Jefe | Tema político | Insignia |
|---|--------|------|---------------|---------|
| 1 | Vallecas | El Cacique de Barrio | Clientelismo local | Insignia Asfalto |
| 2 | Sevilla | El Latifundista | Latifundismo y paro andaluz | Insignia Aceituna |
| 3 | Valencia | El Urbanizador | Especulación costera, corrupción PP | Insignia Paella |
| 4 | Bilbao | El Industrial Reconvertido | Reconversión, desindustrialización | Insignia Acero |
| 5 | Barcelona | El Especulador Turístico | Turismofobia, gentrificación, pisos turísticos | Insignia Sardana |
| 6 | Santiago | El Cacique Gallego | Caciquismo tradicional, pesca, emigración | Insignia Pulpo |
| 7 | Zaragoza | El Intermediario | Corrupción de paso, lobbies regionales | Insignia Baturra |
| 8 | Pamplona | El Conservador Foral | Privilegios forales, derechas duras | Insignia Encierro |

---

## La Cúpula Nacional (Elite Four, en Moncloa)

| # | Nombre | Representación |
|---|--------|---------------|
| 1 | **El Director de Medios** | Controla la narrativa y la prensa |
| 2 | **El Banquero** | Controla la economía y la deuda |
| 3 | **La Jueza** | Controla la justicia y la impunidad |
| 4 | **El General** | Controla la fuerza y el miedo |

## El Campeón

**El Presidente Eterno** — en el Palacio Real de Madrid. Lleva décadas al mando del PSQ. Equipo de 6 Pokémon de nivel 65-70, el más fuerte del juego.

---

## Transporte entre Ciudades

El viaje entre ciudades funciona con diferentes medios según el nivel del jugador:

| Medio | Cómo se desbloquea | Ciudades conectadas |
|-------|-------------------|---------------------|
| **Bus interurbano** | Desde el inicio | Ciudades cercanas |
| **AVE** | Tras conseguir 2 insignias | Madrid ↔ Barcelona, Madrid ↔ Sevilla |
| **Ferry** | Tras conseguir 3 insignias | Valencia/Barcelona ↔ Baleares (Palma, Ibiza) |
| **Vuelo** | Tras conseguir 5 insignias | Canarias, Baleares, cualquier ciudad |
| **Bono-Metro** | Consiguiéndolo en Sol | Viaje rápido dentro de Madrid |

Las estaciones de AVE / aeropuertos son mapas pequeños con sus propios NPCs, tiendas y a veces eventos especiales.

---

## MADRID — Detalle Completo

Madrid es la ciudad más grande del juego, dividida en barrios. Es tanto el inicio (Vallecas) como el final (Palacio Real).

### Mapa de Madrid

```
                    [PALACIO REAL]
                          │
            [MONCLOA]─────┴─────[CONGRESO]
                │                     │
         Ruta Paseo          Ruta Institucional
                │                     │
             [RETIRO]──Ruta Prado──[SOL] ← hub
                │                  │     │
         Ruta Sur-Oeste      Ruta Sur  Ruta Este
                │                  │     │
         [CARABANCHEL]─────────────┘   [VALLECAS] ← INICIO
              (izq)                      (derecha)
```

**Rutas de Madrid:**
| Ruta | Conecta | Tipo |
|------|---------|------|
| Ruta Este | Vallecas ↔ Sol | Calle urbana |
| Ruta Sur | Carabanchel ↔ Sol | Avenida sur |
| Ruta Sur-Oeste | Carabanchel ↔ Retiro | Camino parque |
| Ruta Prado | Sol ↔ Retiro | Paseo del Prado |
| Ruta Institucional | Sol ↔ Congreso | Calle corta, muy hostil |
| Ruta Paseo | Retiro ↔ Moncloa | Paseo arbolado |

**Rutas:**
- Vallecas → Sol (norte, ruta principal)
- Sol → Carabanchel (sur, zona opcional de grinding)
- Sol → El Retiro (este, dungeon natural)
- Sol → Congreso (noreste, ruta institucional)
- El Retiro → Moncloa (norte, ruta alternativa al poder)
- Moncloa + Congreso → Palacio Real (requiere haber pasado por ambos)

### Zonas de Madrid y su función

| Zona | Tipo | Función |
|------|------|---------|
| **Vallecas** | Inicio / Insignia 1 | Tutorial, primer jefe, hogar del jugador |
| **Carabanchel** | Zona opcional | Sur de Vallecas, grinding, jefe secundario, conecta con rutas a otras ciudades |
| **Sol** | Hub neurálgico | Nodo de viajes a España, manifestaciones, eventos en tiempo real, tiendas, Km 0 |
| **El Retiro** | Dungeon | Zona natural, Pokémon de agua, boss opcional, ruta alternativa a Moncloa |
| **Moncloa** | Barrio enemigo | Zona PSQ, patrullas hostiles, jefe obligatorio para Palacio Real |
| **Congreso** | Elite Four | Las 4 salas de La Cúpula Nacional |
| **Palacio Real** | Final | El Campeón: El Presidente Eterno |

---

### VALLECAS
**Tema:** Barrio obrero, comunidad, el hogar del jugador  
**Niveles:** 2–8

```
  [N]→ Carabanchel
  ┌──────────────────────────────────────────────────┐
  │  . . . . . [MERCADO VALLECAS] . . . [CASAS] . .  │
  │  . . [CASA DEL PUEBLO] . . . . . . . . . . . .  │
  │  . . . . . . . . . . . . . . [CASAS] . . . . .  │
  │  . [ESTADIO DEL RAYO ████████████] . . . . . .  │
  │  . . . . . . . . . . [PLAZA DEL BARRIO] . . . .  │
  │  . . [CASAS] . . . . . . . . [CASAS] . . . . .  │
  │  * * * * * . . . . . . . . . . . . . . . . . .  │
  │  * * * * * . . . . [EMILIO] . . . . . . . P . .  │
  │  * * [PARQUE] . . . . . . . . . . . . . . . . .  │
  └──────────────────────────────────────────────────┘
  [S]→ Ruta 1 (bloqueada por valla policial)

  P = Inicio jugador | * = hierba alta | ████ = edificio grande
```

**Edificios custom:**
- Estadio del Rayo Vallecano (10×8 tiles)
- Casa del Pueblo / Centro de Militantes (6×4)
- Mercado de Vallecas (5×3)
- Casa del jugador (2×2)

**Eventos principales:**
1. Emilio te da tu primer Pokémon y explica el sistema
2. Exploras el barrio, combates con vecinos (tutorial)
3. El Cacique se ha apropiado del Estadio del Rayo
4. Entras al Estadio → primer combate de jefe
5. Victoria → Insignia Asfalto, se abre Carabanchel

---

### SOL (Hub neurálgico)
**Tema:** El corazón de Madrid, manifestaciones permanentes, Km 0  
**Niveles:** 16–24  
**Conexiones:** Norte → Moncloa | Sur → Carabanchel | Este → El Retiro | Salida AVE/Bus → toda España

```
  [N]→ Moncloa
  ┌──────────────────────────────────────────────────┐
  │  . . [EDIFICIOS SOL] [RELOJ████] [ED.SOL] . . .  │
  │  . . . . . . . . . . . . . . . . . . . . . . .  │
  │  . . . . . [GRAN PLAZA ABIERTA] . . . . . . . .  │
  │  . . . . . [OSO Y MADROÑO - KM 0] . . . . . . .  │
  │  . [METRO/AVE] . . . [ATENEO] . . [IMPRENTA] . .  │
  └──────────────────────────────────────────────────┘
  [E]→ El Retiro     [S]→ Carabanchel
```

**Dinámicas especiales de Sol:**
- Manifestación permanente de Pokémon salvajes en la plaza (hierba especial de adoquines)
- El Km 0 = punto de viaje rápido a toda España (se activa al llegar)
- Eventos en tiempo real: el gobierno puede lanzar una ley y en Sol aparecen patrullas extra ese día
- Asamblea de Barrio periódica — si vas cuando ocurre, reclutamiento masivo posible

**Edificios:** Reloj de Sol (4×6), Oso y Madroño/Km 0 (landmark pequeño), Ateneo (Centro Social/PC), Imprenta, Estación de Metro/AVE

---

### EL RETIRO (Dungeon)
**Tema:** Gran parque, naturaleza en la ciudad, zona de transición  
**Niveles:** 20–28

```
  ┌──────────────────────────────────────────────────┐
  │  [PUERTA DE ALCALÁ ███] . . . . . . . . . . . .  │
  │  * * * * [PASEOS] * * * [ROSALEDA] * * * * * .  │
  │  * * * * * * * [ESTANQUE/LAGO] * * * * * * * *  │
  │  * * * [BARCAS] . . . [PALACIO CRISTAL ████] *  │
  │  * * * * * * * * * * * * * * * * * * * * * * *  │
  └──────────────────────────────────────────────────┘
  [W]→ Sol     [N]→ Moncloa
```

**Pokémon:** Zona de agua en el estanque, hierba alta en todo el parque  
**Boss opcional:** Palacio de Cristal — jefe guardián del parque antes de Moncloa  
**Edificios custom:** Puerta de Alcalá (4×5), Palacio de Cristal (8×6)

---

### MONCLOA (Barrio enemigo)
**Tema:** Zona controlada por el PSQ, patrullas, acceso al poder  
**Niveles:** 30–38

```
  [N]→ Congreso (bloqueado hasta derrotar aquí)
  ┌──────────────────────────────────────────────────┐
  │  [PALACIO MONCLOA ████████] . . . [FARO ██] . .  │
  │  . . . . . . . . . . . . . . . . . . . . . . .  │
  │  . [PATRULLAS PSQ] . . . [PATRULLAS PSQ] . . .  │
  │  . . . . . [SEDE PSQ REGIONAL] . . . . . . . .  │
  │  * * [C.UNIVERSITARIA] * * . . . . . . . . . .  │
  └──────────────────────────────────────────────────┘
  [S]→ El Retiro
```

**Nota:** Moncloa está llena de entrenadores hostiles del PSQ desde el principio. Necesitas derrotar al jefe de Moncloa para desbloquear el paso al Congreso.  
**Edificios custom:** Palacio de La Moncloa (12×8), Faro de Moncloa (3×10)

---

### CONGRESO + PALACIO REAL (Final)
**Tema:** El poder absoluto, la victoria final  
**Niveles:** 38–55

```
  ┌──────────────────────────────────────────────────┐
  │  [PALACIO REAL ████████████████] . . . . . . .  │
  │  . . . [CATEDRAL ALMUDENA ████████] . . . . . .  │
  │  . . . [PLAZA DE ORIENTE] . . . . . . . . . . .  │
  │  ════════════════════════════════════════════════ │
  │  [CONGRESO DIPUTADOS ████████] [BANCO ESPAÑA ██] │
  │  . . . . [SALA 1] [SALA 2] [SALA 3] [SALA 4] .  │
  │  . . . . . . . . . . . . . . . . . . . . . . .  │
  └──────────────────────────────────────────────────┘
```

**Congreso:** 4 salas consecutivas, una por miembro de La Cúpula  
**Palacio Real:** acceso solo tras derrotar La Cúpula, el Campeón espera dentro  
**Edificios custom:** Congreso (12×8), Palacio Real (16×12), Catedral Almudena (10×8), Banco de España (8×6)

---

## SEVILLA — Detalle

**Tema:** Latifundismo, paro estructural, corridas de toros como metáfora del poder  
**Niveles:** 12–20  
**Insignia:** Insignia Aceituna

```
  ┌──────────────────────────────────────────────────┐
  │  [GIRALDA ██] . . . [ALCÁZAR ████████] . . . .  │
  │  . . . . . . [PLAZA DEL TRIUNFO] . . . . . . .  │
  │  . . . . [BARRIO SANTA CRUZ] . * * * * * . . .  │
  │  . [CASA LATIFUNDISTA] . . . . . . . . . . . .  │
  │  . . . . . . . [TRIANA] . . . . . . . . . . . .  │
  │  . . [ESTADIO RAMÓN SÁNCHEZ PIZJUÁN ████████] .  │
  └──────────────────────────────────────────────────┘
  [Conexión AVE → Madrid]  [Bus → Cádiz, Granada, Málaga]
```

**Edificios custom:**
- La Giralda (3×10 — torre alta)
- Real Alcázar (10×8)
- Estadio Ramón Sánchez Pizjuán (12×8)
- Casa del Latifundista (6×5 — sede del jefe)

**Jefe:** El Latifundista — un terrateniente andaluz que lleva décadas controlando el empleo y el voto del campo.

**Evento especial:** En Triana hay una comunidad organizada que te ayuda si traes 3 objetos que consigues por la zona.

---

## VALENCIA — Detalle

**Tema:** Especulación costera, corrupción urbanística, Terra Mítica, Las Vegas valenciana  
**Niveles:** 15–23  
**Insignia:** Insignia Paella

```
  ┌──────────────────────────────────────────────────┐
  │  [CIUDAD DE LAS ARTES ████████████] . . . . . .  │
  │  . . . . . . . . . . . . . . . . . . . . . . . .  │
  │  [MERCADO CENTRAL ████] . [AYUNTAMIENTO ████] .  │
  │  . . . . [CALLE COLÓN] . . . . . . . . . . . . .  │
  │  * * [PLAYA] * * . . . [APARTAMENTOS ILEGALES]  │
  │  . . . . . . . . [SEDE URBANIZADOR] . . . . . .  │
  └──────────────────────────────────────────────────┘
  [Conexión AVE → Madrid] [Bus → Murcia, Barcelona]
```

**Edificios custom:**
- Ciudad de las Artes y las Ciencias (14×8 — edificio icónico)
- Mercado Central (6×4)
- Playa con chiringuitos (zona de hierba=arena)

**Jefe:** El Urbanizador — tiene conexiones con todos los grandes fondos de inversión.

---

## BILBAO — Detalle

**Tema:** Reconversión industrial, desindustrialización, transformación urbana  
**Niveles:** 22–30  
**Insignia:** Insignia Acero

```
  ┌──────────────────────────────────────────────────┐
  │  [GUGGENHEIM ████████] . . . . . . . . . . . . .  │
  │  . . . . . . [RÍA DEL NERVIÓN ~~~~~] . . . . . .  │
  │  . . [MERCADO DE LA RIBERA ████] . . . . . . . .  │
  │  . [FÁBRICAS ABANDONADAS] * * * * * . . . . . .  │
  │  . . . . . . . . . . . . [SEDE INDUSTRIAL] . . .  │
  └──────────────────────────────────────────────────┘
  [Conexión → Donostia, Pamplona, Madrid (AVE)]
```

**Edificios custom:**
- Museo Guggenheim (10×6 — forma irregular icónica)
- Mercado de la Ribera (8×5)
- Fábricas abandonadas (zona dungeon)

**Jefe:** El Industrial Reconvertido — antiguo dueño de astilleros que se convirtió en especulador inmobiliario.

---

## BARCELONA — Detalle

**Tema:** Turismo masivo, gentrificación extrema, independentismo como telón de fondo  
**Niveles:** 25–33  
**Insignia:** Insignia Sardana

```
  ┌──────────────────────────────────────────────────┐
  │  [SAGRADA FAMILIA ████████] . . . . . . . . . .  │
  │  . . . . . . . [GRÀCIA - barrio] . . . . . . . .  │
  │  [LAS RAMBLAS ═══════════════] . . . . . . . . .  │
  │  . [BARCELONETA * * * PLAYA] . . [AIRBNB BLOCK]  │
  │  . . . . . . [BARRIO GÓTICO] . . . . . . . . . .  │
  │  . [CAMP NOU ████████████████] . . . . . . . . .  │
  └──────────────────────────────────────────────────┘
  [Conexión AVE → Madrid, Zaragoza] [Bus → Girona, Tarragona]
```

**Edificios custom:**
- Sagrada Família (8×12 — la más alta del juego, en construcción forever)
- Camp Nou (14×10)
- Las Ramblas (avenida larga, zona comercial/encuentros)

**Jefe:** El Especulador Turístico — controla la mitad de los pisos turísticos de la ciudad, expulsa familias.

**Evento especial:** El barrio de Gràcia tiene una asamblea vecinal organizada que te da la mejor información sobre el jefe si completas su quest.

---

## SANTIAGO DE COMPOSTELA — Detalle

**Tema:** Caciquismo tradicional gallego, pesca, emigración  
**Niveles:** 20–28  
**Insignia:** Insignia Pulpo

```
  ┌──────────────────────────────────────────────────┐
  │  [CATEDRAL ████████████] . . . . . . . . . . . .  │
  │  . [PRAZA DO OBRADOIRO - gran plaza] . . . . . .  │
  │  . . . [ZONA HISTÓRICA] . . . . . . . . . . . .  │
  │  * * [MONTE PEDROSO] * * * * . . . . . . . . . .  │
  │  . . . . . [MERCADO ABASTOS] . [SEDE CACIQUE] .  │
  └──────────────────────────────────────────────────┘
  [Conexión → A Coruña, bus → Vigo, tren → Madrid]
```

**Edificios custom:**
- Catedral de Santiago (12×10 — con las dos torres)
- Mercado de Abastos (7×5)
- Monte Pedroso (zona natural con hierba alta)

**Jefe:** El Cacique Gallego — lleva 40 años controlando la región con redes clientelares.

---

## ZARAGOZA — Detalle

**Tema:** Ciudad de paso, corrupción de intermediarios, exposición universal fantasma  
**Niveles:** 18–26  
**Insignia:** Insignia Baturra

```
  ┌──────────────────────────────────────────────────┐
  │  [BASÍLICA DEL PILAR ████████████] . . . . . . .  │
  │  . . . [RÍO EBRO ~~~~~] . . . . . . . . . . . .  │
  │  . [EXPO ZARAGOZA - ruinas] * * * . . . . . . .  │
  │  . . . . . [CASCO HISTÓRICO] . . . . . . . . . .  │
  │  . . . . . [SEDE INTERMEDIARIO] . . . . . . . . .  │
  └──────────────────────────────────────────────────┘
  [Hub de conexiones: Barcelona, Madrid, Bilbao, Pamplona]
```

**Edificios custom:**
- Basílica del Pilar (12×8 — con sus torres)
- Ruinas de la Expo (zona dungeon)

**Jefe:** El Intermediario — un político que vive de los favores entre administraciones.

---

## PAMPLONA/IRUÑA — Detalle

**Tema:** Conservadurismo foral, derechas duras, privilegios históricos  
**Niveles:** 24–32  
**Insignia:** Insignia Encierro

```
  ┌──────────────────────────────────────────────────┐
  │  [CIUDADELA ████████] . . . . . . . . . . . . .  │
  │  . [CALLE ESTAFETA ═══════] . . . . . . . . . .  │
  │  . . . [PLAZA DEL CASTILLO] . . . . . . . . . .  │
  │  * * [PARQUE DE LA TACONERA] * * . . . . . . . .  │
  │  . . . . [AYUNTAMIENTO ████] . [SEDE FORAL] . .  │
  └──────────────────────────────────────────────────┘
  [Conexión → Bilbao, Donostia, Zaragoza]
```

**Edificios custom:**
- La Ciudadela (10×8)
- Ayuntamiento de Pamplona (6×5)
- Calle Estafeta (zona larga tipo Gran Vía)

**Jefe:** El Conservador Foral — defiende privilegios medievales con dinero público.

---

## BURGOS — Ciudad secundaria

**Tema:** Historia franquista, conservadurismo de Castilla, frío y oligarquía rural  
**Función:** Ciudad secundaria en la ruta Madrid-Bilbao. No da insignia pero tiene un jefe opcional y es paso obligado hacia el norte. El Valle de los Caídos / Cuelgamuros está cerca — hay un evento especial ahí.

**Conexiones:** Sur → Madrid | Norte → Bilbao | Este → Zaragoza/Pamplona

**Edificios custom:** Catedral de Burgos (10×10, gótica imponente), Castillo de Burgos (8×6), Monumento a Franco (pequeño pero evento especial de derribo)

**Jefe opcional:** El Heredero — nieto de un general franquista que sigue controlando la tierra y el ayuntamiento.

**Evento especial:** En las afueras hay un mapa del Valle de los Caídos. Puedes entrar como dungeon y hay un boss simbólico dentro. Al derrotarlo se activa un evento nacional que sube la moral de tu org en toda España.

---

## DONOSTIA/SAN SEBASTIÁN — Ciudad secundaria

**Tema:** Historia del conflicto vasco, gastronomía como símbolo de clase  
**Función:** Ciudad secundaria (no da insignia), pero tiene un jefe opcional poderoso y el mejor mercado de objetos del juego.

**Edificios custom:** Parte Vieja, Playa de La Concha (zona de agua extensa), Palacio Miramar

---

## GRANADA — Ciudad secundaria

**Tema:** Turismo masivo, gentrificación del Albaicín, contraste riqueza-pobreza  
**Función:** Ciudad secundaria, dungeon en la Alhambra

**Edificios custom:** Alhambra (dungeon complejo, 16×14 tiles), El Albaicín (zona de casas), Sierra Nevada al fondo

---

## CÁDIZ — Ciudad secundaria

**Tema:** Historia de contrabando, zona franca, carnaval como resistencia  
**Función:** Ciudad secundaria con eventos especiales del Carnaval (una vez al año en el juego = cada vez que visitas)

**Edificios custom:** Catedral de Cádiz (sobre el mar), Playa de La Caleta, Castillo de Santa Catalina

---

## BALEARES — Zona Secundaria

**Tema:** Especulación turística máxima, pisos de lujo, el Mediterráneo como negocio  
**Función:** Zona secundaria accesible por vuelo o ferry desde Valencia/Barcelona. No da insignia pero tiene un jefe opcional muy poderoso y objetos únicos de mar.

Dos islas jugables:
- **Mallorca (Palma):** La ciudad más grande, con el Castillo de Bellver como dungeon y la Catedral de Palma como landmark. Zona de pisos turísticos extrema — Pokémon de nivel alto.
- **Ibiza:** Mapa pequeño y especial. El boss opcional es **El Magnate** — un multimillonario que no ha pagado impuestos en 20 años.

**Edificios custom:** Catedral de Palma (10×8), Castillo de Bellver (8×8, circular), Puerto de Ibiza (zona marina)

---

## CANARIAS — Zona Final Opcional

**Tema:** Turismo masivo extremo, migración, paraíso fiscal  
**Función:** Zona bonus de postgame, niveles muy altos (55–65), objetos únicos

**Acceso:** Solo por vuelo (desde Barajas o cualquier aeropuerto)

Dos islas jugables:
- **Tenerife:** Teide como dungeon final, con el boss más difícil del juego (opcional)
- **Gran Canaria:** Las Palmas, zona de comercio y el mejor postgame

---

## Edificios Custom — Lista Completa para el Artista

| Edificio | Ciudad | Tamaño (tiles) | Prioridad |
|----------|--------|----------------|-----------|
| Estadio del Rayo Vallecano | Vallecas | 10×8 | ALTA |
| Palacio Real | Madrid | 16×12 | ALTA |
| Catedral Almudena | Madrid | 10×8 | ALTA |
| Santiago Bernabéu | Salamanca | 14×10 | ALTA |
| Fuente de Cibeles | Sol/Madrid | 4×4 | ALTA |
| Congreso de los Diputados | Congreso | 12×8 | ALTA |
| Sagrada Família | Barcelona | 8×12 | ALTA |
| Camp Nou | Barcelona | 14×10 | ALTA |
| Guggenheim | Bilbao | 10×6 | ALTA |
| Catedral de Santiago | Santiago | 12×10 | ALTA |
| Basílica del Pilar | Zaragoza | 12×8 | ALTA |
| La Giralda | Sevilla | 3×10 | ALTA |
| Real Alcázar | Sevilla | 10×8 | MEDIA |
| Ciudad de las Artes (Valencia) | Valencia | 14×8 | MEDIA |
| Faro de Moncloa | Moncloa | 3×10 | MEDIA |
| Alhambra | Granada | 16×14 | MEDIA |
| Ciudadela de Pamplona | Pamplona | 10×8 | MEDIA |
| Edificio Metrópolis | Gran Vía | 6×8 | MEDIA |
| Palacio de Cristal del Retiro | El Retiro | 8×6 | MEDIA |
| Estadio R.S. Pizjuán | Sevilla | 12×8 | BAJA |
| Terminal T4 Barajas | Barajas | 14×6 | BAJA |
| Puerta de Alcalá | El Retiro | 4×5 | BAJA |
| Catedral de Palma | Mallorca/Baleares | 10×8 | MEDIA |
| Castillo de Bellver | Mallorca/Baleares | 8×8 | MEDIA |
| Puerto de Ibiza | Ibiza/Baleares | 6×4 | BAJA |
| El Teide | Canarias | 6×14 | BAJA |

---

## Condiciones de Victoria — Las Tres Vías

El juego tiene **tres formas distintas de ganar**, y el jugador elige su camino. No son excluyentes — puedes mezclarlas — pero cada una tiene sus propios requisitos y su propio final narrativo.

---

### VÍA 1 — El Combate (la vía clásica Pokémon)

**Cómo ganar:** Derrotar los 8 jefes regionales, La Cúpula en Moncloa (Elite Four ×4) y al Campeón en el Palacio Real.

**Para quién es:** El jugador que quiere la experiencia Pokémon pura. Fuerza bruta política.

**Final:** El Presidente Eterno cae derrotado en combate. La Asamblea ocupa simbólicamente el Palacio Real. Créditos con manifestación masiva.

**Requisitos mínimos:** 8 insignias regionales + derrotar La Cúpula.

---

### VÍA 2 — La Organización (la vía territorial)

**Cómo ganar:** Alcanzar **control total del 70% del territorio español** — suficientes ciudades conquistadas + militantes reclutados para hacer el poder central irrelevante.

**Para quién es:** El jugador estratégico que prefiere construir poder desde abajo sin necesitar enfrentarse directamente al Campeón.

**Métricas necesarias:**
- Controlar al menos 10 de las 14 ciudades principales
- Tener más de 5.000 militantes registrados (contador global)
- Al menos 3 ciudades con Nivel de Control al 100%

**Cómo se activa:** Cuando alcanzas las métricas, Emilio te llama y te dice que el PSQ ya no puede gobernar — la presión es insostenible. El Presidente convoca una reunión de emergencia y puedes ir al Palacio Real a exigir su renuncia sin combatir (o combatir si quieres).

**Final:** El Establishment se desmorona desde dentro. El Presidente dimite en una rueda de prensa. La Asamblea convoca elecciones libres.

---

### VÍA 3 — Las Elecciones (la vía democrática)

**Cómo ganar:** Ganar unas elecciones generales convocadas cuando tienes suficiente apoyo popular.

**Para quién es:** El jugador que quiere la victoria más legítima pero más difícil. Requiere trabajo en todas las áreas.

**Cómo se desbloquea:** Al conseguir al menos 4 insignias regionales + 2.000 militantes, aparece en Sol un NPC: **La Coordinadora Electoral**. Te propone presentarte a las elecciones.

**La campaña electoral (mecánica especial):**
- Tienes que visitar todas las ciudades donde tengas presencia y dar un **mitin** (combate especial de debate: tu mejor Pokémon vs el candidato del PSQ)
- Cada mitin ganado suma % de voto
- Los medios (NPCs aleatorios) pueden perjudicarte o ayudarte según tus acciones previas
- Tienes un número limitado de "días de campaña" (turnos)

**Final normal:** Ganas las elecciones con mayoría. El Presidente Eterno acepta el resultado (o no, y entonces el final se convierte en un híbrido con La Vía del Combate — "el establishment no acepta los resultados").

**Final especial (el más difícil):** Si ganas las elecciones con más del 60% del voto Y tienes el 70% del territorio controlado, obtienes el **Final Verdadero**: transformación real del sistema, no solo cambio de caras.

---

### Resumen de las tres vías

| Vía | Dificultad | Requisito principal | Estilo de juego |
|-----|-----------|--------------------|-----------------| 
| Combate | ★★★☆☆ | 8 insignias + Elite Four | Pokémon clásico |
| Organización | ★★★★☆ | 70% territorio + 5.000 militantes | Estrategia territorial |
| Elecciones | ★★★★★ | 4 insignias + campaña + voto | Combinado, más largo |
| **Final Verdadero** | ★★★★★★ | Elecciones + Organización al máximo | Todo a la vez |

---

### Cómo interactúan las vías

- Las tres vías **comparten progreso** — los militantes que consigues para la Vía Territorial también ayudan en la campaña electoral
- Puedes empezar por combates y pasarte a la vía electoral a mitad de juego
- El rival Marcos siempre va por la Vía Electoral — si la usas tú también, os enfrentáis en debate en vez de combate

---

## Arquitectura del Juego — Las 3 Capas

El juego tiene 3 capas que se alimentan mutuamente — nunca estás solo en una.

| Capa | Equivalente | Qué contiene |
|------|------------|--------------|
| **EXPLORACIÓN** | Overworld clásico Pokémon | Ciudades y regiones de España, Pokémon salvajes en zonas urbanas/rurales/industriales, NPCs reclutables con quests, entrenadores antagonistas (policía, ultraderecha, lobbies), edificios funcionales, zonas bloqueadas según control de territorio |
| **COMBATE** | Batalla Pokémon clásica | Batallas por turnos, militantes como "generales" que dan bonus pasivos al equipo, ganar batalla = influencia en ese territorio, perder = puedes perder control de zona, tipos de combate: callejero / institucional / mediático (el contexto cambia el campo de batalla) |
| **ORGANIZACIÓN** | Pantalla de gestión estratégica | Mapa visual de tu org, militantes y recursos, intel de otras facciones con fog of war, mapa del gobierno, calendario de eventos próximos, alertas ("Los Proudboys están atacando Vallecas") |

### Cómo se conectan las capas

- Ganas batalla en Lavapiés → Lavapiés pasa a ser zona de influencia tuya → se desbloquea NPC reclutable + acceso al sindicato local
- Evento "Gobierno aprueba ley anti-manifestación" → Policía refuerza patrullas en 3 ciudades + nuevo entrenador antagonista aparece → Reclutamiento sube en esas zonas (la gente se radicaliza)
- Reclutas a "Ana" (abogada laboralista) desde pantalla de org → Ana da bonus pasivo: tus Pokémon no pierden por KO en zonas bajo ley marcial → Aparece su quest personal en el mapa de Madrid

---

## Sistema de Recursos Organizativos

### Dos capas de inventario

**Items de combate (Pokémon clásico) — nombres reskinneados, mecánica igual:**
- Poción → Botiquín de acción directa
- Super Poción → Clínica popular
- Full Restore → Fondo de solidaridad
- Revivir → Abogado de guardia *(saca de la detención)*
- Repelente → Servicio de contrainteligencia
- Pokeball → Pokeball *(es lo que es)*

**Recursos organizativos (capa estratégica) — gestionados desde la pantalla de org:**
- **Panfletos** — aumentan reclutamiento en zona
- **Financiación** — moneda org (colectas, cuotas, crowdfunding)
- **Redes seguras** — coordinan acciones en múltiples territorios a la vez
- **Cámaras de documentación** — reducen represión policial en zona
- **Radio libre / fanzines** — controlan narrativa en un territorio
- **Material de autodefensa** — bonus en batallas callejeras

---

### Espacios — reemplazando Centros Pokémon y Tiendas

| Espacio | Equivalente | Función |
|---------|------------|---------|
| **Ateneo / Centro Social** | Centro Pokémon | Cura tu equipo gratis, recupera militantes en misión, genera recursos pasivamente si lo controlas, puede ser atacado por antagonistas |
| **Imprenta / Librería** | Tienda | Compras panfletos, fanzines, material; encarga propaganda para una zona; algunas clandestinas solo accesibles con contactos |
| **Piso Franco / Okupa** | Refugio temporal | Oculto en el mapa hasta que lo descubres, la policía no puede perseguirte dentro, puede ser desalojado (pierdes el espacio), genera red de contactos local |
| **Sede Sindical** | Base de territorio | Territorio pasa a ser tuyo al controlarla, genera militantes reclutables con el tiempo, desbloquea quests sindicales en la zona |
| **Comisaría / Juzgado** | Zona hostil | Militantes detenidos acaban aquí, puedes infiltrarte para conseguir intel, misión especial: sacar a un detenido |
| **Asamblea de Barrio** | Evento periódico | Ocurre cada X días in-game, puedes ir → reclutamiento masivo posible, si no vas → otro grupo gana influencia |

---

### Redes de Comunicación Segura

Las redes seguras son una infraestructura que construyes progresivamente, no un item que compras. Empiezas sin ellas — te comunicas en persona, lento.

| Nivel | Nombre | Capacidad |
|-------|--------|-----------|
| 0 | **Boca a boca** | Solo 1 acción por turno de org |
| 1 | **Radio libre** | Alertas en tu región |
| 2 | **Red cifrada** | Coordinas 2 territorios a la vez |
| 3 | **Red internacional** | Alianzas con orgs europeas |

*La policía puede intentar infiltrarse o cortar tus redes — evento de crisis que debes detectar y neutralizar.*

---

## Pantalla de Organización — Detalle

### Tu Organización
- Militantes activos + su estado (disponible / en misión / detenido)
- Recursos: financiación, locales, redes seguras
- Mapa de influencia por territorios (verde = fuerte, amarillo = disputado, rojo = bajo control enemigo)
- Moral interna (afecta rendimiento en batalla)

### Inteligencia de Facciones
- **Gobierno:** leyes activas, presupuesto de seguridad, ministros clave
- **Policía:** operativos en curso, zonas de máxima presión
- **Extrema derecha:** grupos activos, territorios donde operan
- **Otras orgs:** aliadas, rivales, neutrales — con sus propios mapas
- *Fog of war: solo ves lo que tu red de información te permite*

### Antagonistas Activos (no pasivos)
Las facciones enemigas tienen su propia IA estratégica:
- La extrema derecha intenta expandirse por territorios vulnerables
- La policía refuerza zonas tras incidentes
- El gobierno lanza eventos que debilitan tu capacidad

Ves sus movimientos en el mapa si tienes suficiente intel.

---

## Mecánica de Territorios (Custom — a implementar en C)

Cada ciudad tiene un **Nivel de Control** de 0 a 100. Al derrotar al jefe:
- El territorio pasa a La Asamblea
- Centro de Militantes local disponible (curación + guardado)
- Encuentros del área cambian (más aliados, menos enemigos duros)
- Ganas **Militantes** globales (potencian tus stats base)
- El PSQ puede intentar "reconquistar" la ciudad si tardas mucho en volver

### Generales Defensores — Dejar a alguien al mando

Cuando conquistas un territorio, puedes **dejar un general** de tu organización al mando para defenderlo mientras tú avanzas. Funciona así:

- Desde la Pantalla de Organización, asignas uno de tus militantes reclutados como **General del Territorio**
- Ese militante desaparece de tu equipo activo y queda en el mapa defendiendo esa ciudad
- Si una facción enemiga ataca ese territorio, el General lucha en tu nombre usando sus habilidades y Pokémon propios
- Si el General gana → el territorio se mantiene
- Si el General pierde → el territorio pasa a disputado (amarillo) y recibes una alerta
- Puedes volver a la ciudad, reforzar al General o recuperar el territorio tú mismo

**Cada General tiene su especialidad:**
- General de Barrio → bonus en combates callejeros
- Abogada laboralista → reduce detenciones en esa zona
- Sindicalista → genera financiación pasiva
- Periodista → genera intel sobre facciones en esa zona
- Organizador comunitario → aumenta reclutamiento pasivo

**Límite:** Solo puedes tener un General por territorio. Si quieres uno mejor, tienes que retirar al anterior (que vuelve a tu equipo).

---

## Tabla de Encuentros por Región

Los encuentros usan Pokémon originales de FireRed. Los niveles suben según la distancia desde Vallecas.

| Zona | Nivel aprox. |
|------|-------------|
| Vallecas / rutas sur Madrid | 2–8 |
| Sevilla / Andalucía | 12–20 |
| Valencia / Costa | 15–23 |
| Murcia / Málaga / Costa Sur | 15–25 |
| Burgos / Castilla | 10–18 |
| Bilbao / Norte | 22–30 |
| Barcelona | 25–33 |
| Santiago / Galicia | 20–28 |
| Baleares | 25–35 |
| Moncloa / Congreso | 30–42 |
| Palacio Real | 45–55 |

---

---

## Plan de Desarrollo

### Cómo funciona el stack

```
Porymap (Windows)  →  edita mapas en  →  pokefirered decomp (WSL /home/zg1000/pokefirered/)
                                                    │
                                          make → pokefirered.gba
                                                    │
                                          Copiar a Windows → jugar/testear
```

El ciclo de trabajo es: diseñar mapa en Porymap → compilar en WSL → testear en emulador.

---

### Fase 0 — Verificar que todo compila y funciona (1-2 sesiones)

- [ ] Compilar el decomp en WSL: `cd /home/zg1000/pokefirered && make -j4`
- [ ] Copiar el .gba resultante a Windows y abrir en emulador (mGBA recomendado)
- [ ] Abrir Porymap y conectarlo al decomp en `\\wsl$\Ubuntu\home\zg1000\pokefirered`
- [ ] Verificar que Porymap ve los mapas originales del juego

**Objetivo:** Confirmar que el pipeline completo funciona antes de modificar nada.

---

### Fase 1 — Vallecas (el primer mapa) (2-3 sesiones)

Empezar por el primer mapa del juego: donde aparece el jugador.

**En Porymap:**
- Rediseñar el mapa de Pallet Town → convertirlo en Vallecas
- Usar los tilesets de FireRed (hierba, casas, caminos) — no hace falta arte custom aún
- Colocar los edificios conceptuales: Estadio del Rayo (grande), Casa del Pueblo, Mercado, Casa del jugador
- Definir hierba alta, colisiones, salidas del mapa

**En C (decomp):**
- Cambiar el nombre del mapa en `data/maps/PalletTown/`
- Cambiar el texto de intro de Emilio (equivalente al Profesor Oak) — primer diálogo
- Asignar los NPCs básicos con sus scripts de diálogo

**Objetivo:** Tener Vallecas jugable, con NPCs y diálogo de inicio.

---

### Fase 2 — Madrid completo (4-6 sesiones)

Con Vallecas validado, construir los 7 barrios de Madrid y sus rutas.

**Orden recomendado:** Vallecas → Sol → Retiro → Carabanchel → Congreso → Moncloa → Palacio Real

**Por barrio:**
- Mapa en Porymap (layout, hierba, edificios)
- Conexiones con los barrios adyacentes
- NPCs con diálogos de sátira (frases cortas, máximo 3 líneas)
- Jefe de zona con su equipo de Pokémon (originales FireRed, nivel acorde a la zona)

**Mecánica especial de Madrid:**
- El jugador empieza en Vallecas con las zonas de poder bloqueadas
- Sol es el hub de transporte: menú de "ir a España" se activa aquí
- Moncloa y Congreso se desbloquean solo tras 8 insignias

---

### Fase 3 — España (por sprints de ciudad)

Cada sprint = 1 ciudad con insignia:

1. Sevilla (más cercana temáticamente, buen contraste con Madrid)
2. Valencia (segunda gran ciudad, mecánica costera)
3. Barcelona (tema turismo, event especial Gràcia)
4. Santiago (caciquismo, más tranquila de hacer)
5. Bilbao (dungeon fábricas)
6. Zaragoza (hub de rutas, relativamente simple)
7. Pamplona (la última insignia)

Ciudades secundarias (Burgos, Granada, Cádiz, Donostia) se añaden en paralelo cuando hay tiempo.

---

### Fase 4 — Mecánicas custom en C

Las mecánicas nuevas que no existen en FireRed base:

**Sistema de Territorios:**
- Variable global por ciudad: `VAR_TERRITORY_VALLECAS`, etc.
- Al derrotar jefe → script que sube la variable, cambia NPCs del mapa, desbloquea contenido

**Contador de Militantes:**
- Variable global `VAR_MILITANTS_COUNT`
- NPCs reclutables que incrementan el contador
- Pantalla de org simplificada: menú que muestra tus stats de organización

**Las Tres Vías de Victoria:**
- Condiciones de comprobación al llegar a Moncloa/Palacio Real
- Finales alternativos según variables de control territorial y militantes

**Nota EWRAM:** La RAM del GBA está al 99% — las nuevas variables deben ser lo más compactas posible. Usar bytes en vez de halfwords donde se pueda.

---

### Prioridades absolutas (qué no puede faltar en la demo)

1. Vallecas completo con Emilio y el primer combate de jefe
2. Sol como hub de transporte
3. Al menos 2 ciudades de España con su insignia
4. La Cúpula en Moncloa + el Campeón en Palacio Real (aunque sea con contenido placeholder)

Con eso tienes una demo jugable de principio a fin.

---

*Documento de diseño v2 — España completa. Los mapas esquemáticos son orientativos para construcción en Porymap.*
