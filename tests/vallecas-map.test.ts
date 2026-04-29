import { describe, it, expect } from 'vitest'
import { VallecasMap } from '../src/map/VallecasMap'

describe('VallecasMap', () => {
  const map = VallecasMap.generate()

  it('tiene las dimensiones correctas', () => {
    expect(map).toHaveLength(VallecasMap.ROWS)
    expect(map[0]).toHaveLength(VallecasMap.COLS)
  })

  it('las filas 4 y 9 son calles (tile 4)', () => {
    for (let col = 0; col < VallecasMap.COLS; col++) {
      expect(map[4][col]).toBe(4)
      expect(map[9][col]).toBe(4)
    }
  })

  it('la columna 7 es calle vertical (tile 5), excepto intersecciones', () => {
    for (let row = 0; row < VallecasMap.ROWS; row++) {
      if (row !== 4 && row !== 9) {
        expect(map[row][7]).toBe(5)
      }
    }
  })

  it('getGrassZones devuelve celdas con tile 0', () => {
    const zones = VallecasMap.getGrassZones(map)
    expect(zones.length).toBeGreaterThan(0)
    for (const zone of zones) {
      expect(map[zone.row][zone.col]).toBe(0)
    }
  })

  it('todas las celdas tienen índice de tile válido (0-7)', () => {
    for (let row = 0; row < VallecasMap.ROWS; row++) {
      for (let col = 0; col < VallecasMap.COLS; col++) {
        expect(map[row][col]).toBeGreaterThanOrEqual(0)
        expect(map[row][col]).toBeLessThanOrEqual(7)
      }
    }
  })
})
