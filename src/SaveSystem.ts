import { SPECIES } from './data/pokemon-species'
import { Pokemon } from './Pokemon'

export interface SaveData {
  playerName: string
  mapX: number
  mapY: number
  team: Array<{
    speciesId: number
    level: number
    currentHp: number
  }>
  poder: number
  militantes: number
  territorios: number
  bastiones: number
  nivelRed: number
  version: number
}

const SAVE_KEY = 'pokemon-politico-save'
const SAVE_VERSION = 1

export class SaveSystem {
  static save(data: SaveData): void {
    localStorage.setItem(SAVE_KEY, JSON.stringify(data))
  }

  static load(): SaveData | null {
    const raw = localStorage.getItem(SAVE_KEY)
    if (!raw) return null
    try {
      const parsed = JSON.parse(raw) as SaveData
      if (parsed.version !== SAVE_VERSION) return null
      return parsed
    } catch {
      return null
    }
  }

  static delete(): void {
    localStorage.removeItem(SAVE_KEY)
  }

  static hasSave(): boolean {
    return localStorage.getItem(SAVE_KEY) !== null
  }

  // Crea un SaveData inicial para una partida nueva
  static newGame(playerName: string, starterSpeciesId: number): SaveData {
    return {
      playerName,
      mapX: 100,
      mapY: 100,
      team: [{ speciesId: starterSpeciesId, level: 5, currentHp: -1 }],
      // currentHp: -1 significa "usa maxHp al cargar"
      poder: 0,
      militantes: 0,
      territorios: 0,
      bastiones: 0,
      nivelRed: 0,
      version: SAVE_VERSION,
    }
  }

  // Reconstruye un array de Pokemon desde los datos de save
  static loadTeam(teamData: SaveData['team']): Pokemon[] {
    return teamData.map(({ speciesId, level, currentHp }) => {
      const species = SPECIES[speciesId]
      if (!species) throw new Error(`Species ${speciesId} not found in save`)
      const pokemon = new Pokemon(species, level)
      if (currentHp >= 0) {
        // Ajusta HP al valor guardado, clampea al maxHp
        const clampedHp = Math.min(currentHp, pokemon.stats.maxHp)
        const diff = pokemon.currentHp - clampedHp
        if (diff > 0) pokemon.takeDamage(diff)
      }
      return pokemon
    })
  }

  // Calcula el poder según la fórmula del diseño
  static calculatePower(data: Pick<SaveData, 'militantes' | 'territorios' | 'bastiones' | 'nivelRed'>): number {
    return (
      data.militantes * 1 +
      data.territorios * 5 +
      data.bastiones * 10 +
      data.nivelRed * 15
    )
  }
}
