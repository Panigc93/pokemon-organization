export interface TrainerData {
  id: number
  name: string
  tileX: number
  tileY: number
  sightRange: number
  speciesId: number
  level: number
  color?: number
  spriteKey?: string
}

export function canTrainerSee(
  trainer: Pick<TrainerData, 'tileX' | 'tileY' | 'sightRange'>,
  playerTileX: number,
  playerTileY: number,
): boolean {
  const dist = Math.abs(playerTileX - trainer.tileX) + Math.abs(playerTileY - trainer.tileY)
  return dist > 0 && dist <= trainer.sightRange
}

export const VALLECAS_TRAINERS: TrainerData[] = [
  { id: 1, name: 'Agente García',         tileX: 10, tileY:  6, sightRange: 3, speciesId:  4, level:  5, color: 0x2244cc, spriteKey: 'ow_cooltrainer' },
  { id: 2, name: 'Brigada Antidisturbios', tileX:  5, tileY: 13, sightRange: 4, speciesId: 56, level:  7, color: 0x333333, spriteKey: 'ow_hiker' },
  { id: 3, name: 'Concejal Ruiz',          tileX: 22, tileY: 12, sightRange: 3, speciesId: 52, level:  6, color: 0xcc4422, spriteKey: 'ow_gentleman' },
  { id: 4, name: 'Asesor Martínez',        tileX: 35, tileY:  5, sightRange: 4, speciesId: 35, level:  8, color: 0x997733, spriteKey: 'ow_scientist' },
  { id: 5, name: 'Especulador Bernal',     tileX: 16, tileY: 23, sightRange: 5, speciesId: 31, level: 10, color: 0x884422, spriteKey: 'ow_bird_keeper' },
  { id: 6, name: 'Lobby Inmobiliario',     tileX: 30, tileY: 19, sightRange: 3, speciesId: 62, level: 12, color: 0x555522, spriteKey: 'ow_camper' },
  { id: 7, name: 'Inspector Fiscal',       tileX:  8, tileY: 26, sightRange: 4, speciesId: 83, level:  9, color: 0x226644, spriteKey: 'ow_youngster' },
]
