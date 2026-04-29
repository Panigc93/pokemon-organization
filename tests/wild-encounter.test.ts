import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { WildEncounter, EncounterTable } from '../src/WildEncounter'
import { VALLECAS_ENCOUNTERS } from '../src/data/encounter-tables'

const TABLE: EncounterTable[] = [
  { speciesId: 1, minLevel: 3, maxLevel: 5, weight: 100 },
]

describe('WildEncounter', () => {
  describe('shouldEncounter', () => {
    it('devuelve false cuando Math.random >= encounterRate', () => {
      vi.spyOn(Math, 'random').mockReturnValue(0.5)
      const we = new WildEncounter(0.1)
      expect(we.shouldEncounter()).toBe(false)
    })

    it('devuelve true cuando Math.random < encounterRate', () => {
      vi.spyOn(Math, 'random').mockReturnValue(0.05)
      const we = new WildEncounter(0.1)
      expect(we.shouldEncounter()).toBe(true)
    })

    afterEach(() => {
      vi.restoreAllMocks()
    })
  })

  describe('generate', () => {
    it('lanza error si la tabla está vacía', () => {
      const we = new WildEncounter()
      expect(() => we.generate([])).toThrow('Encounter table is empty')
    })

    it('devuelve un Pokemon de la especie correcta', () => {
      vi.spyOn(Math, 'random').mockReturnValue(0)
      const we = new WildEncounter()
      const pokemon = we.generate(TABLE)
      expect(pokemon.name).toBe('Panfletero')
      vi.restoreAllMocks()
    })

    it('genera nivel dentro del rango', () => {
      const we = new WildEncounter()
      // Genera 20 veces, nivel siempre en [3,5]
      for (let i = 0; i < 20; i++) {
        const p = we.generate(TABLE)
        expect(p.level).toBeGreaterThanOrEqual(3)
        expect(p.level).toBeLessThanOrEqual(5)
      }
    })

    it('genera un Pokemon válido con VALLECAS_ENCOUNTERS', () => {
      const we = new WildEncounter()
      const p = we.generate(VALLECAS_ENCOUNTERS)
      expect(p.isAlive()).toBe(true)
      expect(p.level).toBeGreaterThanOrEqual(3)
    })
  })
})
