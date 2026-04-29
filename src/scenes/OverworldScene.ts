import Phaser from 'phaser'
import { VallecasMap } from '../map/VallecasMap'

export class OverworldScene extends Phaser.Scene {
  private playerSprite!: Phaser.GameObjects.Image

  constructor() {
    super({ key: 'OverworldScene' })
  }

  create(): void {
    const tileSize = VallecasMap.TILE_SIZE
    const mapData = VallecasMap.generate()

    // Dibuja el tilemap con imágenes individuales
    for (let row = 0; row < VallecasMap.ROWS; row++) {
      for (let col = 0; col < VallecasMap.COLS; col++) {
        const tileIndex = mapData[row][col]
        // tileIndex determina el frame X del tileset (cada tile es 16x16)
        // Usamos un Rectangle coloreado como placeholder de tile
        const colors = [0x4a7c59, 0x6b9e7e, 0x8b7355, 0xc4a882, 0x555555, 0x888888, 0x2244aa, 0x44aacc]
        const rect = this.add.rectangle(
          col * tileSize + tileSize / 2,
          row * tileSize + tileSize / 2,
          tileSize - 1,
          tileSize - 1,
          colors[tileIndex] ?? 0x4a7c59,
        )
        rect.setDepth(0)
      }
    }

    // Jugador en posición inicial (tile 2,2)
    const startX = 2 * tileSize + tileSize / 2
    const startY = 2 * tileSize + tileSize / 2
    this.playerSprite = this.add.image(startX, startY, 'player')
    this.playerSprite.setDepth(1)

    // Cámara sigue al jugador
    const mapWidth = VallecasMap.COLS * tileSize
    const mapHeight = VallecasMap.ROWS * tileSize
    this.cameras.main.setBounds(0, 0, mapWidth, mapHeight)
    this.cameras.main.startFollow(this.playerSprite, true, 0.1, 0.1)
  }
}
