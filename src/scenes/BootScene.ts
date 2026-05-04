import Phaser from 'phaser'

export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' })
  }

  preload(): void {
    this.load.image('tileset-vallecas', 'assets/tilesets/vallecas.png')
    this.load.image('grass_tile', 'assets/tilesets/grass.png')
    this.load.image('tall_grass', 'assets/tilesets/tall_grass.png')
    this.load.spritesheet('grass_sheet', 'assets/tilesets/grass_sheet.png', { frameWidth: 16, frameHeight: 16 })
    this.load.image('tree', 'assets/sprites/overworld/tree.png')
    for (const bg of ['grass', 'indoor', 'water', 'cave', 'ice', 'sand', 'psychic', 'gym', 'water2']) {
      this.load.image(`battle_bg_${bg}`, `assets/backgrounds/battle_bg_${bg}.png`)
    }
    for (let id = 1; id <= 386; id++) {
      this.load.image(`pk_${id}`, `assets/sprites/pokemon/${id}.png`)
      this.load.image(`pk_back_${id}`, `assets/sprites/pokemon/back/${id}.png`)
    }
    // Overworld sprites — player walk spritesheet (48×128, 16×32 per frame, 3 cols × 4 rows)
    // Row 0=down, 1=up, 2=left, 3=right
    this.load.spritesheet('player_walk', 'assets/sprites/overworld/player_walk.png', {
      frameWidth: 16, frameHeight: 32,
    })
    this.load.image('ow_player', 'assets/sprites/overworld/red_frlg_od.png')
    this.load.image('ow_cooltrainer',  'assets/sprites/overworld/cooltrainer_m_ow.png')
    // NPC spritesheets — 48×96, 16×24/frame, 3 cols × 4 rows (ratio 2:3, sin deformación)
    // Row 0=down, 1=up, 2=left, 3=right (right usa setFlipX)
    this.load.spritesheet('npc_acetrainer_m_walk', 'assets/sprites/overworld/npc_acetrainer_m_walk.png', {
      frameWidth: 16, frameHeight: 24,
    })
    this.load.image('ow_hiker',        'assets/sprites/overworld/hiker_ow.png')
    this.load.image('ow_gentleman',    'assets/sprites/overworld/gentleman_ow.png')
    this.load.image('ow_scientist',    'assets/sprites/overworld/scientist_ow.png')
    this.load.image('ow_bird_keeper',  'assets/sprites/overworld/bird_keeper_frlg_od.png')
    this.load.image('ow_camper',       'assets/sprites/overworld/camper_frlg_od.png')
    this.load.image('ow_youngster',    'assets/sprites/overworld/youngster_ow.png')
    this.load.image('ow_beauty',       'assets/sprites/overworld/beauty_frlg_od.png')
    this.load.image('ow_sailor',       'assets/sprites/overworld/sailor_frlg_od.png')
    this.load.image('ow_fisherman',    'assets/sprites/overworld/fisherman_frlg_od.png')
    this.load.image('ow_old_lady',     'assets/sprites/overworld/old_lady_frlg_od.png')
    this.load.image('ow_lady',         'assets/sprites/overworld/lady_ow.png')
    this.load.image('ow_picnicker',    'assets/sprites/overworld/picnicker_frlg_od.png')
    this.load.image('ow_bug_catcher',  'assets/sprites/overworld/bug_catcher_ow.png')
    this.load.image('ow_pikachu',        'assets/sprites/overworld/pikachu_ow.png')
    this.load.image('ow_bro',            'assets/sprites/overworld/bro_frlg_od.png')
    this.load.image('ow_bro2',           'assets/sprites/overworld/bro_2_frlg_od.png')
    this.load.image('ow_leaf',           'assets/sprites/overworld/leaf_frlg_od.png')
    this.load.image('ow_may',            'assets/sprites/overworld/may_frlg_od.png')
    this.load.image('ow_swimmer_f',      'assets/sprites/overworld/swimmer_f_frlg_od.png')
    this.load.image('ow_swimmer_m',      'assets/sprites/overworld/swimmer_m_frlg_od.png')
    this.load.image('ow_tuber',          'assets/sprites/overworld/tuber_frlg_od.png')
    this.load.image('ow_cooltrainer_f',  'assets/sprites/overworld/cooltrainer_f_frlg_od.png')
    this.load.spritesheet('magiscarf', 'assets/tilesets/magiscarf.png', { frameWidth: 16, frameHeight: 16 })
    this.load.spritesheet('shawn_tiles', 'assets/tilesets/shawn_tiles.png', { frameWidth: 16, frameHeight: 16 })
    this.load.image('building_house', 'assets/sprites/overworld/building_house.png')
    this.load.image('building_shop', 'assets/sprites/overworld/building_shop.png')
  }

  create(): void {
    this.scene.start('TestScene')
  }
}
