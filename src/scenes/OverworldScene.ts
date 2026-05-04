import Phaser from 'phaser'
import { VallecasMap, TILE } from '../map/VallecasMap'
import { PlayerController } from '../player/PlayerController'
import { WildEncounter } from '../WildEncounter'
import { VALLECAS_ENCOUNTERS } from '../data/encounter-tables'
import { SPECIES } from '../data/pokemon-species'
import { VALLECAS_TRAINERS, canTrainerSee } from '../npc/TrainerNPC'
import { defeatedTrainers, getPlayerPokemon, healPlayerPokemon } from '../state/GameState'
import { ATENEO, CENTRO_SOCIAL, PLAZA } from '../data/locations'
import { Pokemon } from '../Pokemon'
import { UI_EVENTS } from './UIScene'

const TS = VallecasMap.TILE_SIZE

const TILE_COLORS: Record<number, number> = {
  [TILE.GRASS]:    0x4a7c59,
  [TILE.PLAZA]:    0xc4b882,
  [TILE.PATH]:     0x8b7355,
  [TILE.ROAD]:     0x3a3a3a,
  [TILE.BUILDING]: 0x5a5a7a,
  [TILE.WATER]:    0x1e5fa0,
  [TILE.TREE]:     0x4a7c59,
  [TILE.SAND]:     0xd4c08a,
}

export class OverworldScene extends Phaser.Scene {
  private mapData!: number[][]
  private playerSprite!: Phaser.GameObjects.Sprite
  private player!: PlayerController
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys
  private wasd!: {
    up: Phaser.Input.Keyboard.Key
    down: Phaser.Input.Keyboard.Key
    left: Phaser.Input.Keyboard.Key
    right: Phaser.Input.Keyboard.Key
  }
  private isMoving = false
  private grassSet!: Set<string>
  private readonly wildEncounter = new WildEncounter(0.15)
  private waterGfx!: Phaser.GameObjects.Graphics
  private waterPhase = 0
  private npcContainers: Map<number, Phaser.GameObjects.Container> = new Map()
  private ambientNpcContainers: Phaser.GameObjects.Container[] = []
  private walkFrame = 0
  private battlePending = false
  private facingLeft = false
  private facingDir: 'up' | 'down' | 'left' | 'right' = 'down'
  private activeDialogue: Phaser.GameObjects.Container | null = null
  private spaceKey!: Phaser.Input.Keyboard.Key
  private ambientNpcData: Array<{ tileX: number; tileY: number; dialogue: string }> = []
  private proximityHint: Phaser.GameObjects.Container | null = null
  private currentZoneName: string | null = null
  private playerShadow!: Phaser.GameObjects.Graphics
  private shiftKey!: Phaser.Input.Keyboard.Key
  private leafTimer = 0
  private lastSprintState = false
  private wanderNPCs: { container: Phaser.GameObjects.Container; img: Phaser.GameObjects.Image; tileX: number; tileY: number; walking: boolean }[] = []
  private playerIdleBreath?: Phaser.Tweens.Tween
  private treeAnimGfx!: Phaser.GameObjects.Graphics
  private treePositions: Array<{ col: number; row: number }> = []
  private grassAnimGfx!: Phaser.GameObjects.Graphics
  private grassPositions: Array<{ col: number; row: number; s: number }> = []
  private dialogueTypeTimer?: Phaser.Time.TimerEvent

  constructor() {
    super({ key: 'OverworldScene' })
  }

  init(data: { defeatedTrainerId?: number }): void {
    if (data.defeatedTrainerId !== undefined) {
      defeatedTrainers.add(data.defeatedTrainerId)
    }
    this.npcContainers.clear()
    this.ambientNpcContainers = []
    this.wanderNPCs = []
    this.isMoving = false
    this.battlePending = false
    this.waterPhase = 0
    this.currentZoneName = null
  }

  create(): void {
    this.mapData = VallecasMap.generate()
    this.grassSet = new Set(
      VallecasMap.getGrassZones(this.mapData).map(({ col, row }) => `${col},${row}`)
    )

    this.drawGroundLayer()
    this.waterGfx = this.add.graphics().setDepth(1)
    this.drawWater()
    this.drawBuildingLayer()
    this.drawPlazaDecorations()
    this.drawStreetLamps()
    this.drawRoadDecorations()
    this.drawSignposts()
    this.drawMarketStalls()
    this.drawMurals()
    this.drawRiverbankDetails()
    this.drawTreeLayer()
    this.treeAnimGfx = this.add.graphics().setDepth(3)
    this.treePositions = []
    this.grassAnimGfx = this.add.graphics().setDepth(1.5)
    this.grassPositions = []
    for (let row = 0; row < VallecasMap.ROWS; row++) {
      for (let col = 0; col < VallecasMap.COLS; col++) {
        const tile = this.mapData[row][col]
        if (tile === TILE.TREE) this.treePositions.push({ col, row })
        if (tile === TILE.GRASS) this.grassPositions.push({ col, row, s: col * 7 + row * 13 })
      }
    }
    this.addBuildingLabels()
    this.createNPCs()
    this.createAmbientNPCs()
    this.createPlayerAnimations()
    this.createPlayer()
    this.setupCamera()
    this.setupInput()
    this.addTimeOfDayOverlay()
    this.scheduleRain()
    this.scheduleBirds()
    this.startNightSparkles()
    this.startFountainRipples()
    if (!this.scene.isActive('UIScene')) {
      this.scene.launch('UIScene')
    }
    this.scene.bringToTop('UIScene')
  }

  // ── Rendering ──────────────────────────────────────────────────────────────

  private drawGroundLayer(): void {
    const gfx = this.add.graphics().setDepth(0)

    for (let row = 0; row < VallecasMap.ROWS; row++) {
      for (let col = 0; col < VallecasMap.COLS; col++) {
        const tile = this.mapData[row][col]
        const x = col * TS
        const y = row * TS

        // Base color
        gfx.fillStyle(TILE_COLORS[tile] ?? 0x4a7c59)
        gfx.fillRect(x, y, TS, TS)

        if (tile === TILE.ROAD) {
          gfx.fillStyle(0x2a2a2a)
          gfx.fillRect(x, y, TS, 1)
          gfx.fillRect(x, y + TS - 1, TS, 1)
          if (col % 4 < 2) {
            gfx.fillStyle(0xffdd00, 0.5)
            gfx.fillRect(x, y + TS / 2 - 1, TS, 1)
          }
          // Sidewalk strip on bordering non-road tiles handled separately
        }

        if (tile === TILE.PLAZA) {
          if ((row + col) % 2 === 0) {
            gfx.fillStyle(0xd4c090, 0.4)
            gfx.fillRect(x + 1, y + 1, TS - 2, TS - 2)
          }
          // Tile grout lines
          gfx.fillStyle(0xaaa070, 0.2)
          gfx.fillRect(x, y, TS, 1)
          gfx.fillRect(x, y, 1, TS)
        }

        if (tile === TILE.PATH) {
          gfx.fillStyle(0x9b8365, 0.45)
          gfx.fillRect(x + 2, y + 2, TS - 4, TS - 4)
          // Pebble dots
          if ((col * 5 + row * 3) % 7 === 0) {
            gfx.fillStyle(0x7a6040, 0.5)
            gfx.fillRect(x + ((col * 3) % 10) + 2, y + ((row * 7) % 10) + 2, 1, 1)
          }
        }

        if (tile === TILE.SAND) {
          gfx.fillStyle(0xe8d4a0, 0.5)
          gfx.fillRect(x + 1, y + 1, TS - 2, TS - 2)
          if ((col + row) % 3 === 0) {
            gfx.fillStyle(0xd4c080, 0.3)
            gfx.fillRect(x + 3, y + TS / 2, TS - 6, 1)
          }
        }

        if (tile === TILE.GRASS) {
          // Subtle shade variation per tile
          if ((row + col) % 3 === 0) {
            gfx.fillStyle(0x3d6844, 0.4)
            gfx.fillRect(x, y, TS, TS)
          }
          // Chunky 2px blades — Pokemon FRLG style
          const s = col * 7 + row * 13
          const b1x = x + (s % 4) + 1
          const b2x = x + ((s * 3) % 4) + 5
          const b3x = x + ((s * 7) % 3) + 9
          const b4x = x + 13
          // Dark blade bodies
          gfx.fillStyle(0x2a5430, 0.95)
          gfx.fillRect(b1x, y + 5, 2, 10)
          gfx.fillRect(b2x, y + 3, 2, 11)
          gfx.fillRect(b3x, y + 6, 2, 9)
          gfx.fillRect(b4x, y + 4, 2, 10)
          // Bright tips — lighter green peak
          gfx.fillStyle(0x66bb55, 0.9)
          gfx.fillRect(b1x, y + 2, 2, 4)
          gfx.fillRect(b2x, y + 0, 2, 4)
          gfx.fillRect(b3x, y + 3, 2, 4)
          gfx.fillRect(b4x, y + 1, 2, 4)
          // Flowers (sparse)
          if (s % 9 === 0) {
            gfx.fillStyle(0xffee88, 0.9)
            gfx.fillRect(x + ((s * 5) % 10) + 2, y + 2, 2, 2)
          } else if (s % 11 === 0) {
            gfx.fillStyle(0xff88aa, 0.75)
            gfx.fillRect(x + ((s * 7) % 10) + 2, y + 3, 2, 2)
          }
        }
      }
    }

    // Shoreline foam: bright strip on water edges bordering land
    gfx.fillStyle(0xaaddff, 0.5)
    for (let row = 0; row < VallecasMap.ROWS; row++) {
      for (let col = 0; col < VallecasMap.COLS; col++) {
        if (this.mapData[row][col] !== TILE.WATER) continue
        const x = col * TS
        const y = row * TS
        if (this.mapData[row - 1]?.[col] !== TILE.WATER) gfx.fillRect(x + 1, y, TS - 2, 2)
        if (this.mapData[row]?.[col - 1] !== TILE.WATER) gfx.fillRect(x, y + 1, 2, TS - 2)
        if (this.mapData[row + 1]?.[col] !== TILE.WATER) gfx.fillRect(x + 1, y + TS - 2, TS - 2, 2)
        if (this.mapData[row]?.[col + 1] !== TILE.WATER) gfx.fillRect(x + TS - 2, y + 1, 2, TS - 2)
      }
    }
  }

  private drawWater(): void {
    this.waterGfx.clear()
    const phase = Math.floor(this.waterPhase)

    for (let row = 0; row < VallecasMap.ROWS; row++) {
      for (let col = 0; col < VallecasMap.COLS; col++) {
        if (this.mapData[row][col] !== TILE.WATER) continue
        const x = col * TS
        const y = row * TS

        this.waterGfx.fillStyle(0x1e5fa0)
        this.waterGfx.fillRect(x, y, TS, TS)

        // Animated shimmer
        if ((col + row + phase) % 3 === 0) {
          this.waterGfx.fillStyle(0x3a80cc, 0.4)
          this.waterGfx.fillRect(x + 1, y + TS / 2 - 1, TS - 2, 2)
        }

        // Top glint
        this.waterGfx.fillStyle(0x6aaddd, 0.25)
        this.waterGfx.fillRect(x + 2, y + 2, TS - 4, 1)
      }
    }
  }

  private drawBuildingLayer(): void {
    const gfx = this.add.graphics().setDepth(2)

    // Isolated building tiles — brick wall look
    for (let row = 0; row < VallecasMap.ROWS; row++) {
      for (let col = 0; col < VallecasMap.COLS; col++) {
        if (this.mapData[row][col] !== TILE.BUILDING) continue
        const inZone = VallecasMap.NAMED_ZONES.some(
          z => col >= z.col && col < z.col + z.w && row >= z.row && row < z.row + z.h
        )
        if (inZone) continue
        const x = col * TS
        const y = row * TS
        gfx.fillStyle(0x7a7a9a)
        gfx.fillRect(x, y, TS, TS)
        // Brick mortar lines
        gfx.lineStyle(1, 0x000000, 0.22)
        for (let my = y + 4; my < y + TS; my += 4) {
          gfx.lineBetween(x, my, x + TS, my)
        }
        gfx.lineStyle(2, 0x000000, 0.9)
        gfx.strokeRect(x + 1, y + 1, TS - 2, TS - 2)
      }
    }

    const ZONE_STYLES: Record<string, { wall: number; roof: number; door: number; win: number; foundation: number }> = {
      'Ateneo Popular': { wall: 0x7a5252, roof: 0x4a1e1e, door: 0xcc4422, win: 0xffcc88, foundation: 0x5a3232 },
      'Asamblea':       { wall: 0x527a52, roof: 0x2a4a2a, door: 0x33aa55, win: 0x99ddaa, foundation: 0x325a32 },
      'Centro Social':  { wall: 0x7a6a3a, roof: 0x4a3a10, door: 0xdd9922, win: 0xffdd88, foundation: 0x5a4a20 },
    }

    for (const zone of VallecasMap.NAMED_ZONES) {
      if (this.mapData[zone.row]?.[zone.col] !== TILE.BUILDING) continue
      const x = zone.col * TS
      const y = zone.row * TS
      const w = zone.w * TS
      const h = zone.h * TS
      const style = ZONE_STYLES[zone.label] ?? { wall: 0x6a6a8a, roof: 0x4a4a6a, door: 0x6633aa, win: 0x99ccee, foundation: 0x4a4a6a }

      // Wall fill
      gfx.fillStyle(style.wall)
      gfx.fillRect(x, y, w, h)

      // Brick mortar horizontal lines
      gfx.lineStyle(1, 0x000000, 0.18)
      for (let my = y + 5; my < y + h - 4; my += 5) {
        gfx.lineBetween(x + 1, my, x + w - 1, my)
      }
      // Brick mortar vertical (alternating offset per row band)
      for (let band = 0; band * 5 + y + 5 < y + h - 4; band++) {
        const my = y + 5 + band * 5
        const offset = (band % 2 === 0) ? 3 : 6
        for (let mx = x + offset; mx < x + w - 1; mx += 9) {
          gfx.lineBetween(mx, my - 5, mx, my)
        }
      }

      // Roof strip — 8px tall
      gfx.fillStyle(style.roof)
      gfx.fillRect(x, y, w, 8)
      // Roof highlight
      gfx.fillStyle(0xffffff, 0.12)
      gfx.fillRect(x, y, w, 2)
      // Roof bottom accent
      gfx.lineStyle(2, 0x000000, 0.85)
      gfx.lineBetween(x, y + 8, x + w, y + 8)

      // Foundation band
      gfx.fillStyle(style.foundation)
      gfx.fillRect(x, y + h - 4, w, 4)
      gfx.lineStyle(1, 0x000000, 0.6)
      gfx.lineBetween(x, y + h - 4, x + w, y + h - 4)

      // Windows — 5×5 with cross-pane divider and glint
      for (let wy = y + 11; wy < y + h - 7; wy += 9) {
        for (let wx = x + 4; wx < x + w - 4; wx += 9) {
          gfx.fillStyle(0x000000, 0.55)
          gfx.fillRect(wx, wy, 5, 5)
          gfx.fillStyle(style.win, 0.88)
          gfx.fillRect(wx + 1, wy + 1, 3, 3)
          gfx.fillStyle(0x000000, 0.45)
          gfx.fillRect(wx + 1, wy + 3, 3, 1)
          gfx.fillRect(wx + 3, wy + 1, 1, 3)
          gfx.fillStyle(0xffffff, 0.55)
          gfx.fillRect(wx + 1, wy + 1, 1, 1)
        }
      }

      // Door — wider, taller, with frame and knob
      const doorW = 6
      const doorH = 8
      const doorX = x + Math.floor(w / 2) - Math.floor(doorW / 2)
      const doorY = y + h - doorH - 4
      gfx.fillStyle(0x000000, 0.85)
      gfx.fillRect(doorX - 1, doorY - 1, doorW + 2, doorH + 1)
      gfx.fillStyle(style.door, 0.95)
      gfx.fillRect(doorX, doorY, doorW, doorH)
      gfx.fillStyle(style.win, 0.7)
      gfx.fillRect(doorX + 1, doorY + 1, doorW - 2, 2)
      gfx.fillStyle(0xffcc44)
      gfx.fillRect(doorX + doorW - 2, doorY + Math.floor(doorH / 2), 1, 1)

      // Sign board above door — Pokemon FRLG style
      const ZONE_ABBR: Partial<Record<string, string>> = {
        'Ateneo Popular': 'ATENEO',
        'Asamblea':       'ASAMBLEA',
        'Centro Social':  'C.SOCIAL',
      }
      const abbr = ZONE_ABBR[zone.label]
      if (abbr) {
        const signW = abbr.length * 4 + 8
        const signH = 8
        const signX = doorX + doorW / 2 - Math.floor(signW / 2)
        const signY = doorY - signH - 4
        // Wooden post connecting sign to door frame
        gfx.fillStyle(0x7a4c1e)
        gfx.fillRect(doorX + Math.floor(doorW / 2) - 1, signY + signH, 2, 4)
        // Sign backing (cream/wood)
        gfx.fillStyle(0xf0e0a0)
        gfx.fillRect(signX, signY, signW, signH)
        // Sign border (dark wood)
        gfx.lineStyle(1, 0x4a2a08, 0.95)
        gfx.strokeRect(signX, signY, signW, signH)
        // Sign highlight strip at top
        gfx.fillStyle(0xfff0c0, 0.6)
        gfx.fillRect(signX + 1, signY + 1, signW - 2, 2)
        // Sign text
        this.add.text(signX + signW / 2, signY + signH / 2, abbr, {
          fontSize: '4px',
          color: '#2a1400',
          fontStyle: 'bold',
        }).setOrigin(0.5).setDepth(8)
      }

      // Bold black outline
      gfx.lineStyle(2, 0x000000, 0.95)
      gfx.strokeRect(x + 1, y + 1, w - 2, h - 2)
    }
  }

  private drawPlazaDecorations(): void {
    const gfx = this.add.graphics().setDepth(2)
    // Fountain in the center of Plaza del Pueblo (col 10-14, row 11-13)
    const fx = 12 * TS + TS / 2  // col 12 center
    const fy = 12 * TS + TS / 2  // row 12 center
    // Outer basin
    gfx.fillStyle(0x7ab0cc, 0.8)
    gfx.fillCircle(fx, fy, 7)
    // Water
    gfx.fillStyle(0x3a90cc, 0.7)
    gfx.fillCircle(fx, fy, 5)
    // Center stone pillar
    gfx.fillStyle(0xaaaaaa)
    gfx.fillRect(fx - 2, fy - 6, 4, 8)
    gfx.fillStyle(0xcccccc)
    gfx.fillRect(fx - 3, fy - 7, 6, 3)
    // Water droplets
    gfx.fillStyle(0x88ccee, 0.9)
    gfx.fillRect(fx - 4, fy - 5, 1, 2)
    gfx.fillRect(fx + 3, fy - 5, 1, 2)
    gfx.fillRect(fx - 1, fy - 7, 1, 2)
    gfx.fillRect(fx + 1, fy - 7, 1, 2)

    // Benches around plaza edges
    const benchColor = 0x8b6914
    const plazaX = 10 * TS
    const plazaY = 11 * TS
    // Left bench
    gfx.fillStyle(benchColor)
    gfx.fillRect(plazaX + 4, plazaY + 20, 10, 3)
    gfx.fillStyle(0x7a5c10)
    gfx.fillRect(plazaX + 4, plazaY + 23, 2, 3)
    gfx.fillRect(plazaX + 12, plazaY + 23, 2, 3)
    // Right bench
    gfx.fillStyle(benchColor)
    gfx.fillRect(plazaX + 62, plazaY + 20, 10, 3)
    gfx.fillStyle(0x7a5c10)
    gfx.fillRect(plazaX + 62, plazaY + 23, 2, 3)
    gfx.fillRect(plazaX + 70, plazaY + 23, 2, 3)

    // Small flower beds in plaza corners
    gfx.fillStyle(0x228822, 0.8)
    gfx.fillRect(plazaX + 2, plazaY + 2, 8, 8)
    gfx.fillStyle(0xff6688, 0.9)
    gfx.fillRect(plazaX + 3, plazaY + 3, 2, 2)
    gfx.fillRect(plazaX + 6, plazaY + 5, 2, 2)
    gfx.fillStyle(0xffdd44, 0.9)
    gfx.fillRect(plazaX + 5, plazaY + 3, 2, 2)

    gfx.fillStyle(0x228822, 0.8)
    gfx.fillRect(plazaX + 70, plazaY + 2, 8, 8)
    gfx.fillStyle(0xff6688, 0.9)
    gfx.fillRect(plazaX + 71, plazaY + 3, 2, 2)
    gfx.fillStyle(0xffdd44, 0.9)
    gfx.fillRect(plazaX + 74, plazaY + 5, 2, 2)
  }

  private drawStreetLamps(): void {
    const gfx = this.add.graphics().setDepth(3)
    const roadRows = [3, 9, 15]

    for (const roadRow of roadRows) {
      for (let col = 3; col < VallecasMap.COLS; col += 7) {
        const tileAbove = this.mapData[roadRow - 1]?.[col]
        if (tileAbove === TILE.TREE || tileAbove === TILE.BUILDING) continue

        const x = col * TS + TS / 2
        const baseY = roadRow * TS

        // Pole
        gfx.fillStyle(0x778899)
        gfx.fillRect(x - 1, baseY - 14, 2, 14)
        // Horizontal arm
        gfx.fillStyle(0x667788)
        gfx.fillRect(x - 1, baseY - 14, 8, 2)
        // Lamp housing
        gfx.fillStyle(0x445566)
        gfx.fillRect(x + 5, baseY - 17, 5, 5)
        // Bulb glow
        gfx.fillStyle(0xffee99, 0.95)
        gfx.fillRect(x + 6, baseY - 16, 3, 3)
        // Soft halo
        gfx.fillStyle(0xffee88, 0.1)
        gfx.fillCircle(x + 8, baseY - 14, 10)
        gfx.fillStyle(0xffee88, 0.07)
        gfx.fillCircle(x + 8, baseY - 14, 15)
      }
    }
  }

  private drawRoadDecorations(): void {
    const gfx = this.add.graphics().setDepth(2)

    // Crosswalk markings where paths intersect roads
    const crosswalks: Array<{ col: number; row: number }> = [
      { col: 3, row: 3 }, { col: 20, row: 3 },
      { col: 3, row: 9 }, { col: 3, row: 15 },
    ]
    for (const { col, row } of crosswalks) {
      const x = col * TS
      const y = row * TS
      for (let s = 0; s < 4; s++) {
        gfx.fillStyle(0xffffff, 0.65)
        gfx.fillRect(x + s * 4, y + 2, 2, TS - 4)
      }
    }

    // Parked cars along road edges (1 tile south of each road row)
    const cars: Array<{ col: number; row: number; color: number }> = [
      { col: 10, row:  4, color: 0xcc4422 }, { col: 17, row:  4, color: 0x2255bb },
      { col: 30, row:  4, color: 0x228844 }, { col: 36, row:  4, color: 0x888888 },
      { col:  8, row: 10, color: 0x884422 }, { col: 19, row: 10, color: 0x4422cc },
      { col: 26, row: 10, color: 0xcc9922 }, { col: 34, row: 10, color: 0xaa2244 },
      { col:  6, row: 16, color: 0x226688 }, { col: 15, row: 16, color: 0xaa5522 },
      { col: 22, row: 16, color: 0x558844 }, { col: 31, row: 16, color: 0x6655aa },
    ]
    for (const { col, row, color } of cars) {
      if (VallecasMap.isSolid(this.mapData, col, row)) continue
      const cx = col * TS + TS / 2
      const cy = row * TS + TS / 2 - 2
      // Shadow
      gfx.fillStyle(0x000000, 0.18)
      gfx.fillEllipse(cx + 1, cy + 7, 22, 5)
      // Body
      gfx.fillStyle(color)
      gfx.fillRect(cx - 10, cy - 6, 20, 11)
      // Roof (darker overlay)
      gfx.fillStyle(0x000000, 0.18)
      gfx.fillRect(cx - 6, cy - 5, 12, 7)
      // Windshield
      gfx.fillStyle(0x88bbdd, 0.75)
      gfx.fillRect(cx - 5, cy - 4, 10, 5)
      // Wheels
      gfx.fillStyle(0x111111)
      gfx.fillRect(cx - 11, cy - 5, 3, 3)
      gfx.fillRect(cx + 8,  cy - 5, 3, 3)
      gfx.fillRect(cx - 11, cy + 3, 3, 3)
      gfx.fillRect(cx + 8,  cy + 3, 3, 3)
      // Hubcaps
      gfx.fillStyle(0x777777)
      gfx.fillRect(cx - 10, cy - 4, 1, 1)
      gfx.fillRect(cx + 9,  cy - 4, 1, 1)
      gfx.fillRect(cx - 10, cy + 4, 1, 1)
      gfx.fillRect(cx + 9,  cy + 4, 1, 1)
    }

    // Trash bins along path col 3
    const bins: Array<{ col: number; row: number }> = [
      { col: 4, row: 5 }, { col: 4, row: 11 }, { col: 4, row: 17 }, { col: 4, row: 23 },
    ]
    for (const { col, row } of bins) {
      if (VallecasMap.isSolid(this.mapData, col, row)) continue
      const x = col * TS + TS - 5
      const y = row * TS + 4
      gfx.fillStyle(0x224422)
      gfx.fillRect(x, y + 2, 5, 7)
      gfx.fillStyle(0x336633)
      gfx.fillRect(x - 1, y, 7, 3)
      gfx.lineStyle(0.5, 0x88aa88)
      gfx.strokeRect(x, y + 2, 5, 7)
    }

    // Bus stop signs near main road intersections
    const busStops: Array<{ col: number; row: number }> = [
      { col: 12, row: 2 }, { col: 26, row: 2 }, { col: 12, row: 8 }, { col: 26, row: 8 },
    ]
    for (const { col, row } of busStops) {
      if (VallecasMap.isSolid(this.mapData, col, row)) continue
      const x = col * TS + TS / 2
      const y = row * TS + TS
      // Pole
      gfx.fillStyle(0x999999)
      gfx.fillRect(x - 1, y - 10, 2, 10)
      // Sign board
      gfx.fillStyle(0x1155cc)
      gfx.fillRect(x - 6, y - 16, 13, 7)
      // "Bus" text representation (3 small white lines)
      gfx.fillStyle(0xffffff)
      gfx.fillRect(x - 4, y - 14, 9, 1)
      gfx.fillRect(x - 4, y - 12, 9, 1)
      gfx.fillRect(x - 4, y - 10, 7, 1)
    }
  }

  private drawSignposts(): void {
    const gfx = this.add.graphics().setDepth(3)
    const signs: Array<{ col: number; row: number; line1: string; line2?: string }> = [
      { col: 3,  row: 4,  line1: 'RUTA 1',  line2: 'Norte' },
      { col: 20, row: 4,  line1: 'RUTA 2',  line2: 'Este'  },
      { col: 3,  row: 10, line1: 'VALLECAS',           },
      { col: 3,  row: 16, line1: 'RUTA 3',  line2: 'Sur'   },
    ]

    for (const sign of signs) {
      if (VallecasMap.isSolid(this.mapData, sign.col, sign.row)) continue
      const x = sign.col * TS + TS / 2
      const y = sign.row * TS

      // Post
      gfx.fillStyle(0x6a3c10)
      gfx.fillRect(x - 1, y + 4, 2, TS - 4)

      // Plank shadow
      gfx.fillStyle(0x000000, 0.2)
      gfx.fillRect(x - 8, y, 16, 10)

      // Plank body (cream wood)
      gfx.fillStyle(0xf0e0a0)
      gfx.fillRect(x - 9, y - 1, 18, 9)
      // Plank border
      gfx.lineStyle(1, 0x5a3a10, 0.95)
      gfx.strokeRect(x - 9, y - 1, 18, 9)
      // Plank highlight
      gfx.fillStyle(0xfff8d0, 0.5)
      gfx.fillRect(x - 8, y, 16, 2)

      // Text labels
      this.add.text(x, y + 3, sign.line1, {
        fontSize: '4px',
        color: '#2a1400',
        fontStyle: 'bold',
        align: 'center',
      }).setOrigin(0.5).setDepth(8)

      if (sign.line2) {
        this.add.text(x, y + 7, sign.line2, {
          fontSize: '3px',
          color: '#5a3a10',
          align: 'center',
        }).setOrigin(0.5).setDepth(8)
      }
    }
  }

  private drawMarketStalls(): void {
    const gfx = this.add.graphics().setDepth(3)
    const stalls: Array<{ col: number; row: number; color: number; label: string }> = [
      { col: 17, row: 12, color: 0xcc2222, label: 'FRUTAS' },
      { col: 19, row: 12, color: 0x2255cc, label: 'LIBROS' },
      { col: 17, row: 14, color: 0x228844, label: 'VERDURA' },
      { col: 19, row: 14, color: 0xcc8822, label: 'PAN' },
    ]

    for (const s of stalls) {
      if (VallecasMap.isSolid(this.mapData, s.col, s.row)) continue
      const x = s.col * TS
      const y = s.row * TS

      // Awning (striped)
      for (let i = 0; i < 4; i++) {
        gfx.fillStyle(i % 2 === 0 ? s.color : 0xeeeeee, 0.9)
        gfx.fillRect(x + i * 4, y, 4, 5)
      }
      // Awning border
      gfx.lineStyle(1, 0x333333, 0.7)
      gfx.strokeRect(x, y, TS, 5)

      // Table
      gfx.fillStyle(0x8b6914)
      gfx.fillRect(x + 1, y + 5, TS - 2, 6)
      // Table legs
      gfx.fillStyle(0x6b4a0a)
      gfx.fillRect(x + 2, y + 11, 2, 3)
      gfx.fillRect(x + TS - 4, y + 11, 2, 3)

      // Goods on table (colored dots)
      gfx.fillStyle(s.color, 0.85)
      gfx.fillRect(x + 3, y + 6, 3, 3)
      gfx.fillRect(x + 8, y + 6, 3, 3)
      gfx.fillRect(x + 5, y + 7, 2, 2)
    }
  }

  private drawMurals(): void {
    const gfx = this.add.graphics().setDepth(3)

    // Mural 1: Ateneo Popular south wall (row just above road row 3)
    const m1x = 32 * TS; const m1y = 2 * TS
    if (!VallecasMap.isSolid(this.mapData, 32, 2)) {
      gfx.fillStyle(0x334433)
      gfx.fillRect(m1x, m1y, 4 * TS, TS)
      // Star shapes
      const starColors = [0xff4444, 0xffaa00, 0x44aaff, 0xaa44ff]
      for (let i = 0; i < 4; i++) {
        gfx.fillStyle(starColors[i])
        const sx = m1x + 5 + i * 15
        const sy = m1y + 4
        gfx.fillRect(sx + 2, sy, 2, 6)
        gfx.fillRect(sx, sy + 2, 6, 2)
      }
    }

    // Mural 2: South of Centro Social — fist graphic
    const m2x = 5 * TS; const m2y = 22 * TS
    if (!VallecasMap.isSolid(this.mapData, 5, 22)) {
      gfx.fillStyle(0x221122)
      gfx.fillRect(m2x, m2y, 3 * TS, TS)
      gfx.fillStyle(0xff3366, 0.9)
      // Simplified fist silhouette
      gfx.fillRect(m2x + 5, m2y + 2, 8, 6)
      gfx.fillRect(m2x + 6, m2y + 1, 2, 2)
      gfx.fillRect(m2x + 9, m2y + 1, 2, 2)
      gfx.fillRect(m2x + 4, m2y + 8, 10, 3)
      // Yellow outline highlight
      gfx.lineStyle(1, 0xffdd00, 0.7)
      gfx.strokeRect(m2x + 4, m2y + 1, 10, 10)
    }

    // Mural 3: East wall graffiti near rows 25-26
    const m3x = 25 * TS; const m3y = 25 * TS
    if (!VallecasMap.isSolid(this.mapData, 25, 25)) {
      gfx.fillStyle(0x112211)
      gfx.fillRect(m3x, m3y, 2 * TS, TS)
      // Wave pattern
      gfx.lineStyle(2, 0x44eeaa, 0.8)
      for (let wx = 0; wx < 4; wx++) {
        const wax = m3x + wx * 8
        gfx.lineBetween(wax, m3y + 6, wax + 4, m3y + 4)
        gfx.lineBetween(wax + 4, m3y + 4, wax + 8, m3y + 6)
      }
      gfx.lineStyle(1, 0xff88cc, 0.7)
      gfx.lineBetween(m3x + 2, m3y + 10, m3x + 28, m3y + 10)
    }
  }

  private drawRiverbankDetails(): void {
    const gfx = this.add.graphics().setDepth(2)

    // Beach chairs along the sandy bank (rows 20-21, cols 14-17)
    const chairs: Array<{ col: number; row: number }> = [
      { col: 14, row: 19 }, { col: 16, row: 19 }, { col: 18, row: 19 },
    ]
    for (const { col, row } of chairs) {
      if (VallecasMap.isSolid(this.mapData, col, row)) continue
      const x = col * TS + 1
      const y = row * TS + 5
      // Chair back
      gfx.fillStyle(0x4488cc, 0.9)
      gfx.fillRect(x, y, 6, 8)
      // Chair seat
      gfx.fillStyle(0x66aaee, 0.9)
      gfx.fillRect(x + 6, y + 3, 6, 5)
      // Chair frame
      gfx.fillStyle(0xdddddd)
      gfx.fillRect(x + 1, y + 8, 4, 1)
      gfx.fillRect(x + 7, y + 8, 4, 1)
    }

    // Colorful umbrellas
    const umbrellas: Array<{ col: number; row: number; color: number }> = [
      { col: 15, row: 19, color: 0xff4422 },
      { col: 17, row: 19, color: 0x44aaff },
    ]
    for (const { col, row, color } of umbrellas) {
      const x = col * TS + TS / 2
      const y = row * TS + 3
      // Pole
      gfx.fillStyle(0x888888)
      gfx.fillRect(x - 1, y, 2, 10)
      // Canopy
      gfx.fillStyle(color, 0.9)
      gfx.fillTriangle(x, y - 6, x - 9, y + 1, x + 9, y + 1)
      gfx.fillStyle(0xffffff, 0.3)
      gfx.fillTriangle(x, y - 6, x - 3, y - 2, x + 3, y - 2)
    }

    // Rocks along river edge (row 20, scattered)
    const rocks: Array<{ col: number }> = [{ col: 13 }, { col: 18 }, { col: 20 }, { col: 11 }]
    for (const { col } of rocks) {
      const x = col * TS + TS / 2
      const y = 20 * TS + TS - 4
      gfx.fillStyle(0x887766, 0.9)
      gfx.fillEllipse(x, y, 8, 5)
      gfx.fillStyle(0xaaa088, 0.6)
      gfx.fillEllipse(x - 1, y - 1, 4, 2)
    }

    // Fishing poles hanging over water (row 21, near water edge)
    for (let col = 13; col <= 19; col += 3) {
      const x = col * TS + TS
      const y = 21 * TS + 4
      if (VallecasMap.isSolid(this.mapData, col, 21)) continue
      gfx.fillStyle(0x6b3a1e)
      gfx.fillRect(x, y, 1, 8)
      gfx.lineStyle(1, 0xaaaaaa, 0.8)
      gfx.lineBetween(x, y, x + 6, y + 6)
      // Float
      gfx.fillStyle(0xff4444)
      gfx.fillRect(x + 5, y + 5, 2, 2)
    }
  }

  private createAmbientNPCs(): void {
    const npcs = [
      // Original 8
      { tileX: 15, tileY:  4, key: 'ow_beauty' },
      { tileX:  7, tileY: 11, key: 'ow_old_lady' },
      { tileX: 28, tileY: 10, key: 'ow_sailor' },
      { tileX: 14, tileY: 22, key: 'ow_fisherman' },
      { tileX: 18, tileY: 16, key: 'ow_lady' },
      { tileX: 25, tileY:  4, key: 'ow_picnicker' },
      { tileX: 20, tileY: 26, key: 'ow_bug_catcher' },
      { tileX: 38, tileY: 14, key: 'ow_pikachu' },
      // New sprites — spread across the map
      { tileX:  9, tileY:  4, key: 'ow_bro' },
      { tileX: 33, tileY:  4, key: 'ow_bro2' },
      { tileX: 12, tileY: 10, key: 'ow_leaf' },
      { tileX: 36, tileY: 11, key: 'ow_may' },
      { tileX: 15, tileY: 20, key: 'ow_swimmer_f' },
      { tileX: 16, tileY: 20, key: 'ow_swimmer_m' },
      { tileX: 14, tileY: 21, key: 'ow_tuber' },
      { tileX: 27, tileY: 16, key: 'ow_cooltrainer_f' },
      { tileX: 32, tileY: 25, key: 'ow_bro' },
      { tileX: 11, tileY: 25, key: 'ow_may' },
    ]

    const dialogues = [
      '¡La asamblea es mañana a las 19h\nen el Ateneo! No faltes.',
      'Llevo 40 años en este barrio.\nAntes había más vecindad.',
      'Este río tiene historia.\nLos obreros se bañaban aquí.',
      'Pesca tranquila... hasta que\npasan los coches por el puente.',
      '¿Has visto los nuevos pisos?\nEso no es para nosotros.',
      'Merienda en la plaza todos\nlos sábados. ¡Apúntate!',
      'El parque era mucho más grande\nantes de la especulación.',
      'Pikachu libre del capitalismo.\n¡Pika pika! ✊',
      '¿Vas al partido el domingo?\nSomos del Rayo, claro.',
      'Me llaman "el bro del norte".\nSoy del sur, pero qué más da.',
      'Estamos organizando un huerto\ncomunitario. ¿Te unes?',
      'He recorrido todo el mapa.\nAún me sorprende el barrio.',
      'El agua está fresquita hoy.\n¡Venga, anímate a nadar!',
      'En el río nado cada mañana.\nLa contaminación ha bajado.',
      'Con el flotador nunca\nme hundo. ¡Filosofía de vida!',
      'Cool trainer, sí. Pero\ntambién activista. ¿Problema?',
      'La solidaridad es el\nescudo del barrio.',
      'Aquí nos conocemos todos.\nEso no tiene precio.',
    ]

    npcs.forEach((npc, i) => {
      const x = npc.tileX * TS + TS / 2
      const y = npc.tileY * TS + TS / 2
      const container = this.add.container(x, y).setDepth(5)
      const npcShadow = this.add.graphics()
      npcShadow.fillStyle(0x000000, 0.20)
      npcShadow.fillEllipse(0, 10, 20, 7)
      const img = this.add.image(0, 0, npc.key).setScale(0.9).setOrigin(0.5, 0.75)
      container.add([npcShadow, img])
      this.ambientNpcContainers.push(container)
      this.ambientNpcData.push({ tileX: npc.tileX, tileY: npc.tileY, dialogue: dialogues[i] ?? '...' })

      if (i < 6) {
        // These NPCs wander — no bob tween to avoid conflicts
        this.wanderNPCs.push({ container, img, tileX: npc.tileX, tileY: npc.tileY, walking: false })
      } else {
        this.time.delayedCall(i * 220, () => {
          this.tweens.add({
            targets: container,
            y: y - 2,
            duration: 680 + (npc.tileX % 4) * 80,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut',
          })
        })
      }
    })

    this.startNpcWander()
  }

  private updateProximityHint(show: boolean): void {
    if (show && !this.proximityHint) {
      const px = this.playerSprite.x
      const py = this.playerSprite.y - 18
      const container = this.add.container(px, py).setDepth(15).setScrollFactor(1)

      const bg = this.add.graphics()
      bg.fillStyle(0x000000, 0.65)
      bg.fillRoundedRect(-24, -7, 48, 12, 3)

      const txt = this.add.text(0, -1, '[ ESPACIO ]', {
        fontSize: '5px',
        color: '#ffee88',
        align: 'center',
      }).setOrigin(0.5, 0.5)

      container.add([bg, txt])
      this.proximityHint = container

      this.tweens.add({
        targets: container,
        alpha: { from: 0, to: 1 },
        duration: 200,
      })
    } else if (!show && this.proximityHint) {
      const hint = this.proximityHint
      this.proximityHint = null
      this.tweens.add({
        targets: hint,
        alpha: 0,
        duration: 150,
        onComplete: () => hint.destroy(),
      })
    } else if (show && this.proximityHint) {
      this.proximityHint.x = this.playerSprite.x
      this.proximityHint.y = this.playerSprite.y - 18
    }
  }

  private showNpcDialogue(tileX: number, tileY: number, text: string): void {
    if (this.activeDialogue) {
      this.activeDialogue.destroy()
      this.activeDialogue = null
    }

    const wx = tileX * TS + TS / 2
    const wy = tileY * TS - 6

    const lines = text.split('\n')
    const maxLen = Math.max(...lines.map(l => l.length))
    const bw = Math.max(80, maxLen * 5 + 12)
    const bh = lines.length * 10 + 10

    const container = this.add.container(wx, wy).setDepth(20)

    const bg = this.add.graphics()
    bg.fillStyle(0xffffff, 0.95)
    bg.fillRoundedRect(-bw / 2, -bh - 6, bw, bh, 4)
    bg.lineStyle(1.5, 0x333333, 0.9)
    bg.strokeRoundedRect(-bw / 2, -bh - 6, bw, bh, 4)
    // Arrow pointing down
    bg.fillStyle(0xffffff, 0.95)
    bg.fillTriangle(-5, -6, 5, -6, 0, 0)
    bg.lineStyle(1.5, 0x333333, 0.9)
    bg.lineBetween(-5, -7, 0, 0)
    bg.lineBetween(5, -7, 0, 0)

    const txt = this.add.text(0, -bh / 2 - 6, '', {
      fontSize: '5px',
      color: '#222222',
      align: 'center',
      lineSpacing: 2,
    }).setOrigin(0.5, 0.5)

    container.add([bg, txt])
    container.setScale(0.1).setAlpha(0)
    this.activeDialogue = container

    this.tweens.add({
      targets: container,
      scale: 1,
      alpha: 1,
      duration: 200,
      ease: 'Back.Out',
      onComplete: () => {
        let charIdx = 0
        this.dialogueTypeTimer = this.time.addEvent({
          delay: 32,
          repeat: text.length - 1,
          callback: () => {
            charIdx++
            txt.setText(text.substring(0, charIdx))
          },
        })
        this.time.delayedCall(text.length * 32 + 2500, () => {
          if (this.dialogueTypeTimer) { this.dialogueTypeTimer.destroy(); this.dialogueTypeTimer = undefined }
          if (this.activeDialogue === container) {
            this.tweens.add({
              targets: container,
              alpha: 0,
              duration: 300,
              onComplete: () => {
                container.destroy()
                if (this.activeDialogue === container) this.activeDialogue = null
              },
            })
          }
        })
      },
    })
  }

  private showGrassRustle(tileX: number, tileY: number): void {
    const cx = tileX * TS + TS / 2
    const cy = tileY * TS + TS / 2 - 2
    for (let i = 0; i < 4; i++) {
      const offX = (i - 1.5) * 5
      const leaf = this.add.rectangle(cx + offX, cy, 2, 4, 0x44dd55).setDepth(7).setAlpha(0.9)
      this.tweens.add({
        targets: leaf,
        y: cy - 7 - i * 1.5,
        alpha: 0,
        duration: 340 + i * 35,
        delay: i * 25,
        ease: 'Power1',
        onComplete: () => leaf.destroy(),
      })
    }
  }

  private spawnZoneSparkles(x: number, y: number): void {
    const COLORS = [0xaaddff, 0xffffff, 0xffeeaa, 0xaaffcc]
    for (let i = 0; i < 8; i++) {
      const angle = (i / 8) * Math.PI * 2
      const color = COLORS[i % COLORS.length]
      const dist = 10 + Math.random() * 12
      const sx = x + Math.cos(angle) * 4
      const sy = y + Math.sin(angle) * 4
      const spark = this.add.rectangle(sx, sy, 2, 2, color).setDepth(9).setAlpha(0.85)
      this.tweens.add({
        targets: spark,
        x: sx + Math.cos(angle) * dist,
        y: sy + Math.sin(angle) * dist - 6,
        alpha: 0,
        duration: 450 + i * 30,
        delay: i * 25,
        ease: 'Power2',
        onComplete: () => spark.destroy(),
      })
    }
  }

  private spawnZoneEntryTint(zoneName: string): void {
    const ZONE_TINTS: Record<string, number> = {
      'Ateneo Popular':   0xffdd99,
      'Asamblea':         0xaabbff,
      'Plaza del\nPueblo': 0xffee88,
      'Centro Social':    0x88ffbb,
      'Río':              0x88ccff,
    }
    const color = ZONE_TINTS[zoneName] ?? 0xffffff
    const overlay = this.add.rectangle(400, 300, 800, 600, color)
      .setDepth(28).setAlpha(0).setScrollFactor(0)
    this.tweens.add({
      targets: overlay, alpha: 0.13, duration: 180, ease: 'Power2',
      onComplete: () => {
        this.tweens.add({ targets: overlay, alpha: 0, duration: 500, ease: 'Power1',
          onComplete: () => overlay.destroy() })
      },
    })
  }

  private spawnAmbientLeaf(): void {
    const LEAF_COLORS = [0x88cc66, 0xddaa44, 0xffaa88, 0xcc8844, 0x99dd77]
    const color = LEAF_COLORS[Math.floor(Math.random() * LEAF_COLORS.length)]
    const startX = Math.random() * 800
    const leaf = this.add.rectangle(startX, -4, 2, 2, color)
      .setDepth(25).setAlpha(0.75).setScrollFactor(0)
    const driftX = (Math.random() - 0.5) * 70
    this.tweens.add({
      targets: leaf,
      x: startX + driftX,
      y: 620,
      alpha: 0,
      duration: 4500 + Math.random() * 3000,
      ease: 'Linear',
      onComplete: () => leaf.destroy(),
    })
  }

  private spawnFootstepDust(x: number, y: number, tile: number): void {
    if (tile === TILE.GRASS) {
      for (let i = 0; i < 3; i++) {
        const offX = (i - 1) * 4
        const leaf = this.add.rectangle(x + offX, y, 2, 3, 0x55cc66).setDepth(4).setAlpha(0.7)
        this.tweens.add({
          targets: leaf,
          y: y - 6 - i * 1.5,
          x: x + offX + (Math.random() - 0.5) * 6,
          alpha: 0,
          duration: 300 + i * 30,
          delay: i * 20,
          ease: 'Power1',
          onComplete: () => leaf.destroy(),
        })
      }
      return
    }
    if (tile !== TILE.PATH && tile !== TILE.ROAD && tile !== TILE.SAND) return
    const color = tile === TILE.ROAD ? 0x666666 : tile === TILE.SAND ? 0xddbb88 : 0x998866
    for (let i = 0; i < 3; i++) {
      const offX = (i - 1) * 4
      const dust = this.add.rectangle(x + offX, y + 4, 2, 2, color).setDepth(4).setAlpha(0.65)
      this.tweens.add({
        targets: dust,
        y: y + 9,
        alpha: 0,
        duration: 260 + i * 30,
        delay: i * 20,
        ease: 'Power1',
        onComplete: () => dust.destroy(),
      })
    }
  }

  private showWaterSplash(wx: number, wy: number): void {
    for (let i = 0; i < 5; i++) {
      const offX = (Math.random() - 0.5) * 10
      const drop = this.add.rectangle(wx + offX, wy, 2, 3, 0x66aaff).setDepth(6).setAlpha(0.8)
      this.tweens.add({
        targets: drop,
        x: wx + offX + (Math.random() - 0.5) * 8,
        y: wy - 8 - Math.random() * 6,
        alpha: 0,
        duration: 260 + i * 30,
        delay: i * 20,
        ease: 'Power1',
        onComplete: () => drop.destroy(),
      })
    }
  }

  private showHealEffect(x: number, y: number): void {
    for (let i = 0; i < 7; i++) {
      const angle = (i / 7) * Math.PI * 2
      const rx = x + Math.cos(angle) * 9
      const ry = y + Math.sin(angle) * 9
      const spark = this.add.rectangle(rx, ry, 2, 2, i % 2 === 0 ? 0x44ff88 : 0xffffff)
        .setDepth(10).setAlpha(0.9)
      this.tweens.add({
        targets: spark,
        x: rx + Math.cos(angle) * 8,
        y: ry - 14,
        alpha: 0,
        duration: 550 + i * 40,
        ease: 'Power2',
        onComplete: () => spark.destroy(),
      })
    }
    // Floating "+HP" text
    const healTxt = this.add.text(x, y - 10, '+HP', {
      fontSize: '8px',
      color: '#44ff88',
      fontStyle: 'bold',
      stroke: '#003322',
      strokeThickness: 3,
    }).setDepth(11).setOrigin(0.5, 1).setAlpha(0)
    this.tweens.add({
      targets: healTxt,
      y: y - 28,
      alpha: 1,
      duration: 280,
      ease: 'Power2',
      onComplete: () => {
        this.time.delayedCall(500, () => {
          this.tweens.add({ targets: healTxt, alpha: 0, y: y - 38, duration: 300, ease: 'Power1', onComplete: () => healTxt.destroy() })
        })
      },
    })
  }

  private addBuildingLabels(): void {
    // Only label non-building zones — buildings now have sign boards drawn in drawBuildingLayer
    const SIGNED_ZONES = new Set(['Ateneo Popular', 'Asamblea', 'Centro Social'])
    for (const zone of VallecasMap.NAMED_ZONES) {
      if (SIGNED_ZONES.has(zone.label)) continue
      const cx = (zone.col + zone.w / 2) * TS
      const cy = (zone.row + zone.h / 2) * TS
      this.add.text(cx, cy - 2, zone.label, {
        fontSize: '4px',
        color: '#ffffff',
        align: 'center',
        stroke: '#000000',
        strokeThickness: 2,
      }).setOrigin(0.5).setDepth(8)
    }
  }

  private drawTreeLayer(): void {
    const gfx = this.add.graphics().setDepth(3)

    for (let row = 0; row < VallecasMap.ROWS; row++) {
      for (let col = 0; col < VallecasMap.COLS; col++) {
        if (this.mapData[row][col] !== TILE.TREE) continue
        const cx = col * TS + TS / 2
        const cy = row * TS + TS / 2

        // Shadow
        gfx.fillStyle(0x000000, 0.18)
        gfx.fillEllipse(cx + 1, cy + 5, TS - 2, 5)

        // Trunk
        gfx.fillStyle(0x5c3a1e)
        gfx.fillRect(cx - 2, cy, 4, 5)

        // Foliage (3 layers for depth)
        gfx.fillStyle(0x2d5a27)
        gfx.fillTriangle(cx, cy - 8, cx - 7, cy + 1, cx + 7, cy + 1)
        gfx.fillStyle(0x3a7a33)
        gfx.fillTriangle(cx, cy - 5, cx - 5, cy + 1, cx + 5, cy + 1)
        gfx.fillStyle(0x4eaa47)
        gfx.fillRect(cx - 1, cy - 7, 2, 2)
      }
    }
  }

  private animateTrees(time: number): void {
    this.treeAnimGfx.clear()
    for (const { col, row } of this.treePositions) {
      const cx = col * TS + TS / 2
      const cy = row * TS + TS / 2
      const sway = Math.sin(time * 0.0012 + col * 0.8 + row * 0.6) * 2
      this.treeAnimGfx.fillStyle(0x3a7a33)
      this.treeAnimGfx.fillTriangle(cx + sway, cy - 5, cx - 5 + sway, cy + 1, cx + 5 + sway, cy + 1)
      this.treeAnimGfx.fillStyle(0x4eaa47)
      this.treeAnimGfx.fillRect(cx - 1 + sway, cy - 7, 2, 2)
    }
  }

  private animateGrass(time: number): void {
    this.grassAnimGfx.clear()
    for (const { col, row, s } of this.grassPositions) {
      const sway = Math.sin(time * 0.0009 + col * 0.55 + row * 0.72) * 1.2
      const x = col * TS
      const y = row * TS
      const b1x = x + (s % 4) + 1 + Math.round(sway)
      const b2x = x + ((s * 3) % 4) + 5 + Math.round(sway * 0.7)
      const b3x = x + ((s * 7) % 3) + 9 + Math.round(sway * 1.2)
      const b4x = x + 13 + Math.round(sway * 0.85)
      this.grassAnimGfx.fillStyle(0x66bb55, 0.75)
      this.grassAnimGfx.fillRect(b1x, y + 2, 2, 4)
      this.grassAnimGfx.fillRect(b2x, y + 0, 2, 4)
      this.grassAnimGfx.fillRect(b3x, y + 3, 2, 4)
      this.grassAnimGfx.fillRect(b4x, y + 1, 2, 4)
    }
  }

  // ── NPCs & Player ──────────────────────────────────────────────────────────

  private createNPCs(): void {
    for (const trainer of VALLECAS_TRAINERS) {
      if (defeatedTrainers.has(trainer.id)) continue
      const x = trainer.tileX * TS + TS / 2
      const y = trainer.tileY * TS + TS / 2

      const container = this.add.container(x, y).setDepth(5)

      const trainerShadow = this.add.graphics()
      trainerShadow.fillStyle(0x000000, 0.22)
      trainerShadow.fillEllipse(0, 10, 22, 7)

      let bodyObj: Phaser.GameObjects.Image | Phaser.GameObjects.Graphics
      const key = trainer.spriteKey
      if (key && this.textures.exists(key)) {
        bodyObj = this.add.image(0, 2, key)
          .setScale(0.85)
          .setOrigin(0.5, 0.75)
      } else {
        const g = this.add.graphics()
        g.fillStyle(0x223355)
        g.fillRect(-3, 4, 3, 4)
        g.fillRect(1, 4, 3, 4)
        g.fillStyle(trainer.color ?? 0x334488)
        g.fillRect(-4, -2, 8, 7)
        g.fillStyle(0xf0c080)
        g.fillRect(-3, -8, 6, 6)
        g.fillStyle(0x000000)
        g.fillRect(-2, -6, 1, 1)
        g.fillRect(1, -6, 1, 1)
        bodyObj = g
      }

      const nameLines = trainer.name.length > 14
        ? trainer.name.replace(' ', '\n')
        : trainer.name
      const nameTxt = this.add.text(0, -22, nameLines, {
        fontSize: '4px',
        color: '#ffffff',
        backgroundColor: '#00000088',
        padding: { x: 2, y: 1 },
        align: 'center',
      }).setOrigin(0.5)

      container.add([trainerShadow, bodyObj, nameTxt])
      this.npcContainers.set(trainer.id, container)
    }
  }

  private createPlayerAnimations(): void {
    const dirBases: { dir: string; base: number }[] = [
      { dir: 'down',  base: 0 },
      { dir: 'up',    base: 3 },
      { dir: 'left',  base: 6 },
      { dir: 'right', base: 6 },
    ]
    for (const { dir, base } of dirBases) {
      this.anims.create({
        key: `player_walk_${dir}`,
        frames: [
          { key: 'player_walk', frame: base },
          { key: 'player_walk', frame: base + 1 },
          { key: 'player_walk', frame: base },
          { key: 'player_walk', frame: base + 2 },
        ],
        frameRate: 8,
        repeat: -1,
      })
      this.anims.create({
        key: `player_idle_${dir}`,
        frames: [{ key: 'player_walk', frame: base }],
        frameRate: 1,
        repeat: 0,
      })
    }
  }

  private createPlayer(): void {
    this.player = new PlayerController(5, 10, VallecasMap.COLS, VallecasMap.ROWS)
    const { tileX, tileY } = this.player.getPosition()
    const wx = tileX * TS + TS / 2
    const wy = tileY * TS + TS / 2

    this.playerShadow = this.add.graphics().setDepth(5)
    this.drawPlayerShadow(wx, wy)

    this.playerSprite = this.add.sprite(wx, wy, 'player_walk', 0)
      .setDepth(6)
      .setOrigin(0.5, 0.75)
    this.playerSprite.play('player_idle_down')
  }

  private drawPlayerShadow(x: number, y: number): void {
    this.playerShadow.clear()
    this.playerShadow.fillStyle(0x000000, 0.25)
    // y+7 = sprite feet: origin 0.75 on 32px sprite → bottom is at +8 from pivot
    this.playerShadow.fillEllipse(x, y + 7, 13, 5)
  }

  private bobPlayer(frame: number): void {
    const baseY = this.player.getPosition().tileY * TS + TS / 2
    this.playerSprite.y = frame === 1 ? baseY - 3 : baseY
    const shadowScale = frame === 1 ? 0.6 : 1.0
    this.playerShadow.clear()
    this.playerShadow.fillStyle(0x000000, 0.25)
    this.playerShadow.fillEllipse(this.playerSprite.x, this.playerSprite.y + 7, 13 * shadowScale, 5 * shadowScale)
  }

  private showNotification(msg: string): void {
    this.game.events.emit(UI_EVENTS.NOTIFY, msg)
  }

  // ── Camera & Input ─────────────────────────────────────────────────────────

  private setupCamera(): void {
    const mapW = VallecasMap.COLS * TS
    const mapH = VallecasMap.ROWS * TS
    this.cameras.main.setBounds(0, 0, mapW, mapH)
    this.cameras.main.setZoom(2.5)
    this.cameras.main.startFollow(this.playerSprite, true, 0.12, 0.12)
  }

  private setupInput(): void {
    this.cursors = this.input.keyboard!.createCursorKeys()
    this.wasd = {
      up:    this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.W),
      down:  this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.S),
      left:  this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.A),
      right: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.D),
    }
    this.spaceKey = this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE)
    this.shiftKey = this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.SHIFT)
  }

  // ── Battle Transitions ─────────────────────────────────────────────────────

  private showExclamation(trainerId: number): void {
    const container = this.npcContainers.get(trainerId)
    if (!container) return
    const cx = container.x
    const cy = container.y

    // NPC jump on spot
    this.tweens.add({
      targets: container, y: cy - 6, duration: 100, ease: 'Power2',
      yoyo: true, repeat: 1,
      onComplete: () => { container.y = cy },
    })

    // Alert rings emanating from trainer
    for (let i = 0; i < 3; i++) {
      this.time.delayedCall(i * 130, () => {
        const ring = this.add.graphics().setDepth(11)
        const obj = { r: 6, alpha: 0.85 }
        this.tweens.add({
          targets: obj,
          r: 28,
          alpha: 0,
          duration: 350,
          ease: 'Power2',
          onUpdate: () => {
            ring.clear()
            ring.lineStyle(2, 0xffdd00, obj.alpha)
            ring.strokeCircle(cx, cy, obj.r)
          },
          onComplete: () => ring.destroy(),
        })
      })
    }

    const txt = this.add.text(cx, cy - 18, '!', {
      fontSize: '16px', color: '#ffff00', fontStyle: 'bold',
      stroke: '#000000', strokeThickness: 3,
    }).setDepth(12).setOrigin(0.5).setAlpha(0)

    this.tweens.add({
      targets: txt,
      y: cy - 34,
      alpha: 1,
      duration: 280,
      ease: 'Back.Out',
      onComplete: () => this.time.delayedCall(450, () => {
        this.tweens.add({ targets: txt, alpha: 0, duration: 150, onComplete: () => txt.destroy() })
      }),
    })
  }

  private bgTypeForTile(tileX: number, tileY: number): string {
    const tile = this.mapData[tileY]?.[tileX] ?? TILE.GRASS
    switch (tile) {
      case TILE.WATER: return 'water'
      case TILE.SAND:  return 'sand'
      case TILE.ROAD:  return 'cave'
      case TILE.PLAZA: return 'indoor'
      case TILE.PATH:  return 'sand'
      default:         return 'grass'
    }
  }

  private startBattle(data: object): void {
    if (this.battlePending) return
    this.battlePending = true
    this.isMoving = true

    let i = 0
    const totalFlashes = 6
    const overlay = this.add.rectangle(400, 300, 800, 600, 0xffffff)
      .setDepth(30).setAlpha(0).setScrollFactor(0)

    const doFlash = () => {
      if (i >= totalFlashes) {
        overlay.setFillStyle(0x000000).setAlpha(0)
        this.tweens.add({
          targets: overlay,
          alpha: 1,
          duration: 180,
          onComplete: () => this.scene.start('BattleScene', data),
        })
        return
      }
      overlay.setFillStyle(i % 2 === 0 ? 0xffffff : 0x111111).setAlpha(0.88)
      i++
      this.time.delayedCall(62, () => { overlay.setAlpha(0); this.time.delayedCall(28, doFlash) })
    }
    doFlash()
  }

  // ── Update Loop ────────────────────────────────────────────────────────────

  update(time: number, delta: number): void {
    // Water animation
    this.waterPhase = (this.waterPhase + delta * 0.003) % 4
    this.drawWater()
    this.animateTrees(time)
    this.animateGrass(time)

    // Sprint indicator
    const sprinting = this.shiftKey.isDown
    if (sprinting !== this.lastSprintState) {
      this.lastSprintState = sprinting
      this.game.events.emit(UI_EVENTS.SPRINT, sprinting)
      this.cameras.main.setLerp(sprinting ? 0.22 : 0.12, sprinting ? 0.22 : 0.12)
    }

    // Ambient falling leaves
    this.leafTimer += delta
    if (this.leafTimer > 1800) {
      this.leafTimer = 0
      this.spawnAmbientLeaf()
    }

    if (Phaser.Input.Keyboard.JustDown(this.spaceKey)) {
      if (this.activeDialogue) {
        if (this.dialogueTypeTimer) { this.dialogueTypeTimer.destroy(); this.dialogueTypeTimer = undefined }
        this.activeDialogue.destroy()
        this.activeDialogue = null
      } else {
        const { tileX, tileY } = this.player.getPosition()
        const adjacentIdx = this.ambientNpcData.findIndex(
          n => Math.abs(n.tileX - tileX) + Math.abs(n.tileY - tileY) <= 1
        )
        if (adjacentIdx >= 0) {
          const adjacent = this.ambientNpcData[adjacentIdx]
          const container = this.ambientNpcContainers[adjacentIdx]
          const npcImg = container.list[1] as Phaser.GameObjects.Image
          if (npcImg?.setFlipX) npcImg.setFlipX(tileX < adjacent.tileX)
          this.showNpcDialogue(adjacent.tileX, adjacent.tileY, adjacent.dialogue)
        }
      }
    }

    // Update proximity hint
    if (!this.isMoving && !this.battlePending) {
      const { tileX, tileY } = this.player.getPosition()
      const nearNpc = this.ambientNpcData.some(
        n => Math.abs(n.tileX - tileX) + Math.abs(n.tileY - tileY) <= 1
      )
      this.updateProximityHint(nearNpc && !this.activeDialogue)
    }

    if (this.isMoving || this.battlePending) return

    let dx = 0
    let dy = 0

    if      (Phaser.Input.Keyboard.JustDown(this.cursors.up)    || Phaser.Input.Keyboard.JustDown(this.wasd.up))    dy = -1
    else if (Phaser.Input.Keyboard.JustDown(this.cursors.down)  || Phaser.Input.Keyboard.JustDown(this.wasd.down))  dy = 1
    else if (Phaser.Input.Keyboard.JustDown(this.cursors.left)  || Phaser.Input.Keyboard.JustDown(this.wasd.left))  dx = -1
    else if (Phaser.Input.Keyboard.JustDown(this.cursors.right) || Phaser.Input.Keyboard.JustDown(this.wasd.right)) dx = 1

    if (dx === 0 && dy === 0) return

    const { tileX, tileY } = this.player.getPosition()
    const newTileX = tileX + dx
    const newTileY = tileY + dy

    // Collision check
    if (VallecasMap.isSolid(this.mapData, newTileX, newTileY)) return
    const trainerOnTile = VALLECAS_TRAINERS.find(
      t => !defeatedTrainers.has(t.id) && t.tileX === newTileX && t.tileY === newTileY
    )
    if (trainerOnTile) return

    if (this.playerIdleBreath) {
      this.playerIdleBreath.stop()
      this.playerIdleBreath = undefined
      this.playerSprite.scaleY = 1
    }

    this.player.move(dx, dy)
    this.isMoving = true
    this.walkFrame = this.walkFrame === 0 ? 1 : 0
    this.bobPlayer(this.walkFrame)

    if (dy < 0) {
      this.facingDir = 'up'
      this.facingLeft = false
    } else if (dy > 0) {
      this.facingDir = 'down'
      this.facingLeft = false
    } else if (dx < 0) {
      this.facingDir = 'left'
      this.facingLeft = true
    } else if (dx > 0) {
      this.facingDir = 'right'
      this.facingLeft = false
    }
    this.playerSprite.setFlipX(this.facingDir === 'right')
    this.playerSprite.play(`player_walk_${this.facingDir}`, true)

    const targetX = newTileX * TS + TS / 2
    const targetY = newTileY * TS + TS / 2

    const moveDuration = this.shiftKey.isDown ? 90 : 150
    if (this.shiftKey.isDown) {
      const sx = this.playerSprite.x, sy = this.playerSprite.y
      const sc = this.playerSprite.scaleX
      const ghostFrame = this.facingDir === 'down' ? 0 : this.facingDir === 'up' ? 3 : 6
      const flipGhost = this.facingDir === 'right'
      const g1 = this.add.sprite(sx, sy, 'player_walk', ghostFrame).setDepth(5).setOrigin(0.5, 0.75).setAlpha(0.42).setScale(sc).setTint(0xaaccff).setFlipX(flipGhost)
      const g2 = this.add.sprite(sx - dx * 3, sy - dy * 3, 'player_walk', ghostFrame).setDepth(4).setOrigin(0.5, 0.75).setAlpha(0.22).setScale(sc).setTint(0x6688ff).setFlipX(flipGhost)
      this.tweens.add({ targets: g1, alpha: 0, duration: 180, onComplete: () => g1.destroy() })
      this.tweens.add({ targets: g2, alpha: 0, duration: 260, delay: 30, onComplete: () => g2.destroy() })
    }
    this.tweens.add({
      targets: this.playerSprite,
      x: targetX,
      y: targetY,
      duration: moveDuration,
      ease: 'Linear',
      onUpdate: () => {
        this.drawPlayerShadow(this.playerSprite.x, this.playerSprite.y)
      },
      onComplete: () => {
        this.bobPlayer(0)
        this.isMoving = false
        this.playerSprite.play(`player_idle_${this.facingDir}`)
        this.playerSprite.setScale(1, 0.82)
        this.tweens.add({ targets: this.playerSprite, scaleY: 1, duration: 150, ease: 'Bounce.Out' })
        this.time.delayedCall(130, () => {
          if (!this.isMoving && !this.playerIdleBreath) {
            this.playerIdleBreath = this.tweens.add({
              targets: this.playerSprite,
              scaleY: 1.02,
              duration: 900,
              yoyo: true,
              repeat: -1,
              ease: 'Sine.easeInOut',
            })
          }
        })
        this.spawnFootstepDust(targetX, targetY, this.mapData[newTileY]?.[newTileX] ?? TILE.GRASS)
        this.onTileArrival(newTileX, newTileY)
      },
    })
  }

  private detectCurrentZone(tileX: number, tileY: number): string | null {
    for (const zone of VallecasMap.NAMED_ZONES) {
      if (tileX >= zone.col && tileX < zone.col + zone.w &&
          tileY >= zone.row && tileY < zone.row + zone.h) {
        return zone.label
      }
    }
    return null
  }

  private onTileArrival(tileX: number, tileY: number): void {
    // Water edge splash
    const neighbors = [{ dx: 0, dy: -1 }, { dx: 0, dy: 1 }, { dx: -1, dy: 0 }, { dx: 1, dy: 0 }]
    for (const { dx, dy } of neighbors) {
      if (this.mapData[tileY + dy]?.[tileX + dx] === TILE.WATER) {
        this.showWaterSplash(
          (tileX + dx * 0.5 + 0.5) * TS,
          (tileY + dy * 0.5 + 0.5) * TS,
        )
        break
      }
    }

    // Zone entry banner
    const zoneName = this.detectCurrentZone(tileX, tileY)
    if (zoneName !== this.currentZoneName) {
      this.currentZoneName = zoneName
      if (zoneName !== null) {
        this.game.events.emit(UI_EVENTS.ZONE_ENTER, zoneName)
        this.spawnZoneSparkles(this.playerSprite.x, this.playerSprite.y)
        this.spawnZoneEntryTint(zoneName)
      }
    }

    // Healing locations
    if (tileX === ATENEO.col && tileY === ATENEO.row) {
      healPlayerPokemon()
      this.showHealEffect(this.playerSprite.x, this.playerSprite.y)
      this.showNotification('¡Ateneo Popular! Tu equipo ha sido curado.')
      return
    }
    if (tileX === CENTRO_SOCIAL.col && tileY === CENTRO_SOCIAL.row) {
      healPlayerPokemon()
      this.showHealEffect(this.playerSprite.x, this.playerSprite.y)
      this.showNotification('Centro Social: ¡equipo recuperado!')
      return
    }
    if (tileX === PLAZA.col && tileY === PLAZA.row) {
      this.showNotification('Plaza del Pueblo — ¡punto de encuentro!')
      return
    }

    // Trainer sight
    const spottingTrainer = VALLECAS_TRAINERS.find(
      t => !defeatedTrainers.has(t.id) && canTrainerSee(t, tileX, tileY)
    )
    if (spottingTrainer) {
      this.isMoving = true
      const speciesData = SPECIES[spottingTrainer.speciesId]
      if (!speciesData) return
      const trainerPokemon = new Pokemon(speciesData, spottingTrainer.level)

      // Dramatic camera pan: player → trainer → back → battle
      const trainerWX = spottingTrainer.tileX * TS + TS / 2
      const trainerWY = spottingTrainer.tileY * TS + TS / 2

      // Brief sight line from trainer to player
      const playerWX = tileX * TS + TS / 2
      const playerWY = tileY * TS + TS / 2
      const sightLine = this.add.graphics().setDepth(11)
      sightLine.lineStyle(1.5, 0xffdd00, 0.85)
      sightLine.lineBetween(trainerWX, trainerWY, playerWX, playerWY)
      this.tweens.add({ targets: sightLine, alpha: 0, duration: 650, onComplete: () => sightLine.destroy() })

      this.cameras.main.stopFollow()
      this.cameras.main.pan(trainerWX, trainerWY, 360, 'Power2', false, (_cam, progress) => {
        if (progress < 1) return
        this.showExclamation(spottingTrainer.id)
        this.time.delayedCall(460, () => {
          this.cameras.main.pan(
            this.playerSprite.x, this.playerSprite.y, 360, 'Power2', false, (_c, p) => {
              if (p < 1) return
              this.cameras.main.startFollow(this.playerSprite, true, 0.12, 0.12)
              this.startBattle({
                enemy: trainerPokemon,
                player: getPlayerPokemon(),
                trainerId: spottingTrainer.id,
                trainerName: spottingTrainer.name,
                bgType: this.bgTypeForTile(tileX, tileY),
              })
            }
          )
        })
      })
      return
    }

    // Wild encounter
    if (this.grassSet.has(`${tileX},${tileY}`)) {
      this.showGrassRustle(tileX, tileY)
      if (this.wildEncounter.shouldEncounter()) {
        const wild = this.wildEncounter.generate(VALLECAS_ENCOUNTERS)
        this.startBattle({ enemy: wild, player: getPlayerPokemon(), bgType: this.bgTypeForTile(tileX, tileY) })
      }
    }
  }

  // ── NPC Wandering ──────────────────────────────────────────────────────────

  private startNpcWander(): void {
    this.wanderNPCs.forEach((wNpc, idx) => {
      this.time.delayedCall(1000 + idx * 500, () => this.stepNpc(wNpc))
    })
  }

  private stepNpc(wNpc: { container: Phaser.GameObjects.Container; img: Phaser.GameObjects.Image; tileX: number; tileY: number; walking: boolean }): void {
    if (!wNpc.walking && !this.battlePending) {
      const dirs = [
        { dx: 0, dy: -1 }, { dx: 0, dy: 1 },
        { dx: -1, dy: 0 }, { dx: 1, dy: 0 },
        { dx: 0, dy: 0 }, { dx: 0, dy: 0 }, // idle more often for natural feel
      ]
      const { dx, dy } = dirs[Math.floor(Math.random() * dirs.length)]
      const newTileX = wNpc.tileX + dx
      const newTileY = wNpc.tileY + dy

      if ((dx !== 0 || dy !== 0) && !VallecasMap.isSolid(this.mapData, newTileX, newTileY)) {
        const { tileX: px, tileY: py } = this.player.getPosition()
        if (newTileX !== px || newTileY !== py) {
          wNpc.walking = true
          wNpc.tileX = newTileX
          wNpc.tileY = newTileY
          if (dx !== 0) wNpc.img.setFlipX(dx < 0)
          this.tweens.add({
            targets: wNpc.container,
            x: newTileX * TS + TS / 2,
            y: newTileY * TS + TS / 2,
            duration: 320,
            ease: 'Linear',
            onComplete: () => { wNpc.walking = false },
          })
          // Walking bob on the image within the container
          this.tweens.add({
            targets: wNpc.img,
            y: -3,
            duration: 160,
            yoyo: true,
            ease: 'Sine.easeInOut',
            onComplete: () => { wNpc.img.y = 0 },
          })
        }
      }
    }

    this.time.addEvent({ delay: 1400 + Math.random() * 2000, callback: () => this.stepNpc(wNpc) })
  }

  private scheduleRain(): void {
    const delay = 70000 + Math.random() * 80000  // 70–150 s entre lluvias
    this.time.delayedCall(delay, () => {
      const duration = 9000 + Math.random() * 8000
      const dropEvent = this.time.addEvent({
        delay: 90,
        repeat: Math.floor(duration / 90),
        callback: this.spawnRaindrop,
        callbackScope: this,
      })
      this.time.delayedCall(duration, () => {
        dropEvent.destroy()
        this.scheduleRain()
      })
    })
  }

  private spawnRaindrop(): void {
    const x = Math.random() * 830 - 15
    const drop = this.add.rectangle(x, -4, 1, 9, 0x99ccff)
      .setDepth(26).setAlpha(0.4).setScrollFactor(0)
    this.tweens.add({
      targets: drop,
      x: x - 18,
      y: 630,
      alpha: 0,
      duration: 650 + Math.random() * 250,
      ease: 'Linear',
      onComplete: () => drop.destroy(),
    })
  }

  private startFountainRipples(): void {
    const fx = 12 * TS + TS / 2
    const fy = 12 * TS + TS / 2
    this.time.addEvent({
      delay: 1400,
      repeat: -1,
      callback: () => {
        const ring = this.add.graphics().setDepth(2)
        const obj = { r: 3.0, alpha: 0.65 }
        this.tweens.add({
          targets: obj,
          r: 7,
          alpha: 0,
          duration: 850,
          ease: 'Power1',
          onUpdate: () => {
            ring.clear()
            ring.lineStyle(1, 0x88ccee, obj.alpha)
            ring.strokeCircle(fx, fy, obj.r)
          },
          onComplete: () => ring.destroy(),
        })
      },
    })
  }

  private startNightSparkles(): void {
    const hour = new Date().getHours()
    if (hour >= 6 && hour < 20) return
    this.time.addEvent({
      delay: 700,
      repeat: -1,
      callback: () => {
        if (Math.random() > 0.4) return
        const sx = 15 + Math.random() * 770
        const sy = 15 + Math.random() * 550
        const star = this.add.rectangle(sx, sy, 1, 1, 0xeeeeff)
          .setDepth(25).setAlpha(0).setScrollFactor(0)
        this.tweens.add({
          targets: star,
          alpha: 0.65,
          duration: 450,
          yoyo: true,
          ease: 'Sine.easeInOut',
          onComplete: () => star.destroy(),
        })
      },
    })
  }

  private scheduleBirds(): void {
    const delay = 22000 + Math.random() * 38000
    this.time.delayedCall(delay, () => {
      this.spawnBirdShadow()
      this.scheduleBirds()
    })
  }

  private spawnBirdShadow(): void {
    const goRight = Math.random() > 0.5
    const startX = goRight ? -16 : 816
    const endX   = goRight ? 816 : -16
    const y = 60 + Math.random() * 220
    const bird = this.add.graphics().setDepth(27).setScrollFactor(0)
    bird.fillStyle(0x000000, 0.28)
    if (goRight) {
      bird.fillTriangle(0, 0, -9, -4, -9, 4)
      bird.fillTriangle(-2, -2, -12, -6, -12, 0)
    } else {
      bird.fillTriangle(0, 0, 9, -4, 9, 4)
      bird.fillTriangle(2, -2, 12, -6, 12, 0)
    }
    bird.x = startX
    bird.y = y
    this.tweens.add({
      targets: bird,
      x: endX,
      y: y + (Math.random() - 0.5) * 50,
      duration: 2000 + Math.random() * 1200,
      ease: 'Linear',
      onComplete: () => bird.destroy(),
    })
  }

  private addTimeOfDayOverlay(): void {
    const hour = new Date().getHours()
    let tintColor = 0x000000
    let tintAlpha = 0
    if (hour >= 20 || hour < 6) {
      tintColor = 0x112244  // noche — azul oscuro
      tintAlpha = 0.22
    } else if (hour >= 18) {
      tintColor = 0xaa4411  // atardecer — naranja
      tintAlpha = 0.14
    } else if (hour >= 6 && hour < 9) {
      tintColor = 0xddaa55  // amanecer — dorado
      tintAlpha = 0.08
    }
    if (tintAlpha === 0) return
    this.add.rectangle(400, 300, 800, 600, tintColor, tintAlpha)
      .setDepth(24).setScrollFactor(0)
  }
}
