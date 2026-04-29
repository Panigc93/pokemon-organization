// scripts/download-sprites.ts
import fs from 'fs'
import path from 'path'

const BASE = 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon'
const OUT = path.resolve('public/assets/sprites')

async function downloadFile(url: string, dest: string): Promise<void> {
  if (fs.existsSync(dest)) return
  try {
    const res = await fetch(url)
    if (!res.ok) {
      console.warn(`  SKIP ${url} (${res.status})`)
      return
    }
    const buf = Buffer.from(await res.arrayBuffer())
    fs.mkdirSync(path.dirname(dest), { recursive: true })
    fs.writeFileSync(dest, buf)
  } catch (err) {
    console.warn(`  ERROR ${url} (${err instanceof Error ? err.message : 'unknown'})`)
  }
}

async function downloadBatch(
  tasks: Array<{ url: string; dest: string }>,
  concurrency = 15,
): Promise<void> {
  for (let i = 0; i < tasks.length; i += concurrency) {
    await Promise.allSettled(tasks.slice(i, i + concurrency).map(t => downloadFile(t.url, t.dest)))
    const done = Math.min(i + concurrency, tasks.length)
    process.stdout.write(`\r  ${done}/${tasks.length} sprites`)
  }
  console.log()
}

async function main() {
  const ids = Array.from({ length: 386 }, (_, i) => i + 1)

  const tasks = ids.flatMap(id => [
    { url: `${BASE}/${id}.png`,      dest: path.join(OUT, 'pokemon', `${id}.png`) },
    { url: `${BASE}/back/${id}.png`, dest: path.join(OUT, 'pokemon', 'back', `${id}.png`) },
    { url: `${BASE}/versions/generation-vii/icons/${id}.png`, dest: path.join(OUT, 'icons', `${id}.png`) },
  ])

  console.log(`Descargando ${tasks.length} sprites (${ids.length} Pokemon × 3)...`)
  await downloadBatch(tasks)
  console.log('✓ Sprites descargados en public/assets/sprites/')
}

main().catch(err => { console.error(err); process.exit(1) })
