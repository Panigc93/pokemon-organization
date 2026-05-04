// Tile types
// 0 = grass (walkable, wild encounters)
// 1 = plaza / light path (walkable, no encounters)
// 2 = dirt path (walkable)
// 3 = asphalt road (walkable)
// 4 = building (solid)
// 5 = water (solid)
// 6 = tree (solid)
// 7 = sand / river bank (walkable)

export const TILE = {
  GRASS: 0,
  PLAZA: 1,
  PATH: 2,
  ROAD: 3,
  BUILDING: 4,
  WATER: 5,
  TREE: 6,
  SAND: 7,
} as const

export type TileType = typeof TILE[keyof typeof TILE]

export interface NamedZone {
  label: string
  col: number
  row: number
  w: number
  h: number
}

export class VallecasMap {
  static readonly TILE_SIZE = 16
  static readonly COLS = 40
  static readonly ROWS = 30

  static readonly SOLID_TILES: ReadonlySet<number> = new Set([TILE.BUILDING, TILE.WATER, TILE.TREE])

  static generate(): number[][] {
    const G = TILE.GRASS
    const L = TILE.PLAZA
    const P = TILE.PATH
    const R = TILE.ROAD
    const B = TILE.BUILDING
    const W = TILE.WATER
    const T = TILE.TREE
    const S = TILE.SAND

    const rows: number[][] = [
      // Row 0
      [T,T,T,T,T,T,T,T,G,G,G,G,G,G,G,G,G,G,G,G, G,G,G,G,G,G,G,G,G,G, G,G,G,G,G,G,G,G,G,G],
      // Row 1
      [T,T,T,T,T,T,T,T,G,G,G,G,G,G,G,G,G,G,G,G, G,G,G,G,G,G,G,G,T,T, T,T,T,T,T,T,T,T,T,T],
      // Row 2
      [T,T,T,T,T,T,T,T,G,G,G,G,G,G,G,G,G,G,G,G, G,G,G,G,G,G,G,G,T,T, T,T,T,T,T,T,T,T,T,T],
      // Row 3 — north road
      [R,R,R,R,R,R,R,R,R,R,R,R,R,R,R,R,R,R,R,R, R,R,R,R,R,R,R,R,R,R, R,R,R,R,R,R,R,R,R,R],
      // Row 4
      [G,G,G,P,G,G,G,G,G,G,G,G,G,G,G,G,G,G,G,G, P,G,G,G,G,G,G,G,G,G, G,G,G,G,G,G,G,G,G,G],
      // Row 5
      [G,G,G,P,G,G,T,T,G,G,G,G,G,G,G,G,G,G,G,G, P,G,G,G,G,G,G,G,G,G, G,G,G,G,G,G,G,G,G,G],
      // Row 6
      [G,G,G,P,G,G,T,T,G,G,G,G,G,G,G,G,G,G,G,G, P,B,B,B,B,B,G,G,G,G, G,G,B,B,B,B,B,B,G,G],
      // Row 7
      [G,G,G,P,G,G,G,G,G,G,G,G,G,G,G,G,G,G,G,G, P,B,B,B,B,B,G,G,G,G, G,G,B,B,B,B,B,B,G,G],
      // Row 8
      [G,G,G,P,G,G,G,G,G,G,G,G,G,G,G,G,G,G,G,G, P,B,B,B,B,B,G,G,G,G, G,G,B,B,B,B,B,B,G,G],
      // Row 9 — main road
      [R,R,R,R,R,R,R,R,R,R,R,R,R,R,R,R,R,R,R,R, R,R,R,R,R,R,R,R,R,R, R,R,R,R,R,R,R,R,R,R],
      // Row 10
      [G,G,G,P,G,G,G,G,G,G,G,G,G,G,G,G,G,G,G,G, G,G,G,G,G,G,G,G,G,G, G,G,G,G,G,G,G,G,G,G],
      // Row 11 — Plaza del Pueblo
      [G,G,G,P,G,G,G,G,G,G,L,L,L,L,L,G,G,G,G,G, G,G,G,G,G,G,G,G,G,G, G,G,G,G,G,G,G,G,G,G],
      // Row 12
      [G,G,G,P,G,G,G,G,G,G,L,L,L,L,L,G,G,G,G,G, G,G,G,G,G,G,G,G,G,G, G,G,G,G,G,G,G,G,G,G],
      // Row 13
      [G,G,G,P,G,G,G,G,G,G,L,L,L,L,L,G,G,G,G,G, G,G,G,G,G,G,G,G,G,G, G,G,G,G,G,G,G,G,G,G],
      // Row 14
      [G,G,G,P,G,G,G,G,G,G,G,G,G,G,G,G,G,G,G,G, G,G,G,G,G,G,G,G,G,G, G,G,G,G,G,G,G,G,G,G],
      // Row 15 — second main road
      [R,R,R,R,R,R,R,R,R,R,R,R,R,R,R,R,R,R,R,R, R,R,R,R,R,R,R,R,R,R, R,R,R,R,R,R,R,R,R,R],
      // Row 16
      [G,G,G,P,G,G,G,G,G,G,G,G,G,G,G,G,G,G,G,G, G,G,G,G,G,G,G,G,G,G, G,G,G,G,G,G,G,G,G,G],
      // Row 17
      [B,B,G,P,G,G,G,G,G,G,G,G,G,G,G,G,G,G,G,G, G,G,G,G,G,G,G,G,G,G, G,G,G,G,T,T,T,T,T,T],
      // Row 18
      [B,B,G,P,G,G,G,G,G,G,G,G,G,G,G,G,G,G,G,G, G,G,G,G,G,G,G,G,G,G, G,G,G,G,T,T,T,T,T,T],
      // Row 19
      [G,G,G,P,G,G,G,G,G,G,G,G,G,G,G,G,G,G,G,G, G,G,G,G,G,G,G,G,G,G, G,G,G,G,T,T,T,T,T,T],
      // Row 20 — river
      [W,W,W,W,W,W,W,W,W,W,W,W,W,W,S,S,S,S,W,W, W,W,W,W,W,W,W,W,W,W, W,W,W,W,G,G,G,G,G,G],
      // Row 21
      [W,W,W,W,W,W,W,W,W,W,W,W,W,W,S,S,S,S,W,W, W,W,W,W,W,W,W,W,W,W, W,W,W,W,G,G,G,G,G,G],
      // Row 22
      [G,G,G,G,G,G,G,G,G,G,G,G,G,G,G,G,G,G,G,G, G,G,G,G,G,G,G,G,G,G, G,G,G,G,G,G,G,G,G,G],
      // Row 23
      [G,G,G,G,G,G,T,T,T,G,G,G,G,G,G,G,G,G,G,G, G,G,G,G,G,G,G,G,G,G, G,G,G,G,G,G,G,G,G,G],
      // Row 24
      [G,G,G,G,G,G,T,T,T,G,G,G,G,G,G,G,G,G,G,G, G,G,G,G,G,G,G,G,G,G, G,G,G,G,G,G,G,G,G,G],
      // Row 25
      [G,G,G,G,G,G,G,G,G,G,G,G,G,G,G,G,G,G,G,G, G,G,G,G,G,G,G,G,G,G, G,G,G,G,G,G,G,G,G,G],
      // Row 26
      [G,G,G,G,G,G,G,G,G,G,G,G,G,G,G,G,G,G,G,G, G,G,G,G,G,G,G,G,G,G, G,G,G,G,G,G,G,G,G,G],
      // Row 27
      [T,T,T,T,T,T,G,G,G,G,G,G,G,G,G,G,G,G,G,G, G,G,G,G,G,G,G,G,G,G, G,G,G,G,G,G,T,T,T,T],
      // Row 28
      [T,T,T,T,T,T,G,G,G,G,G,G,G,G,G,G,G,G,G,G, G,G,G,G,G,G,G,G,G,G, G,G,G,G,G,G,T,T,T,T],
      // Row 29
      [T,T,T,T,T,T,G,G,G,G,G,G,G,G,G,G,G,G,G,G, G,G,G,G,G,G,G,G,G,G, G,G,G,G,G,G,T,T,T,T],
    ]

    for (let r = 0; r < rows.length; r++) {
      while (rows[r].length < VallecasMap.COLS) rows[r].push(G)
    }

    return rows
  }

  static getGrassZones(map: number[][]): Array<{ col: number; row: number }> {
    const zones: Array<{ col: number; row: number }> = []
    for (let row = 0; row < map.length; row++) {
      for (let col = 0; col < (map[row]?.length ?? 0); col++) {
        if (map[row][col] === TILE.GRASS) zones.push({ col, row })
      }
    }
    return zones
  }

  static isSolid(map: number[][], col: number, row: number): boolean {
    if (row < 0 || row >= VallecasMap.ROWS || col < 0 || col >= VallecasMap.COLS) return true
    return VallecasMap.SOLID_TILES.has(map[row][col])
  }

  static readonly NAMED_ZONES: NamedZone[] = [
    { label: 'Ateneo Popular', col: 32, row: 6,  w: 6, h: 3 },
    { label: 'Asamblea',       col: 21, row: 6,  w: 5, h: 3 },
    { label: 'Plaza del\nPueblo', col: 10, row: 11, w: 5, h: 3 },
    { label: 'Centro Social',  col:  0, row: 17, w: 2, h: 2 },
    { label: 'Río',            col:  0, row: 20, w: 14, h: 2 },
  ]
}
