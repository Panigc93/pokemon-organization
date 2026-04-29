import { MoveData } from '../data/moves'

export function selectEnemyMove(moves: MoveData[]): number {
  if (moves.length === 0) return 0
  return Math.floor(Math.random() * moves.length)
}
