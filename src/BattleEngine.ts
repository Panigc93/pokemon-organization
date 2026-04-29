import { Pokemon } from './Pokemon'
import { MoveData } from './data/pokemon-moves'

export type TurnResult = {
  attackerName: string
  defenderName: string
  moveName: string
  damage: number
  defenderHpAfter: number
  defenderFainted: boolean
}

export class BattleEngine {
  // Calcula daño con fórmula Gen 1 simplificada
  // damage = floor(((2 * level / 5 + 2) * power * attack / defense) / 50) + 2
  static calculateDamage(
    attacker: Pokemon,
    defender: Pokemon,
    move: MoveData,
  ): number {
    if (move.power === 0) return 0
    const raw =
      Math.floor(
        ((2 * attacker.level / 5 + 2) * move.power * attacker.stats.attack) /
          defender.stats.defense /
          50,
      ) + 2
    return Math.max(1, raw)
  }

  // Ejecuta un lado del turno (atacante usa move contra defensor)
  // Aplica el daño al defensor
  static executeTurn(
    attacker: Pokemon,
    defender: Pokemon,
    move: MoveData,
  ): TurnResult {
    const damage = BattleEngine.calculateDamage(attacker, defender, move)
    defender.takeDamage(damage)
    return {
      attackerName: attacker.name,
      defenderName: defender.name,
      moveName: move.name,
      damage,
      defenderHpAfter: defender.currentHp,
      defenderFainted: !defender.isAlive(),
    }
  }

  // Determina si el atacante va primero basándose en speed
  // En caso de empate, devuelve true (jugador primero)
  static playerGoesFirst(player: Pokemon, enemy: Pokemon): boolean {
    return player.stats.speed >= enemy.stats.speed
  }
}
