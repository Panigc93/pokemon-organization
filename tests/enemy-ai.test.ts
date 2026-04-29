import { describe, it, expect, vi } from 'vitest'
import { selectEnemyMove } from '../src/battle/EnemyAI'
import { MoveData } from '../src/data/pokemon-moves'

const makeMoves = (n: number): MoveData[] =>
  Array.from({ length: n }, (_, i) => ({
    id: i + 1, name: `Move${i}`, power: 40, accuracy: 100, type: 'normal' as const, pp: 10,
  }))

describe('selectEnemyMove', () => {
  it('devuelve 0 con array vacío', () => {
    expect(selectEnemyMove([])).toBe(0)
  })

  it('devuelve 0 con un solo movimiento', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.9)
    expect(selectEnemyMove(makeMoves(1))).toBe(0)
    vi.restoreAllMocks()
  })

  it('devuelve primer índice cuando random=0', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0)
    expect(selectEnemyMove(makeMoves(4))).toBe(0)
    vi.restoreAllMocks()
  })

  it('devuelve último índice cuando random casi 1', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.9999)
    expect(selectEnemyMove(makeMoves(4))).toBe(3)
    vi.restoreAllMocks()
  })

  it('devuelve índice dentro del rango [0, moves.length-1]', () => {
    const moves = makeMoves(4)
    for (let i = 0; i < 50; i++) {
      const idx = selectEnemyMove(moves)
      expect(idx).toBeGreaterThanOrEqual(0)
      expect(idx).toBeLessThan(moves.length)
    }
  })
})
