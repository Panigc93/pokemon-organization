import Phaser from 'phaser'

export class BattleScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BattleScene' })
  }

  create(): void {
    this.add.text(400, 300, 'Battle - WIP', {
      fontSize: '24px',
      color: '#ffffff',
    }).setOrigin(0.5)
  }
}
