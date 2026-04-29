export interface BaseStats {
  hp: number
  attack: number
  defense: number
  speed: number
}

export interface SpeciesData {
  id: number
  name: string
  baseStats: BaseStats
  moveIds: number[]   // IDs de moves disponibles (los 4 primeros se usan al instanciar)
  sprite: string      // ruta a sprite (placeholder por ahora)
}

export const SPECIES: Record<number, SpeciesData> = {
  1: {
    id: 1, name: 'Panfletero',
    baseStats: { hp: 45, attack: 49, defense: 49, speed: 45 },
    moveIds: [1, 2, 5, 6],
    sprite: 'assets/sprites/panfletero.png',
  },
  2: {
    id: 2, name: 'Huelguista',
    baseStats: { hp: 60, attack: 62, defense: 63, speed: 40 },
    moveIds: [4, 6, 2, 8],
    sprite: 'assets/sprites/huelguista.png',
  },
  3: {
    id: 3, name: 'Agitador',
    baseStats: { hp: 80, attack: 82, defense: 83, speed: 70 },
    moveIds: [2, 6, 8, 5],
    sprite: 'assets/sprites/agitador.png',
  },
  4: {
    id: 4, name: 'Antidisturbios',
    baseStats: { hp: 90, attack: 85, defense: 100, speed: 65 },
    moveIds: [3, 7, 5, 8],
    sprite: 'assets/sprites/antidisturbios.png',
  },
  5: {
    id: 5, name: 'Oportunista',
    baseStats: { hp: 55, attack: 60, defense: 50, speed: 90 },
    moveIds: [5, 7, 1, 2],
    sprite: 'assets/sprites/oportunista.png',
  },
  6: {
    id: 6, name: 'Dirigente Sindical',
    baseStats: { hp: 105, attack: 95, defense: 95, speed: 60 },
    moveIds: [6, 4, 2, 3],
    sprite: 'assets/sprites/dirigente.png',
  },
}
