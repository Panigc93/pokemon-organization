import { Pokemon } from './Pokemon'
import { MoveData } from './data/pokemon-moves'
import type { PokemonType } from './data/pokemon-species'

export type TurnResult = {
  attackerName: string
  defenderName: string
  moveName: string
  damage: number
  defenderHpAfter: number
  defenderFainted: boolean
  critical: boolean
  effectiveness: number
}

const TYPE_CHART: Partial<Record<PokemonType, Partial<Record<PokemonType, number>>>> = {
  fire:     { grass: 2, ice: 2, bug: 2, steel: 2, water: 0.5, rock: 0.5, fire: 0.5, dragon: 0.5 },
  water:    { fire: 2, ground: 2, rock: 2, grass: 0.5, water: 0.5, dragon: 0.5 },
  grass:    { water: 2, ground: 2, rock: 2, fire: 0.5, grass: 0.5, poison: 0.5, flying: 0.5, bug: 0.5, dragon: 0.5, steel: 0.5 },
  electric: { water: 2, flying: 2, grass: 0.5, electric: 0.5, dragon: 0.5, ground: 0 },
  ice:      { grass: 2, ground: 2, flying: 2, dragon: 2, fire: 0.5, water: 0.5, ice: 0.5, steel: 0.5 },
  fighting: { normal: 2, ice: 2, rock: 2, dark: 2, steel: 2, poison: 0.5, flying: 0.5, psychic: 0.5, bug: 0.5, fairy: 0.5 },
  poison:   { grass: 2, fairy: 2, poison: 0.5, ground: 0.5, rock: 0.5, ghost: 0.5, steel: 0 },
  ground:   { fire: 2, electric: 2, poison: 2, rock: 2, steel: 2, grass: 0.5, bug: 0.5, flying: 0 },
  flying:   { grass: 2, fighting: 2, bug: 2, electric: 0.5, rock: 0.5, steel: 0.5 },
  psychic:  { fighting: 2, poison: 2, psychic: 0.5, steel: 0.5, dark: 0 },
  bug:      { grass: 2, psychic: 2, dark: 2, fire: 0.5, fighting: 0.5, flying: 0.5, ghost: 0.5, steel: 0.5, fairy: 0.5 },
  rock:     { fire: 2, ice: 2, flying: 2, bug: 2, fighting: 0.5, ground: 0.5, steel: 0.5 },
  ghost:    { psychic: 2, ghost: 2, normal: 0, dark: 0.5 },
  dragon:   { dragon: 2, steel: 0.5, fairy: 0 },
  dark:     { psychic: 2, ghost: 2, fighting: 0.5, dark: 0.5, fairy: 0.5 },
  steel:    { ice: 2, rock: 2, fairy: 2, fire: 0.5, water: 0.5, electric: 0.5, steel: 0.5 },
  fairy:    { fighting: 2, dragon: 2, dark: 2, fire: 0.5, poison: 0.5, steel: 0.5 },
  normal:   { rock: 0.5, steel: 0.5, ghost: 0 },
}

export class BattleEngine {
  static getEffectiveness(moveType: PokemonType, defenderTypes: PokemonType[]): number {
    let mult = 1
    for (const defType of defenderTypes) {
      mult *= TYPE_CHART[moveType]?.[defType] ?? 1
    }
    return mult
  }

  static calculateDamage(attacker: Pokemon, defender: Pokemon, move: MoveData): number {
    if (move.power === 0) return 0
    const raw =
      Math.floor(
        ((2 * attacker.level / 5 + 2) * move.power * attacker.stats.attack) /
          defender.stats.defense /
          50,
      ) + 2
    return Math.max(1, raw)
  }

  static executeTurn(attacker: Pokemon, defender: Pokemon, move: MoveData): TurnResult {
    if (move.power === 0) {
      return {
        attackerName: attacker.name,
        defenderName: defender.name,
        moveName: move.name,
        damage: 0,
        defenderHpAfter: defender.currentHp,
        defenderFainted: false,
        critical: false,
        effectiveness: 1,
      }
    }

    const critical = Math.random() < 1 / 16
    const effectiveness = BattleEngine.getEffectiveness(move.type, defender.types)

    const raw =
      Math.floor(
        ((2 * attacker.level / 5 + 2) * move.power * attacker.stats.attack) /
          defender.stats.defense /
          50,
      ) + 2
    const base = Math.max(1, raw)
    const damage = Math.max(1, Math.floor(base * effectiveness * (critical ? 1.5 : 1)))

    defender.takeDamage(damage)
    return {
      attackerName: attacker.name,
      defenderName: defender.name,
      moveName: move.name,
      damage,
      defenderHpAfter: defender.currentHp,
      defenderFainted: !defender.isAlive(),
      critical,
      effectiveness,
    }
  }

  static playerGoesFirst(player: Pokemon, enemy: Pokemon): boolean {
    return player.stats.speed >= enemy.stats.speed
  }
}
