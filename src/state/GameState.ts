import { Pokemon } from '../Pokemon'
import { SPECIES } from '../data/pokemon-species'

export const defeatedTrainers = new Set<number>()

let _playerPokemon: Pokemon | null = null

export function getPlayerPokemon(): Pokemon {
  if (!_playerPokemon) {
    _playerPokemon = new Pokemon(SPECIES[1], 5)
  }
  return _playerPokemon
}

export function healPlayerPokemon(): void {
  const p = getPlayerPokemon()
  p.heal(p.stats.maxHp)
}

export function resetGameState(): void {
  defeatedTrainers.clear()
  _playerPokemon = null
}
