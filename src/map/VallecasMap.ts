// Genera una cuadrícula 2D para el mapa de Vallecas
// Índices de tile: 0=hierba/suelo, 1=suelo claro, 2=tierra oscura, 3=tierra clara, 4=gris oscuro, 5=gris, 6=azul, 7=agua
export class VallecasMap {
  static readonly TILE_SIZE = 16
  static readonly COLS = 20
  static readonly ROWS = 15

  // Genera el mapa base de Vallecas (calles y zonas urbanas)
  static generate(): number[][] {
    const map: number[][] = []
    for (let row = 0; row < VallecasMap.ROWS; row++) {
      map[row] = []
      for (let col = 0; col < VallecasMap.COLS; col++) {
        // Calles horizontales en filas 4, 9, 14
        if (row === 4 || row === 9) {
          map[row][col] = 4  // asfalto gris oscuro
        }
        // Calle vertical en columna 7
        else if (col === 7) {
          map[row][col] = 5  // asfalto gris
        }
        // Bloques de edificio: alternamos suelo y tierra
        else if ((row + col) % 3 === 0) {
          map[row][col] = 2  // tierra oscura
        }
        else {
          map[row][col] = 0  // suelo verde
        }
      }
    }
    return map
  }

  // Calcula las zonas de hierba (donde pueden ocurrir encuentros salvajes)
  // Son las celdas con tile index 0
  static getGrassZones(map: number[][]): Array<{ col: number; row: number }> {
    const zones: Array<{ col: number; row: number }> = []
    for (let row = 0; row < map.length; row++) {
      for (let col = 0; col < (map[row]?.length ?? 0); col++) {
        if (map[row][col] === 0) zones.push({ col, row })
      }
    }
    return zones
  }
}
