import Phaser from 'phaser'

const TS         = 16
const COLS       = 50
const ROWS       = 40
const CHAR_TILES = 1.5 // altura de cualquier personaje en tiles — cambiar aquí para todos

const EDITOR_STORAGE_KEY = 'poke_politico_maps_v1'
const DEFAULT_ZONE = 'Vallecas'

interface EditorTile   { col: number; row: number; sheet: string; frame: number; solid?: boolean }
interface EditorObject { col: number; row: number; key: string; type: string }

const ZONE_CONNECTIONS: Record<string, { left?: string; right?: string; up?: string; down?: string }> = {
  'Vallecas':                   { right: 'Carabanchel',          up: 'Ruta 1 · Vallecas–Sol' },
  'Carabanchel':                { left:  'Vallecas',             up: 'Lavapiés' },
  'Lavapiés':                   { down:  'Carabanchel',          up: 'Puerta del Sol',         left: 'La Latina' },
  'La Latina':                  { right: 'Lavapiés',             up: 'Puerta del Sol' },
  'Puerta del Sol':             { down:  'Lavapiés',             left: 'La Latina',            right: 'Congreso', up: 'Ruta 2 · Sol–Gran Vía' },
  'Gran Vía':                   { down:  'Ruta 2 · Sol–Gran Vía', left: 'Malasaña',            right: 'Congreso' },
  'El Retiro':                  { up:    'Ruta 3 · Malasaña–Retiro', left: 'Salamanca' },
  'Chueca':                     { left:  'Malasaña',             right: 'Salamanca',           down: 'Puerta del Sol' },
  'Salamanca':                  { left:  'Chueca',               right: 'Barajas',             up: 'Ruta 4 · Salamanca–Moncloa', down: 'El Retiro' },
  'Moncloa':                    { right: 'Malasaña',             left:  'Palacio Real',        down: 'Ruta 4 · Salamanca–Moncloa' },
  'Malasaña':                   { left:  'Moncloa',              right: 'Chueca',              up: 'Ruta 3 · Malasaña–Retiro' },
  'Congreso':                   { left:  'Puerta del Sol',       up:    'Salamanca' },
  'Ruta 1 · Vallecas–Sol':      { down:  'Vallecas',             up:    'Puerta del Sol' },
  'Ruta 2 · Sol–Gran Vía':      { down:  'Puerta del Sol',       up:    'Gran Vía' },
  'Ruta 3 · Malasaña–Retiro':   { up:    'Malasaña',             down:  'El Retiro' },
  'Ruta 4 · Salamanca–Moncloa': { right: 'Salamanca',            left:  'Moncloa' },
  'Barajas':                    { left:  'Salamanca' },
  'Palacio Real':               { right: 'Moncloa' },
}

const NPC_DIALOGUES: Record<string, string> = {
  'ow_cooltrainer':   '¡Este barrio lo controlo yo! Mi Enchufemon de nivel 40 no perdona a los que no pagan cuota.',
  'ow_hiker':         'Vengo del norte. Dicen que en Moncloa hay un Pokémon legendario escondido en el presupuesto municipal.',
  'ow_gentleman':     'Llevo treinta años en el partido. El Lobbysta nunca lo hemos podido capturar. Nadie lo intenta.',
  'ow_scientist':     'He catalogado seis especies en la hierba alta. El Enchufemon sube de nivel rapidísimo cerca del gobierno.',
  'ow_bird_keeper':   'Mis pájaros vuelan sobre toda la ciudad. He visto cosas en el Retiro que no te puedo contar.',
  'ow_camper':        'Acampo aquí desde la manifestación del 15-M. Ya no me fui. El ayuntamiento no sabe qué hacer conmigo.',
  'ow_youngster':     '¡Eh! ¿Sabías que el Corrupteon tiene inmunidad al movimiento "Transparencia"? ¡Mi padre me lo dijo!',
  'ow_beauty':        'Trabajo en el Congreso. Como asesora. Bueno, como asesora de la asesora del jefe de gabinete.',
  'ow_sailor':        'Navegué el Manzanares de punta a punta. Es una proeza menor de lo que parece, pero aquí me tienes.',
  'ow_fisherman':     'Llevo tres horas pescando en la fuente. Aún no ha picado nada. Igual que con las promesas electorales.',
  'ow_old_lady':      'De pequeña esto era todo campo. Ahora hay un Starbucks cada dos metros. Qué tiempos, hijo.',
  'ow_lady':          'Vengo de Salamanca. El precio del alquiler allí ya es un Pokémon de tipo Fuego: todo lo quema.',
  'ow_picnicker':     'Organizamos merendolas políticas los domingos. El sándwich de mortadela representa al pueblo llano.',
  'ow_bug_catcher':   'Cazo Enchufemon con una red del mercado de El Rastro. Son los mejores para el equipo.',
  'ow_pikachu':       'Pika pika. (Traducción: el IVA de la electricidad es un escándalo.)',
  'ow_bro':           'Tío, ¿has visto lo que han hecho con la Operación Chamartín? Ahí hay un Pokémon de tipo Dragón.',
  'ow_bro2':          'Yo votaría a cualquiera que prometiera arreglar el Metro. Cualquiera. En serio.',
  'ow_leaf':          'Vengo a entrenarse. En Madrid la política es gimnasio de combate avanzado.',
  'ow_may':           'Estoy haciendo el Camino de las Instituciones. Empecé en Vallecas, termino en el Congreso.',
  'ow_swimmer_f':     'El lago del Retiro tiene más secretos que el BOE. Y huele mejor.',
  'ow_swimmer_m':     'Nado hacia la transparencia. El agua está turbia pero al menos es constante.',
  'ow_tuber':         'Soy becario del Ministerio. Cobro en experiencia. Mis padres también lo hacían, dicen.',
  'ow_cooltrainer_f': 'Mi equipo tiene un Enchufemon, un Evasor y un Lobbysta. Arrasamos en los plenos.',
  'npc_acetrainer_m_walk': '¡Soy el Cool Trainer Alberto! En estas tierras, el que controla el presupuesto controla todo.',
}

const ZONE_ENCOUNTERS: Record<string, Array<{ name: string; nivel: number; tipo: string }>> = {
  'Vallecas': [
    { name: 'Enchufemon',    nivel: 4,  tipo: 'Normal'    },
    { name: 'Clientelicus',  nivel: 3,  tipo: 'Psíquico'  },
    { name: 'Okupachu',      nivel: 5,  tipo: 'Tierra'    },
    { name: 'Grafitero',     nivel: 2,  tipo: 'Normal'    },
  ],
  'Carabanchel': [
    { name: 'Enchufemon',    nivel: 4,  tipo: 'Normal'    },
    { name: 'Evasor',        nivel: 5,  tipo: 'Fantasma'  },
    { name: 'Narkotortle',   nivel: 6,  tipo: 'Veneno'    },
    { name: 'Clientelicus',  nivel: 3,  tipo: 'Psíquico'  },
  ],
  'Lavapiés': [
    { name: 'Turismofago',   nivel: 7,  tipo: 'Normal'    },
    { name: 'Gentrificax',   nivel: 8,  tipo: 'Hada'      },
    { name: 'Grafitero',     nivel: 4,  tipo: 'Normal'    },
    { name: 'Enchufemon',    nivel: 5,  tipo: 'Normal'    },
  ],
  'La Latina': [
    { name: 'Cervecero',     nivel: 3,  tipo: 'Agua'      },
    { name: 'Turismofago',   nivel: 6,  tipo: 'Normal'    },
    { name: 'Enchufemon',    nivel: 4,  tipo: 'Normal'    },
    { name: 'Tapastoise',    nivel: 5,  tipo: 'Agua'      },
  ],
  'Puerta del Sol': [
    { name: 'Manifestachu',  nivel: 10, tipo: 'Eléctrico' },
    { name: 'Turismofago',   nivel: 9,  tipo: 'Normal'    },
    { name: 'Pancartor',     nivel: 7,  tipo: 'Volador'   },
    { name: 'Enchufemon',    nivel: 6,  tipo: 'Normal'    },
  ],
  'Gran Vía': [
    { name: 'Turismofago',   nivel: 11, tipo: 'Normal'    },
    { name: 'Luisvuittonix', nivel: 13, tipo: 'Acero'     },
    { name: 'Gentrificax',   nivel: 10, tipo: 'Hada'      },
    { name: 'Tiktoker',      nivel: 8,  tipo: 'Normal'    },
  ],
  'El Retiro': [
    { name: 'Corrupteon',    nivel: 9,  tipo: 'Siniestro' },
    { name: 'Joggernaut',    nivel: 7,  tipo: 'Lucha'     },
    { name: 'Pichonero',     nivel: 5,  tipo: 'Volador'   },
    { name: 'Enchufemon',    nivel: 6,  tipo: 'Normal'    },
  ],
  'Chueca': [
    { name: 'Flashmobster',  nivel: 8,  tipo: 'Hada'      },
    { name: 'Activisteon',   nivel: 9,  tipo: 'Lucha'     },
    { name: 'Turismofago',   nivel: 7,  tipo: 'Normal'    },
    { name: 'Enchufemon',    nivel: 5,  tipo: 'Normal'    },
  ],
  'Salamanca': [
    { name: 'Lobbysta',      nivel: 12, tipo: 'Oscuro'    },
    { name: 'Fondista',      nivel: 11, tipo: 'Acero'     },
    { name: 'Evasor',        nivel: 10, tipo: 'Fantasma'  },
    { name: 'Porterouro',    nivel: 8,  tipo: 'Normal'    },
  ],
  'Moncloa': [
    { name: 'Corrupteon',    nivel: 15, tipo: 'Siniestro' },
    { name: 'Lobbysta',      nivel: 14, tipo: 'Oscuro'    },
    { name: 'Malversaur',    nivel: 12, tipo: 'Veneno'    },
    { name: 'Decretatops',   nivel: 16, tipo: 'Psíquico'  },
  ],
  'Malasaña': [
    { name: 'Hipsteon',      nivel: 6,  tipo: 'Normal'    },
    { name: 'Vinylasaur',    nivel: 5,  tipo: 'Planta'    },
    { name: 'Cervecero',     nivel: 4,  tipo: 'Agua'      },
    { name: 'Grafitero',     nivel: 5,  tipo: 'Normal'    },
  ],
  'Congreso': [
    { name: 'Lobbysta',      nivel: 18, tipo: 'Oscuro'    },
    { name: 'Malversaur',    nivel: 16, tipo: 'Veneno'    },
    { name: 'Corrupteon',    nivel: 20, tipo: 'Siniestro' },
    { name: 'Enchufemon',    nivel: 14, tipo: 'Normal'    },
  ],
  'Barajas': [
    { name: 'Contrabandeon', nivel: 9,  tipo: 'Siniestro' },
    { name: 'Evasor',        nivel: 8,  tipo: 'Fantasma'  },
    { name: 'Malversaur',    nivel: 7,  tipo: 'Veneno'    },
    { name: 'Turbinador',    nivel: 10, tipo: 'Volador'   },
  ],
  'Palacio Real': [
    { name: 'Realemon',      nivel: 20, tipo: 'Psíquico'  },
    { name: 'Protocolar',    nivel: 18, tipo: 'Normal'    },
    { name: 'Guardiaur',     nivel: 15, tipo: 'Acero'     },
    { name: 'Corrupteon',    nivel: 12, tipo: 'Siniestro' },
  ],
  'Ruta 1 · Vallecas–Sol': [
    { name: 'Enchufemon',    nivel: 5,  tipo: 'Normal'    },
    { name: 'Evasor',        nivel: 4,  tipo: 'Fantasma'  },
    { name: 'Clientelicus',  nivel: 4,  tipo: 'Psíquico'  },
  ],
  'Ruta 2 · Sol–Gran Vía': [
    { name: 'Enchufemon',    nivel: 6,  tipo: 'Normal'    },
    { name: 'Turismofago',   nivel: 8,  tipo: 'Normal'    },
    { name: 'Pancartor',     nivel: 5,  tipo: 'Volador'   },
  ],
  'Ruta 3 · Malasaña–Retiro': [
    { name: 'Hipsteon',      nivel: 7,  tipo: 'Normal'    },
    { name: 'Joggernaut',    nivel: 6,  tipo: 'Lucha'     },
    { name: 'Enchufemon',    nivel: 5,  tipo: 'Normal'    },
  ],
  'Ruta 4 · Salamanca–Moncloa': [
    { name: 'Lobbysta',      nivel: 10, tipo: 'Oscuro'    },
    { name: 'Evasor',        nivel: 9,  tipo: 'Fantasma'  },
    { name: 'Fondista',      nivel: 8,  tipo: 'Acero'     },
  ],
}

// Frame idle y frames de paso por dirección
// Row 0=down (f0,f1,f2), Row 1=up (f3,f4,f5), Row 2=left (f6,f7,f8)
const DIR_IDLE  = { down: 1, up: 4, left: 6, right: 6 } as const
const DIR_STEPS: Record<string, [number, number]> = {
  down:  [0, 2],
  up:    [3, 5],
  left:  [7, 8],
  right: [7, 8],
}

export class TestScene extends Phaser.Scene {
  private currentZone = DEFAULT_ZONE
  private player!: Phaser.GameObjects.Sprite
  private shadow!: Phaser.GameObjects.Graphics
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys
  private wasd!: { up: Phaser.Input.Keyboard.Key; down: Phaser.Input.Keyboard.Key; left: Phaser.Input.Keyboard.Key; right: Phaser.Input.Keyboard.Key }
  private shiftKey!: Phaser.Input.Keyboard.Key
  private isMoving = false
  private prevMoving = false
  private facingDir: 'up' | 'down' | 'left' | 'right' = 'down'
  private tileX = Math.floor(COLS / 2)
  private tileY = Math.floor(ROWS / 2)
  private stepToggle = false
  private blockedTiles = new Set<string>()
  private grassTiles = new Set<string>()
  private npcList: Array<{
    tileX: number
    tileY: number
    sprite: Phaser.GameObjects.Sprite | Phaser.GameObjects.Image
    dialogue: string
    animated: boolean
  }> = []
  private actionKey!: Phaser.Input.Keyboard.Key
  private editorKey!: Phaser.Input.Keyboard.Key
  private inGrassZone = false
  private southZoneTiles = new Set<string>()
  private inSouthZone = false
  private zoneBannerBg!: Phaser.GameObjects.Rectangle
  private zoneBannerLabel!: Phaser.GameObjects.Text
  private zoneBannerName!: Phaser.GameObjects.Text
  private zoneBannerTween?: Phaser.Tweens.Tween
  private dialogueActive = false
  private dialogueBg!: Phaser.GameObjects.Graphics
  private dialogueTxt!: Phaser.GameObjects.Text
  private dialogueArrow!: Phaser.GameObjects.Text
  private dialogueArrowTween?: Phaser.Tweens.Tween
  private dialoguePages: string[] = []
  private dialoguePage = 0
  private hintTxt!: Phaser.GameObjects.Text
  private sprintTxt!: Phaser.GameObjects.Text
  private uiCamera!: Phaser.Cameras.Scene2D.Camera
  private encounterActive = false
  private encounterCooldown = false
  private isEncounterDialogue = false
  private encounterFlash!: Phaser.GameObjects.Rectangle

  constructor() {
    super({ key: 'TestScene' })
  }

  private loadEditorMap(): { tiles: EditorTile[]; objects: EditorObject[] } | null {
    try {
      const raw = localStorage.getItem(EDITOR_STORAGE_KEY)
      if (!raw) return null
      const data = JSON.parse(raw) as { zones?: Record<string, { tiles?: EditorTile[]; objects?: EditorObject[] }> }
      const zone = data?.zones?.[this.currentZone]
      if (!zone) return null
      const tiles   = zone.tiles   ?? []
      const objects = zone.objects ?? []
      if (!tiles.length && !objects.length) return null
      return { tiles, objects }
    } catch { return null }
  }

  private renderEditorMap(data: { tiles: EditorTile[]; objects: EditorObject[] }): void {
    for (const t of data.tiles) {
      if (t.col < 0 || t.col >= COLS || t.row < 0 || t.row >= ROWS) continue
      this.add.image(t.col * TS + TS / 2, t.row * TS + TS / 2, t.sheet, t.frame).setDepth(0.5)
      if (t.solid) this.blockedTiles.add(`${t.col},${t.row}`)
    }
    for (const o of data.objects) {
      if (o.col < 0 || o.col >= COLS || o.row < 0 || o.row >= ROWS) continue
      const bx  = o.col * TS + TS / 2
      const by  = o.row * TS + TS / 2
      const img = this.add.image(bx, by, o.key).setOrigin(0.5, 0.75).setDepth(by)
      img.setScale(this.charScale(o.key))
      if (o.type === 'building' || o.type === 'npc') {
        this.blockedTiles.add(`${o.col},${o.row}`)
      }
      if (o.type === 'npc') {
        const dialogue = NPC_DIALOGUES[o.key] ?? `Un vecino de ${this.currentZone}. Parece ocupado.`
        this.npcList.push({ tileX: o.col, tileY: o.row, sprite: img, dialogue, animated: false })
      }
    }
  }

  private static readonly PLAYER_STATE_KEY = 'poke_politico_player_v1'

  private savePlayerState(): void {
    try {
      localStorage.setItem(TestScene.PLAYER_STATE_KEY, JSON.stringify({ zone: this.currentZone, tileX: this.tileX, tileY: this.tileY }))
    } catch { /* ignore */ }
  }

  private loadPlayerState(): { zone: string; tileX: number; tileY: number } | null {
    try {
      const raw = localStorage.getItem(TestScene.PLAYER_STATE_KEY)
      if (!raw) return null
      return JSON.parse(raw) as { zone: string; tileX: number; tileY: number }
    } catch { return null }
  }

  create(): void {
    const initData = this.scene.settings.data as { zone?: string; enterX?: number; enterY?: number } | undefined
    if (initData?.zone) {
      this.currentZone = initData.zone
      if (initData.enterX !== undefined) this.tileX = initData.enterX
      if (initData.enterY !== undefined) this.tileY = initData.enterY
    } else {
      const saved = this.loadPlayerState()
      if (saved) {
        this.currentZone = saved.zone
        this.tileX = saved.tileX
        this.tileY = saved.tileY
      }
    }

    this.drawGround()

    const editorData = this.loadEditorMap()
    if (editorData) {
      this.renderEditorMap(editorData)
    } else {
      this.placeTallGrass()
      this.placeTrees()
    }

    const wx = this.tileX * TS + TS / 2
    const wy = this.tileY * TS + TS / 2

    this.shadow = this.add.graphics().setDepth(1)
    this.drawShadow(wx, wy)

    this.player = this.add.sprite(wx, wy, 'player_walk', DIR_IDLE.down)
      .setDepth(2)
      .setOrigin(0.5, 0.75)
      .setScale(this.charScale('player_walk', DIR_IDLE.down))
      .setFlipX(false)

    this.cameras.main
      .setBounds(0, 0, COLS * TS, ROWS * TS)
      .setZoom(4)
      .setRoundPixels(true)
      .startFollow(this.player, true, 0.12, 0.12)

    this.cursors = this.input.keyboard!.createCursorKeys()
    this.wasd = {
      up:    this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.W),
      down:  this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.S),
      left:  this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.A),
      right: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.D),
    }
    this.shiftKey = this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.SHIFT)
    this.actionKey = this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE)
    this.input.keyboard!.addCapture(Phaser.Input.Keyboard.KeyCodes.SPACE)
    this.editorKey = this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.E)

    this.spawnNpcs()
    this.placeSouthZone()

    // UI — coordenadas directas en canvas 800×600; cámara UI separada (zoom=1) hace el pin
    this.dialogueBg = this.add.graphics().setDepth(100).setVisible(false)
    // Capa 1: borde blanco exterior fino (w=480, centrado en x=400)
    this.dialogueBg.fillStyle(0xffffff)
    this.dialogueBg.fillRoundedRect(158, 510, 484, 88, 5)
    // Capa 2: borde gris oscuro
    this.dialogueBg.fillStyle(0x2a2a2a)
    this.dialogueBg.fillRoundedRect(160, 512, 480, 84, 4)
    // Capa 3: fondo blanco interior
    this.dialogueBg.fillStyle(0xf8f8f0)
    this.dialogueBg.fillRoundedRect(163, 515, 474, 78, 3)
    // Bandas rojas izquierda y derecha dentro del blanco
    this.dialogueBg.fillStyle(0xb82020)
    this.dialogueBg.fillRoundedRect(163, 515, 10, 78, 3)
    this.dialogueBg.fillRoundedRect(627, 515, 10, 78, 3)

    // Emblema: corona de laurel dorada (dos ramas, U-shape) + estrella con borde gris oscuro
    // Color oscuro unificado con el borde del recuadro de diálogo
    const cx = 400, cy = 504
    const DARK = 0x2a2a2a

    // Hoja de laurel = rectángulo rotado, borde DARK + relleno dorado + luz en punta
    const drawLeaf = (lx: number, ly: number, lAngle: number): void => {
      const lL = 5.5, lW = 2.1
      const cosA = Math.cos(lAngle), sinA = Math.sin(lAngle)
      const ax = cosA * lL, ay = sinA * lL
      const px = -sinA * lW, py = cosA * lW
      const bL = lL + 1.6, bW = lW + 1.3
      const bax = cosA * bL, bay = sinA * bL
      const bpx = -sinA * bW, bpy = cosA * bW
      this.dialogueBg.fillStyle(DARK)
      this.dialogueBg.fillPoints([
        { x: lx + bax - bpx, y: ly + bay - bpy },
        { x: lx + bax + bpx, y: ly + bay + bpy },
        { x: lx - bax + bpx, y: ly - bay + bpy },
        { x: lx - bax - bpx, y: ly - bay - bpy },
      ], true)
      this.dialogueBg.fillStyle(0x9a7820)
      this.dialogueBg.fillPoints([
        { x: lx + ax - px, y: ly + ay - py },
        { x: lx + ax + px, y: ly + ay + py },
        { x: lx - ax + px, y: ly - ay + py },
        { x: lx - ax - px, y: ly - ay - py },
      ], true)
      this.dialogueBg.fillStyle(0xffe060)
      this.dialogueBg.fillPoints([
        { x: lx + ax,                    y: ly + ay },
        { x: lx + ax * 0.5 - px * 0.6,  y: ly + ay * 0.5 - py * 0.6 },
        { x: lx + ax * 0.5 + px * 0.6,  y: ly + ay * 0.5 + py * 0.6 },
      ], true)
    }

    // Rama derecha: 315° → 90° + espejo izquierdo
    const wR = 14
    for (const deg of [-45, -22, 0, 22, 45, 67, 90]) {
      const posAngle = deg * Math.PI / 180
      const lx = cx + Math.cos(posAngle) * wR
      const ly = cy + Math.sin(posAngle) * wR
      drawLeaf(lx, ly, posAngle)
      drawLeaf(cx - (lx - cx), ly, Math.PI - posAngle)
    }

    // Estrella: contorno DARK grueso + relleno rojo sólido
    for (const [outerR, innerR, col] of [[17, 7.0, DARK], [11.5, 4.6, 0xb82020]] as [number, number, number][]) {
      const pts: { x: number; y: number }[] = []
      for (let i = 0; i < 10; i++) {
        const a = (i * Math.PI / 5) - Math.PI / 2
        pts.push({ x: cx + Math.cos(a) * (i % 2 === 0 ? outerR : innerR), y: cy + Math.sin(a) * (i % 2 === 0 ? outerR : innerR) })
      }
      this.dialogueBg.fillStyle(col)
      this.dialogueBg.fillPoints(pts, true)
    }

    this.dialogueTxt = this.add.text(178, 528, '', {
      fontSize: '11px', color: '#3848a8',
      fontFamily: "'Press Start 2P', monospace",
      wordWrap: { width: 440 },
      lineSpacing: 10,
    }).setDepth(101).setVisible(false)

    this.dialogueArrow = this.add.text(614, 576, '▼', {
      fontSize: '9px', color: '#3848a8',
      fontFamily: "'Press Start 2P', monospace",
    }).setDepth(102).setVisible(false)

    this.hintTxt = this.add.text(10, 10, 'Flechas / WASD · Shift = sprint · Espacio = acción', {
      fontSize: '8px', color: '#aaffaa', backgroundColor: '#00000099', padding: { x: 6, y: 3 },
    }).setDepth(20)

    this.sprintTxt = this.add.text(400, 10, '» SPRINT', {
      fontSize: '8px', color: '#ffee55', fontStyle: 'bold',
      backgroundColor: '#00000077', padding: { x: 4, y: 1 },
    }).setOrigin(0.5, 0).setDepth(20).setVisible(false)

    this.encounterFlash = this.add.rectangle(400, 300, 800, 600, 0xffffff)
      .setDepth(200).setAlpha(0).setVisible(false)

    const BANNER_W = 155, BANNER_OFF = -(BANNER_W + 10)
    this.zoneBannerBg = this.add.rectangle(BANNER_OFF, 30, BANNER_W, 36, 0xffffff)
      .setOrigin(0, 0).setAlpha(0.95).setDepth(150).setStrokeStyle(1, 0x444444, 0.7)
    this.zoneBannerLabel = this.add.text(BANNER_OFF + BANNER_W / 2, 36, 'ÁREA', {
      fontSize: '7px', color: '#555566', fontStyle: 'bold',
      fontFamily: "'Press Start 2P', monospace",
    }).setOrigin(0.5, 0).setDepth(151)
    this.zoneBannerName = this.add.text(BANNER_OFF + BANNER_W / 2, 47, '', {
      fontSize: '9px', color: '#111122', fontStyle: 'bold',
      fontFamily: "'Press Start 2P', monospace",
    }).setOrigin(0.5, 0).setDepth(151)

    // Cámara UI fija (zoom=1, sin scroll): ve solo elementos de diálogo y HUD
    const uiObjects: Phaser.GameObjects.GameObject[] = [
      this.dialogueBg, this.dialogueTxt, this.dialogueArrow,
      this.hintTxt, this.sprintTxt, this.encounterFlash,
      this.zoneBannerBg, this.zoneBannerLabel, this.zoneBannerName,
    ]
    this.uiCamera = this.cameras.add(0, 0, 800, 600).setName('ui')
    this.uiCamera.ignore(this.children.getAll().filter(go => !uiObjects.includes(go as Phaser.GameObjects.GameObject)))
    this.cameras.main.ignore(uiObjects)

    if (initData?.zone) {
      this.cameras.main.fadeIn(300)
      this.time.delayedCall(100, () => this.showZoneBanner(this.currentZone))
    }
  }

  update(): void {
    if (Phaser.Input.Keyboard.JustDown(this.editorKey) && !this.dialogueActive && !this.encounterActive) {
      this.scene.launch('EditorScene', { zone: this.currentZone })
      this.scene.pause('TestScene')
      return
    }
    if (Phaser.Input.Keyboard.JustDown(this.actionKey)) {
      if (this.dialogueActive) {
        if (this.dialoguePage < this.dialoguePages.length - 1) {
          this.dialoguePage++
          this.showPage(this.dialoguePage)
        } else {
          this.closeDialogue()
        }
      } else {
        const npcIdx = this.isFacingNpc()
        if (npcIdx >= 0) this.openDialogue(this.npcList[npcIdx].dialogue, npcIdx)
      }
    }
    if (this.dialogueActive || this.encounterActive) return

    if (this.isMoving) {
      this.prevMoving = true
      return
    }

    if (this.prevMoving) {
      this.prevMoving = false
      this.player.setFrame(DIR_IDLE[this.facingDir])
    }

    let dx = 0, dy = 0

    if      (this.cursors.up.isDown    || this.wasd.up.isDown)    dy = -1
    else if (this.cursors.down.isDown  || this.wasd.down.isDown)  dy =  1
    else if (this.cursors.left.isDown  || this.wasd.left.isDown)  dx = -1
    else if (this.cursors.right.isDown || this.wasd.right.isDown) dx =  1
    if (dx === 0 && dy === 0) return

    if      (dy < 0) this.facingDir = 'up'
    else if (dy > 0) this.facingDir = 'down'
    else if (dx < 0) this.facingDir = 'left'
    else             this.facingDir = 'right'

    this.player.setFlipX(this.facingDir === 'right')

    const nx = this.tileX + dx
    const ny = this.tileY + dy
    if (nx < 0 || nx >= COLS || ny < 0 || ny >= ROWS) {
      this.tryZoneTransition(dx, dy)
      return
    }
    if (this.blockedTiles.has(`${nx},${ny}`)) {
      const steps = DIR_STEPS[this.facingDir]
      this.player.setFrame(steps[this.stepToggle ? 0 : 1])
      this.stepToggle = !this.stepToggle
      this.isMoving = true
      this.time.delayedCall(this.shiftKey.isDown ? 200 : 300, () => {
        this.player.setFrame(DIR_IDLE[this.facingDir])
        this.isMoving = false
      })
      return
    }

    this.tileX = nx
    this.tileY = ny
    this.isMoving = true

    const steps = DIR_STEPS[this.facingDir]
    this.player.setFrame(steps[this.stepToggle ? 0 : 1])
    this.stepToggle = !this.stepToggle

    const sprint = this.shiftKey.isDown
    const duration = sprint ? 200 : 300
    this.sprintTxt.setVisible(sprint)

    if (sprint) {
      const ghostFrame = DIR_IDLE[this.facingDir]
      const g = this.add.sprite(this.player.x, this.player.y, 'player_walk', ghostFrame)
        .setDepth(1).setOrigin(0.5, 0.75).setScale(this.charScale('player_walk', ghostFrame)).setAlpha(0.4).setTint(0xaaccff)
        .setFlipX(this.facingDir === 'right')
      this.uiCamera.ignore(g)
      this.tweens.add({ targets: g, alpha: 0, duration: 200, onComplete: () => g.destroy() })
    }

    this.tweens.add({
      targets: this.player,
      x: nx * TS + TS / 2,
      y: ny * TS + TS / 2,
      duration,
      ease: 'Linear',
      onUpdate: () => this.drawShadow(this.player.x, this.player.y),
      onComplete: () => {
        this.player.setFrame(DIR_IDLE[this.facingDir])
        this.isMoving = false
        this.drawShadow(this.player.x, this.player.y)
        this.sprintTxt.setVisible(false)
        const nowInGrass = this.grassTiles.has(`${nx},${ny}`)
        if (nowInGrass && !this.inGrassZone) {
          this.inGrassZone = true
          this.showZoneBanner('Hierba Alta')
        } else if (!nowInGrass) {
          this.inGrassZone = false
        }
        const nowInSouth = this.southZoneTiles.has(`${nx},${ny}`)
        if (nowInSouth && !this.inSouthZone) {
          this.inSouthZone = true
          this.showZoneBanner('Zona\nParlamentaria')
        } else if (!nowInSouth) {
          this.inSouthZone = false
        }
        if (nowInGrass && !this.encounterCooldown && Math.random() < 0.125) {
          this.triggerEncounter()
        }
        this.savePlayerState()
      },
    })
  }

  private drawGround(): void {
    // frame 0=base(55%), 1=claro(20%), 2=oscuro(15%), 3=detalle(10%)
    const weights = [0,0,0,0,0,0,0,0,0,0,0,1,1,1,1,2,2,2,3,3]
    for (let row = 0; row < ROWS; row++) {
      for (let col = 0; col < COLS; col++) {
        const frame = weights[Math.floor(Math.random() * weights.length)]
        this.add.image(col * TS + TS / 2, row * TS + TS / 2, 'grass_sheet', frame).setDepth(0)
      }
    }
  }

  private placeTrees(): void {
    const spawnCol = Math.floor(COLS / 2)
    const spawnRow = Math.floor(ROWS / 2)
    const occupied = new Set<string>()

    const tryPlace = (col: number, row: number) => {
      const key = `${col},${row}`
      if (occupied.has(key)) return
      if (Math.abs(col - spawnCol) < 6 && Math.abs(row - spawnRow) < 5) return
      occupied.add(key)
      const block = (c: number, r: number) => {
        if (c >= 0 && c < COLS && r >= 0 && r < ROWS) this.blockedTiles.add(`${c},${r}`)
      }
      block(col, row + 2); block(col + 1, row + 2)
      this.add.image(col * TS + TS, (row + 3) * TS, 'tree')
        .setOrigin(0.5, 1)
        .setScale(0.75)
        .setDepth((row + 3) * TS)
    }

    // Borde superior e inferior densos
    for (let col = 1; col < COLS - 1; col += 3) {
      tryPlace(col, 0)
      tryPlace(col + 1, 0)
      tryPlace(col, ROWS - 3)
      tryPlace(col + 1, ROWS - 3)
    }
    // Borde izquierdo y derecho
    for (let row = 1; row < ROWS - 3; row += 3) {
      tryPlace(0, row)
      tryPlace(COLS - 2, row)
    }
    // Árboles interiores dispersos
    for (let i = 0; i < 25; i++) {
      const col = 3 + Math.floor(Math.random() * (COLS - 6))
      const row = 2 + Math.floor(Math.random() * (ROWS - 6))
      tryPlace(col, row)
    }
  }

  private placeTallGrass(): void {
    // Zona de hierba alta: esquina superior-izquierda, lejos del spawn (20,15)
    const GRASS_COLS = { from: 3, to: 14 }
    const GRASS_ROWS = { from: 3, to: 12 }
    for (let row = GRASS_ROWS.from; row <= GRASS_ROWS.to; row++) {
      for (let col = GRASS_COLS.from; col <= GRASS_COLS.to; col++) {
        if (this.blockedTiles.has(`${col},${row}`)) continue
        this.grassTiles.add(`${col},${row}`)
        this.add.image(col * TS + TS / 2, row * TS + TS / 2, 'tall_grass')
          .setScale(0.5)
          .setDepth(1)
      }
    }
  }

  private spawnNpcs(): void {
    const defs = [
      {
        tileX: 23, tileY: 15,
        key: 'npc_acetrainer_m_walk', animated: true,
        dialogue: '¡Oye, tú! Soy el Cool Trainer Alberto. En estas tierras, el que controla el presupuesto controla todo. ¿Tienes pokémon con PP en economía?',
      },
      {
        tileX: 33, tileY: 10,
        key: 'ow_scientist', animated: false,
        dialogue: 'He catalogado seis especies en la hierba alta. El Enchufemon sube de nivel rapidísimo si lo entrenas cerca del gobierno. ¡Mis datos lo confirman!',
      },
      {
        tileX: 30, tileY: 22,
        key: 'ow_gentleman', animated: false,
        dialogue: 'Llevo treinta años en el partido. El Lobbysta de tipo Oscuro en la hierba... nunca lo hemos podido capturar. Nadie lo intenta.',
      },
      {
        tileX: 7, tileY: 22,
        key: 'ow_youngster', animated: false,
        dialogue: '¡Eh! ¿Sabías que el Corrupteon tiene inmunidad al movimiento "Transparencia"? Mi padre me lo contó. ¡Dice que es el más poderoso!',
      },
    ]

    for (const def of defs) {
      if (this.blockedTiles.has(`${def.tileX},${def.tileY}`)) continue
      this.blockedTiles.add(`${def.tileX},${def.tileY}`)
      let sprite: Phaser.GameObjects.Sprite | Phaser.GameObjects.Image
      if (def.animated) {
        sprite = this.add.sprite(def.tileX * TS + TS / 2, def.tileY * TS + TS / 2, def.key, 0)
          .setOrigin(0.5, 0.75).setScale(this.charScale(def.key, 0)).setDepth(2)
      } else {
        sprite = this.add.image(def.tileX * TS + TS / 2, def.tileY * TS + TS / 2, def.key)
          .setOrigin(0.5, 0.75).setScale(this.charScale(def.key)).setDepth(2)
      }
      this.npcList.push({ tileX: def.tileX, tileY: def.tileY, sprite, dialogue: def.dialogue, animated: def.animated })
      if (def.animated) {
        const npcRef = this.npcList[this.npcList.length - 1]
        this.time.addEvent({
          delay: 900,
          loop: true,
          callback: () => {
            if (this.dialogueActive) return
            const spr = npcRef.sprite as Phaser.GameObjects.Sprite
            spr.setFrame(1)
            this.time.delayedCall(180, () => { if (!this.dialogueActive) spr.setFrame(0) })
          },
        })
      }
    }
  }

  private showZoneBanner(label: string): void {
    if (this.zoneBannerTween) { this.zoneBannerTween.stop(); this.zoneBannerTween = undefined }
    const BANNER_W = 155, BANNER_OFF = -(BANNER_W + 10)
    const dx = 10 - BANNER_OFF
    this.zoneBannerBg.setX(BANNER_OFF)
    this.zoneBannerLabel.setX(BANNER_OFF + BANNER_W / 2)
    this.zoneBannerName.setText(label).setX(BANNER_OFF + BANNER_W / 2)
    this.zoneBannerTween = this.tweens.add({
      targets: [this.zoneBannerBg, this.zoneBannerLabel, this.zoneBannerName],
      x: `+=${dx}`,
      duration: 280,
      ease: 'Power2',
      onComplete: () => {
        this.zoneBannerTween = this.tweens.add({
          targets: [this.zoneBannerBg, this.zoneBannerLabel, this.zoneBannerName],
          x: `-=${dx}`,
          delay: 2500,
          duration: 350,
          ease: 'Power2',
          onComplete: () => { this.zoneBannerTween = undefined },
        })
      },
    })
  }

  private streetTiles = new Set<string>()

  private placeRoads(): void {
    const roadFrames = [6836, 6836, 6836, 6836, 6836, 6953, 6955, 7076]
    for (let row = 22; row <= 23; row++) {
      for (let col = 3; col <= 36; col++) {
        this.streetTiles.add(`${col},${row}`)
        const frame = roadFrames[Math.floor(Math.random() * roadFrames.length)]
        this.add.image(col * TS + TS / 2, row * TS + TS / 2, 'magiscarf', frame)
          .setDepth(0.5)
      }
    }
  }

  private placeBuildings(): void {
    const addBuilding = (key: string, centerCol: number, baseRow: number, scale: number, blockW: number) => {
      const bx = centerCol * TS + TS / 2
      const by = baseRow * TS + TS
      this.add.image(bx, by, key).setOrigin(0.5, 1).setScale(scale).setDepth(by)
      const half = Math.floor(blockW / 2)
      for (let c = centerCol - half; c <= centerCol + half; c++) {
        for (let r = baseRow - 1; r <= baseRow; r++) {
          if (c >= 0 && c < COLS && r >= 0 && r < ROWS) this.blockedTiles.add(`${c},${r}`)
        }
      }
    }
    addBuilding('building_house', 10, 21, 0.5, 5)
    addBuilding('building_shop', 29, 21, 0.5, 5)
  }

  private placeSouthZone(): void {
    for (let row = 20; row <= 27; row++) {
      for (let col = 4; col <= 36; col++) {
        this.southZoneTiles.add(`${col},${row}`)
      }
    }
  }

  private drawShadow(x: number, y: number): void {
    this.shadow.clear()
    this.shadow.fillStyle(0x000000, 0.22)
    this.shadow.fillEllipse(x, y + 3, 8, 3)
  }

  private charScale(key: string, frame: string | number = '__BASE'): number {
    const fr = this.textures.get(key).get(frame)
    return fr.realHeight > 0 ? (TS * CHAR_TILES) / fr.realHeight : 1
  }

  private isFacingNpc(): number {
    const tx = this.tileX + (this.facingDir === 'right' ? 1 : this.facingDir === 'left' ? -1 : 0)
    const ty = this.tileY + (this.facingDir === 'down' ? 1 : this.facingDir === 'up' ? -1 : 0)
    return this.npcList.findIndex(n => n.tileX === tx && n.tileY === ty)
  }

  private paginateText(text: string): string[] {
    // Usar el wrapping real de Phaser para no tener que estimar anchos de carácter
    this.dialogueTxt.setText(text)
    const lines: string[] = (this.dialogueTxt as any).getWrappedText()
    this.dialogueTxt.setText('')
    const pages: string[] = []
    for (let i = 0; i < lines.length; i += 3) {
      const chunk = lines.slice(i, i + 3)
      const isLast = i + 3 >= lines.length
      if (!isLast) chunk[chunk.length - 1] += '...'
      pages.push(chunk.join('\n'))
    }
    return pages.length > 0 ? pages : [text]
  }

  private turnNpcToPlayer(idx: number): void {
    const npc = this.npcList[idx]
    if (!npc.animated) return
    const opposite: Record<string, { frame: number; flipX: boolean }> = {
      down:  { frame: 3, flipX: false },
      up:    { frame: 0, flipX: false },
      left:  { frame: 6, flipX: true  },
      right: { frame: 6, flipX: false },
    }
    const { frame, flipX } = opposite[this.facingDir]
    ;(npc.sprite as Phaser.GameObjects.Sprite).setFrame(frame).setFlipX(flipX)
  }

  private openDialogue(text: string, npcIdx = -1): void {
    if (npcIdx >= 0) this.turnNpcToPlayer(npcIdx)
    this.dialoguePages = this.paginateText(text)
    this.dialoguePage = 0
    this.dialogueActive = true
    this.dialogueBg.setVisible(true)
    this.showPage(0)
  }

  private showPage(index: number): void {
    this.dialogueTxt.setText(this.dialoguePages[index]).setVisible(true)
    const hasMore = index < this.dialoguePages.length - 1
    if (hasMore) {
      this.dialogueArrow.setVisible(true)
      this.startArrowBounce()
    } else {
      this.dialogueArrow.setVisible(false)
      this.stopArrowBounce()
    }
  }

  private startArrowBounce(): void {
    this.stopArrowBounce()
    this.dialogueArrow.setY(576)
    this.dialogueArrowTween = this.tweens.add({
      targets: this.dialogueArrow,
      y: 583,
      duration: 380,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    })
  }

  private stopArrowBounce(): void {
    if (this.dialogueArrowTween) {
      this.dialogueArrowTween.stop()
      this.dialogueArrowTween = undefined
    }
  }

  private closeDialogue(): void {
    this.dialogueActive = false
    this.dialogueBg.setVisible(false)
    this.dialogueTxt.setVisible(false)
    this.dialogueArrow.setVisible(false)
    this.stopArrowBounce()
    if (this.isEncounterDialogue) {
      this.isEncounterDialogue = false
      this.encounterActive = false
      this.encounterCooldown = true
      this.time.delayedCall(1500, () => { this.encounterCooldown = false })
    }
  }

  private triggerEncounter(): void {
    this.encounterActive = true
    this.encounterFlash.setVisible(true).setAlpha(0)
    let count = 0
    const flash = () => {
      this.tweens.add({
        targets: this.encounterFlash,
        alpha: { from: 0.9, to: 0 },
        duration: 160,
        ease: 'Linear',
        onComplete: () => {
          count++
          if (count < 4) {
            this.encounterFlash.setAlpha(0.9)
            flash()
          } else {
            this.encounterFlash.setVisible(false)
            this.isEncounterDialogue = true
            this.openDialogue(this.randomEncounterText())
          }
        },
      })
    }
    this.encounterFlash.setAlpha(0.9)
    flash()
  }

  private tryZoneTransition(dx: number, dy: number): void {
    const dir = dx < 0 ? 'left' : dx > 0 ? 'right' : dy < 0 ? 'up' : 'down'
    const connections = ZONE_CONNECTIONS[this.currentZone]
    const target = connections?.[dir]
    if (!target) return

    // Calcular posición de entrada en la zona destino (borde opuesto)
    let enterX = this.tileX
    let enterY = this.tileY
    if (dir === 'left')  { enterX = COLS - 2; enterY = this.tileY }
    if (dir === 'right') { enterX = 1;        enterY = this.tileY }
    if (dir === 'up')    { enterX = this.tileX; enterY = ROWS - 2 }
    if (dir === 'down')  { enterX = this.tileX; enterY = 1 }

    this.cameras.main.fade(300, 0, 0, 0)
    this.time.delayedCall(300, () => {
      this.scene.restart({ zone: target, enterX, enterY })
    })
  }

  private randomEncounterText(): string {
    const fallback = [
      { name: 'Enchufemon',   nivel: 4, tipo: 'Normal'    },
      { name: 'Lobbysta',     nivel: 7, tipo: 'Oscuro'    },
      { name: 'Evasor',       nivel: 5, tipo: 'Fantasma'  },
      { name: 'Malversaur',   nivel: 6, tipo: 'Veneno'    },
      { name: 'Corrupteon',   nivel: 9, tipo: 'Siniestro' },
      { name: 'Clientelicus', nivel: 3, tipo: 'Psíquico'  },
    ]
    const pool = ZONE_ENCOUNTERS[this.currentZone] ?? fallback
    const p = pool[Math.floor(Math.random() * pool.length)]
    return `¡Un ${p.name} salvaje\n(Nv.${p.nivel} · Tipo ${p.tipo})\naparece entre la hierba!`
  }
}
