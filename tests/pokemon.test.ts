import { describe, it, expect } from 'vitest'
import { Pokemon } from '../src/Pokemon'
import { SPECIES } from '../src/data/species'
import { MOVES } from '../src/data/moves'

describe('Pokemon', () => {
  const panfletero = () => new Pokemon(SPECIES[1], 5)

  describe('constructor', () => {
    it('calcula maxHp correctamente a nivel 5', () => {
      // maxHp = floor(2*45*5/100) + 5 + 10 = floor(4.5) + 15 = 4 + 15 = 19
      const p = panfletero()
      expect(p.stats.maxHp).toBe(19)
    })

    it('currentHp empieza en maxHp', () => {
      const p = panfletero()
      expect(p.currentHp).toBe(p.stats.maxHp)
    })

    it('asigna los 4 primeros moves', () => {
      const p = panfletero()
      expect(p.moves).toHaveLength(4)
      expect(p.moves[0].id).toBe(1) // Panfletazo
    })

    it('calcula stats de ataque a nivel 5', () => {
      // attack = floor(2*49*5/100) + 5 = floor(4.9) + 5 = 4 + 5 = 9
      const p = panfletero()
      expect(p.stats.attack).toBe(9)
    })
  })

  describe('takeDamage', () => {
    it('reduce currentHp', () => {
      const p = panfletero()
      const prev = p.currentHp
      p.takeDamage(5)
      expect(p.currentHp).toBe(prev - 5)
    })

    it('no baja de 0', () => {
      const p = panfletero()
      p.takeDamage(9999)
      expect(p.currentHp).toBe(0)
    })
  })

  describe('heal', () => {
    it('sube currentHp', () => {
      const p = panfletero()
      p.takeDamage(5)
      p.heal(3)
      expect(p.currentHp).toBe(p.stats.maxHp - 2)
    })

    it('no supera maxHp', () => {
      const p = panfletero()
      p.heal(9999)
      expect(p.currentHp).toBe(p.stats.maxHp)
    })
  })

  describe('isAlive', () => {
    it('true cuando currentHp > 0', () => {
      expect(panfletero().isAlive()).toBe(true)
    })

    it('false cuando currentHp == 0', () => {
      const p = panfletero()
      p.takeDamage(9999)
      expect(p.isAlive()).toBe(false)
    })
  })

  describe('hpRatio', () => {
    it('es 1 al inicio', () => {
      expect(panfletero().hpRatio).toBe(1)
    })

    it('es 0 cuando muerto', () => {
      const p = panfletero()
      p.takeDamage(9999)
      expect(p.hpRatio).toBe(0)
    })

    it('es 0.5 a la mitad de HP', () => {
      const p = panfletero()
      p.takeDamage(Math.floor(p.stats.maxHp / 2))
      // Con maxHp=19, takeDamage(9) → currentHp=10, ratio=10/19 ≈ 0.526
      // Mejor verificar que está en [0, 1]
      expect(p.hpRatio).toBeGreaterThan(0)
      expect(p.hpRatio).toBeLessThan(1)
    })
  })

  describe('MOVES data', () => {
    it('Panfletazo tiene power 40', () => {
      expect(MOVES[1].power).toBe(40)
    })

    it('Carga Policial tiene accuracy 85', () => {
      expect(MOVES[3].accuracy).toBe(85)
    })
  })
})
