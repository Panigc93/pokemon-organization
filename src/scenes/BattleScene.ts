import Phaser from 'phaser'
import { Pokemon } from '../Pokemon'
import { BattleEngine } from '../BattleEngine'
import { MoveData } from '../data/pokemon-moves'
import { SPECIES } from '../data/pokemon-species'
import { computeHpBar } from '../ui/BattleUI'
import { selectEnemyMove } from '../battle/EnemyAI'
import { getPlayerPokemon } from '../state/GameState'

const HP_BAR_W = 150
const HP_BAR_H = 10
const BTN_COLS = [30, 220, 410, 600]

type BattleState = 'SELECTING' | 'RESOLVING' | 'ENDED'

export class BattleScene extends Phaser.Scene {
  private playerPokemon!: Pokemon
  private enemyPokemon!: Pokemon
  private battleState: BattleState = 'SELECTING'

  private enemyHpGfx!: Phaser.GameObjects.Graphics
  private playerHpGfx!: Phaser.GameObjects.Graphics
  private enemyHpTxt!: Phaser.GameObjects.Text
  private playerHpTxt!: Phaser.GameObjects.Text
  private messageTxt!: Phaser.GameObjects.Text
  private moveBtnBgs: Phaser.GameObjects.Rectangle[] = []
  private enemyPanel!: Phaser.GameObjects.Rectangle
  private playerPanel!: Phaser.GameObjects.Rectangle
  private enemyHitFlash!: Phaser.GameObjects.Rectangle
  private playerHitFlash!: Phaser.GameObjects.Rectangle

  constructor() {
    super({ key: 'BattleScene' })
  }

  private trainerId?: number

  init(data: { enemy?: Pokemon; player?: Pokemon; trainerId?: number; trainerName?: string }): void {
    this.playerPokemon = data.player ?? getPlayerPokemon()
    this.enemyPokemon = data.enemy ?? new Pokemon(SPECIES[4], 5)
    this.trainerId = data.trainerId
    this.battleState = 'SELECTING'
    this.moveBtnBgs = []
  }

  create(): void {
    this.add.rectangle(400, 300, 800, 600, 0x111122).setOrigin(0.5)
    this.enemyPanel  = this.add.rectangle(400, 150, 500, 200, 0x222233).setOrigin(0.5)
    this.playerPanel = this.add.rectangle(400, 420, 500, 200, 0x222233).setOrigin(0.5)

    this.enemyHitFlash  = this.add.rectangle(400, 150, 500, 200, 0xffffff).setOrigin(0.5).setAlpha(0).setDepth(5)
    this.playerHitFlash = this.add.rectangle(400, 420, 500, 200, 0xffffff).setOrigin(0.5).setAlpha(0).setDepth(5)

    this.add.text(552, 60, 'RIVAL', { fontSize: '12px', color: '#aaaaaa' })
    this.add.text(552, 75, `${this.enemyPokemon.name}  Nv.${this.enemyPokemon.level}`, {
      fontSize: '14px', color: '#ffffff',
    })
    this.enemyHpGfx = this.add.graphics()
    this.enemyHpTxt = this.add.text(552, 107, '', { fontSize: '11px', color: '#cccccc' })
    this.refreshEnemyHp()

    this.add.text(202, 280, `${this.playerPokemon.name}  Nv.${this.playerPokemon.level}`, {
      fontSize: '14px', color: '#ffffff',
    })
    this.playerHpGfx = this.add.graphics()
    this.playerHpTxt = this.add.text(202, 315, '', { fontSize: '11px', color: '#cccccc' })
    this.refreshPlayerHp()

    this.add.rectangle(400, 530, 780, 80, 0x001100, 0.9).setOrigin(0.5)
    this.messageTxt = this.add.text(30, 505, `¿Qué hará ${this.playerPokemon.name}?`, {
      fontSize: '14px', color: '#ffffff', wordWrap: { width: 740 },
    })

    this.playerPokemon.moves.forEach((move, i) => {
      const x = BTN_COLS[i]
      const y = 450
      const bg = this.add.rectangle(x + 90, y, 180, 40, 0x224422)
        .setInteractive({ useHandCursor: true })
        .on('pointerover', () => { if (this.battleState === 'SELECTING') bg.setFillStyle(0x336633) })
        .on('pointerout',  () => bg.setFillStyle(0x224422))
        .on('pointerdown', () => { if (this.battleState === 'SELECTING') this.onMoveSelected(i) })
      this.moveBtnBgs.push(bg)
      this.add.text(x + 8, y - 10, move.name, { fontSize: '13px', color: '#ffffff' })
      this.add.text(x + 8, y + 4, `PP ${move.pp}/${move.pp}`, { fontSize: '10px', color: '#88cc88' })
    })
  }

  private redrawHpBar(gfx: Phaser.GameObjects.Graphics, x: number, y: number, current: number, max: number): void {
    const bar = computeHpBar(current, max)
    gfx.clear()
    gfx.fillStyle(0x333333)
    gfx.fillRect(x, y, HP_BAR_W, HP_BAR_H)
    gfx.fillStyle(bar.color)
    gfx.fillRect(x, y, Math.floor(HP_BAR_W * bar.percent), HP_BAR_H)
  }

  private refreshEnemyHp(): void {
    this.redrawHpBar(this.enemyHpGfx, 552, 95, this.enemyPokemon.currentHp, this.enemyPokemon.stats.maxHp)
    this.enemyHpTxt.setText(computeHpBar(this.enemyPokemon.currentHp, this.enemyPokemon.stats.maxHp).text)
  }

  private refreshPlayerHp(): void {
    this.redrawHpBar(this.playerHpGfx, 202, 303, this.playerPokemon.currentHp, this.playerPokemon.stats.maxHp)
    this.playerHpTxt.setText(computeHpBar(this.playerPokemon.currentHp, this.playerPokemon.stats.maxHp).text)
  }

  private onMoveSelected(moveIndex: number): void {
    this.battleState = 'RESOLVING'
    const playerMove = this.playerPokemon.moves[moveIndex]
    const enemyMoveIdx = selectEnemyMove(this.enemyPokemon.moves)
    const enemyMove = this.enemyPokemon.moves[enemyMoveIdx]

    if (BattleEngine.playerGoesFirst(this.playerPokemon, this.enemyPokemon)) {
      this.doPlayerTurn(playerMove, () => this.doEnemyTurn(enemyMove, () => { this.battleState = 'SELECTING' }))
    } else {
      this.doEnemyTurn(enemyMove, () => this.doPlayerTurn(playerMove, () => { this.battleState = 'SELECTING' }))
    }
  }

  private flashHit(flash: Phaser.GameObjects.Rectangle): void {
    flash.setAlpha(0.7)
    this.tweens.add({ targets: flash, alpha: 0, duration: 300, ease: 'Linear' })
  }

  private shakePanel(panel: Phaser.GameObjects.Rectangle): void {
    const ox = panel.x
    this.tweens.add({
      targets: panel,
      x: ox + 8,
      duration: 60,
      yoyo: true,
      repeat: 2,
      ease: 'Linear',
      onComplete: () => { panel.x = ox },
    })
  }

  private doPlayerTurn(move: MoveData, next: () => void): void {
    const result = BattleEngine.executeTurn(this.playerPokemon, this.enemyPokemon, move)
    const dmgText = result.damage > 0 ? ` Hace ${result.damage} daño.` : ''
    this.messageTxt.setText(`${this.playerPokemon.name} usa ${move.name}!${dmgText}`)
    this.shakePanel(this.playerPanel)
    if (result.damage > 0) this.flashHit(this.enemyHitFlash)
    this.refreshEnemyHp()
    if (result.defenderFainted) {
      this.time.delayedCall(1500, () => {
        this.messageTxt.setText(`¡${this.enemyPokemon.name} se ha rendido!`)
        this.time.delayedCall(2000, () => this.endBattle())
      })
    } else {
      this.time.delayedCall(1200, next)
    }
  }

  private doEnemyTurn(move: MoveData, next: () => void): void {
    const result = BattleEngine.executeTurn(this.enemyPokemon, this.playerPokemon, move)
    const dmgText = result.damage > 0 ? ` Hace ${result.damage} daño.` : ''
    this.messageTxt.setText(`${this.enemyPokemon.name} usa ${move.name}!${dmgText}`)
    this.shakePanel(this.enemyPanel)
    if (result.damage > 0) this.flashHit(this.playerHitFlash)
    this.refreshPlayerHp()
    if (result.defenderFainted) {
      this.time.delayedCall(1500, () => {
        this.messageTxt.setText(`${this.playerPokemon.name} ha sido derrotado...`)
        this.time.delayedCall(2000, () => this.endBattle())
      })
    } else {
      this.time.delayedCall(1200, next)
    }
  }

  private endBattle(): void {
    this.battleState = 'ENDED'
    this.scene.start('OverworldScene', { defeatedTrainerId: this.trainerId })
  }
}
