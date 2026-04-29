import Phaser from 'phaser'

export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' })
  }

  preload(): void {
    this.load.image('tileset-vallecas', 'assets/tilesets/vallecas.png')
    this.load.image('player', 'assets/sprites/player.png')
    for (let id = 1; id <= 386; id++) {
      this.load.image(`pk_${id}`, `assets/sprites/pokemon/${id}.png`)
      this.load.image(`pk_back_${id}`, `assets/sprites/pokemon/back/${id}.png`)
    }
  }

  create(): void {
    this.scene.start('OverworldScene')
  }
}
