import Phaser from 'phaser'
import { BootScene } from './scenes/BootScene'
import { OverworldScene } from './scenes/OverworldScene'
import { BattleScene } from './scenes/BattleScene'
import { UIScene } from './scenes/UIScene'
import { TestScene } from './scenes/TestScene'
import { EditorScene } from './scenes/EditorScene'

const config: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  width: 800,
  height: 600,
  backgroundColor: '#000000',
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  scene: [BootScene, TestScene, EditorScene, OverworldScene, BattleScene, UIScene],
  pixelArt: true,
  roundPixels: true,
}

const game = new Phaser.Game(config);
(window as any).__phaserGame = game
