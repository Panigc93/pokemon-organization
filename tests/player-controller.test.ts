import { describe, it, expect } from 'vitest'
import { PlayerController } from '../src/player/PlayerController'

describe('PlayerController', () => {
  const make = () => new PlayerController(5, 5, 20, 15)

  describe('move', () => {
    it('mueve arriba', () => {
      const p = make()
      expect(p.move(0, -1)).toBe(true)
      expect(p.getPosition()).toEqual({ tileX: 5, tileY: 4 })
    })

    it('mueve abajo', () => {
      const p = make()
      expect(p.move(0, 1)).toBe(true)
      expect(p.getPosition()).toEqual({ tileX: 5, tileY: 6 })
    })

    it('mueve izquierda', () => {
      const p = make()
      expect(p.move(-1, 0)).toBe(true)
      expect(p.getPosition()).toEqual({ tileX: 4, tileY: 5 })
    })

    it('mueve derecha', () => {
      const p = make()
      expect(p.move(1, 0)).toBe(true)
      expect(p.getPosition()).toEqual({ tileX: 6, tileY: 5 })
    })

    it('no sale por el borde izquierdo', () => {
      const p = new PlayerController(0, 5, 20, 15)
      expect(p.move(-1, 0)).toBe(false)
      expect(p.getPosition().tileX).toBe(0)
    })

    it('no sale por el borde derecho', () => {
      const p = new PlayerController(19, 5, 20, 15)
      expect(p.move(1, 0)).toBe(false)
      expect(p.getPosition().tileX).toBe(19)
    })

    it('no sale por el borde superior', () => {
      const p = new PlayerController(5, 0, 20, 15)
      expect(p.move(0, -1)).toBe(false)
      expect(p.getPosition().tileY).toBe(0)
    })

    it('no sale por el borde inferior', () => {
      const p = new PlayerController(5, 14, 20, 15)
      expect(p.move(0, 1)).toBe(false)
      expect(p.getPosition().tileY).toBe(14)
    })
  })

  describe('getPosition', () => {
    it('devuelve posición inicial', () => {
      const p = new PlayerController(3, 7, 20, 15)
      expect(p.getPosition()).toEqual({ tileX: 3, tileY: 7 })
    })
  })
})
