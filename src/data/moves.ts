export interface MoveData {
  id: number
  name: string
  power: number       // daño base (0 = sin daño / status move)
  accuracy: number    // 0-100
  type: 'sindical' | 'represión' | 'cultural' | 'directo'
  pp: number          // usos máximos
}

export const MOVES: Record<number, MoveData> = {
  1: { id: 1, name: 'Panfletazo',              power: 40, accuracy: 100, type: 'sindical',  pp: 35 },
  2: { id: 2, name: 'Arenga',                  power: 60, accuracy: 100, type: 'cultural',  pp: 25 },
  3: { id: 3, name: 'Carga Policial',           power: 80, accuracy: 85,  type: 'represión', pp: 15 },
  4: { id: 4, name: 'Huelga de Brazos Caídos', power: 0,  accuracy: 100, type: 'sindical',  pp: 10 },
  5: { id: 5, name: 'Propaganda',              power: 50, accuracy: 90,  type: 'cultural',  pp: 20 },
  6: { id: 6, name: 'Movilización',            power: 70, accuracy: 100, type: 'sindical',  pp: 20 },
  7: { id: 7, name: 'Intimidación',            power: 0,  accuracy: 100, type: 'represión', pp: 30 },
  8: { id: 8, name: 'Sabotaje',                power: 65, accuracy: 80,  type: 'directo',   pp: 15 },
}
