import { describe, it, expect } from 'vitest'
import { computeHpBar, computeMoveButtons } from '../src/ui/BattleUI'

describe('computeHpBar', () => {
  it('devuelve 100% cuando HP es máximo', () => {
    const r = computeHpBar(100, 100)
    expect(r.percent).toBe(1)
    expect(r.text).toBe('100/100')
  })

  it('devuelve 50% correctamente', () => {
    const r = computeHpBar(50, 100)
    expect(r.percent).toBe(0.5)
  })

  it('color verde cuando > 50%', () => {
    expect(computeHpBar(60, 100).color).toBe(0x22bb22)
  })

  it('color verde en exactamente 51%', () => {
    expect(computeHpBar(51, 100).color).toBe(0x22bb22)
  })

  it('color amarillo cuando <= 50% y > 25%', () => {
    expect(computeHpBar(50, 100).color).toBe(0xeeaa00)
    expect(computeHpBar(26, 100).color).toBe(0xeeaa00)
  })

  it('color rojo cuando <= 25%', () => {
    expect(computeHpBar(25, 100).color).toBe(0xdd2222)
    expect(computeHpBar(1, 100).color).toBe(0xdd2222)
  })

  it('color rojo cuando HP es 0', () => {
    const r = computeHpBar(0, 100)
    expect(r.percent).toBe(0)
    expect(r.color).toBe(0xdd2222)
    expect(r.text).toBe('0/100')
  })

  it('clamp: no supera el máximo', () => {
    const r = computeHpBar(150, 100)
    expect(r.percent).toBe(1)
    expect(r.text).toBe('100/100')
  })

  it('clamp: no baja de 0', () => {
    const r = computeHpBar(-10, 100)
    expect(r.percent).toBe(0)
    expect(r.text).toBe('0/100')
  })
})

describe('computeMoveButtons', () => {
  it('genera botones con nombre y PP', () => {
    const btns = computeMoveButtons([{ name: 'Panfleto', pp: 20, maxPp: 20 }])
    expect(btns[0].name).toBe('Panfleto')
    expect(btns[0].pp).toBe(20)
    expect(btns[0].maxPp).toBe(20)
    expect(btns[0].disabled).toBe(false)
  })

  it('deshabilita movimientos con PP 0', () => {
    const btns = computeMoveButtons([{ name: 'Panfleto', pp: 0, maxPp: 20 }])
    expect(btns[0].disabled).toBe(true)
  })

  it('genera 4 botones', () => {
    const moves = [
      { name: 'A', pp: 10, maxPp: 10 },
      { name: 'B', pp: 5, maxPp: 10 },
      { name: 'C', pp: 0, maxPp: 5 },
      { name: 'D', pp: 15, maxPp: 20 },
    ]
    const btns = computeMoveButtons(moves)
    expect(btns).toHaveLength(4)
    expect(btns[2].disabled).toBe(true)
    expect(btns[3].disabled).toBe(false)
  })
})
