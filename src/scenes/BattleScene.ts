import Phaser from 'phaser'
import { computeHpBar } from '../ui/BattleUI'

const HP_BAR_WIDTH = 150
const HP_BAR_HEIGHT = 10
const MOVE_BTN_W = 180
const MOVE_BTN_H = 40

export class BattleScene extends Phaser.Scene {
  private enemyHpBar!: Phaser.GameObjects.Graphics
  private playerHpBar!: Phaser.GameObjects.Graphics
  private enemyHpText!: Phaser.GameObjects.Text
  private playerHpText!: Phaser.GameObjects.Text
  private messageText!: Phaser.GameObjects.Text
  private moveBtns: Phaser.GameObjects.Container[] = []

  constructor() {
    super({ key: 'BattleScene' })
  }

  create(): void {
    this.add.rectangle(400, 300, 800, 600, 0x111122).setOrigin(0.5)

    this.add.rectangle(400, 150, 500, 200, 0x222233).setOrigin(0.5)
    this.add.rectangle(400, 420, 500, 200, 0x222233).setOrigin(0.5)

    this.add.text(550, 60, 'RIVAL', { fontSize: '12px', color: '#aaaaaa' })
    this.add.text(550, 75, 'Antidisturbios  Nv.5', { fontSize: '14px', color: '#ffffff' })
    this.enemyHpBar = this.add.graphics()
    this.enemyHpText = this.add.text(552, 100, '', { fontSize: '11px', color: '#cccccc' })
    this.drawHpBar(this.enemyHpBar, 552, 95, 45, 45)
    this.updateHpText(this.enemyHpText, 45, 45)

    this.add.text(200, 280, 'Panfletero  Nv.5', { fontSize: '14px', color: '#ffffff' })
    this.playerHpBar = this.add.graphics()
    this.playerHpText = this.add.text(202, 308, '', { fontSize: '11px', color: '#cccccc' })
    this.drawHpBar(this.playerHpBar, 202, 303, 30, 45)
    this.updateHpText(this.playerHpText, 30, 45)

    this.add.rectangle(400, 530, 780, 80, 0x001100, 0.9).setOrigin(0.5)
    this.messageText = this.add.text(30, 505, '¿Qué hará Panfletero?', {
      fontSize: '14px',
      color: '#ffffff',
      wordWrap: { width: 740 },
    })

    const moveNames = ['Panfleto', 'Huelga', 'Agitación', 'Resistir']
    const movePp = [20, 10, 15, 5]
    const cols = [30, 220, 410, 600]

    for (let i = 0; i < 4; i++) {
      const x = cols[i]
      const y = 450
      const bg = this.add.rectangle(x + MOVE_BTN_W / 2, y, MOVE_BTN_W, MOVE_BTN_H, 0x224422)
        .setInteractive({ useHandCursor: true })
        .on('pointerover', () => bg.setFillStyle(0x336633))
        .on('pointerout',  () => bg.setFillStyle(0x224422))
        .on('pointerdown', () => this.onMoveSelected(i))

      const label = this.add.text(x + 8, y - 10, moveNames[i], { fontSize: '13px', color: '#ffffff' })
      const ppLabel = this.add.text(x + 8, y + 4, `PP ${movePp[i]}/${movePp[i]}`, { fontSize: '10px', color: '#88cc88' })

      const container = this.add.container(0, 0, [bg, label, ppLabel])
      this.moveBtns.push(container)
    }
  }

  private drawHpBar(gfx: Phaser.GameObjects.Graphics, x: number, y: number, current: number, max: number): void {
    const state = computeHpBar(current, max)
    gfx.clear()
    gfx.fillStyle(0x333333)
    gfx.fillRect(x, y, HP_BAR_WIDTH, HP_BAR_HEIGHT)
    gfx.fillStyle(state.color)
    gfx.fillRect(x, y, Math.floor(HP_BAR_WIDTH * state.percent), HP_BAR_HEIGHT)
  }

  private updateHpText(txt: Phaser.GameObjects.Text, current: number, max: number): void {
    txt.setText(computeHpBar(current, max).text)
  }

  updateEnemyHp(current: number, max: number): void {
    this.drawHpBar(this.enemyHpBar, 552, 95, current, max)
    this.updateHpText(this.enemyHpText, current, max)
  }

  updatePlayerHp(current: number, max: number): void {
    this.drawHpBar(this.playerHpBar, 202, 303, current, max)
    this.updateHpText(this.playerHpText, current, max)
  }

  showMessage(text: string): void {
    this.messageText.setText(text)
  }

  private onMoveSelected(index: number): void {
    this.showMessage(`Seleccionado movimiento ${index + 1}`)
  }
}
