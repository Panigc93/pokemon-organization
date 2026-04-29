export interface TrainerData {
  id: number
  name: string
  tileX: number
  tileY: number
  sightRange: number
  speciesId: number
  level: number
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
  { id: 1, name: 'Agente García', tileX: 10, tileY: 6, sightRange: 3, speciesId: 4, level: 5 },
  { id: 2, name: 'Brigada Anti-Disturbios', tileX: 3, tileY: 11, sightRange: 4, speciesId: 4, level: 7 },
]
