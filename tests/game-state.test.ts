import { describe, it, expect, beforeEach } from 'vitest'
import { getPlayerPokemon, healPlayerPokemon, resetGameState, defeatedTrainers } from '../src/state/GameState'

beforeEach(() => {
  resetGameState()
})

describe('getPlayerPokemon', () => {
  it('crea un Panfletero nivel 5 la primera vez', () => {
    const p = getPlayerPokemon()
    expect(p.name).toBe('Bulbasaur')
    expect(p.level).toBe(5)
  })

  it('devuelve la misma instancia en llamadas sucesivas', () => {
    expect(getPlayerPokemon()).toBe(getPlayerPokemon())
  })

  it('empieza con HP completo', () => {
    const p = getPlayerPokemon()
    expect(p.currentHp).toBe(p.stats.maxHp)
  })
})

describe('healPlayerPokemon', () => {
  it('restaura el HP al máximo', () => {
    const p = getPlayerPokemon()
    p.takeDamage(20)
    expect(p.currentHp).toBeLessThan(p.stats.maxHp)
    healPlayerPokemon()
    expect(p.currentHp).toBe(p.stats.maxHp)
  })

  it('no hace nada si ya está al máximo', () => {
    const p = getPlayerPokemon()
    const before = p.currentHp
    healPlayerPokemon()
    expect(p.currentHp).toBe(before)
  })
})

describe('resetGameState', () => {
  it('borra entrenadores derrotados', () => {
    defeatedTrainers.add(1)
    defeatedTrainers.add(2)
    resetGameState()
    expect(defeatedTrainers.size).toBe(0)
  })

  it('reinicia el Pokemon del jugador', () => {
    const p1 = getPlayerPokemon()
    resetGameState()
    const p2 = getPlayerPokemon()
    expect(p1).not.toBe(p2)
  })
})
