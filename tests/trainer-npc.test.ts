import { describe, it, expect } from 'vitest'
import { canTrainerSee, TrainerData } from '../src/npc/TrainerNPC'

const trainer: Pick<TrainerData, 'tileX' | 'tileY' | 'sightRange'> = {
  tileX: 10, tileY: 6, sightRange: 3,
}

describe('canTrainerSee', () => {
  it('detecta jugador dentro del rango (horizontal)', () => {
    expect(canTrainerSee(trainer, 10, 8)).toBe(true)  // dist=2
  })

  it('detecta jugador exactamente en el límite del rango', () => {
    expect(canTrainerSee(trainer, 10, 9)).toBe(true)  // dist=3
  })

  it('no detecta jugador fuera del rango', () => {
    expect(canTrainerSee(trainer, 10, 10)).toBe(false)  // dist=4
  })

  it('no detecta si el jugador está en la misma casilla (dist=0)', () => {
    expect(canTrainerSee(trainer, 10, 6)).toBe(false)
  })

  it('detecta en dirección horizontal', () => {
    expect(canTrainerSee(trainer, 12, 6)).toBe(true)  // dist=2
  })

  it('detecta en dirección diagonal (Manhattan)', () => {
    expect(canTrainerSee(trainer, 11, 7)).toBe(true)  // dist=2
  })

  it('no detecta diagonal fuera de rango', () => {
    expect(canTrainerSee(trainer, 12, 8)).toBe(false)  // dist=4
  })

  it('funciona con sightRange=1 (solo adyacente)', () => {
    const t = { tileX: 5, tileY: 5, sightRange: 1 }
    expect(canTrainerSee(t, 5, 6)).toBe(true)
    expect(canTrainerSee(t, 5, 7)).toBe(false)
    expect(canTrainerSee(t, 5, 5)).toBe(false)
  })
})
