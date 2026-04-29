import { describe, it, expect } from 'vitest'
import { BattleEngine } from '../src/BattleEngine'
import { Pokemon } from '../src/Pokemon'
import { SPECIES } from '../src/data/pokemon-species'
import { MOVES } from '../src/data/pokemon-moves'

describe('BattleEngine', () => {
  // Bulbasaur (SPECIES[1]): hp:45, atk:49, def:49, speed:45
  // Ivysaur (SPECIES[2]): hp:60, atk:62, def:63, speed:60
  const attacker = () => new Pokemon(SPECIES[1], 10)
  const defender = () => new Pokemon(SPECIES[2], 10)

  describe('calculateDamage', () => {
    it('devuelve 0 para moves sin power', () => {
      const a = attacker()
      const d = defender()
      expect(BattleEngine.calculateDamage(a, d, MOVES[45])).toBe(0) // growl power=0
    })

    it('devuelve al menos 1 para moves con power', () => {
      const a = attacker()
      const d = defender()
      expect(BattleEngine.calculateDamage(a, d, MOVES[33])).toBeGreaterThanOrEqual(1) // tackle
    })

    it('más power = más daño (vine-whip 45 > tackle 40)', () => {
      const a = attacker()
      const d = defender()
      const damageTackle   = BattleEngine.calculateDamage(a, d, MOVES[33]) // power 40
      const damageVineWhip = BattleEngine.calculateDamage(a, d, MOVES[22]) // power 45
      expect(damageVineWhip).toBeGreaterThan(damageTackle)
    })

    it('calcula daño correcto con fórmula Gen 1', () => {
      // atk Bulbasaur lv10 = floor(2*49*10/100)+5 = 14
      // def Ivysaur lv10  = floor(2*63*10/100)+5 = 17
      // tackle power=40: floor((6*40*14)/17/50)+2 = floor(3360/850)+2 = 3+2 = 5
      const a = attacker()
      const d = defender()
      expect(BattleEngine.calculateDamage(a, d, MOVES[33])).toBe(5)
    })
  })

  describe('executeTurn', () => {
    it('aplica daño al defensor', () => {
      const a = attacker()
      const d = defender()
      const prevHp = d.currentHp
      BattleEngine.executeTurn(a, d, MOVES[33])
      expect(d.currentHp).toBeLessThan(prevHp)
    })

    it('devuelve TurnResult correcto', () => {
      const a = attacker()
      const d = defender()
      const result = BattleEngine.executeTurn(a, d, MOVES[33])
      expect(result.attackerName).toBe('Bulbasaur')
      expect(result.defenderName).toBe('Ivysaur')
      expect(result.moveName).toBe('tackle')
      expect(result.damage).toBeGreaterThanOrEqual(1)
      expect(result.defenderHpAfter).toBe(d.currentHp)
      expect(result.defenderFainted).toBe(false)
    })

    it('marca defenderFainted cuando HP llega a 0', () => {
      // Charmander (SPECIES[4]) lv100 vs Bulbasaur lv1
      // ember (id=52) power=40; Charmander lv100 atk=109, Bulbasaur lv1 def=5, maxHp=11 → fainted
      const a = new Pokemon(SPECIES[4], 100)
      const d = new Pokemon(SPECIES[1], 1)
      const result = BattleEngine.executeTurn(a, d, MOVES[52]) // ember
      expect(result.defenderFainted).toBe(true)
      expect(d.currentHp).toBe(0)
    })

    it('move con power 0 aplica 0 daño', () => {
      const a = attacker()
      const d = defender()
      const prevHp = d.currentHp
      const result = BattleEngine.executeTurn(a, d, MOVES[45]) // growl
      expect(result.damage).toBe(0)
      expect(d.currentHp).toBe(prevHp)
    })
  })

  describe('playerGoesFirst', () => {
    it('jugador va primero si tiene más speed', () => {
      // Charmeleon (SPECIES[5]) speed=80 vs Ivysaur (SPECIES[2]) speed=60
      const fast = new Pokemon(SPECIES[5], 10)
      const slow = new Pokemon(SPECIES[2], 10)
      expect(BattleEngine.playerGoesFirst(fast, slow)).toBe(true)
    })

    it('enemigo va primero si tiene más speed', () => {
      const slow = new Pokemon(SPECIES[2], 10)
      const fast = new Pokemon(SPECIES[5], 10)
      expect(BattleEngine.playerGoesFirst(slow, fast)).toBe(false)
    })

    it('jugador va primero en empate de speed', () => {
      const p1 = new Pokemon(SPECIES[1], 10)
      const p2 = new Pokemon(SPECIES[1], 10)
      expect(BattleEngine.playerGoesFirst(p1, p2)).toBe(true)
    })
  })
})
