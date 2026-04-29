import { describe, it, expect, beforeEach } from 'vitest'
import { SaveSystem, SaveData } from '../src/SaveSystem'

const SAMPLE_SAVE: SaveData = {
  playerName: 'Ana',
  mapX: 100,
  mapY: 200,
  team: [{ speciesId: 1, level: 5, currentHp: -1 }],
  poder: 0,
  militantes: 2,
  territorios: 1,
  bastiones: 0,
  nivelRed: 0,
  version: 1,
}

describe('SaveSystem', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  describe('save / load', () => {
    it('guarda y carga el save correctamente', () => {
      SaveSystem.save(SAMPLE_SAVE)
      const loaded = SaveSystem.load()
      expect(loaded).toEqual(SAMPLE_SAVE)
    })

    it('load devuelve null si no hay save', () => {
      expect(SaveSystem.load()).toBeNull()
    })

    it('load devuelve null si versión no coincide', () => {
      SaveSystem.save({ ...SAMPLE_SAVE, version: 99 })
      expect(SaveSystem.load()).toBeNull()
    })

    it('load devuelve null si el JSON está corrupto', () => {
      localStorage.setItem('pokemon-politico-save', 'no-es-json{{{')
      expect(SaveSystem.load()).toBeNull()
    })
  })

  describe('delete / hasSave', () => {
    it('hasSave devuelve false si no hay save', () => {
      expect(SaveSystem.hasSave()).toBe(false)
    })

    it('hasSave devuelve true después de guardar', () => {
      SaveSystem.save(SAMPLE_SAVE)
      expect(SaveSystem.hasSave()).toBe(true)
    })

    it('delete elimina el save', () => {
      SaveSystem.save(SAMPLE_SAVE)
      SaveSystem.delete()
      expect(SaveSystem.hasSave()).toBe(false)
    })
  })

  describe('newGame', () => {
    it('crea save con el nombre del jugador', () => {
      const save = SaveSystem.newGame('Carlos', 1)
      expect(save.playerName).toBe('Carlos')
    })

    it('starter tiene el speciesId correcto', () => {
      const save = SaveSystem.newGame('Carlos', 2)
      expect(save.team[0].speciesId).toBe(2)
    })

    it('starter nivel 5', () => {
      const save = SaveSystem.newGame('Carlos', 1)
      expect(save.team[0].level).toBe(5)
    })

    it('poder inicial es 0', () => {
      const save = SaveSystem.newGame('Carlos', 1)
      expect(save.poder).toBe(0)
    })
  })

  describe('loadTeam', () => {
    it('reconstruye el equipo con HP al máximo cuando currentHp es -1', () => {
      const team = SaveSystem.loadTeam([{ speciesId: 1, level: 5, currentHp: -1 }])
      expect(team[0].currentHp).toBe(team[0].stats.maxHp)
    })

    it('reconstruye el equipo con HP dañado', () => {
      const team = SaveSystem.loadTeam([{ speciesId: 1, level: 5, currentHp: 10 }])
      // Panfletero nivel 5 maxHp = 19
      // Queremos currentHp = 10 → takeDamage(19-10 = 9)
      expect(team[0].currentHp).toBe(10)
    })

    it('lanza error si species no existe', () => {
      expect(() =>
        SaveSystem.loadTeam([{ speciesId: 999, level: 5, currentHp: -1 }])
      ).toThrow()
    })
  })

  describe('calculatePower', () => {
    it('formula: militantes*1 + territorios*5 + bastiones*10 + nivelRed*15', () => {
      expect(SaveSystem.calculatePower({
        militantes: 10, territorios: 3, bastiones: 2, nivelRed: 1,
      })).toBe(10*1 + 3*5 + 2*10 + 1*15)  // 10+15+20+15 = 60
    })

    it('poder 0 cuando todo es 0', () => {
      expect(SaveSystem.calculatePower({
        militantes: 0, territorios: 0, bastiones: 0, nivelRed: 0,
      })).toBe(0)
    })
  })
})
