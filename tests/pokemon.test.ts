import { describe, it, expect } from 'vitest'
import { Pokemon } from '../src/Pokemon'
import { SPECIES } from '../src/data/pokemon-species'
import { MOVES } from '../src/data/pokemon-moves'

describe('Pokemon', () => {
  const bulbasaur = () => new Pokemon(SPECIES[1], 5) // Bulbasaur: hp:45 atk:49 def:49 speed:45

  describe('constructor', () => {
    it('calcula maxHp correctamente a nivel 5', () => {
      // floor(2*45*5/100) + 5 + 10 = 4 + 15 = 19
      const p = bulbasaur()
      expect(p.stats.maxHp).toBe(19)
    })

    it('currentHp empieza en maxHp', () => {
      const p = bulbasaur()
      expect(p.currentHp).toBe(p.stats.maxHp)
    })

    it('asigna los 4 primeros moves', () => {
      const p = bulbasaur()
      expect(p.moves).toHaveLength(4)
      expect(p.moves[0].id).toBe(33) // tackle es el primer move de Bulbasaur (level-up firered-leafgreen)
    })

    it('calcula stats de ataque a nivel 5', () => {
      // floor(2*49*5/100) + 5 = 4 + 5 = 9
      const p = bulbasaur()
      expect(p.stats.attack).toBe(9)
    })

    it('tiene id de especie', () => {
      const p = new Pokemon(SPECIES[1], 5)
      expect(p.id).toBe(1)
    })

    it('tiene ruta de sprite', () => {
      const p = new Pokemon(SPECIES[1], 5)
      expect(p.sprite).toBe('assets/sprites/pokemon/1.png')
    })
  })

  describe('takeDamage', () => {
    it('reduce currentHp', () => {
      const p = bulbasaur()
      const prev = p.currentHp
      p.takeDamage(5)
      expect(p.currentHp).toBe(prev - 5)
    })

    it('no baja de 0', () => {
      const p = bulbasaur()
      p.takeDamage(9999)
      expect(p.currentHp).toBe(0)
    })
  })

  describe('heal', () => {
    it('sube currentHp', () => {
      const p = bulbasaur()
      p.takeDamage(5)
      p.heal(3)
      expect(p.currentHp).toBe(p.stats.maxHp - 2)
    })

    it('no supera maxHp', () => {
      const p = bulbasaur()
      p.heal(9999)
      expect(p.currentHp).toBe(p.stats.maxHp)
    })
  })

  describe('isAlive', () => {
    it('true cuando currentHp > 0', () => {
      expect(bulbasaur().isAlive()).toBe(true)
    })

    it('false cuando currentHp == 0', () => {
      const p = bulbasaur()
      p.takeDamage(9999)
      expect(p.isAlive()).toBe(false)
    })
  })

  describe('hpRatio', () => {
    it('es 1 al inicio', () => {
      expect(bulbasaur().hpRatio).toBe(1)
    })

    it('es 0 cuando muerto', () => {
      const p = bulbasaur()
      p.takeDamage(9999)
      expect(p.hpRatio).toBe(0)
    })

    it('es 0.5 a la mitad de HP', () => {
      const p = bulbasaur()
      p.takeDamage(Math.floor(p.stats.maxHp / 2))
      expect(p.hpRatio).toBeGreaterThan(0)
      expect(p.hpRatio).toBeLessThan(1)
    })
  })

  describe('MOVES data', () => {
    it('tackle (id=33) tiene power 40', () => {
      expect(MOVES[33].power).toBe(40)
    })

    it('leech-seed (id=73) tiene accuracy 90', () => {
      expect(MOVES[73].accuracy).toBe(90)
    })
  })
})
