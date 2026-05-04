import { SpeciesData, BaseStats, PokemonType } from './data/pokemon-species'
import { MoveData, MOVES } from './data/pokemon-moves'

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
  readonly id: number
  readonly sprite: string
  readonly types: PokemonType[]
  private _currentHp: number

  constructor(species: SpeciesData, level: number) {
    this.name = species.name
    this.level = level
    this.stats = Pokemon.computeStats(species.baseStats, level)
    this._currentHp = this.stats.maxHp
    this.moves = species.moveIds
      .slice(0, 4)
      .map(id => {
        const move = MOVES[id]
        if (!move) throw new Error(`Move id ${id} not found for species ${species.name}`)
        return move
      })
    this.id = species.id
    this.sprite = species.sprite
    this.types = species.types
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
    this._currentHp = Math.max(0, this._currentHp - amount)
  }

  heal(amount: number): void {
    this._currentHp = Math.min(this.stats.maxHp, this._currentHp + amount)
  }

  isAlive(): boolean {
    return this._currentHp > 0
  }

  get currentHp(): number {
    return this._currentHp
  }

  get hpRatio(): number {
    return this._currentHp / this.stats.maxHp
  }
}
