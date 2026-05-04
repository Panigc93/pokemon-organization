import Phaser from 'phaser'

const TS             = 16
const COLS           = 50
const ROWS           = 40
const MAGISCARF_COLS = 120
const PANEL_X  = 620
const PANEL_W  = 180
const MAP_VP_W = 620
const CELL     = 34
const PAL_COLS = 5
const PAL_Y0   = 44

// ─── World zones ──────────────────────────────────────────────────────────────

export const ZONES = [
  'Vallecas',
  'Carabanchel',
  'Lavapiés',
  'Malasaña',
  'La Latina',
  'Puerta del Sol',
  'Gran Vía',
  'El Retiro',
  'Chueca',
  'Salamanca',
  'Moncloa',
  'Congreso',
  'Ruta 1 · Vallecas–Sol',
  'Ruta 2 · Sol–Gran Vía',
  'Ruta 3 · Malasaña–Retiro',
  'Ruta 4 · Salamanca–Moncloa',
  'Barajas',
  'Palacio Real',
]

// ─── Types ────────────────────────────────────────────────────────────────────

type ItemKind = 'floor_tile' | 'terrain_tile' | 'npc' | 'building' | 'deco' | 'stamp' | 'erase'

interface BuildingStamp {
  id     : string
  label  : string
  srcRow : number
  srcCol : number
  cols   : number
  rows   : number
}

interface PaletteItem {
  id    : string
  label : string
  sheet : string
  frame?: number
  kind  : ItemKind
  stamp?: BuildingStamp
}

interface TileEntry  { sheet: string; frame: number; solid?: boolean }
interface ObjEntry   { key: string; kind: Exclude<ItemKind, 'floor_tile' | 'terrain_tile' | 'stamp' | 'erase'> }

interface ZoneData {
  floor: Map<string, TileEntry>
  objs:  Map<string, ObjEntry>
}

// ─── Palette data ─────────────────────────────────────────────────────────────

const GRASS_ITEMS: PaletteItem[] = [
  { id: 'grass_0', label: 'Hierba',   sheet: 'grass_sheet', frame: 0, kind: 'floor_tile' },
  { id: 'grass_1', label: 'Hierba1',  sheet: 'grass_sheet', frame: 1, kind: 'floor_tile' },
  { id: 'grass_2', label: 'Hierba2',  sheet: 'grass_sheet', frame: 2, kind: 'floor_tile' },
  { id: 'grass_3', label: 'Hierba3',  sheet: 'grass_sheet', frame: 3, kind: 'floor_tile' },
  // Magiscarf solid floors: asphalt gray, sandy, stone, red carpet, dark teal
  { id: 'mf_gray',   label: 'Asfalto',  sheet: 'magiscarf', frame: 6836, kind: 'floor_tile' },
  { id: 'mf_gray2',  label: 'Asfalto2', sheet: 'magiscarf', frame: 6953, kind: 'floor_tile' },
  { id: 'mf_gray3',  label: 'Asfalto3', sheet: 'magiscarf', frame: 6955, kind: 'floor_tile' },
  { id: 'mf_gray4',  label: 'Asfalto4', sheet: 'magiscarf', frame: 7076, kind: 'floor_tile' },
  { id: 'mf_sand',   label: 'Arena',    sheet: 'magiscarf', frame: 10646, kind: 'floor_tile' },
  { id: 'mf_sand2',  label: 'Arena2',   sheet: 'magiscarf', frame: 10647, kind: 'floor_tile' },
  { id: 'mf_sand3',  label: 'Arena3',   sheet: 'magiscarf', frame: 10766, kind: 'floor_tile' },
  { id: 'mf_stone',  label: 'Piedra',   sheet: 'magiscarf', frame: 10767, kind: 'floor_tile' },
  { id: 'mf_red',    label: 'Rojo',     sheet: 'magiscarf', frame: 10886, kind: 'floor_tile' },
  { id: 'mf_teal',   label: 'Agua',     sheet: 'magiscarf', frame: 10888, kind: 'floor_tile' },
  { id: 'mf_cobble', label: 'Adoquin',  sheet: 'magiscarf', frame: 7194, kind: 'floor_tile' },
  { id: 'mf_cobble2',label: 'Adoq2',   sheet: 'magiscarf', frame: 7076, kind: 'floor_tile' },
  { id: 'mf_path',   label: 'Camino',   sheet: 'magiscarf', frame: 7633, kind: 'floor_tile' },
]

// shawn_tiles curated frames (16×16 each, 21 cols)
const SHAWN_ITEMS: PaletteItem[] = [
  // Terrain/ground
  { id: 'sh_0',   label: 'Bosque',  sheet: 'shawn_tiles', frame: 0,   kind: 'terrain_tile' },
  { id: 'sh_1',   label: 'Bosq1',   sheet: 'shawn_tiles', frame: 1,   kind: 'terrain_tile' },
  { id: 'sh_2',   label: 'Bosq2',   sheet: 'shawn_tiles', frame: 2,   kind: 'terrain_tile' },
  { id: 'sh_3',   label: 'Bosq3',   sheet: 'shawn_tiles', frame: 3,   kind: 'terrain_tile' },
  { id: 'sh_21',  label: 'Hoja',    sheet: 'shawn_tiles', frame: 21,  kind: 'terrain_tile' },
  { id: 'sh_22',  label: 'Hoja2',   sheet: 'shawn_tiles', frame: 22,  kind: 'terrain_tile' },
  { id: 'sh_42',  label: 'Arbus',   sheet: 'shawn_tiles', frame: 42,  kind: 'terrain_tile' },
  { id: 'sh_43',  label: 'Arbus2',  sheet: 'shawn_tiles', frame: 43,  kind: 'terrain_tile' },
  { id: 'sh_63',  label: 'Roca',    sheet: 'shawn_tiles', frame: 63,  kind: 'terrain_tile' },
  { id: 'sh_64',  label: 'Roca2',   sheet: 'shawn_tiles', frame: 64,  kind: 'terrain_tile' },
  { id: 'sh_84',  label: 'Roca3',   sheet: 'shawn_tiles', frame: 84,  kind: 'terrain_tile' },
  { id: 'sh_85',  label: 'Agua',    sheet: 'shawn_tiles', frame: 85,  kind: 'terrain_tile' },
  { id: 'sh_105', label: 'Lago',    sheet: 'shawn_tiles', frame: 105, kind: 'terrain_tile' },
  { id: 'sh_106', label: 'Lago2',   sheet: 'shawn_tiles', frame: 106, kind: 'terrain_tile' },
  { id: 'sh_126', label: 'Nieve',   sheet: 'shawn_tiles', frame: 126, kind: 'terrain_tile' },
  { id: 'sh_147', label: 'Tierra',  sheet: 'shawn_tiles', frame: 147, kind: 'terrain_tile' },
  { id: 'sh_148', label: 'Tierra2', sheet: 'shawn_tiles', frame: 148, kind: 'terrain_tile' },
  { id: 'sh_168', label: 'Piedra',  sheet: 'shawn_tiles', frame: 168, kind: 'terrain_tile' },
  { id: 'sh_189', label: 'Cesped',  sheet: 'shawn_tiles', frame: 189, kind: 'terrain_tile' },
  { id: 'sh_190', label: 'Cesped2', sheet: 'shawn_tiles', frame: 190, kind: 'terrain_tile' },
  { id: 'sh_210', label: 'Suelo',   sheet: 'shawn_tiles', frame: 210, kind: 'terrain_tile' },
  { id: 'sh_231', label: 'Camino',  sheet: 'shawn_tiles', frame: 231, kind: 'terrain_tile' },
  { id: 'sh_232', label: 'Camin2',  sheet: 'shawn_tiles', frame: 232, kind: 'terrain_tile' },
  { id: 'sh_252', label: 'Camin3',  sheet: 'shawn_tiles', frame: 252, kind: 'terrain_tile' },
  { id: 'sh_273', label: 'Muro',    sheet: 'shawn_tiles', frame: 273, kind: 'terrain_tile' },
  { id: 'sh_294', label: 'Muro2',   sheet: 'shawn_tiles', frame: 294, kind: 'terrain_tile' },
  { id: 'sh_315', label: 'Borde',   sheet: 'shawn_tiles', frame: 315, kind: 'terrain_tile' },
  { id: 'sh_336', label: 'Borde2',  sheet: 'shawn_tiles', frame: 336, kind: 'terrain_tile' },
]

const NPC_KEYS = [
  'ow_cooltrainer', 'ow_hiker', 'ow_gentleman', 'ow_scientist',
  'ow_bird_keeper', 'ow_camper', 'ow_youngster', 'ow_beauty',
  'ow_sailor', 'ow_fisherman', 'ow_old_lady', 'ow_lady',
  'ow_picnicker', 'ow_bug_catcher', 'ow_pikachu', 'ow_bro',
  'ow_bro2', 'ow_leaf', 'ow_may', 'ow_swimmer_f',
  'ow_swimmer_m', 'ow_tuber', 'ow_cooltrainer_f',
]
const NPC_ITEMS: PaletteItem[] = NPC_KEYS.map(k => ({
  id: k, label: k.replace('ow_', ''), sheet: k, kind: 'npc' as const,
}))

// Building stamps: rectangular selections from magiscarf tileset placed all at once
const BUILDING_STAMPS: BuildingStamp[] = [
  { id: 'bs_dome_verde', label: 'CentroP',  srcRow: 127, srcCol: 0,  cols: 8,  rows: 8 },
  { id: 'bs_dome_azul',  label: 'DomeAzul', srcRow: 127, srcCol: 26, cols: 10, rows: 8 },
  { id: 'bs_casa_arco',  label: 'CasaArco', srcRow: 128, srcCol: 9,  cols: 11, rows: 9 },
  { id: 'bs_torii',      label: 'Torii',    srcRow: 139, srcCol: 0,  cols: 11, rows: 6 },
  { id: 'bs_cristal',    label: 'Cristal',  srcRow: 139, srcCol: 14, cols: 9,  rows: 6 },
  { id: 'bs_madera',     label: 'Madera',   srcRow: 139, srcCol: 32, cols: 12, rows: 6 },
]

const BUILDING_ITEMS: PaletteItem[] = BUILDING_STAMPS.map(s => ({
  id: s.id, label: s.label, sheet: 'magiscarf',
  frame: s.srcRow * MAGISCARF_COLS + s.srcCol,
  kind: 'stamp' as const,
  stamp: s,
}))

const DECO_ITEMS: PaletteItem[] = [
  { id: 'tree',       label: 'Arbol',    sheet: 'tree',       kind: 'deco' },
  { id: 'tall_grass', label: 'HierbAlta', sheet: 'tall_grass', kind: 'deco' },
  // Magiscarf trees (rows 0-5, multiple tree types in 2×2 tiles)
  { id: 'mt_0',   label: 'Pino',   sheet: 'magiscarf', frame: 0,   kind: 'deco' },
  { id: 'mt_2',   label: 'Pino2',  sheet: 'magiscarf', frame: 2,   kind: 'deco' },
  { id: 'mt_4',   label: 'Pino3',  sheet: 'magiscarf', frame: 4,   kind: 'deco' },
  { id: 'mt_6',   label: 'Pino4',  sheet: 'magiscarf', frame: 6,   kind: 'deco' },
  { id: 'mt_8',   label: 'Pino5',  sheet: 'magiscarf', frame: 8,   kind: 'deco' },
  { id: 'mt_10',  label: 'Pino6',  sheet: 'magiscarf', frame: 10,  kind: 'deco' },
  // Bare trees row 30
  { id: 'mt_bt0', label: 'Seco',   sheet: 'magiscarf', frame: 3600, kind: 'deco' },
  { id: 'mt_bt1', label: 'Seco2',  sheet: 'magiscarf', frame: 3601, kind: 'deco' },
  { id: 'mt_bt2', label: 'Seco3',  sheet: 'magiscarf', frame: 3602, kind: 'deco' },
  // Fences (rows 88-92)
  { id: 'mf_wfh', label: 'VallH',  sheet: 'magiscarf', frame: 10566, kind: 'deco' },
  { id: 'mf_wfv', label: 'VallV',  sheet: 'magiscarf', frame: 10567, kind: 'deco' },
  { id: 'mf_wfc', label: 'VallC',  sheet: 'magiscarf', frame: 10568, kind: 'deco' },
  { id: 'mf_bfh', label: 'MadrH',  sheet: 'magiscarf', frame: 10572, kind: 'deco' },
  { id: 'mf_bfv', label: 'MadrV',  sheet: 'magiscarf', frame: 10573, kind: 'deco' },
  { id: 'mf_bfc', label: 'MadrC',  sheet: 'magiscarf', frame: 10574, kind: 'deco' },
  // Flower arch
  { id: 'mf_arch0', label: 'Arco',  sheet: 'magiscarf', frame: 10680, kind: 'deco' },
  { id: 'mf_arch1', label: 'Arco2', sheet: 'magiscarf', frame: 10682, kind: 'deco' },
]

const CATS = ['Suelo', 'Terreno', 'NPCs', 'Edif', 'Deco', 'Borrar']
const ITEMS_PER_PAGE = PAL_COLS * Math.floor((500 - PAL_Y0) / CELL)  // ~65

// ─── Scene ────────────────────────────────────────────────────────────────────

export class EditorScene extends Phaser.Scene {
  // Zone state
  private currentZoneIdx = 0
  private allMaps: Map<string, ZoneData> = new Map()

  // Active zone working data
  private floorGrid: Map<string, TileEntry> = new Map()
  private objGrid:   Map<string, ObjEntry>  = new Map()

  // Rendered map images
  private floorImgs = new Map<string, Phaser.GameObjects.Image>()
  private objImgs   = new Map<string, Phaser.GameObjects.Image>()

  // Cameras
  private mapCam!: Phaser.Cameras.Scene2D.Camera
  private uiCam!:  Phaser.Cameras.Scene2D.Camera
  private mapZoom  = 2

  // Tileset picker state
  private tilesetPickMode = false
  private tsPickDragging  = false
  private tsPickStart     = { worldX: 0, worldY: 0 }
  private tsPickImg?:    Phaser.GameObjects.Image
  private tsPickSelGfx?: Phaser.GameObjects.Graphics
  private mapZoomSaved   = 2
  private customStamps: PaletteItem[] = []

  // Pointer state
  private painting = false
  private panning  = false
  private panRef   = { sx: 0, sy: 0, scx: 0, scy: 0 }

  // Editor state
  private selectedItem: PaletteItem | null = null
  private activeCat    = 0
  private floorPage    = 0

  // UI pools
  private uiPool: Phaser.GameObjects.GameObject[] = []
  private palPool: Phaser.GameObjects.GameObject[] = []

  // Reusable UI refs
  private catBgs:    Phaser.GameObjects.Rectangle[] = []
  private pagePrev!: Phaser.GameObjects.Text
  private pageNext!: Phaser.GameObjects.Text
  private pageInfo!: Phaser.GameObjects.Text
  private selLabel!: Phaser.GameObjects.Text
  private zonePrev!: Phaser.GameObjects.Text
  private zoneNext!: Phaser.GameObjects.Text
  private zoneLabel!: Phaser.GameObjects.Text
  private statusMsg!: Phaser.GameObjects.Text

  // Map graphics
  private gridGfx!:   Phaser.GameObjects.Graphics
  private cursorGfx!: Phaser.GameObjects.Graphics

  constructor() {
    super({ key: 'EditorScene', active: false })
  }

  // ── Lifecycle ───────────────────────────────────────────────────────────────

  create(): void {
    this.loadFromStorage()

    const initData = this.scene.settings.data as { zone?: string } | undefined
    if (initData?.zone) {
      const idx = ZONES.indexOf(initData.zone)
      if (idx >= 0) this.currentZoneIdx = idx
    }

    const mapBg = this.add.rectangle(0, 0, COLS * TS, ROWS * TS, 0x1a2a1a).setOrigin(0, 0).setDepth(0)
    this.gridGfx   = this.add.graphics().setDepth(10)
    this.cursorGfx = this.add.graphics().setDepth(30)
    this.drawGrid()

    this.buildUI()
    this.setupCameras([mapBg])
    this.setupInput()
    this.renderCurrentZone()
    this.renderPalette()
  }

  shutdown(): void {
    this.clearMapImages()
  }

  // ── Storage ─────────────────────────────────────────────────────────────────

  private loadFromStorage(): void {
    try {
      const raw = localStorage.getItem('poke_politico_maps_v1')
      if (raw) {
        const parsed = JSON.parse(raw) as {
          version: number
          zones: Record<string, { tiles: Array<{col:number;row:number;sheet:string;frame:number;solid?:boolean}>, objects: Array<{col:number;row:number;key:string;type:string}> }>
        }
        if (parsed.zones) {
          for (const [zoneName, zd] of Object.entries(parsed.zones)) {
            const floor = new Map<string, TileEntry>()
            const objs  = new Map<string, ObjEntry>()
            for (const t of zd.tiles   ?? []) floor.set(`${t.col},${t.row}`, { sheet: t.sheet, frame: t.frame, solid: t.solid })
            for (const o of zd.objects ?? []) objs.set(`${o.col},${o.row}`,  { key: o.key, kind: o.type as ObjEntry['kind'] })
            this.allMaps.set(zoneName, { floor, objs })
          }
        }
      }
    } catch { /* ignore bad storage */ }

    // Ensure all zones have entries
    for (const z of ZONES) {
      if (!this.allMaps.has(z)) this.allMaps.set(z, { floor: new Map(), objs: new Map() })
    }
    this.loadZone(this.currentZoneIdx)
  }

  private saveToStorage(): void {
    // Flush current zone to allMaps
    this.allMaps.set(ZONES[this.currentZoneIdx], { floor: new Map(this.floorGrid), objs: new Map(this.objGrid) })

    const zonesObj: Record<string, unknown> = {}
    for (const [name, zd] of this.allMaps) {
      zonesObj[name] = {
        tiles: Array.from(zd.floor.entries()).map(([k, v]) => {
          const [c, r] = k.split(',').map(Number)
          return { col: c, row: r, sheet: v.sheet, frame: v.frame, solid: v.solid ?? false }
        }),
        objects: Array.from(zd.objs.entries()).map(([k, v]) => {
          const [c, r] = k.split(',').map(Number)
          return { col: c, row: r, key: v.key, type: v.kind }
        }),
      }
    }

    localStorage.setItem('poke_politico_maps_v1', JSON.stringify({ version: 1, zones: zonesObj }))
    this.showStatus('Guardado en localStorage')
  }

  private downloadBackup(): void {
    const raw = localStorage.getItem('poke_politico_maps_v1') ?? '{}'
    const blob = new Blob([raw], { type: 'application/json' })
    const url  = URL.createObjectURL(blob)
    const a    = document.createElement('a')
    a.href = url; a.download = 'poke_politico_maps_backup.json'; a.click()
    URL.revokeObjectURL(url)
    this.showStatus('Backup descargado')
  }

  private showStatus(msg: string): void {
    this.statusMsg.setText(msg).setVisible(true)
    this.time.delayedCall(2500, () => this.statusMsg.setVisible(false))
  }

  // ── Zone management ──────────────────────────────────────────────────────────

  private loadZone(idx: number): void {
    const name = ZONES[idx]
    const zd   = this.allMaps.get(name)!
    this.floorGrid = new Map(zd.floor)
    this.objGrid   = new Map(zd.objs)
  }

  private switchZone(dir: number): void {
    // Save current zone
    this.allMaps.set(ZONES[this.currentZoneIdx], { floor: new Map(this.floorGrid), objs: new Map(this.objGrid) })

    this.currentZoneIdx = (this.currentZoneIdx + dir + ZONES.length) % ZONES.length
    this.loadZone(this.currentZoneIdx)
    this.clearMapImages()
    this.renderCurrentZone()
    this.updateZoneUI()
  }

  private updateZoneUI(): void {
    const name = ZONES[this.currentZoneIdx]
    const short = name.length > 14 ? name.slice(0, 13) + '…' : name
    this.zoneLabel.setText(short)
  }

  // ── Zone rendering ────────────────────────────────────────────────────────────

  private clearMapImages(): void {
    this.floorImgs.forEach(img => img.destroy())
    this.objImgs.forEach(img => img.destroy())
    this.floorImgs.clear()
    this.objImgs.clear()
  }

  private renderCurrentZone(): void {
    this.clearMapImages()
    for (const [key, tile] of this.floorGrid) {
      const [col, row] = key.split(',').map(Number)
      this.renderFloorTile(col, row, tile.sheet, tile.frame)
    }
    for (const [key, obj] of this.objGrid) {
      const [col, row] = key.split(',').map(Number)
      this.renderObjTile(col, row, obj.key)
    }
  }

  private renderFloorTile(col: number, row: number, sheet: string, frame: number): void {
    const key = `${col},${row}`
    this.floorImgs.get(key)?.destroy()
    const img = this.add.image(col * TS + TS / 2, row * TS + TS / 2, sheet, frame).setDepth(1)
    this.uiCam.ignore(img)
    this.floorImgs.set(key, img)
  }

  private renderObjTile(col: number, row: number, texKey: string): void {
    const key = `${col},${row}`
    this.objImgs.get(key)?.destroy()
    const x = col * TS + TS / 2
    const y = row * TS + TS / 2
    const img = this.add.image(x, y, texKey).setDepth(y).setOrigin(0.5, 0.75)
    const tex  = this.textures.get(texKey)
    const fr   = tex.get('__BASE')
    const maxD = Math.max(fr.realWidth, fr.realHeight)
    const scl  = maxD > 0 ? Math.min((TS * 3) / maxD, 1.5) : 0.75
    img.setScale(scl)
    this.uiCam.ignore(img)
    this.objImgs.set(key, img)
  }

  // ── Grid ─────────────────────────────────────────────────────────────────────

  private drawGrid(): void {
    this.gridGfx.clear()
    this.gridGfx.lineStyle(1, 0x334433, 0.5)
    for (let c = 0; c <= COLS; c++) {
      this.gridGfx.moveTo(c * TS, 0); this.gridGfx.lineTo(c * TS, ROWS * TS)
    }
    for (let r = 0; r <= ROWS; r++) {
      this.gridGfx.moveTo(0, r * TS); this.gridGfx.lineTo(COLS * TS, r * TS)
    }
    this.gridGfx.strokePath()
  }

  // ── UI Build ─────────────────────────────────────────────────────────────────

  private ui<T extends Phaser.GameObjects.GameObject>(obj: T): T {
    this.uiPool.push(obj)
    return obj
  }

  private buildUI(): void {
    // Panel background
    this.ui(this.add.rectangle(PANEL_X, 0, PANEL_W, 600, 0x0d0d1a).setOrigin(0, 0).setDepth(50))
    this.ui(this.add.rectangle(PANEL_X, 0, 2, 600, 0x3344aa).setOrigin(0, 0).setDepth(51))

    // Title
    this.ui(this.add.text(PANEL_X + PANEL_W / 2, 4, 'MAP EDITOR', {
      fontSize: '7px', color: '#5577ff',
      fontFamily: "'Press Start 2P', monospace",
    }).setOrigin(0.5, 0).setDepth(51))

    // Category tabs
    const tabW = Math.floor((PANEL_W - 4) / CATS.length)
    for (let i = 0; i < CATS.length; i++) {
      const tx  = PANEL_X + 2 + i * tabW
      const bg  = this.ui(
        this.add.rectangle(tx, 18, tabW - 1, 18, i === 0 ? 0x2244aa : 0x1a1a33).setOrigin(0, 0).setDepth(51),
      ) as Phaser.GameObjects.Rectangle
      this.catBgs.push(bg)
      const txt = this.ui(
        this.add.text(tx + (tabW - 1) / 2, 27, CATS[i], {
          fontSize: '5px', color: i === 5 ? '#ff6666' : '#ccccff',
        }).setOrigin(0.5, 0.5).setDepth(52).setInteractive({ useHandCursor: true }),
      ) as Phaser.GameObjects.Text
      const idx = i
      txt.on('pointerdown', () => this.switchCat(idx))
      txt.on('pointerover',  () => { if (this.activeCat !== idx) bg.setFillStyle(0x252545) })
      txt.on('pointerout',   () => { if (this.activeCat !== idx) bg.setFillStyle(0x1a1a33) })
    }

    // Page navigation (floor tiles only)
    this.pagePrev = this.ui(
      this.add.text(PANEL_X + 6, 505, '< Prev', {
        fontSize: '6px', color: '#8899ff', backgroundColor: '#111133', padding: { x: 3, y: 2 },
      }).setOrigin(0, 0).setDepth(52).setInteractive({ useHandCursor: true }),
    ) as Phaser.GameObjects.Text
    this.pagePrev.on('pointerdown', () => this.changePage(-1))

    this.pageNext = this.ui(
      this.add.text(PANEL_X + PANEL_W - 6, 505, 'Next >', {
        fontSize: '6px', color: '#8899ff', backgroundColor: '#111133', padding: { x: 3, y: 2 },
      }).setOrigin(1, 0).setDepth(52).setInteractive({ useHandCursor: true }),
    ) as Phaser.GameObjects.Text
    this.pageNext.on('pointerdown', () => this.changePage(1))

    this.pageInfo = this.ui(
      this.add.text(PANEL_X + PANEL_W / 2, 506, '', {
        fontSize: '5px', color: '#666688',
      }).setOrigin(0.5, 0).setDepth(52),
    ) as Phaser.GameObjects.Text

    // Selection label
    this.selLabel = this.ui(
      this.add.text(PANEL_X + PANEL_W / 2, 520, 'Nada seleccionado', {
        fontSize: '5px', color: '#aaaacc', wordWrap: { width: PANEL_W - 8 }, align: 'center',
      }).setOrigin(0.5, 0).setDepth(52),
    ) as Phaser.GameObjects.Text

    // ── Zone navigation ──────────────────────────────────────────────────────
    this.ui(this.add.rectangle(PANEL_X, 535, PANEL_W, 1, 0x334466).setOrigin(0, 0).setDepth(51))
    this.ui(this.add.text(PANEL_X + PANEL_W / 2, 538, 'ZONA', {
      fontSize: '5px', color: '#6677aa',
    }).setOrigin(0.5, 0).setDepth(52))

    this.zonePrev = this.ui(
      this.add.text(PANEL_X + 4, 548, '< ', {
        fontSize: '8px', color: '#8899ff', backgroundColor: '#111133', padding: { x: 4, y: 2 },
      }).setOrigin(0, 0).setDepth(52).setInteractive({ useHandCursor: true }),
    ) as Phaser.GameObjects.Text
    this.zonePrev.on('pointerdown', () => this.switchZone(-1))

    this.zoneNext = this.ui(
      this.add.text(PANEL_X + PANEL_W - 4, 548, ' >', {
        fontSize: '8px', color: '#8899ff', backgroundColor: '#111133', padding: { x: 4, y: 2 },
      }).setOrigin(1, 0).setDepth(52).setInteractive({ useHandCursor: true }),
    ) as Phaser.GameObjects.Text
    this.zoneNext.on('pointerdown', () => this.switchZone(1))

    const zoneName = ZONES[this.currentZoneIdx]
    const shortName = zoneName.length > 14 ? zoneName.slice(0, 13) + '…' : zoneName
    this.zoneLabel = this.ui(
      this.add.text(PANEL_X + PANEL_W / 2, 556, shortName, {
        fontSize: '6px', color: '#ffffff', fontStyle: 'bold', align: 'center',
        wordWrap: { width: PANEL_W - 32 },
      }).setOrigin(0.5, 0).setDepth(52),
    ) as Phaser.GameObjects.Text

    // Status message
    this.statusMsg = this.ui(
      this.add.text(PANEL_X + PANEL_W / 2, 574, '', {
        fontSize: '5px', color: '#44ff88', backgroundColor: '#001100aa',
        padding: { x: 4, y: 2 }, align: 'center', wordWrap: { width: PANEL_W - 8 },
      }).setOrigin(0.5, 0).setDepth(52).setVisible(false),
    ) as Phaser.GameObjects.Text

    // Hint
    this.ui(this.add.text(PANEL_X + 2, 585, 'Izq=pintar  Der=borrar  S=salvar  D=backup', {
      fontSize: '4px', color: '#445566',
    }).setOrigin(0, 0).setDepth(52))
  }

  // ── Cameras ──────────────────────────────────────────────────────────────────

  private setupCameras(extraMapObjects: Phaser.GameObjects.GameObject[]): void {
    this.mapCam = this.cameras.main
    this.mapCam.setViewport(0, 0, MAP_VP_W, 600)
    this.mapCam.setZoom(this.mapZoom)
    this.mapCam.setBounds(0, 0, COLS * TS, ROWS * TS)
    this.mapCam.centerOn(COLS * TS / 2, ROWS * TS / 2)

    this.uiCam = this.cameras.add(0, 0, 800, 600).setName('editor-ui')
    this.uiCam.setScroll(0, 0)

    this.mapCam.ignore(this.uiPool)
    this.uiCam.ignore([this.gridGfx, this.cursorGfx, ...extraMapObjects])
  }

  // ── Input ─────────────────────────────────────────────────────────────────────

  private setupInput(): void {
    this.game.canvas.addEventListener('contextmenu', (e: MouseEvent) => {
      if (e.offsetX < MAP_VP_W) e.preventDefault()
    })

    this.input.on('pointerdown', (ptr: Phaser.Input.Pointer) => {
      if (ptr.x >= MAP_VP_W) return
      if (ptr.button === 1 || ptr.button === 2) {
        this.panning = true
        this.panRef = { sx: ptr.x, sy: ptr.y, scx: this.mapCam.scrollX, scy: this.mapCam.scrollY }
        return
      }
      if (this.tilesetPickMode) {
        const world = this.mapCam.getWorldPoint(ptr.x, ptr.y)
        this.tsPickStart   = { worldX: Math.floor(world.x / TS) * TS, worldY: Math.floor(world.y / TS) * TS }
        this.tsPickDragging = true
        return
      }
      this.painting = true
      this.applyBrush(ptr)
    })

    this.input.on('pointermove', (ptr: Phaser.Input.Pointer) => {
      if (this.panning) {
        const dx = (ptr.x - this.panRef.sx) / this.mapZoom
        const dy = (ptr.y - this.panRef.sy) / this.mapZoom
        this.mapCam.setScroll(this.panRef.scx - dx, this.panRef.scy - dy)
        return
      }
      if (this.tilesetPickMode) {
        if (this.tsPickDragging && this.tsPickSelGfx) {
          const world = this.mapCam.getWorldPoint(ptr.x, ptr.y)
          const sx = Math.min(this.tsPickStart.worldX, Math.floor(world.x / TS) * TS)
          const sy = Math.min(this.tsPickStart.worldY, Math.floor(world.y / TS) * TS)
          const ex = Math.max(this.tsPickStart.worldX, Math.floor(world.x / TS) * TS) + TS
          const ey = Math.max(this.tsPickStart.worldY, Math.floor(world.y / TS) * TS) + TS
          this.tsPickSelGfx.clear()
          this.tsPickSelGfx.fillStyle(0xff8800, 0.15)
          this.tsPickSelGfx.fillRect(sx, sy, ex - sx, ey - sy)
          this.tsPickSelGfx.lineStyle(2, 0xff8800, 1)
          this.tsPickSelGfx.strokeRect(sx, sy, ex - sx, ey - sy)
        }
        return
      }
      this.moveCursor(ptr)
      if (this.painting && ptr.x < MAP_VP_W) this.applyBrush(ptr)
    })

    this.input.on('pointerup', (ptr: Phaser.Input.Pointer) => {
      if (ptr.button === 1 || ptr.button === 2) {
        if (ptr.button === 2 && this.panning && !this.tilesetPickMode) {
          const moved = Math.abs(ptr.x - this.panRef.sx) + Math.abs(ptr.y - this.panRef.sy)
          if (moved < 3 && ptr.x < MAP_VP_W) {
            const world = this.mapCam.getWorldPoint(ptr.x, ptr.y)
            this.eraseAt(Math.floor(world.x / TS), Math.floor(world.y / TS))
          }
        }
        this.panning = false
        return
      }
      if (this.tilesetPickMode && this.tsPickDragging) {
        const world = this.mapCam.getWorldPoint(ptr.x, ptr.y)
        this.exitTilesetPick(true, { x: world.x, y: world.y })
        return
      }
      this.painting = false
    })

    this.input.on('wheel', (_p: unknown, _g: unknown, _dx: number, dy: number) => {
      if ((this.input.mousePointer?.x ?? 0) >= MAP_VP_W) return
      this.mapZoom = Phaser.Math.Clamp(this.mapZoom + (dy > 0 ? -0.25 : 0.25), 0.5, 6)
      this.mapCam.setZoom(this.mapZoom)
    })

    this.input.keyboard!.on('keydown-E',   () => {
      if (this.tilesetPickMode) { this.exitTilesetPick(false); return }
      this.exitEditor()
    })
    this.input.keyboard!.on('keydown-ESC', () => {
      if (this.tilesetPickMode) { this.exitTilesetPick(false); return }
      this.exitEditor()
    })
    this.input.keyboard!.on('keydown-S',   () => this.saveToStorage())
    this.input.keyboard!.on('keydown-D',   () => this.downloadBackup())

    const move = (dx: number, dy: number) => {
      const step = 8 / this.mapZoom
      this.mapCam.setScroll(this.mapCam.scrollX + dx * step, this.mapCam.scrollY + dy * step)
    }
    this.input.keyboard!.on('keydown-LEFT',  () => move(-1, 0))
    this.input.keyboard!.on('keydown-RIGHT', () => move(1,  0))
    this.input.keyboard!.on('keydown-UP',    () => move(0, -1))
    this.input.keyboard!.on('keydown-DOWN',  () => move(0,  1))
  }

  // ── Brush ─────────────────────────────────────────────────────────────────────

  private applyBrush(ptr: Phaser.Input.Pointer): void {
    const world = this.mapCam.getWorldPoint(ptr.x, ptr.y)
    const col   = Math.floor(world.x / TS)
    const row   = Math.floor(world.y / TS)
    if (col < 0 || col >= COLS || row < 0 || row >= ROWS) return

    if (this.activeCat === 5 || !this.selectedItem) {
      this.eraseAt(col, row); return
    }

    const item = this.selectedItem
    if (item.kind === 'floor_tile' || item.kind === 'terrain_tile') {
      const key = `${col},${row}`
      this.floorGrid.set(key, { sheet: item.sheet, frame: item.frame ?? 0 })
      this.renderFloorTile(col, row, item.sheet, item.frame ?? 0)
    } else if (item.kind === 'stamp' && item.stamp) {
      const s = item.stamp
      for (let r = 0; r < s.rows; r++) {
        for (let c = 0; c < s.cols; c++) {
          const tc = col + c
          const tr = row + r
          if (tc >= COLS || tr >= ROWS) continue
          const frame = (s.srcRow + r) * MAGISCARF_COLS + (s.srcCol + c)
          const k = `${tc},${tr}`
          this.floorGrid.set(k, { sheet: 'magiscarf', frame, solid: true })
          this.renderFloorTile(tc, tr, 'magiscarf', frame)
        }
      }
    } else {
      const key = `${col},${row}`
      this.objGrid.set(key, { key: item.sheet, kind: item.kind as ObjEntry['kind'] })
      this.renderObjTile(col, row, item.sheet)
    }
  }

  private eraseAt(col: number, row: number): void {
    const key = `${col},${row}`
    this.objImgs.get(key)?.destroy();   this.objImgs.delete(key);   this.objGrid.delete(key)
    this.floorImgs.get(key)?.destroy(); this.floorImgs.delete(key); this.floorGrid.delete(key)
  }

  // ── Cursor ────────────────────────────────────────────────────────────────────

  private moveCursor(ptr: Phaser.Input.Pointer): void {
    this.cursorGfx.clear()
    if (this.tilesetPickMode || ptr.x >= MAP_VP_W) return
    const world = this.mapCam.getWorldPoint(ptr.x, ptr.y)
    const col   = Math.floor(world.x / TS)
    const row   = Math.floor(world.y / TS)
    if (col < 0 || col >= COLS || row < 0 || row >= ROWS) return
    const erasing = this.activeCat === 5 || !this.selectedItem
    const stamp   = !erasing ? this.selectedItem?.stamp : undefined
    if (stamp) {
      this.cursorGfx.lineStyle(2, 0x44ff88, 0.9)
      this.cursorGfx.strokeRect(col * TS + 0.5, row * TS + 0.5, stamp.cols * TS - 1, stamp.rows * TS - 1)
    } else {
      const color = erasing ? 0xff4444 : 0xffff44
      this.cursorGfx.lineStyle(2, color, 0.9)
      this.cursorGfx.strokeRect(col * TS + 0.5, row * TS + 0.5, TS - 1, TS - 1)
      if (erasing) {
        this.cursorGfx.lineStyle(1, 0xff4444, 0.7)
        this.cursorGfx.lineBetween(col * TS + 2, row * TS + 2, (col + 1) * TS - 2, (row + 1) * TS - 2)
        this.cursorGfx.lineBetween((col + 1) * TS - 2, row * TS + 2, col * TS + 2, (row + 1) * TS - 2)
      }
    }
  }

  // ── Palette ───────────────────────────────────────────────────────────────────

  private switchCat(idx: number): void {
    this.activeCat = idx
    for (let i = 0; i < this.catBgs.length; i++) {
      this.catBgs[i].setFillStyle(i === idx ? 0x2244aa : 0x1a1a33)
    }
    this.floorPage = 0
    this.renderPalette()
  }

  private changePage(dir: number): void {
    if (this.activeCat !== 0) return
    const total   = GRASS_ITEMS.length + 25200
    const maxPage = Math.ceil(total / ITEMS_PER_PAGE) - 1
    this.floorPage = Phaser.Math.Clamp(this.floorPage + dir, 0, maxPage)
    this.renderPalette()
  }

  private renderPalette(): void {
    for (const obj of this.palPool) {
      this.mapCam.ignore([obj])
      obj.destroy()
    }
    this.palPool = []

    const items   = this.getPageItems()
    const showNav = this.activeCat === 0
    this.pagePrev.setVisible(showNav)
    this.pageNext.setVisible(showNav)
    this.pageInfo.setVisible(showNav)
    if (showNav) {
      const total   = GRASS_ITEMS.length + 25200
      const maxPage = Math.ceil(total / ITEMS_PER_PAGE) - 1
      this.pageInfo.setText(`${this.floorPage + 1} / ${maxPage + 1}`)
    }

    if (this.activeCat === 3) {
      const btn = this.add.text(PANEL_X + PANEL_W / 2, 37, '+ Definir nuevo', {
        fontSize: '5px', color: '#ffcc44', backgroundColor: '#223322',
        padding: { x: 4, y: 1 },
      }).setOrigin(0.5, 0).setDepth(52).setInteractive({ useHandCursor: true })
      btn.on('pointerdown', () => this.enterTilesetPick())
      this.palPool.push(btn)
      this.mapCam.ignore(btn)
    }

    items.forEach((item, i) => {
      const pcol = i % PAL_COLS
      const prow = Math.floor(i / PAL_COLS)
      const cx   = PANEL_X + 2 + pcol * CELL
      const cy   = PAL_Y0 + prow * CELL
      if (cy + CELL > 502) return

      const isSel = this.selectedItem?.id === item.id
      const bg = this.add.rectangle(cx, cy, CELL - 2, CELL - 2, isSel ? 0x3355cc : 0x151528)
        .setOrigin(0, 0).setDepth(52).setInteractive({ useHandCursor: true })

      let thumb: Phaser.GameObjects.Image
      const hw = (CELL - 2) / 2

      if (item.kind === 'erase') {
        thumb = this.add.image(cx + hw, cy + hw - 4, 'grass_sheet', 0).setAlpha(0)
        const gfx = this.add.graphics().setDepth(53)
        gfx.lineStyle(2, 0xff4444, 1)
        gfx.lineBetween(cx + 4, cy + 4, cx + CELL - 6, cy + CELL - 10)
        gfx.lineBetween(cx + CELL - 6, cy + 4, cx + 4, cy + CELL - 10)
        this.palPool.push(gfx)
        this.mapCam.ignore(gfx)
      } else if (item.frame !== undefined) {
        thumb = this.add.image(cx + hw, cy + hw - 4, item.sheet, item.frame).setDepth(53)
        const fr = this.textures.get(item.sheet).get(item.frame)
        const maxD = Math.max(fr.realWidth, fr.realHeight)
        if (maxD > 0) thumb.setScale(Math.min(26 / maxD, 2))
      } else {
        thumb = this.add.image(cx + hw, cy + hw - 4, item.sheet).setDepth(53)
        const fr = this.textures.get(item.sheet).get('__BASE')
        const maxD = Math.max(fr.realWidth, fr.realHeight)
        if (maxD > 0) thumb.setScale(Math.min(26 / maxD, 1.5))
      }

      const lbl = this.add.text(cx + hw, cy + CELL - 8, item.label.slice(0, 7), {
        fontSize: '4px', color: '#888899',
      }).setOrigin(0.5, 0).setDepth(53)

      bg.on('pointerdown', () => this.selectItem(item))
      bg.on('pointerover',  () => { if (this.selectedItem?.id !== item.id) bg.setFillStyle(0x222244) })
      bg.on('pointerout',   () => { if (this.selectedItem?.id !== item.id) bg.setFillStyle(0x151528) })

      this.palPool.push(bg, thumb, lbl)
      this.mapCam.ignore([bg, thumb, lbl])
    })
  }

  private getPageItems(): PaletteItem[] {
    switch (this.activeCat) {
      case 0: {
        const start  = this.floorPage * ITEMS_PER_PAGE
        const result: PaletteItem[] = []
        for (let i = start; i < start + ITEMS_PER_PAGE; i++) {
          if (i < GRASS_ITEMS.length) {
            result.push(GRASS_ITEMS[i])
          } else {
            const f = i - GRASS_ITEMS.length
            if (f < 25200) result.push({ id: `m_${f}`, label: `${f}`, sheet: 'magiscarf', frame: f, kind: 'floor_tile' })
          }
        }
        return result
      }
      case 1: return SHAWN_ITEMS
      case 2: return NPC_ITEMS
      case 3: return this.customStamps
      case 4: return DECO_ITEMS
      case 5: return [{ id: 'erase', label: 'Borrar', sheet: '', kind: 'erase' }]
      default: return []
    }
  }

  private selectItem(item: PaletteItem): void {
    if (item.kind === 'erase') {
      this.selectedItem = null
      this.switchCat(5); return
    }
    this.selectedItem = item
    this.selLabel.setText(item.label)
    this.renderPalette()
  }

  // ── Tileset picker ────────────────────────────────────────────────────────────

  private enterTilesetPick(): void {
    this.mapZoomSaved = this.mapZoom
    this.tilesetPickMode = true

    this.tsPickImg = this.add.image(0, 0, 'magiscarf', '__BASE').setOrigin(0, 0).setDepth(5)
    this.uiCam.ignore(this.tsPickImg)

    this.tsPickSelGfx = this.add.graphics().setDepth(20)
    this.uiCam.ignore(this.tsPickSelGfx)

    this.mapZoom = 2
    this.mapCam.setZoom(this.mapZoom)
    this.mapCam.setBounds(0, 0, 1920, 3360)
    this.mapCam.setScroll(0, 0)
    this.gridGfx.setVisible(false)
    this.cursorGfx.clear()

    this.showStatus('Arrastra para seleccionar. ESC=cancelar')
  }

  private exitTilesetPick(createStamp: boolean, endWorld?: { x: number; y: number }): void {
    this.tsPickDragging = false

    if (this.tsPickImg)    { this.tsPickImg.destroy();    this.tsPickImg    = undefined }
    if (this.tsPickSelGfx) { this.tsPickSelGfx.destroy(); this.tsPickSelGfx = undefined }

    if (createStamp && endWorld) {
      const MSCARF_ROWS = 210
      const sx = Phaser.Math.Clamp(Math.floor(this.tsPickStart.worldX / TS), 0, MAGISCARF_COLS - 1)
      const sy = Phaser.Math.Clamp(Math.floor(this.tsPickStart.worldY / TS), 0, MSCARF_ROWS - 1)
      const ex = Phaser.Math.Clamp(Math.floor(endWorld.x / TS), 0, MAGISCARF_COLS - 1)
      const ey = Phaser.Math.Clamp(Math.floor(endWorld.y / TS), 0, MSCARF_ROWS - 1)

      const srcCol = Math.min(sx, ex)
      const srcRow = Math.min(sy, ey)
      const cols   = Math.abs(ex - sx) + 1
      const rows   = Math.abs(ey - sy) + 1

      const id    = `cs_${Date.now()}`
      const label = `${cols}x${rows}`
      const stamp: BuildingStamp = { id, label, srcRow, srcCol, cols, rows }
      const item: PaletteItem   = {
        id, label, sheet: 'magiscarf',
        frame: srcRow * MAGISCARF_COLS + srcCol,
        kind: 'stamp', stamp,
      }
      this.customStamps.push(item)
    }

    this.tilesetPickMode = false
    this.mapZoom = this.mapZoomSaved
    this.mapCam.setZoom(this.mapZoom)
    this.mapCam.setBounds(0, 0, COLS * TS, ROWS * TS)
    this.mapCam.centerOn(COLS * TS / 2, ROWS * TS / 2)
    this.gridGfx.setVisible(true)

    if (createStamp && this.customStamps.length > 0) {
      this.activeCat = 3
      for (let i = 0; i < this.catBgs.length; i++) {
        this.catBgs[i].setFillStyle(i === 3 ? 0x2244aa : 0x1a1a33)
      }
      this.renderPalette()
      this.selectItem(this.customStamps[this.customStamps.length - 1])
    }
  }

  // ── Exit ──────────────────────────────────────────────────────────────────────

  private exitEditor(): void {
    this.saveToStorage()
    this.scene.stop('EditorScene')
    // Restart TestScene so it picks up the saved map changes
    const testScene = this.scene.get('TestScene')
    if (testScene) {
      this.scene.stop('TestScene')
      this.scene.start('TestScene', { zone: ZONES[this.currentZoneIdx] })
    }
  }
}
