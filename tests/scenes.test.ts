import { describe, it, expect, vi } from 'vitest'

// Mock Phaser.Scene para poder instanciar sin browser
vi.mock('phaser', () => ({
  default: {
    Scene: class {
      constructor(config: { key: string }) {
        Object.assign(this, config)
      }
    },
    AUTO: 0,
    Game: vi.fn(),
  },
}))

describe('Scene keys', () => {
  it('BootScene tiene key BootScene', async () => {
    const { BootScene } = await import('../src/scenes/BootScene')
    const scene = new BootScene()
    expect((scene as any).key).toBe('BootScene')
  })

  it('OverworldScene tiene key OverworldScene', async () => {
    const { OverworldScene } = await import('../src/scenes/OverworldScene')
    const scene = new OverworldScene()
    expect((scene as any).key).toBe('OverworldScene')
  })

  it('BattleScene tiene key BattleScene', async () => {
    const { BattleScene } = await import('../src/scenes/BattleScene')
    const scene = new BattleScene()
    expect((scene as any).key).toBe('BattleScene')
  })
})
