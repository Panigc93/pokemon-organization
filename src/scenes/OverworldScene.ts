import Phaser from 'phaser'
import { VallecasMap } from '../map/VallecasMap'
import { PlayerController } from '../player/PlayerController'
import { WildEncounter } from '../WildEncounter'
import { VALLECAS_ENCOUNTERS } from '../data/encounter-tables'
import { SPECIES } from '../data/pokemon-species'
import { VALLECAS_TRAINERS, canTrainerSee } from '../npc/TrainerNPC'
import { defeatedTrainers, getPlayerPokemon, healPlayerPokemon } from '../state/GameState'
import { ATENEO } from '../data/locations'
import { Pokemon } from '../Pokemon'

export class OverworldScene extends Phaser.Scene {
  private playerSprite!: Phaser.GameObjects.Image
  private player!: PlayerController
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys
  private wasd!: {
    up: Phaser.Input.Keyboard.Key
    down: Phaser.Input.Keyboard.Key
    left: Phaser.Input.Keyboard.Key
    right: Phaser.Input.Keyboard.Key
  }
  private canMove = true
  private grassSet!: Set<string>
  private readonly wildEncounter = new WildEncounter(0.15)
  private hudTxt!: Phaser.GameObjects.Text

  constructor() {
    super({ key: 'OverworldScene' })
  }

  init(data: { defeatedTrainerId?: number }): void {
    if (data.defeatedTrainerId !== undefined) {
      defeatedTrainers.add(data.defeatedTrainerId)
    }
  }

  create(): void {
    const tileSize = VallecasMap.TILE_SIZE
    const mapData = VallecasMap.generate()
    const colors = [0x4a7c59, 0x6b9e7e, 0x8b7355, 0xc4a882, 0x555555, 0x888888, 0x2244aa, 0x44aacc]

    this.grassSet = new Set(
      VallecasMap.getGrassZones(mapData).map(({ col, row }) => `${col},${row}`),
    )

    for (let row = 0; row < VallecasMap.ROWS; row++) {
      for (let col = 0; col < VallecasMap.COLS; col++) {
        const tileIndex = mapData[row][col]
        this.add.rectangle(
          col * tileSize + tileSize / 2,
          row * tileSize + tileSize / 2,
          tileSize - 1,
          tileSize - 1,
          colors[tileIndex] ?? 0x4a7c59,
        ).setDepth(0)
      }
    }

    for (const trainer of VALLECAS_TRAINERS) {
      if (!defeatedTrainers.has(trainer.id)) {
        this.add.rectangle(
          trainer.tileX * tileSize + tileSize / 2,
          trainer.tileY * tileSize + tileSize / 2,
          tileSize - 2,
          tileSize - 2,
          0x1144cc,
        ).setDepth(1)
      }
    }

    this.player = new PlayerController(2, 2, VallecasMap.COLS, VallecasMap.ROWS)
    const { tileX, tileY } = this.player.getPosition()
    this.playerSprite = this.add.image(
      tileX * tileSize + tileSize / 2,
      tileY * tileSize + tileSize / 2,
      'player',
    )
    this.playerSprite.setDepth(2)

    this.cursors = this.input.keyboard!.createCursorKeys()
    this.wasd = {
      up:    this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.W),
      down:  this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.S),
      left:  this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.A),
      right: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.D),
    }

    this.add.rectangle(
      ATENEO.col * tileSize + tileSize / 2,
      ATENEO.row * tileSize + tileSize / 2,
      tileSize - 1,
      tileSize - 1,
      0xcc2222,
    ).setDepth(1)

    this.hudTxt = this.add.text(10, 10, '', { fontSize: '12px', color: '#ffffff', backgroundColor: '#000000' })
      .setDepth(10)
      .setScrollFactor(0)
      .setVisible(false)

    const mapWidth = VallecasMap.COLS * tileSize
    const mapHeight = VallecasMap.ROWS * tileSize
    this.cameras.main.setBounds(0, 0, mapWidth, mapHeight)
    this.cameras.main.setZoom(2.5)
    this.cameras.main.startFollow(this.playerSprite, true, 0.1, 0.1)
  }

  update(): void {
    if (!this.canMove) return

    const tileSize = VallecasMap.TILE_SIZE
    let dx = 0
    let dy = 0

    if      (Phaser.Input.Keyboard.JustDown(this.cursors.up)    || Phaser.Input.Keyboard.JustDown(this.wasd.up))    dy = -1
    else if (Phaser.Input.Keyboard.JustDown(this.cursors.down)  || Phaser.Input.Keyboard.JustDown(this.wasd.down))  dy = 1
    else if (Phaser.Input.Keyboard.JustDown(this.cursors.left)  || Phaser.Input.Keyboard.JustDown(this.wasd.left))  dx = -1
    else if (Phaser.Input.Keyboard.JustDown(this.cursors.right) || Phaser.Input.Keyboard.JustDown(this.wasd.right)) dx = 1

    if (dx === 0 && dy === 0) return
    if (!this.player.move(dx, dy)) return

    const { tileX, tileY } = this.player.getPosition()
    this.playerSprite.setPosition(
      tileX * tileSize + tileSize / 2,
      tileY * tileSize + tileSize / 2,
    )

    this.canMove = false
    this.time.delayedCall(150, () => { this.canMove = true })

    if (tileX === ATENEO.col && tileY === ATENEO.row) {
      healPlayerPokemon()
      this.hudTxt.setText('¡Bienvenido al Ateneo! Tu equipo ha sido curado.').setVisible(true)
      this.time.delayedCall(2000, () => { this.hudTxt.setVisible(false) })
      return
    }

    const spottingTrainer = VALLECAS_TRAINERS.find(
      t => !defeatedTrainers.has(t.id) && canTrainerSee(t, tileX, tileY),
    )
    if (spottingTrainer) {
      const trainerPokemon = new Pokemon(SPECIES[spottingTrainer.speciesId], spottingTrainer.level)
      this.scene.start('BattleScene', {
        enemy: trainerPokemon,
        player: getPlayerPokemon(),
        trainerId: spottingTrainer.id,
        trainerName: spottingTrainer.name,
      })
      return
    }

    if (this.grassSet.has(`${tileX},${tileY}`) && this.wildEncounter.shouldEncounter()) {
      const wild = this.wildEncounter.generate(VALLECAS_ENCOUNTERS)
      this.scene.start('BattleScene', { enemy: wild, player: getPlayerPokemon() })
    }
  }
}
