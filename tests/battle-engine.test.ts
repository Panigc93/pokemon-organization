import { describe, it, expect } from 'vitest'
import { BattleEngine } from '../src/BattleEngine'
import { Pokemon } from '../src/Pokemon'
import { SPECIES } from '../src/data/species'
import { MOVES } from '../src/data/moves'

describe('BattleEngine', () => {
  // Panfletero nivel 10: attack = floor(2*49*10/100)+5 = 9+5 = 14
  // Huelguista nivel 10: defense = floor(2*63*10/100)+5 = 12+5 = 17
  const attacker = () => new Pokemon(SPECIES[1], 10) // Panfletero
  const defender = () => new Pokemon(SPECIES[2], 10) // Huelguista

  describe('calculateDamage', () => {
    it('devuelve 0 para moves sin power', () => {
      const a = attacker()
      const d = defender()
      expect(BattleEngine.calculateDamage(a, d, MOVES[4])).toBe(0) // Huelga de Brazos Caídos
    })

    it('devuelve al menos 1 para moves con power', () => {
      const a = attacker()
      const d = defender()
      expect(BattleEngine.calculateDamage(a, d, MOVES[1])).toBeGreaterThanOrEqual(1)
    })

    it('más power = más daño (Arenga > Panfletazo)', () => {
      const a = attacker()
      const d = defender()
      const damagePanfletazo = BattleEngine.calculateDamage(a, d, MOVES[1]) // power 40
      const damageArenga = BattleEngine.calculateDamage(a, d, MOVES[2])     // power 60
      expect(damageArenga).toBeGreaterThan(damagePanfletazo)
    })

    it('calcula daño correcto con fórmula Gen 1', () => {
      // attacker: level 10, attack 14
      // defender: defense 17
      // move: Panfletazo, power 40
      // damage = floor((2*10/5+2) * 40 * 14 / 17 / 50) + 2
      //        = floor((4+2) * 40 * 14 / 17 / 50) + 2
      //        = floor(6 * 560 / 850) + 2
      //        = floor(3360 / 850) + 2
      //        = floor(3.95...) + 2
      //        = 3 + 2 = 5
      const a = attacker()
      const d = defender()
      expect(BattleEngine.calculateDamage(a, d, MOVES[1])).toBe(5)
    })
  })

  describe('executeTurn', () => {
    it('aplica daño al defensor', () => {
      const a = attacker()
      const d = defender()
      const prevHp = d.currentHp
      BattleEngine.executeTurn(a, d, MOVES[1])
      expect(d.currentHp).toBeLessThan(prevHp)
    })

    it('devuelve TurnResult correcto', () => {
      const a = attacker()
      const d = defender()
      const result = BattleEngine.executeTurn(a, d, MOVES[1])
      expect(result.attackerName).toBe('Panfletero')
      expect(result.defenderName).toBe('Huelguista')
      expect(result.moveName).toBe('Panfletazo')
      expect(result.damage).toBeGreaterThanOrEqual(1)
      expect(result.defenderHpAfter).toBe(d.currentHp)
      expect(result.defenderFainted).toBe(false)
    })

    it('marca defenderFainted cuando HP llega a 0', () => {
      // Usamos un nivel alto para garantizar el KO
      const a = new Pokemon(SPECIES[4], 100) // Antidisturbios nivel 100
      const d = new Pokemon(SPECIES[1], 1)   // Panfletero nivel 1 (HP mínimo)
      const result = BattleEngine.executeTurn(a, d, MOVES[3]) // Carga Policial
      expect(result.defenderFainted).toBe(true)
      expect(d.currentHp).toBe(0)
    })

    it('move con power 0 aplica 0 daño', () => {
      const a = attacker()
      const d = defender()
      const prevHp = d.currentHp
      const result = BattleEngine.executeTurn(a, d, MOVES[4]) // Huelga de Brazos Caídos
      expect(result.damage).toBe(0)
      expect(d.currentHp).toBe(prevHp)
    })
  })

  describe('playerGoesFirst', () => {
    it('jugador va primero si tiene más speed', () => {
      const fast = new Pokemon(SPECIES[5], 10)  // Oportunista speed 90
      const slow = new Pokemon(SPECIES[2], 10)  // Huelguista speed 40
      expect(BattleEngine.playerGoesFirst(fast, slow)).toBe(true)
    })

    it('enemigo va primero si tiene más speed', () => {
      const slow = new Pokemon(SPECIES[2], 10)  // Huelguista speed 40
      const fast = new Pokemon(SPECIES[5], 10)  // Oportunista speed 90
      expect(BattleEngine.playerGoesFirst(slow, fast)).toBe(false)
    })

    it('jugador va primero en empate de speed', () => {
      const p1 = new Pokemon(SPECIES[1], 10)
      const p2 = new Pokemon(SPECIES[1], 10)
      expect(BattleEngine.playerGoesFirst(p1, p2)).toBe(true)
    })
  })
})
