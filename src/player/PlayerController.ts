export interface PlayerPosition {
  tileX: number
  tileY: number
}

export class PlayerController {
  private tileX: number
  private tileY: number
  private readonly cols: number
  private readonly rows: number

  constructor(startX: number, startY: number, cols: number, rows: number) {
    this.tileX = startX
    this.tileY = startY
    this.cols = cols
    this.rows = rows
  }

  move(dx: number, dy: number): boolean {
    const newX = this.tileX + dx
    const newY = this.tileY + dy
    if (newX < 0 || newX >= this.cols) return false
    if (newY < 0 || newY >= this.rows) return false
    this.tileX = newX
    this.tileY = newY
    return true
  }

  getPosition(): PlayerPosition {
    return { tileX: this.tileX, tileY: this.tileY }
  }
}
