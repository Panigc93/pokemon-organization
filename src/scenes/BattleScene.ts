import Phaser from 'phaser'
import { Pokemon } from '../Pokemon'
import { BattleEngine } from '../BattleEngine'
import { MoveData } from '../data/pokemon-moves'
import { SPECIES } from '../data/pokemon-species'
import { computeHpBar } from '../ui/BattleUI'
import { selectEnemyMove } from '../battle/EnemyAI'
import { getPlayerPokemon } from '../state/GameState'

const TYPE_COLORS: Record<string, number> = {
  normal:   0x9a9a7a,
  fire:     0xff5522,
  water:    0x4488cc,
  grass:    0x44aa33,
  electric: 0xeecc00,
  ice:      0x66ccee,
  fighting: 0xbb3322,
  poison:   0xaa44aa,
  ground:   0xddaa44,
  flying:   0x7788ee,
  psychic:  0xff4499,
  bug:      0x88aa22,
  rock:     0xaa9944,
  ghost:    0x6655aa,
  dragon:   0x4422dd,
  dark:     0x443355,
  steel:    0xaaaacc,
  fairy:    0xffaabb,
}

const HP_BAR_W = 216
const HP_BAR_H = 12
const ENEMY_HP_X = 28
const ENEMY_HP_Y = 60
const PLAYER_HP_X = 554
const PLAYER_HP_Y = 362
const BTN_COLS = [5, 200, 395, 590]
const BTN_W = 190

// Sprite positions calibradas para el fondo FireRed
const ENEMY_X = 570
const ENEMY_Y = 195
const PLAYER_X = 200
const PLAYER_Y = 390

type BattleState = 'ENTERING' | 'SELECTING' | 'RESOLVING' | 'ENDED'

interface MoveSlot { move: MoveData; currentPp: number }

export class BattleScene extends Phaser.Scene {
  private playerPokemon!: Pokemon
  private enemyPokemon!: Pokemon
  private battleState: BattleState = 'SELECTING'
  private playerMoves: MoveSlot[] = []

  private enemyHpGfx!: Phaser.GameObjects.Graphics
  private playerHpGfx!: Phaser.GameObjects.Graphics
  private enemyHpTxt!: Phaser.GameObjects.Text
  private playerHpTxt!: Phaser.GameObjects.Text
  private messageTxt!: Phaser.GameObjects.Text
  private moveBtnBgs: Phaser.GameObjects.Graphics[] = []
  private movePpTxts: Phaser.GameObjects.Text[] = []
  private enemySpriteImg!: Phaser.GameObjects.Image
  private playerSpriteImg!: Phaser.GameObjects.Image
  private flashOverlay!: Phaser.GameObjects.Rectangle
  private dangerGfx!: Phaser.GameObjects.Graphics
  private dangerPulseTween?: Phaser.Tweens.Tween
  private dangerVignette?: Phaser.GameObjects.Graphics
  private dangerVignetteTween?: Phaser.Tweens.Tween
  private playerIdleTween?: Phaser.Tweens.Tween
  private playerIdleScaleTween?: Phaser.Tweens.Tween
  private enemyIdleTween?: Phaser.Tweens.Tween
  private enemyIdleScaleTween?: Phaser.Tweens.Tween
  private twTimer?: Phaser.Time.TimerEvent

  private trainerId?: number
  private trainerName?: string
  private bgType: string = 'grass'

  constructor() {
    super({ key: 'BattleScene' })
  }

  init(data: { enemy?: Pokemon; player?: Pokemon; trainerId?: number; trainerName?: string; bgType?: string }): void {
    this.playerPokemon = data.player ?? getPlayerPokemon()
    this.enemyPokemon = data.enemy ?? new Pokemon(SPECIES[4], 5)
    this.trainerId = data.trainerId
    this.trainerName = data.trainerName
    this.bgType = data.bgType ?? 'grass'
    this.battleState = 'ENTERING'
    this.moveBtnBgs = []
    this.movePpTxts = []
    this.playerMoves = this.playerPokemon.moves.map(m => ({ move: m, currentPp: m.pp }))
  }

  create(): void {
    // --- Fondo ---
    const bgKey = `battle_bg_${this.bgType}`
    if (this.textures.exists(bgKey)) {
      // Cover scaling: preserve aspect ratio and fill the 800×600 canvas
      const bgImg = this.add.image(400, 300, bgKey).setDepth(0)
      const coverScale = Math.max(800 / bgImg.width, 600 / bgImg.height)
      bgImg.setScale(coverScale)
    } else {
      this.add.rectangle(400, 160, 800, 320, 0x0d1117).setOrigin(0.5)
      this.add.rectangle(400, 460, 800, 280, 0x1a3a0a).setOrigin(0.5)
    }

    // --- Sprites ---
    // Pokemon battle platforms (classic oval ground platforms)
    const platformGfx = this.add.graphics().setDepth(1)
    // Enemy platform
    platformGfx.fillStyle(0x2a5a18, 0.55)
    platformGfx.fillEllipse(ENEMY_X, ENEMY_Y + 28, 90, 20)
    platformGfx.lineStyle(1, 0x1a3a08, 0.6)
    platformGfx.strokeEllipse(ENEMY_X, ENEMY_Y + 28, 90, 20)
    // Player platform
    platformGfx.fillStyle(0x4a7a28, 0.55)
    platformGfx.fillEllipse(PLAYER_X, PLAYER_Y + 22, 80, 18)
    platformGfx.lineStyle(1, 0x2a5a18, 0.6)
    platformGfx.strokeEllipse(PLAYER_X, PLAYER_Y + 22, 80, 18)
    // Sprite shadows on top of platforms
    const spriteShadowGfx = this.add.graphics().setDepth(1)
    spriteShadowGfx.fillStyle(0x000000, 0.28)
    spriteShadowGfx.fillEllipse(ENEMY_X, ENEMY_Y + 26, 52, 11)
    spriteShadowGfx.fillEllipse(PLAYER_X, PLAYER_Y + 20, 46, 10)

    this.enemySpriteImg = this.add.image(ENEMY_X, ENEMY_Y, `pk_${this.enemyPokemon.id}`).setScale(2.5).setDepth(2).setAlpha(0)
    this.playerSpriteImg = this.add.image(PLAYER_X, PLAYER_Y, `pk_back_${this.playerPokemon.id}`).setScale(2.5).setDepth(2).setAlpha(0)

    // --- Info box enemigo ---
    const enemyInfoGfx = this.add.graphics().setDepth(3)
    enemyInfoGfx.fillStyle(0x1a1a2e, 0.85)
    enemyInfoGfx.fillRoundedRect(12, 12, 252, 92, 10)
    enemyInfoGfx.lineStyle(1, 0x3a3a5e)
    enemyInfoGfx.strokeRoundedRect(12, 12, 252, 92, 10)

    const rivalLabel = this.trainerId !== undefined ? this.trainerName ?? 'RIVAL' : 'POKÉMON SALVAJE'
    this.add.text(26, 18, rivalLabel, { fontSize: '10px', color: '#aaaacc' }).setDepth(4)
    this.add.text(26, 32, `${this.enemyPokemon.name}`, { fontSize: '14px', color: '#ffffff', fontStyle: 'bold' }).setDepth(4)
    this.add.text(180, 32, `Nv.${this.enemyPokemon.level}`, { fontSize: '12px', color: '#ccccff' }).setDepth(4)
    // Type badges
    this.enemyPokemon.types.forEach((type, idx) => {
      const tc = TYPE_COLORS[type] ?? 0x888888
      const tx = 26 + idx * 54
      const badgeGfx = this.add.graphics().setDepth(4)
      badgeGfx.fillStyle(tc, 0.95)
      badgeGfx.fillRoundedRect(tx, 48, 50, 13, 4)
      badgeGfx.lineStyle(1, 0xffffff, 0.2)
      badgeGfx.strokeRoundedRect(tx, 48, 50, 13, 4)
      this.add.text(tx + 25, 54.5, type.toUpperCase(), { fontSize: '9px', color: '#ffffff', fontStyle: 'bold' }).setOrigin(0.5, 0.5).setDepth(5)
    })
    this.enemyHpGfx = this.add.graphics().setDepth(4)
    this.add.text(26, 76, 'PV', { fontSize: '10px', color: '#8888aa' }).setDepth(4)
    this.enemyHpTxt = this.add.text(46, 76, '', { fontSize: '10px', color: '#aaaacc' }).setDepth(4)
    this.refreshEnemyHp()

    // --- Info box jugador ---
    const playerInfoGfx = this.add.graphics().setDepth(3)
    playerInfoGfx.fillStyle(0x1a1a2e, 0.85)
    playerInfoGfx.fillRoundedRect(538, 318, 252, 100, 10)
    playerInfoGfx.lineStyle(1, 0x3a3a5e)
    playerInfoGfx.strokeRoundedRect(538, 318, 252, 100, 10)

    this.add.text(552, 326, `${this.playerPokemon.name}`, { fontSize: '14px', color: '#ffffff', fontStyle: 'bold' }).setDepth(4)
    this.add.text(720, 326, `Nv.${this.playerPokemon.level}`, { fontSize: '12px', color: '#ccccff' }).setDepth(4)
    // Pokéball team indicator
    const pbGfx = this.add.graphics().setDepth(4)
    const pbx = 772; const pby = 393; const pbr = 6
    pbGfx.fillStyle(0xee2222); pbGfx.fillCircle(pbx, pby, pbr)
    pbGfx.fillStyle(0xffffff); pbGfx.fillRect(pbx - pbr, pby, pbr * 2, pbr)
    pbGfx.lineStyle(1.5, 0x222222); pbGfx.strokeCircle(pbx, pby, pbr)
    pbGfx.fillStyle(0x222222); pbGfx.fillRect(pbx - pbr, pby - 1, pbr * 2, 2)
    pbGfx.fillStyle(0xffffff); pbGfx.fillCircle(pbx, pby, 2); pbGfx.lineStyle(0.8, 0x444444); pbGfx.strokeCircle(pbx, pby, 2)
    // Player type badges
    this.playerPokemon.types.forEach((type, idx) => {
      const tc = TYPE_COLORS[type] ?? 0x888888
      const tx = 552 + idx * 54
      const badgeGfx = this.add.graphics().setDepth(4)
      badgeGfx.fillStyle(tc, 0.95)
      badgeGfx.fillRoundedRect(tx, 344, 50, 13, 4)
      badgeGfx.lineStyle(1, 0xffffff, 0.2)
      badgeGfx.strokeRoundedRect(tx, 344, 50, 13, 4)
      this.add.text(tx + 25, 350.5, type.toUpperCase(), { fontSize: '9px', color: '#ffffff', fontStyle: 'bold' }).setOrigin(0.5, 0.5).setDepth(5)
    })
    this.playerHpGfx = this.add.graphics().setDepth(4)
    this.add.text(554, 380, 'PV', { fontSize: '10px', color: '#8888aa' }).setDepth(4)
    this.playerHpTxt = this.add.text(574, 380, '', { fontSize: '10px', color: '#aaaacc' }).setDepth(4)
    this.refreshPlayerHp()
    // Danger pulse overlay (depth 4 = por encima del info box pero bajo los textos)
    this.dangerGfx = this.add.graphics().setDepth(4).setAlpha(0)

    // --- Barra inferior (mensaje + mochila) ---
    const bottomBg = this.add.graphics().setDepth(5)
    bottomBg.fillStyle(0x0d1117, 0.95)
    bottomBg.fillRoundedRect(4, 490, 572, 106, 10)
    bottomBg.lineStyle(1, 0x334433)
    bottomBg.strokeRoundedRect(4, 490, 572, 106, 10)

    // MOCHILA button (top half of right panel)
    const mochilaGfx = this.add.graphics().setDepth(5)
    const drawMochila = (hover: boolean) => {
      mochilaGfx.clear()
      mochilaGfx.fillStyle(hover ? 0x6a3a88 : 0x3a1a55)
      mochilaGfx.fillRoundedRect(582, 490, 214, 50, 10)
      mochilaGfx.lineStyle(1, hover ? 0x9966cc : 0x5a3a77)
      mochilaGfx.strokeRoundedRect(582, 490, 214, 50, 10)
    }
    drawMochila(false)
    mochilaGfx.setInteractive(new Phaser.Geom.Rectangle(582, 490, 214, 50), Phaser.Geom.Rectangle.Contains)
      .on('pointerover', () => drawMochila(true))
      .on('pointerout',  () => drawMochila(false))
      .on('pointerdown', () => this.openInventory())
    this.add.text(689, 515, 'MOCHILA', { fontSize: '14px', color: '#ddaaff', fontStyle: 'bold' }).setOrigin(0.5, 0.5).setDepth(6)

    // HUIR button (bottom half of right panel)
    const huirGfx = this.add.graphics().setDepth(5)
    const drawHuir = (hover: boolean) => {
      huirGfx.clear()
      huirGfx.fillStyle(hover ? 0x884422 : 0x552211)
      huirGfx.fillRoundedRect(582, 546, 214, 50, 10)
      huirGfx.lineStyle(1, hover ? 0xcc6644 : 0x773322)
      huirGfx.strokeRoundedRect(582, 546, 214, 50, 10)
    }
    drawHuir(false)
    huirGfx.setInteractive(new Phaser.Geom.Rectangle(582, 546, 214, 50), Phaser.Geom.Rectangle.Contains)
      .on('pointerover', () => drawHuir(true))
      .on('pointerout',  () => drawHuir(false))
      .on('pointerdown', () => this.tryFlee())
    this.add.text(689, 571, 'HUIR', { fontSize: '14px', color: '#ffccaa', fontStyle: 'bold' }).setOrigin(0.5, 0.5).setDepth(6)

    this.messageTxt = this.add.text(18, 498, '', {
      fontSize: '14px', color: '#ffffff', wordWrap: { width: 548 }, lineSpacing: 4,
    }).setDepth(6)

    // --- Botones de movimientos ---
    this.playerMoves.forEach((slot, i) => {
      const x = BTN_COLS[i]
      const y = 442
      const bg = this.add.graphics().setDepth(5)
      this.drawMoveBtn(bg, x, y, false, slot.currentPp === 0)
      bg.setInteractive(new Phaser.Geom.Rectangle(x + 1, y, BTN_W - 2, 40), Phaser.Geom.Rectangle.Contains)
        .on('pointerover', () => {
          if (this.battleState !== 'SELECTING') return
          if (slot.currentPp > 0) this.drawMoveBtn(bg, x, y, true, false)
          const eff = BattleEngine.getEffectiveness(slot.move.type, this.enemyPokemon.types)
          const effStr = eff >= 2 ? ' ★ MUY EFICAZ' : eff > 0 && eff < 1 ? ' ▼ poco eficaz' : eff === 0 ? ' ✗ sin efecto' : ''
          const pwrStr = slot.move.power > 0 ? `POT ${slot.move.power}` : 'Estado'
          this.messageTxt.setText(`${slot.move.name.toUpperCase()}  •  ${pwrStr}  •  PP ${slot.currentPp}/${slot.move.pp}${effStr}`)
        })
        .on('pointerout', () => {
          this.drawMoveBtn(bg, x, y, false, slot.currentPp === 0)
          if (this.battleState === 'SELECTING') this.messageTxt.setText(`¿Qué hará ${this.playerPokemon.name}?`)
        })
        .on('pointerdown', () => {
          if (this.battleState !== 'SELECTING' || slot.currentPp <= 0) return
          this.tweens.add({ targets: bg, alpha: 0.45, duration: 60, yoyo: true,
            onComplete: () => { bg.setAlpha(1); this.onMoveSelected(i) } })
        })
      this.moveBtnBgs.push(bg)
      this.add.text(x + 8, y + 5, slot.move.name, { fontSize: '12px', color: '#ffffff' }).setDepth(6)
      const ppTxt = this.add.text(x + 8, y + 22, `PP ${slot.currentPp}/${slot.move.pp}`, { fontSize: '10px', color: '#88cc88' }).setDepth(6)
      const pwrLabel = slot.move.power > 0 ? `POT ${slot.move.power}` : '—'
      this.add.text(x + BTN_W - 68, y + 22, pwrLabel, { fontSize: '9px', color: '#aaccff' }).setDepth(6)
      this.movePpTxts.push(ppTxt)
      // Type badge
      const typeColor = TYPE_COLORS[slot.move.type] ?? 0x888888
      const badgeGfx = this.add.graphics().setDepth(6)
      badgeGfx.fillStyle(typeColor, 0.88)
      badgeGfx.fillRoundedRect(x + BTN_W - 66, y + 6, 58, 14, 4)
      badgeGfx.lineStyle(1, 0xffffff, 0.25)
      badgeGfx.strokeRoundedRect(x + BTN_W - 66, y + 6, 58, 14, 4)
      this.add.text(x + BTN_W - 66 + 29, y + 13, slot.move.type.toUpperCase(), {
        fontSize: '7px', color: '#ffffff', fontStyle: 'bold',
      }).setOrigin(0.5, 0.5).setDepth(7)
    })

    // --- Flash overlay para entrada (tinted with enemy primary type color) ---
    const typeHex = TYPE_COLORS[this.enemyPokemon.types[0]] ?? 0xffffff
    const tr = (typeHex >> 16) & 0xff
    const tg = (typeHex >> 8) & 0xff
    const tb = typeHex & 0xff
    const flashColor = (Math.floor((tr + 255) / 2) << 16) | (Math.floor((tg + 255) / 2) << 8) | Math.floor((tb + 255) / 2)
    this.flashOverlay = this.add.rectangle(400, 300, 800, 600, flashColor).setDepth(10).setAlpha(1)

    // Teclas 1-4: seleccionar movimiento; F: huir
    const moveCodes = [
      Phaser.Input.Keyboard.KeyCodes.ONE,
      Phaser.Input.Keyboard.KeyCodes.TWO,
      Phaser.Input.Keyboard.KeyCodes.THREE,
      Phaser.Input.Keyboard.KeyCodes.FOUR,
    ]
    moveCodes.forEach((kc, i) => {
      this.input.keyboard!.addKey(kc).on('down', () => {
        if (this.battleState !== 'SELECTING') return
        if (i < this.playerMoves.length && this.playerMoves[i].currentPp > 0) {
          this.onMoveSelected(i)
        }
      })
    })
    this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.F).on('down', () => this.tryFlee())

    this.startAmbientParticles()
    this.playEntrySequence()
  }

  private playEntrySequence(): void {
    // Venetian-blind scan stripes that emerge as the flash overlay fades
    const scanGfx = this.add.graphics().setDepth(9)
    const stripeH = 28
    for (let sy = 0; sy < 600; sy += stripeH * 2) {
      scanGfx.fillStyle(0x000000, 0.5)
      scanGfx.fillRect(0, sy, 800, stripeH)
    }
    this.time.delayedCall(280, () => {
      this.tweens.add({ targets: scanGfx, alpha: 0, duration: 420, ease: 'Power2', onComplete: () => scanGfx.destroy() })
    })

    this.tweens.add({
      targets: this.flashOverlay,
      alpha: 0,
      duration: 400,
      ease: 'Power2',
      onComplete: () => {
        this.flashOverlay.destroy()
        // Reset HP bars to 0 — will animate in when sprites arrive
        this.redrawHpBar(this.enemyHpGfx, ENEMY_HP_X, ENEMY_HP_Y, 0, this.enemyPokemon.stats.maxHp)
        this.enemyHpTxt.setText('')
        this.redrawHpBar(this.playerHpGfx, PLAYER_HP_X, PLAYER_HP_Y, 0, this.playerPokemon.stats.maxHp)
        this.playerHpTxt.setText('')

        this.enemySpriteImg.setAlpha(1)
        this.enemySpriteImg.setY(ENEMY_Y - 60)
        this.tweens.add({
          targets: this.enemySpriteImg,
          y: ENEMY_Y,
          duration: 300,
          ease: 'Power2',
          onComplete: () => {
            this.cameras.main.shake(140, 0.006)
            this.startEnemyIdle()
            this.time.delayedCall(50, () => this.shakeSprite(this.enemySpriteImg))
            this.animateHpBar(
              this.enemyHpGfx, ENEMY_HP_X, ENEMY_HP_Y,
              0, this.enemyPokemon.currentHp, this.enemyPokemon.stats.maxHp,
              this.enemyHpTxt, () => {}
            )
            const intro = this.trainerId !== undefined
              ? `¡${this.trainerName ?? 'RIVAL'} quiere combatir!`
              : `¡Un ${this.enemyPokemon.name} salvaje apareció!`
            this.typewrite(intro)
            this.time.delayedCall(1200, () => {
              // Pokeball throw from trainer position
              const ball = this.add.graphics().setDepth(8)
              const drawBall = () => {
                ball.clear()
                ball.fillStyle(0xee3333); ball.fillCircle(0, 0, 6)
                ball.fillStyle(0xffffff); ball.fillRect(-6, 0, 12, 6)
                ball.lineStyle(1, 0x111111); ball.strokeCircle(0, 0, 6)
                ball.fillStyle(0x111111); ball.fillRect(-6, -1, 12, 2)
                ball.fillStyle(0xffffff); ball.fillCircle(0, 0, 2)
              }
              drawBall()
              const startX = PLAYER_X + 130
              const startY = PLAYER_Y + 55
              ball.x = startX; ball.y = startY

              const arcObj = { t: 0 }
              this.tweens.add({
                targets: arcObj, t: 1, duration: 380, ease: 'Linear',
                onUpdate: () => {
                  const t = arcObj.t
                  ball.x = startX + (PLAYER_X - startX) * t
                  ball.y = startY + (PLAYER_Y + 20 - startY) * t - 58 * 4 * t * (1 - t)
                },
                onComplete: () => {
                  this.cameras.main.shake(80, 0.005)
                  const landY = ball.y
                  this.tweens.add({
                    targets: ball, y: landY - 12, duration: 100, yoyo: true, ease: 'Power2',
                    onComplete: () => {
                      const bx = ball.x, by = ball.y
                      const flashGfx = this.add.graphics().setDepth(9)
                      flashGfx.fillStyle(0xffffff); flashGfx.fillCircle(bx, by, 24)
                      this.tweens.add({ targets: flashGfx, alpha: 0, duration: 240, ease: 'Power2', onComplete: () => flashGfx.destroy() })
                      ball.destroy()
                      this.time.delayedCall(160, () => {
                        this.playerSpriteImg.setPosition(PLAYER_X, PLAYER_Y).setAlpha(0)
                        this.tweens.add({
                          targets: this.playerSpriteImg,
                          alpha: 1,
                          duration: 300,
                          ease: 'Power2',
                          onComplete: () => {
                            this.animateHpBar(
                              this.playerHpGfx, PLAYER_HP_X, PLAYER_HP_Y,
                              0, this.playerPokemon.currentHp, this.playerPokemon.stats.maxHp,
                              this.playerHpTxt, () => {}
                            )
                            this.typewrite(`¿Qué hará ${this.playerPokemon.name}?`)
                            this.battleState = 'SELECTING'
                            this.startPlayerIdle()
                          },
                        })
                      })
                    },
                  })
                },
              })
            })
          },
        })
      },
    })
  }

  private drawMoveBtn(bg: Phaser.GameObjects.Graphics, x: number, y: number, hover: boolean, disabled: boolean): void {
    const face      = disabled ? 0x222222 : hover ? 0x336633 : 0x224422
    const highlight = disabled ? 0x333333 : hover ? 0x448844 : 0x2e5e2e
    const border    = disabled ? 0x444444 : hover ? 0x558855 : 0x3a6b3a
    bg.clear()
    bg.fillStyle(0x0a150a)
    bg.fillRoundedRect(x + 2, y + 2, BTN_W - 2, 40, 8)
    bg.fillStyle(face)
    bg.fillRoundedRect(x, y, BTN_W - 2, 40, 8)
    if (!disabled) {
      bg.fillStyle(highlight, 0.6)
      bg.fillRoundedRect(x + 1, y + 1, BTN_W - 4, 8, 4)
    }
    bg.lineStyle(1, border)
    bg.strokeRoundedRect(x, y, BTN_W - 2, 40, 8)
  }

  private redrawHpBar(gfx: Phaser.GameObjects.Graphics, x: number, y: number, current: number, max: number): void {
    const bar = computeHpBar(current, max)
    gfx.clear()
    // Track background
    gfx.fillStyle(0x111122)
    gfx.fillRoundedRect(x, y, HP_BAR_W, HP_BAR_H, 5)
    // Inset shadow
    gfx.fillStyle(0x000000, 0.3)
    gfx.fillRoundedRect(x + 1, y + 1, HP_BAR_W - 2, HP_BAR_H - 2, 4)
    const filled = Math.floor(HP_BAR_W * bar.percent)
    if (filled > 0) {
      // Main fill
      gfx.fillStyle(bar.color)
      gfx.fillRoundedRect(x, y, filled, HP_BAR_H, 5)
      // Top highlight gloss
      gfx.fillStyle(0xffffff, 0.18)
      gfx.fillRoundedRect(x + 1, y + 1, Math.min(filled - 2, HP_BAR_W - 2), Math.floor(HP_BAR_H / 2) - 1, 3)
    }
    // Tick marks at 25%, 50%, 75%
    gfx.fillStyle(0x000000, 0.35)
    for (const frac of [0.25, 0.5, 0.75]) {
      const tx = x + Math.floor(HP_BAR_W * frac)
      gfx.fillRect(tx, y + 1, 1, HP_BAR_H - 2)
    }
    // Border
    gfx.lineStyle(1, 0x4444aa, 0.6)
    gfx.strokeRoundedRect(x, y, HP_BAR_W, HP_BAR_H, 5)
  }

  private refreshEnemyHp(): void {
    this.redrawHpBar(this.enemyHpGfx, ENEMY_HP_X, ENEMY_HP_Y, this.enemyPokemon.currentHp, this.enemyPokemon.stats.maxHp)
    this.enemyHpTxt.setText(computeHpBar(this.enemyPokemon.currentHp, this.enemyPokemon.stats.maxHp).text)
  }

  private refreshPlayerHp(): void {
    this.redrawHpBar(this.playerHpGfx, PLAYER_HP_X, PLAYER_HP_Y, this.playerPokemon.currentHp, this.playerPokemon.stats.maxHp)
    this.playerHpTxt.setText(computeHpBar(this.playerPokemon.currentHp, this.playerPokemon.stats.maxHp).text)
  }

  private animateHpBar(
    gfx: Phaser.GameObjects.Graphics,
    x: number, y: number,
    fromHp: number, toHp: number,
    maxHp: number,
    txtObj: Phaser.GameObjects.Text,
    onComplete: () => void
  ): void {
    // Ghost drain strip: yellow residue showing lost HP
    if (toHp < fromHp) {
      const fromFill = Math.floor(HP_BAR_W * fromHp / maxHp)
      const toFill   = Math.floor(HP_BAR_W * toHp / maxHp)
      const stripW   = fromFill - toFill
      if (stripW > 0) {
        const ghostGfx = this.add.graphics().setDepth(gfx.depth + 0.5)
        ghostGfx.fillStyle(0xddaa22, 0.65)
        ghostGfx.fillRect(x + toFill, y + 1, stripW, HP_BAR_H - 2)
        this.time.delayedCall(300, () => {
          this.tweens.add({
            targets: ghostGfx,
            alpha: 0,
            duration: 450,
            onComplete: () => ghostGfx.destroy(),
          })
        })
      }
    }

    const obj = { hp: fromHp }
    this.tweens.add({
      targets: obj,
      hp: toHp,
      duration: 600,
      ease: 'Linear',
      onUpdate: () => {
        const cur = Math.round(obj.hp)
        this.redrawHpBar(gfx, x, y, cur, maxHp)
        txtObj.setText(computeHpBar(cur, maxHp).text)
      },
      onComplete,
    })
  }

  private flashSprite(img: Phaser.GameObjects.Image): void {
    this.tweens.add({ targets: img, alpha: 0.15, duration: 80, yoyo: true, repeat: 2,
      onComplete: () => { img.setAlpha(1) } })
  }

  private shakeSprite(img: Phaser.GameObjects.Image): void {
    const ox = img.x
    const os = img.scaleX
    this.tweens.add({ targets: img, scaleX: os * 0.82, scaleY: os * 1.12, duration: 60, ease: 'Power2',
      onComplete: () => {
        this.tweens.add({ targets: img, scaleX: os, scaleY: os, duration: 80, ease: 'Bounce.Out' })
      },
    })
    this.tweens.add({ targets: img, x: ox + 10, duration: 55, yoyo: true, repeat: 3,
      onComplete: () => { img.x = ox } })
  }

  private showDamageNumber(x: number, y: number, damage: number, effectiveness: number): void {
    const color = effectiveness >= 2 ? '#ffdd00' : effectiveness > 0 && effectiveness < 1 ? '#88aadd' : '#ffffff'
    const txt = this.add.text(x, y, `-${damage}`, {
      fontSize: '20px', color, fontStyle: 'bold',
      stroke: '#000000', strokeThickness: 4,
    }).setDepth(12).setOrigin(0.5, 1).setScale(0.5)
    const destX = x + (Math.random() - 0.5) * 22
    this.tweens.add({
      targets: txt, scaleX: 1.2, scaleY: 1.2, duration: 80, ease: 'Power2',
      onComplete: () => {
        this.tweens.add({
          targets: txt, y: y - 55, x: destX, scaleX: 0.85, scaleY: 0.85, alpha: 0, duration: 1050, ease: 'Power2',
          onComplete: () => txt.destroy(),
        })
      },
    })
  }

  private faintSprite(img: Phaser.GameObjects.Image, onComplete: () => void): void {
    const whiteFlash = this.add.rectangle(400, 300, 800, 600, 0xffffff).setDepth(15).setAlpha(0)
    this.tweens.add({
      targets: whiteFlash, alpha: 0.75, duration: 60, yoyo: true,
      onComplete: () => {
        whiteFlash.destroy()
        img.setTint(0xaaaaaa)
        this.time.delayedCall(100, () => {
          img.clearTint()
          this.tweens.add({
            targets: img,
            y: img.y + 80,
            alpha: 0,
            duration: 600,
            ease: 'Power2',
            onComplete,
          })
        })
      },
    })
  }

  private showHitSparks(x: number, y: number): void {
    for (let i = 0; i < 5; i++) {
      const angle = Math.random() * Math.PI * 2
      const dist = 18 + Math.random() * 28
      const spark = this.add.rectangle(x, y, 2, 2, 0xffffcc).setDepth(12).setAlpha(0.9)
      this.tweens.add({
        targets: spark,
        x: x + Math.cos(angle) * dist,
        y: y + Math.sin(angle) * dist,
        alpha: 0,
        duration: 220 + Math.random() * 160,
        ease: 'Power2',
        onComplete: () => spark.destroy(),
      })
    }
  }

  private lungeAndHit(
    attackerImg: Phaser.GameObjects.Image,
    defenderImg: Phaser.GameObjects.Image,
    onHit: () => void
  ): void {
    const ox = attackerImg.x
    const dir = attackerImg === this.playerSpriteImg ? 1 : -1
    this.tweens.add({
      targets: attackerImg,
      x: ox + dir * 45,
      duration: 200,
      yoyo: true,
      ease: 'Power2',
      onYoyo: () => {
        this.flashSprite(defenderImg)
        this.showHitSparks(defenderImg.x, defenderImg.y)
        onHit()
      },
      onComplete: () => { attackerImg.x = ox },
    })
  }

  private showMoveBanner(cx: number, cy: number, moveName: string, typeColor: number): void {
    const label = moveName.toUpperCase()
    const bw = label.length * 7 + 16
    const bh = 18
    const container = this.add.container(cx, cy).setDepth(13)
    const bg = this.add.graphics()
    bg.fillStyle(typeColor, 0.92)
    bg.fillRoundedRect(-bw / 2, -bh / 2, bw, bh, 4)
    bg.lineStyle(1, 0xffffff, 0.35)
    bg.strokeRoundedRect(-bw / 2, -bh / 2, bw, bh, 4)
    const txt = this.add.text(0, 0, label, { fontSize: '8px', color: '#ffffff', fontStyle: 'bold' }).setOrigin(0.5, 0.5)
    container.add([bg, txt])
    this.tweens.add({
      targets: container,
      y: cy - 36,
      alpha: 0,
      duration: 680,
      ease: 'Power2',
      delay: 150,
      onComplete: () => container.destroy(),
    })
  }

  private typewrite(msg: string): void {
    if (this.twTimer) { this.twTimer.destroy(); this.twTimer = undefined }
    this.messageTxt.setText('')
    if (!msg) return
    let i = 0
    this.twTimer = this.time.addEvent({
      delay: 22,
      repeat: msg.length - 1,
      callback: () => { this.messageTxt.setText(msg.slice(0, ++i)) },
    })
  }

  private showAttackCharge(x: number, y: number, typeColor: number): void {
    for (let i = 0; i < 3; i++) {
      this.time.delayedCall(i * 65, () => {
        const ring = this.add.graphics().setDepth(12)
        const obj = { r: 6, alpha: 0.8 - i * 0.2 }
        this.tweens.add({
          targets: obj,
          r: 36 + i * 10,
          alpha: 0,
          duration: 260,
          ease: 'Power2',
          onUpdate: () => {
            ring.clear()
            ring.lineStyle(2, typeColor, obj.alpha)
            ring.strokeCircle(x, y, obj.r)
          },
          onComplete: () => ring.destroy(),
        })
      })
    }
  }

  private showTypeProjectile(fromX: number, fromY: number, toX: number, toY: number, type: string, color: number): void {
    const count = type === 'electric' ? 5 : type === 'grass' ? 6 : 4
    for (let i = 0; i < count; i++) {
      this.time.delayedCall(i * 25, () => {
        const gfx = this.add.graphics().setDepth(11)
        const spread = 16
        const obj = { x: fromX + (Math.random() - 0.5) * spread, y: fromY + (Math.random() - 0.5) * spread, alpha: 0.92 }
        const destX = toX + (Math.random() - 0.5) * 18
        const destY = toY + (Math.random() - 0.5) * 18

        const draw = () => {
          gfx.clear()
          gfx.fillStyle(color, obj.alpha)
          if (type === 'fire') {
            gfx.fillEllipse(obj.x, obj.y, 11, 7)
            gfx.fillStyle(0xffee88, obj.alpha * 0.55)
            gfx.fillEllipse(obj.x, obj.y, 5, 3)
          } else if (type === 'water') {
            gfx.fillCircle(obj.x, obj.y, 5)
            gfx.fillStyle(0xcceeff, obj.alpha * 0.55)
            gfx.fillCircle(obj.x - 1, obj.y - 1, 2)
          } else if (type === 'electric') {
            gfx.fillRect(obj.x - 2, obj.y - 5, 3, 4)
            gfx.fillRect(obj.x - 3, obj.y - 1, 5, 3)
            gfx.fillRect(obj.x, obj.y + 2, 3, 4)
          } else if (type === 'grass') {
            gfx.fillEllipse(obj.x, obj.y, 5, 9)
            gfx.fillStyle(0xaaffaa, obj.alpha * 0.5)
            gfx.fillRect(obj.x - 1, obj.y - 3, 2, 6)
          } else if (type === 'ice') {
            gfx.fillRect(obj.x - 3, obj.y - 3, 6, 6)
            gfx.fillStyle(0xeeffff, obj.alpha * 0.6)
            gfx.fillRect(obj.x - 1, obj.y - 1, 2, 2)
          } else if (type === 'psychic') {
            gfx.fillCircle(obj.x, obj.y, 6)
            gfx.fillStyle(0xffaaee, obj.alpha * 0.5)
            gfx.fillCircle(obj.x, obj.y, 3)
          } else if (type === 'ghost' || type === 'dark') {
            gfx.fillCircle(obj.x, obj.y, 7)
            gfx.fillStyle(0x330033, obj.alpha * 0.4)
            gfx.fillCircle(obj.x, obj.y, 3)
          } else if (type === 'rock' || type === 'ground') {
            gfx.fillRect(obj.x - 4, obj.y - 3, 8, 6)
            gfx.fillStyle(0xffffff, obj.alpha * 0.25)
            gfx.fillRect(obj.x - 2, obj.y - 2, 3, 2)
          } else {
            gfx.fillCircle(obj.x, obj.y, 5)
            gfx.fillStyle(0xffffff, obj.alpha * 0.4)
            gfx.fillCircle(obj.x, obj.y, 2)
          }
        }

        draw()
        this.tweens.add({
          targets: obj,
          x: destX,
          y: destY,
          alpha: 0.2,
          duration: 165,
          ease: 'Power2',
          onUpdate: draw,
          onComplete: () => gfx.destroy(),
        })
      })
    }
  }

  private showCriticalBurst(x: number, y: number): void {
    for (let i = 0; i < 8; i++) {
      this.time.delayedCall(i * 22, () => {
        const angle = (i / 8) * Math.PI * 2
        const star = this.add.rectangle(
          x + Math.cos(angle) * 5, y + Math.sin(angle) * 5, 3, 3, 0xffdd00
        ).setDepth(12).setAlpha(0.95)
        this.tweens.add({
          targets: star,
          x: x + Math.cos(angle) * 48,
          y: y + Math.sin(angle) * 48,
          alpha: 0,
          duration: 380,
          ease: 'Power2',
          onComplete: () => star.destroy(),
        })
      })
    }
    this.showHitBurst(x, y, 0xffdd44)
  }

  private showHitBurst(x: number, y: number, color: number): void {
    const gfx = this.add.graphics().setDepth(11)
    const obj = { r: 10, alpha: 0.9 }
    this.tweens.add({
      targets: obj,
      r: 58,
      alpha: 0,
      duration: 400,
      ease: 'Power2',
      onUpdate: () => {
        gfx.clear()
        gfx.lineStyle(3, color, obj.alpha)
        gfx.strokeCircle(x, y, obj.r)
      },
      onComplete: () => gfx.destroy(),
    })
  }

  private flashBoxBorder(x: number, y: number, w: number, h: number, color: number): void {
    const gfx = this.add.graphics().setDepth(6)
    gfx.lineStyle(2, color, 1)
    gfx.strokeRoundedRect(x, y, w, h, 10)
    this.tweens.add({
      targets: gfx, alpha: 0, duration: 380, ease: 'Power2',
      onComplete: () => gfx.destroy(),
    })
  }

  private checkDangerPulse(): void {
    const danger = this.playerPokemon.currentHp / this.playerPokemon.stats.maxHp <= 0.25
    if (danger && !this.dangerPulseTween) {
      this.dangerGfx.clear()
      this.dangerGfx.lineStyle(2, 0xff2222, 1)
      this.dangerGfx.strokeRoundedRect(536, 316, 258, 106, 10)
      this.dangerPulseTween = this.tweens.add({
        targets: this.dangerGfx,
        alpha: { from: 0, to: 0.9 },
        duration: 480,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      })
      if (!this.dangerVignette) {
        const vgfx = this.add.graphics().setDepth(8)
        vgfx.fillStyle(0xdd0000, 1)
        vgfx.fillRect(0, 0, 800, 24)
        vgfx.fillRect(0, 576, 800, 24)
        vgfx.fillRect(0, 0, 24, 600)
        vgfx.fillRect(776, 0, 24, 600)
        vgfx.setAlpha(0)
        this.dangerVignette = vgfx
        this.dangerVignetteTween = this.tweens.add({
          targets: vgfx,
          alpha: { from: 0, to: 0.20 },
          duration: 600,
          yoyo: true,
          repeat: -1,
          ease: 'Sine.easeInOut',
          delay: 120,
        })
      }
    } else if (!danger && this.dangerPulseTween) {
      this.dangerPulseTween.stop()
      this.dangerPulseTween = undefined
      this.dangerGfx.setAlpha(0)
      if (this.dangerVignette) {
        if (this.dangerVignetteTween) { this.dangerVignetteTween.stop(); this.dangerVignetteTween = undefined }
        this.dangerVignette.destroy()
        this.dangerVignette = undefined
      }
    }
  }

  private startPlayerIdle(): void {
    if (this.playerIdleTween) return
    this.playerIdleTween = this.tweens.add({
      targets: this.playerSpriteImg,
      y: PLAYER_Y - 4,
      duration: 800,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    })
    this.playerIdleScaleTween = this.tweens.add({
      targets: this.playerSpriteImg,
      scaleX: 2.52,
      scaleY: 2.47,
      duration: 1100,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
      delay: 300,
    })
  }

  private stopPlayerIdle(): void {
    if (this.playerIdleTween) {
      this.playerIdleTween.stop()
      this.playerIdleTween = undefined
      this.playerSpriteImg.y = PLAYER_Y
    }
    if (this.playerIdleScaleTween) {
      this.playerIdleScaleTween.stop()
      this.playerIdleScaleTween = undefined
      this.playerSpriteImg.setScale(2.5)
    }
  }

  private startEnemyIdle(): void {
    if (this.enemyIdleTween) return
    this.enemyIdleTween = this.tweens.add({
      targets: this.enemySpriteImg,
      y: ENEMY_Y - 3,
      duration: 1050,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
      delay: 400,
    })
    this.enemyIdleScaleTween = this.tweens.add({
      targets: this.enemySpriteImg,
      scaleX: 2.52,
      scaleY: 2.47,
      duration: 950,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
      delay: 700,
    })
  }

  private stopEnemyIdle(): void {
    if (this.enemyIdleTween) {
      this.enemyIdleTween.stop()
      this.enemyIdleTween = undefined
      this.enemySpriteImg.y = ENEMY_Y
    }
    if (this.enemyIdleScaleTween) {
      this.enemyIdleScaleTween.stop()
      this.enemyIdleScaleTween = undefined
      this.enemySpriteImg.setScale(2.5)
    }
  }

  private openInventory(): void {
    this.typewrite('Inventario no implementado todavía.')
  }

  private tryFlee(): void {
    if (this.battleState !== 'SELECTING') return
    if (this.trainerId !== undefined) {
      this.typewrite('¡No puedes huir de un combate contra entrenador!')
      return
    }
    const fleeChance = Math.random()
    if (fleeChance > 0.4) {
      this.battleState = 'ENDED'
      this.typewrite('¡Has huido con éxito!')
      this.showFleeLines()
      this.time.delayedCall(1200, () => {
        const fadeOut = this.add.rectangle(400, 300, 800, 600, 0x000000).setDepth(20).setAlpha(0)
        this.tweens.add({ targets: fadeOut, alpha: 1, duration: 400, onComplete: () => {
          this.scene.start('OverworldScene', { defeatedTrainerId: undefined })
        }})
      })
    } else {
      this.typewrite(`¡No puedes huir!\n${this.enemyPokemon.name} se interpone.`)
    }
  }

  private onMoveSelected(moveIndex: number): void {
    this.stopPlayerIdle()
    this.battleState = 'RESOLVING'
    const slot = this.playerMoves[moveIndex]
    slot.currentPp = Math.max(0, slot.currentPp - 1)
    this.movePpTxts[moveIndex].setText(`PP ${slot.currentPp}/${slot.move.pp}`)
    this.movePpTxts[moveIndex].setColor(slot.currentPp === 0 ? '#cc4444' : slot.currentPp <= slot.move.pp * 0.25 ? '#eeaa00' : '#88cc88')
    this.drawMoveBtn(this.moveBtnBgs[moveIndex], BTN_COLS[moveIndex], 442, false, slot.currentPp === 0)

    const enemyMoveIdx = selectEnemyMove(this.enemyPokemon.moves)
    const enemyMove = this.enemyPokemon.moves[enemyMoveIdx]

    const backToSelect = () => {
      this.battleState = 'SELECTING'
      this.typewrite(`¿Qué hará ${this.playerPokemon.name}?`)
      this.startPlayerIdle()
    }
    if (BattleEngine.playerGoesFirst(this.playerPokemon, this.enemyPokemon)) {
      this.doPlayerTurn(slot.move, () => this.doEnemyTurn(enemyMove, backToSelect))
    } else {
      this.doEnemyTurn(enemyMove, () => this.doPlayerTurn(slot.move, backToSelect))
    }
  }

  private doPlayerTurn(move: MoveData, next: () => void): void {
    this.typewrite(`${this.playerPokemon.name} usa ${move.name}!`)
    this.showMoveBanner(PLAYER_X, PLAYER_Y - 55, move.name, TYPE_COLORS[move.type] ?? 0x888888)
    const prevHp = this.enemyPokemon.currentHp
    const typeColor = TYPE_COLORS[move.type] ?? 0x888888
    this.showAttackCharge(PLAYER_X, PLAYER_Y - 10, typeColor)
    this.showTypeProjectile(PLAYER_X, PLAYER_Y - 20, ENEMY_X, ENEMY_Y, move.type, typeColor)
    this.playerSpriteImg.setTint(typeColor)
    this.time.delayedCall(220, () => {
    this.lungeAndHit(this.playerSpriteImg, this.enemySpriteImg, () => {
      this.playerSpriteImg.clearTint()
      const result = BattleEngine.executeTurn(this.playerPokemon, this.enemyPokemon, move)
      let msg = `${this.playerPokemon.name} usa ${move.name}!`
      if (result.damage > 0) {
        this.showDamageNumber(ENEMY_X, ENEMY_Y - 20, result.damage, result.effectiveness)
        msg += ` Hace ${result.damage} daño.`
        if (result.critical) {
          msg += '\n¡GOLPE CRÍTICO!'
          const flash = this.add.rectangle(400, 300, 800, 600, 0xffffcc).setDepth(9).setAlpha(0)
          this.tweens.add({ targets: flash, alpha: 0.35, duration: 70, yoyo: true, repeat: 1, onComplete: () => flash.destroy() })
          this.cameras.main.shake(200, 0.006)
          this.showCriticalBurst(ENEMY_X, ENEMY_Y)
        } else if (result.damage / this.enemyPokemon.stats.maxHp > 0.30) {
          this.cameras.main.shake(130, 0.004)
        } else {
          this.cameras.main.shake(60, 0.0015)
        }
        if (result.effectiveness >= 2) {
          this.showHitBurst(ENEMY_X, ENEMY_Y, TYPE_COLORS[move.type] ?? 0xffffaa)
          const typeFlash = this.add.rectangle(400, 300, 800, 600, TYPE_COLORS[move.type] ?? 0xffffff).setDepth(9).setAlpha(0)
          this.tweens.add({ targets: typeFlash, alpha: 0.18, duration: 80, yoyo: true, repeat: 1, onComplete: () => typeFlash.destroy() })
          msg += '\n¡Es muy eficaz!'
        } else if (result.effectiveness > 0 && result.effectiveness < 1) msg += '\nNo es muy eficaz...'
        else if (result.effectiveness === 0) {
          const darkFlash = this.add.rectangle(400, 300, 800, 600, 0x000000).setDepth(9).setAlpha(0)
          this.tweens.add({ targets: darkFlash, alpha: 0.22, duration: 110, yoyo: true, onComplete: () => darkFlash.destroy() })
          msg += '\nNo afecta...'
        }
      }
      this.typewrite(msg)
      if (result.effectiveness >= 2) {
        this.time.delayedCall(60, () => {
          this.tweens.add({ targets: this.messageTxt, scaleX: 1.06, scaleY: 1.06, duration: 120, yoyo: true, ease: 'Power2' })
        })
      }
      this.shakeSprite(this.enemySpriteImg)
      this.flashBoxBorder(12, 12, 252, 92, 0xff4444)
      this.animateHpBar(
        this.enemyHpGfx, ENEMY_HP_X, ENEMY_HP_Y,
        prevHp, this.enemyPokemon.currentHp, this.enemyPokemon.stats.maxHp,
        this.enemyHpTxt,
        () => {
          if (result.defenderFainted) {
            this.time.delayedCall(400, () => {
              this.typewrite(`¡${this.enemyPokemon.name} se ha debilitado!`)
              this.tweens.add({ targets: this.messageTxt, scaleX: 1.08, scaleY: 1.08, duration: 160, yoyo: true, ease: 'Power2' })
              this.stopEnemyIdle()
              this.faintSprite(this.enemySpriteImg, () => {
                this.time.delayedCall(1500, () => this.endBattle())
              })
            })
          } else {
            this.time.delayedCall(600, next)
          }
        }
      )
    })
    })
  }

  private doEnemyTurn(move: MoveData, next: () => void): void {
    this.typewrite(`${this.enemyPokemon.name} usa ${move.name}!`)
    this.showMoveBanner(ENEMY_X, ENEMY_Y - 50, move.name, TYPE_COLORS[move.type] ?? 0x888888)
    const prevHp = this.playerPokemon.currentHp
    const typeColor = TYPE_COLORS[move.type] ?? 0x888888
    this.showAttackCharge(ENEMY_X, ENEMY_Y - 10, typeColor)
    this.showTypeProjectile(ENEMY_X, ENEMY_Y - 10, PLAYER_X, PLAYER_Y - 30, move.type, typeColor)
    this.enemySpriteImg.setTint(typeColor)
    this.time.delayedCall(220, () => {
    this.lungeAndHit(this.enemySpriteImg, this.playerSpriteImg, () => {
      this.enemySpriteImg.clearTint()
      const result = BattleEngine.executeTurn(this.enemyPokemon, this.playerPokemon, move)
      let msg = `${this.enemyPokemon.name} usa ${move.name}!`
      if (result.damage > 0) {
        this.showDamageNumber(PLAYER_X, PLAYER_Y - 40, result.damage, result.effectiveness)
        msg += ` Hace ${result.damage} daño.`
        if (result.critical) {
          msg += '\n¡GOLPE CRÍTICO!'
          const flash = this.add.rectangle(400, 300, 800, 600, 0xffffcc).setDepth(9).setAlpha(0)
          this.tweens.add({ targets: flash, alpha: 0.35, duration: 70, yoyo: true, repeat: 1, onComplete: () => flash.destroy() })
          this.cameras.main.shake(200, 0.006)
          this.showCriticalBurst(PLAYER_X, PLAYER_Y - 20)
        } else if (result.damage / this.playerPokemon.stats.maxHp > 0.30) {
          this.cameras.main.shake(130, 0.004)
        } else {
          this.cameras.main.shake(70, 0.002)
        }
        // Red flash on any hit
        const redFlash = this.add.rectangle(400, 300, 800, 600, 0xff2222).setDepth(9).setAlpha(0)
        this.tweens.add({ targets: redFlash, alpha: 0.22, duration: 60, yoyo: true, onComplete: () => redFlash.destroy() })
        if (result.effectiveness >= 2) {
          this.showHitBurst(PLAYER_X, PLAYER_Y - 40, TYPE_COLORS[move.type] ?? 0xffffaa)
          const typeFlash = this.add.rectangle(400, 300, 800, 600, TYPE_COLORS[move.type] ?? 0xffffff).setDepth(9).setAlpha(0)
          this.tweens.add({ targets: typeFlash, alpha: 0.18, duration: 80, yoyo: true, repeat: 1, onComplete: () => typeFlash.destroy() })
          msg += '\n¡Es muy eficaz!'
        } else if (result.effectiveness > 0 && result.effectiveness < 1) msg += '\nNo es muy eficaz...'
        else if (result.effectiveness === 0) {
          const darkFlash = this.add.rectangle(400, 300, 800, 600, 0x000000).setDepth(9).setAlpha(0)
          this.tweens.add({ targets: darkFlash, alpha: 0.22, duration: 110, yoyo: true, onComplete: () => darkFlash.destroy() })
          msg += '\nNo afecta...'
        }
      }
      this.typewrite(msg)
      if (result.effectiveness >= 2) {
        this.time.delayedCall(60, () => {
          this.tweens.add({ targets: this.messageTxt, scaleX: 1.06, scaleY: 1.06, duration: 120, yoyo: true, ease: 'Power2' })
        })
      }
      this.shakeSprite(this.playerSpriteImg)
      this.flashBoxBorder(538, 318, 252, 100, 0xff4444)
      this.animateHpBar(
        this.playerHpGfx, PLAYER_HP_X, PLAYER_HP_Y,
        prevHp, this.playerPokemon.currentHp, this.playerPokemon.stats.maxHp,
        this.playerHpTxt,
        () => {
          this.checkDangerPulse()
          if (result.defenderFainted) {
            this.cameras.main.shake(220, 0.009)
            this.time.delayedCall(400, () => {
              this.typewrite(`${this.playerPokemon.name} ha sido derrotado...`)
              this.faintSprite(this.playerSpriteImg, () => {
                this.time.delayedCall(1500, () => this.endBattle())
              })
            })
          } else {
            this.time.delayedCall(600, next)
          }
        }
      )
    })
    })
  }

  private endBattle(): void {
    this.battleState = 'ENDED'
    const playerWon = this.playerPokemon.isAlive()

    const doFade = () => {
      const fadeOut = this.add.rectangle(400, 300, 800, 600, 0x000000).setDepth(20).setAlpha(0)
      this.tweens.add({
        targets: fadeOut,
        alpha: 1,
        duration: 500,
        onComplete: () => {
          this.scene.start('OverworldScene', { defeatedTrainerId: this.trainerId })
        },
      })
    }

    if (playerWon) {
      for (let i = 0; i < 3; i++) {
        this.time.delayedCall(i * 130, () => this.showHitBurst(ENEMY_X, ENEMY_Y - 10, 0xffdd44))
      }
      this.spawnVictoryConfetti()
      this.showVictoryBanner()
      const xp = Math.max(1, Math.floor(this.enemyPokemon.level * this.enemyPokemon.stats.maxHp / 7))
      this.time.delayedCall(600, () => {
        this.typewrite(`¡${this.playerPokemon.name} ganó ${xp} PC de experiencia!`)
        this.showXpBar(xp, doFade)
      })
    } else {
      doFade()
    }
  }

  private spawnVictoryConfetti(): void {
    const COLORS = [0xffdd00, 0xff4488, 0x44ddff, 0x88ff44, 0xff8833, 0xcc88ff]
    for (let i = 0; i < 28; i++) {
      this.time.delayedCall(i * 45, () => {
        const color = COLORS[Math.floor(Math.random() * COLORS.length)]
        const x = 100 + Math.random() * 600
        const dot = this.add.rectangle(x, 480, 4, 4, color).setDepth(14).setAlpha(0.9)
        this.tweens.add({
          targets: dot,
          x: x + (Math.random() - 0.5) * 100,
          y: 480 - 120 - Math.random() * 140,
          alpha: 0,
          angle: Math.random() * 360,
          duration: 900 + Math.random() * 500,
          ease: 'Power2',
          onComplete: () => dot.destroy(),
        })
      })
    }
  }

  private showFleeLines(): void {
    for (let i = 0; i < 8; i++) {
      this.time.delayedCall(i * 40, () => {
        const y = 280 + (Math.random() - 0.5) * 200
        const len = 40 + Math.random() * 80
        const line = this.add.graphics().setDepth(13)
        line.lineStyle(1.5, 0xffffff, 0.7)
        line.lineBetween(PLAYER_X + 20, y, PLAYER_X + 20 + len, y)
        this.tweens.add({
          targets: line,
          x: 200,
          alpha: 0,
          duration: 280,
          ease: 'Power2',
          onComplete: () => line.destroy(),
        })
      })
    }
  }

  private startAmbientParticles(): void {
    const AMBIENT_COLORS: Record<string, number> = {
      grass:   0x44aa33,
      water:   0x4488cc,
      water2:  0x3377bb,
      sand:    0xddaa44,
      cave:    0x6666aa,
      ice:     0x88ddff,
      indoor:  0xddccaa,
      gym:     0xffdd44,
      psychic: 0xff44aa,
    }
    const color = AMBIENT_COLORS[this.bgType] ?? 0x44aa33
    this.time.addEvent({
      delay: 900,
      repeat: -1,
      callback: () => {
        if (this.battleState === 'ENDED') return
        const x = 30 + Math.random() * 740
        const dot = this.add.rectangle(x, 460, 2, 2, color).setDepth(1).setAlpha(0.45)
        this.tweens.add({
          targets: dot,
          y: 360 + Math.random() * -120,
          x: x + (Math.random() - 0.5) * 50,
          alpha: 0,
          duration: 1800 + Math.random() * 1200,
          ease: 'Power1',
          onComplete: () => dot.destroy(),
        })
      },
    })
  }

  private showVictoryBanner(): void {
    const txt = this.add.text(400, 270, '¡VICTORIA!', {
      fontSize: '40px',
      color: '#ffdd00',
      fontStyle: 'bold',
      stroke: '#000000',
      strokeThickness: 6,
    }).setDepth(14).setOrigin(0.5).setScale(2.5).setAlpha(0)
    this.tweens.add({
      targets: txt,
      scale: 1,
      alpha: 1,
      duration: 380,
      ease: 'Back.Out',
      onComplete: () => {
        this.time.delayedCall(900, () => {
          this.tweens.add({ targets: txt, alpha: 0, y: 240, duration: 280, ease: 'Power2', onComplete: () => txt.destroy() })
        })
      },
    })
  }

  private showXpBar(xp: number, onDone: () => void): void {
    const BAR_X = 538
    const BAR_Y = 420
    const BAR_W = 252
    const BAR_H = 10

    // Background track
    const trackGfx = this.add.graphics().setDepth(5)
    trackGfx.fillStyle(0x111122)
    trackGfx.fillRoundedRect(BAR_X, BAR_Y, BAR_W, BAR_H, 4)
    trackGfx.lineStyle(1, 0x334466, 0.8)
    trackGfx.strokeRoundedRect(BAR_X, BAR_Y, BAR_W, BAR_H, 4)

    this.add.text(BAR_X, BAR_Y - 12, 'EXP', { fontSize: '8px', color: '#8888cc' }).setDepth(5)

    // Fill bar (animated via a rectangle mask proxy)
    const fillProxy = { width: 0 }
    const fillGfx = this.add.graphics().setDepth(6)
    const drawFill = (w: number) => {
      fillGfx.clear()
      if (w <= 0) return
      fillGfx.fillStyle(0x44aaff)
      fillGfx.fillRoundedRect(BAR_X, BAR_Y, w, BAR_H, 4)
      fillGfx.fillStyle(0xaaddff, 0.35)
      fillGfx.fillRoundedRect(BAR_X + 1, BAR_Y + 1, Math.min(w - 2, BAR_W - 2), Math.floor(BAR_H / 2) - 1, 3)
    }

    // Target fill: cap at 80% so it never looks "full" (no level tracking)
    const targetFraction = Math.min(0.8, xp / 60)
    const targetW = Math.floor(BAR_W * targetFraction)

    this.tweens.addCounter({
      from: 0,
      to: targetW,
      duration: 900,
      ease: 'Sine.easeOut',
      delay: 400,
      onUpdate: (tween) => {
        fillProxy.width = tween.getValue() ?? 0
        drawFill(fillProxy.width)
      },
      onComplete: () => {
        for (let i = 0; i < 6; i++) {
          const sx = BAR_X + Math.random() * BAR_W
          const spark = this.add.rectangle(sx, BAR_Y, 2, 2, 0x88ccff).setDepth(7).setAlpha(0.9)
          this.tweens.add({
            targets: spark,
            y: BAR_Y - 14,
            alpha: 0,
            duration: 380 + i * 55,
            delay: i * 45,
            ease: 'Power2',
            onComplete: () => spark.destroy(),
          })
        }
        this.time.delayedCall(800, () => {
          trackGfx.destroy()
          fillGfx.destroy()
          onDone()
        })
      },
    })
  }
}
