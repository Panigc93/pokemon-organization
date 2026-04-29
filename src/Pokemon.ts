import { SpeciesData, BaseStats } from './data/species'
import { MoveData, MOVES } from './data/moves'

export interface ComputedStats {
  maxHp: number
  attack: number
  defense: number
  speed: number
}

export class Pokemon {
  readonly name: string
  readonly level: number
  readonly stats: ComputedStats
  readonly moves: MoveData[]
  currentHp: number

  constructor(species: SpeciesData, level: number) {
    this.name = species.name
    this.level = level
    this.stats = Pokemon.computeStats(species.baseStats, level)
    this.currentHp = this.stats.maxHp
    this.moves = species.moveIds
      .slice(0, 4)
      .map(id => MOVES[id])
      .filter(Boolean)
  }

  private static computeStats(base: BaseStats, level: number): ComputedStats {
    return {
      maxHp:   Math.floor((2 * base.hp      * level) / 100) + level + 10,
      attack:  Math.floor((2 * base.attack  * level) / 100) + 5,
      defense: Math.floor((2 * base.defense * level) / 100) + 5,
      speed:   Math.floor((2 * base.speed   * level) / 100) + 5,
    }
  }

  takeDamage(amount: number): void {
    this.currentHp = Math.max(0, this.currentHp - amount)
  }

  heal(amount: number): void {
    this.currentHp = Math.min(this.stats.maxHp, this.currentHp + amount)
  }

  isAlive(): boolean {
    return this.currentHp > 0
  }

  get hpRatio(): number {
    return this.currentHp / this.stats.maxHp
  }
}
