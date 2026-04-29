import Phaser from 'phaser'

export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' })
  }

  preload(): void {
    this.load.image('tileset-vallecas', 'assets/tilesets/vallecas.png')
    this.load.image('player', 'assets/sprites/player.png')
  }

  create(): void {
    this.scene.start('OverworldScene')
  }
}
