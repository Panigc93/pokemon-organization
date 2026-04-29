export interface HpBarState {
  percent: number
  color: number
  text: string
}

export function computeHpBar(current: number, max: number): HpBarState {
  const clamped = Math.max(0, Math.min(max, current))
  const percent = max > 0 ? clamped / max : 0
  const color = percent > 0.5 ? 0x22bb22 : percent > 0.25 ? 0xeeaa00 : 0xdd2222
  return { percent, color, text: `${clamped}/${max}` }
}

export interface MoveButtonState {
  name: string
  pp: number
  maxPp: number
  disabled: boolean
}

export function computeMoveButtons(
  moves: Array<{ name: string; pp: number; maxPp: number }>,
): MoveButtonState[] {
  return moves.map((m) => ({
    name: m.name,
    pp: m.pp,
    maxPp: m.maxPp,
    disabled: m.pp === 0,
  }))
}
