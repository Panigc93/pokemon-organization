import { Pokemon } from './Pokemon'
import { SPECIES } from './data/pokemon-species'

export interface EncounterTable {
  speciesId: number
  minLevel: number
  maxLevel: number
  weight: number   // peso relativo para selección aleatoria
}

export class WildEncounter {
  private readonly encounterRate: number  // 0-1, probabilidad por paso

  constructor(encounterRate = 0.1) {
    this.encounterRate = encounterRate
  }

  // Devuelve true si ocurre un encuentro en este paso
  // Usa Math.random() internamente
  shouldEncounter(): boolean {
    return Math.random() < this.encounterRate
  }

  // Genera un Pokemon salvaje según la tabla de encuentros
  // Usa selección ponderada por weight
  generate(table: EncounterTable[]): Pokemon {
    if (table.length === 0) throw new Error('Encounter table is empty')
    const entry = WildEncounter.weightedRandom(table)
    const level = WildEncounter.randomLevel(entry.minLevel, entry.maxLevel)
    const species = SPECIES[entry.speciesId]
    if (!species) throw new Error(`Species ${entry.speciesId} not found`)
    return new Pokemon(species, level)
  }

  private static weightedRandom(table: EncounterTable[]): EncounterTable {
    const total = table.reduce((sum, e) => sum + e.weight, 0)
    let roll = Math.random() * total
    for (const entry of table) {
      roll -= entry.weight
      if (roll <= 0) return entry
    }
    return table[table.length - 1]
  }

  private static randomLevel(min: number, max: number): number {
    return Math.floor(Math.random() * (max - min + 1)) + min
  }
}
