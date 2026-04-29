import Phaser from 'phaser'

export class OverworldScene extends Phaser.Scene {
  constructor() {
    super({ key: 'OverworldScene' })
  }

  create(): void {
    this.add.text(400, 300, 'Overworld - WIP', {
      fontSize: '24px',
      color: '#ffffff',
    }).setOrigin(0.5)
  }
}
