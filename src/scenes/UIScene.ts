import Phaser from 'phaser'

export const UI_EVENTS = {
  NOTIFY: 'ui:notify',
  ZONE_ENTER: 'ui:zone',
  SPRINT: 'ui:sprint',
}

export class UIScene extends Phaser.Scene {
  private notifTxt!: Phaser.GameObjects.Text
  private notifTimer?: Phaser.Time.TimerEvent
  private zoneBanner: Phaser.GameObjects.Container | null = null
  private zoneBannerTween: Phaser.Tweens.Tween | null = null
  private sprintTxt!: Phaser.GameObjects.Text

  constructor() {
    super({ key: 'UIScene', active: false })
  }

  create(): void {
    this.add.text(794, 6, 'Flechas / WASD · Shift sprint · Espacio acción', {
      fontSize: '6px',
      color: '#888888',
    }).setOrigin(1, 0)

    this.sprintTxt = this.add.text(400, 6, '» SPRINT', {
      fontSize: '8px',
      color: '#ffee55',
      fontStyle: 'bold',
      backgroundColor: '#00000077',
      padding: { x: 4, y: 1 },
    }).setOrigin(0.5, 0).setVisible(false)

    this.notifTxt = this.add.text(400, 580, '', {
      fontSize: '11px',
      color: '#ffffff',
      backgroundColor: '#000000bb',
      padding: { x: 10, y: 5 },
    }).setOrigin(0.5, 1).setVisible(false)

    this.game.events.on(UI_EVENTS.NOTIFY, this.onNotify, this)
    this.game.events.on(UI_EVENTS.ZONE_ENTER, this.onZoneEnter, this)
    this.game.events.on(UI_EVENTS.SPRINT, this.onSprint, this)

    this.events.on(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.game.events.off(UI_EVENTS.NOTIFY, this.onNotify, this)
      this.game.events.off(UI_EVENTS.ZONE_ENTER, this.onZoneEnter, this)
      this.game.events.off(UI_EVENTS.SPRINT, this.onSprint, this)
    })
  }

  private onNotify(msg: string): void {
    this.notifTxt.setText(msg).setVisible(true)
    if (this.notifTimer) this.notifTimer.destroy()
    this.notifTimer = this.time.delayedCall(2500, () => this.notifTxt.setVisible(false))
  }

  private onSprint(active: boolean): void {
    this.sprintTxt.setVisible(active)
  }

  private onZoneEnter(label: string): void {
    if (this.zoneBannerTween) { this.zoneBannerTween.stop(); this.zoneBannerTween = null }
    if (this.zoneBanner) { this.zoneBanner.destroy(); this.zoneBanner = null }

    const lines = label.split('\n')
    const maxLen = Math.max(...lines.map(l => l.length))
    const bannerW = Math.max(140, maxLen * 8 + 32)
    const bannerH = lines.length > 1 ? 42 : 30

    const bg = this.add.graphics()
    bg.fillStyle(0x000000, 0.78)
    bg.fillRoundedRect(0, 0, bannerW, bannerH, 6)
    bg.lineStyle(1, 0x88aaff, 0.7)
    bg.strokeRoundedRect(0, 0, bannerW, bannerH, 6)

    const topLine = this.add.text(bannerW / 2, 5, 'ÁREA', {
      fontSize: '7px', color: '#8888cc', fontStyle: 'bold',
    }).setOrigin(0.5, 0)

    const nameTxt = this.add.text(bannerW / 2, lines.length > 1 ? 14 : 10, lines.join('\n'), {
      fontSize: '11px', color: '#ffffff', fontStyle: 'bold', align: 'center',
    }).setOrigin(0.5, 0)

    const container = this.add.container(-bannerW, 560, [bg, topLine, nameTxt])
    container.setDepth(15)
    this.zoneBanner = container

    this.zoneBannerTween = this.tweens.add({
      targets: container,
      x: 10,
      duration: 280,
      ease: 'Power2',
      onComplete: () => {
        this.zoneBannerTween = this.tweens.add({
          targets: container,
          x: -bannerW,
          delay: 2500,
          duration: 350,
          ease: 'Power2',
          onComplete: () => {
            container.destroy()
            if (this.zoneBanner === container) this.zoneBanner = null
            this.zoneBannerTween = null
          },
        })
      },
    })
  }
}
