import { readdir, readFile, writeFile, mkdir, copyFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import { loadImage } from '@napi-rs/canvas'

const root = '.local/ties-2026-11'
await mkdir(`${root}/photos`, { recursive: true })
const current = JSON.parse(await readFile(`${root}/current-products.json`, 'utf8'))
const groups = [
  ['lisa', 'Lisa', 'Lisa'],
  ['floral-kashmir', 'Kashmir/Floral', 'Kashmir/Floral'],
  ['xadrez-detalhado', 'Xadrez Detalhado', 'Xadrez Detalhado'],
  ['tradicional', 'Tradicional 7,5cm', 'Tradicional 7,5cm'],
  ['seda 7.5', 'Seda 7,5cm', 'Seda'],
  ['seda 7cm', 'Seda 7cm', 'Seda'],
]
const plan = [], summary = [], duplicates = [], conflicts = []
const seen = new Map()
for (const [folder, model, previousModel] of groups) {
  const matches = current.filter(p => p.active && p.description?.match(/Modelo:\s*([^|]+)/)?.[1]?.trim() === previousModel)
  const prices = [...new Set(matches.map(p => Number(p.price)))]
  if (prices.length !== 1 || !(prices[0] > 0)) throw new Error(`Preço não definido de forma única para ${model}`)
  const price = prices[0]
  const files = (await readdir(`gravatas/${folder}`, { withFileTypes: true })).filter(d => d.isFile()).map(d => d.name).sort()
  const hashes = new Set()
  let count = 0
  for (const file of files) {
    if (!/\.jpe?g$/i.test(file)) throw new Error(`Arquivo requer revisão: ${folder}/${file}`)
    const source = `gravatas/${folder}/${file}`
    const bytes = await readFile(source)
    const image = await loadImage(bytes)
    if (!image.width || !image.height || bytes[0] !== 0xff || bytes[1] !== 0xd8) throw new Error(`Foto inválida: ${source}`)
    const hash = createHash('sha256').update(bytes).digest('hex')
    if (hashes.has(hash)) { duplicates.push(source); continue }
    hashes.add(hash)
    if (seen.has(hash) && seen.get(hash).model !== model) conflicts.push({ source, other: seen.get(hash) })
    seen.set(hash, { model, source })
    const staged = `${root}/photos/${folder.replace(/[^a-z0-9-]/g, '-')}-${hash}.jpg`
    await copyFile(source, staged)
    plan.push({ name: `Gravata ${model} ${String(++count).padStart(3, '0')}`, description: `Modelo: ${model}`,
      price, model, images: [staged], source, hash })
  }
  summary.push({ folder, model, price, files: files.length, products: count })
}
await writeFile(`${root}/plan.json`, JSON.stringify(plan, null, 2))
await writeFile(`${root}/summary.json`, JSON.stringify({ summary, duplicates, conflicts }, null, 2))
console.table(summary)
console.log(`${plan.length} produtos; ${duplicates.length} fotos idênticas repetidas; ${conflicts.length} conflitos entre pastas.`)
if (conflicts.length) throw new Error('Fotos iguais em tipos diferentes: consulte summary.json antes de aplicar.')
