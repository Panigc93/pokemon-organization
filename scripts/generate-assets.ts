import { createCanvas } from 'canvas'
import fs from 'fs'
import path from 'path'

const OUT = path.resolve('public/assets')

function ensureDir(dir: string): void {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true })
}

function makePokemonSprite(color: string, label: string, size = 64) {
  const canvas = createCanvas(size, size)
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = color
  ctx.fillRect(0, 0, size, size)
  ctx.fillStyle = '#ffffff'
  ctx.font = 'bold 12px sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(label, size / 2, size / 2)
  return canvas
}

function makeTileset(tileSize = 16, cols = 8, rows = 4) {
  const canvas = createCanvas(tileSize * cols, tileSize * rows)
  const ctx = canvas.getContext('2d')
  const colors = ['#4a7c59', '#6b9e7e', '#8b7355', '#c4a882', '#555555', '#888888', '#2244aa', '#44aacc']
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      ctx.fillStyle = colors[c % colors.length]
      ctx.fillRect(c * tileSize, r * tileSize, tileSize, tileSize)
      ctx.strokeStyle = 'rgba(0,0,0,0.2)'
      ctx.strokeRect(c * tileSize, r * tileSize, tileSize, tileSize)
    }
  }
  return canvas
}

function makePlayerSprite() {
  const frameW = 16
  const frameH = 16
  const frames = 4
  const canvas = createCanvas(frameW * frames, frameH)
  const ctx = canvas.getContext('2d')
  for (let i = 0; i < frames; i++) {
    const x = i * frameW
    ctx.fillStyle = '#cc4444'
    ctx.fillRect(x + 4, 2, 8, 12)
    ctx.fillStyle = '#ffcc99'
    ctx.fillRect(x + 5, 0, 6, 6)
  }
  return canvas
}

ensureDir(`${OUT}/sprites`)
ensureDir(`${OUT}/tilesets`)

const pokemonColors: Array<[string, string, string]> = [
  ['panfletero',     '#4a7c59', 'Pfltr'],
  ['huelguista',     '#cc7744', 'Huelg'],
  ['agitador',       '#cc4444', 'Agit'],
  ['antidisturbios', '#334477', 'Anti'],
  ['oportunista',    '#ccaa44', 'Oport'],
  ['dirigente',      '#7744cc', 'Dirig'],
]

for (const [name, color, label] of pokemonColors) {
  const canvas = makePokemonSprite(color, label)
  fs.writeFileSync(`${OUT}/sprites/${name}.png`, canvas.toBuffer('image/png'))
  console.log(`  sprites/${name}.png`)
}

const playerCanvas = makePlayerSprite()
fs.writeFileSync(`${OUT}/sprites/player.png`, playerCanvas.toBuffer('image/png'))
console.log('  sprites/player.png')

const tilesetCanvas = makeTileset()
fs.writeFileSync(`${OUT}/tilesets/vallecas.png`, tilesetCanvas.toBuffer('image/png'))
console.log('  tilesets/vallecas.png')

console.log('Assets generated in public/assets/')
