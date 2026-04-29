import Phaser from 'phaser'
import { VallecasMap } from '../map/VallecasMap'

export class OverworldScene extends Phaser.Scene {
  private playerSprite!: Phaser.GameObjects.Image
  private playerTileX = 2
  private playerTileY = 2
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys
  private wasd!: {
    up: Phaser.Input.Keyboard.Key
    down: Phaser.Input.Keyboard.Key
    left: Phaser.Input.Keyboard.Key
    right: Phaser.Input.Keyboard.Key
  }
  private canMove = true
  private mapData!: number[][]

  constructor() {
    super({ key: 'OverworldScene' })
  }

  create(): void {
    const tileSize = VallecasMap.TILE_SIZE
    this.mapData = VallecasMap.generate()

    // Dibuja tiles
    for (let row = 0; row < VallecasMap.ROWS; row++) {
      for (let col = 0; col < VallecasMap.COLS; col++) {
        const tileIndex = this.mapData[row][col]
        const colors = [0x4a7c59, 0x6b9e7e, 0x8b7355, 0xc4a882, 0x555555, 0x888888, 0x2244aa, 0x44aacc]
        this.add.rectangle(
          col * tileSize + tileSize / 2,
          row * tileSize + tileSize / 2,
          tileSize - 1,
          tileSize - 1,
          colors[tileIndex] ?? 0x4a7c59,
        ).setDepth(0)
      }
    }

    // Jugador
    const startX = this.playerTileX * tileSize + tileSize / 2
    const startY = this.playerTileY * tileSize + tileSize / 2
    this.playerSprite = this.add.image(startX, startY, 'player')
    this.playerSprite.setDepth(1)

    // Input
    this.cursors = this.input.keyboard!.createCursorKeys()
    this.wasd = {
      up:    this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.W),
      down:  this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.S),
      left:  this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.A),
      right: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.D),
    }

    // Cámara
    const mapWidth = VallecasMap.COLS * tileSize
    const mapHeight = VallecasMap.ROWS * tileSize
    this.cameras.main.setBounds(0, 0, mapWidth, mapHeight)
    this.cameras.main.startFollow(this.playerSprite, true, 0.1, 0.1)
  }

  update(): void {
    if (!this.canMove) return

    const tileSize = VallecasMap.TILE_SIZE
    let dx = 0
    let dy = 0

    if (Phaser.Input.Keyboard.JustDown(this.cursors.up)    || Phaser.Input.Keyboard.JustDown(this.wasd.up))    dy = -1
    if (Phaser.Input.Keyboard.JustDown(this.cursors.down)  || Phaser.Input.Keyboard.JustDown(this.wasd.down))  dy = 1
    if (Phaser.Input.Keyboard.JustDown(this.cursors.left)  || Phaser.Input.Keyboard.JustDown(this.wasd.left))  dx = -1
    if (Phaser.Input.Keyboard.JustDown(this.cursors.right) || Phaser.Input.Keyboard.JustDown(this.wasd.right)) dx = 1

    if (dx === 0 && dy === 0) return

    const newTileX = this.playerTileX + dx
    const newTileY = this.playerTileY + dy

    // Verifica límites del mapa
    if (newTileX < 0 || newTileX >= VallecasMap.COLS) return
    if (newTileY < 0 || newTileY >= VallecasMap.ROWS) return

    this.playerTileX = newTileX
    this.playerTileY = newTileY
    this.playerSprite.setPosition(
      newTileX * tileSize + tileSize / 2,
      newTileY * tileSize + tileSize / 2,
    )

    // Throttle: 150ms entre movimientos
    this.canMove = false
    this.time.delayedCall(150, () => { this.canMove = true })
  }
}
