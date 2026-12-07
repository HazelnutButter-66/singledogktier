// Downloads every deck image listed in src/data/decks.json into public/decks/
// usage: node scripts/download-images.mjs
import { mkdir, writeFile, access, readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const data = JSON.parse(await readFile(path.join(root, 'src/data/decks.json'), 'utf8'))
const out = path.join(root, 'public', 'decks')
await mkdir(out, { recursive: true })

const stem = d => (d.id.includes('_') ? `${d.id}deck` : `${d.id}_deck`)
const stems = [...new Set(data.tiers.flatMap(t => t.decks.map(stem)))]
const exists = f => access(f).then(() => true, () => false)

let done = 0, skipped = 0
const failed = []
const queue = [...stems]

async function worker() {
  while (queue.length) {
    const s = queue.shift()
    const file = path.join(out, `${s}.webp`)
    if (await exists(file)) { skipped++; continue }
    try {
      const res = await fetch(`${data.imageBase}${s}.webp`, { headers: { 'User-Agent': 'tierlist-image-fetch' } })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      await writeFile(file, Buffer.from(await res.arrayBuffer()))
      done++
    } catch (e) { failed.push(`${s} (${e.message})`) }
  }
}
await Promise.all(Array.from({ length: 6 }, worker))
console.log(`downloaded ${done}, already had ${skipped}, failed ${failed.length} of ${stems.length}`)
if (failed.length) console.log(failed.join('\n'))
