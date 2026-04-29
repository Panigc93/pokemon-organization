import Phaser from 'phaser'

export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' })
  }

  preload(): void {
    // assets se cargarán en futuras tareas
  }

  create(): void {
    this.scene.start('OverworldScene')
  }
}
