// Preview: node scripts/replace-lisa-catalog.mjs "C:/Users/.../gravata lisa"
// Apply:   node scripts/replace-lisa-catalog.mjs "C:/Users/.../gravata lisa" --apply
// Replaces every "Modelo: Lisa" tie with the photos in the given folder.
import { readdir, readFile, mkdir, writeFile } from 'node:fs/promises'
import { createHash, randomUUID } from 'node:crypto'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../', import.meta.url))
process.loadEnvFile(path.join(root, '.env.local'))
const apply = process.argv.includes('--apply')
const sourceDir = process.argv.slice(2).find(a => !a.startsWith('--'))
if (!sourceDir) throw new Error('Informe a pasta com as fotos.')
const output = path.join(root, '.local/lisa-replacement')
await mkdir(output, { recursive: true })

const url = process.env.NEXT_PUBLIC_SUPABASE_URL.replace(/\/$/, '')
const key = process.env.SUPABASE_SERVICE_ROLE_KEY
async function request(endpoint, { method = 'GET', body, contentType = 'application/json' } = {}) {
  const response = await fetch(`${url}${endpoint}`, { method, headers: {
    apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': contentType,
  }, body: body === undefined ? undefined : contentType === 'application/json' ? JSON.stringify(body) : body })
  if (!response.ok) throw new Error(`${method} ${endpoint}: ${response.status} ${await response.text()}`)
  const text = await response.text()
  return text ? JSON.parse(text) : null
}

const files = (await readdir(sourceDir)).filter(f => /\.(jpe?g|png|webp)$/i.test(f)).sort()
const seen = new Set(), plan = [], duplicates = []
for (const filename of files) {
  const bytes = await readFile(path.join(sourceDir, filename))
  const hash = createHash('sha256').update(bytes).digest('hex')
  if (seen.has(hash)) { duplicates.push(filename); continue }
  seen.add(hash)
  const ext = path.extname(filename).toLowerCase()
  plan.push({ filename, hash, ext, storagePath: `gravatas/lisa/replacement-2026-11-13/${hash}${ext}`,
    contentType: ext === '.png' ? 'image/png' : ext === '.webp' ? 'image/webp' : 'image/jpeg' })
}

const categories = await request('/rest/v1/categories?slug=eq.gravatas&select=id')
if (categories.length !== 1) throw new Error('Categoria Gravatas não encontrada de forma única.')
const categoryId = categories[0].id
const existing = await request(`/rest/v1/products?category_id=eq.${categoryId}&description=eq.${encodeURIComponent('Modelo: Lisa')}&select=*&order=order_index&limit=1000`)
const prices = [...new Set(existing.map(p => Number(p.price)))]
if (prices.length !== 1) throw new Error(`Preços diferentes nas Lisas atuais: ${prices}`)
const price = prices[0]
const orderStart = Math.min(...existing.map(p => p.order_index ?? 0))

console.log({ fotos: files.length, duplicadas: duplicates, novosProdutos: plan.length,
  lisasAtuais: existing.length, ativasAtuais: existing.filter(p => p.active).length, price, orderStart })
if (!apply) { console.log('Prévia apenas; nada alterado.'); process.exit(0) }

const stamp = new Date().toISOString().replace(/[:.]/g, '-')
await writeFile(path.join(output, `backup-${stamp}.json`), JSON.stringify(existing, null, 2))

const products = []
for (const [index, item] of plan.entries()) {
  await request(`/storage/v1/object/product-images/${item.storagePath}`, {
    method: 'POST', contentType: item.contentType, body: await readFile(path.join(sourceDir, item.filename)),
  }).catch(error => { if (!/already exists|Duplicate/i.test(error.message)) throw error })
  products.push({ id: randomUUID(), name: `Gravata Lisa ${String(index + 1).padStart(3, '0')}`,
    description: 'Modelo: Lisa', price, category_id: categoryId,
    images: [`${url}/storage/v1/object/public/product-images/${item.storagePath}`],
    active: true, order_index: orderStart + index })
}
await request('/rest/v1/products', { method: 'POST', body: products })

const newIds = new Set(products.map(p => p.id))
const check = await request(`/rest/v1/products?category_id=eq.${categoryId}&description=eq.${encodeURIComponent('Modelo: Lisa')}&select=id,active&limit=1000`)
if (check.filter(p => newIds.has(p.id) && p.active).length !== products.length) throw new Error('Inserção incompleta; antigos mantidos.')
for (const p of products.slice(0, 3)) {
  const r = await fetch(p.images[0], { method: 'HEAD' })
  if (!r.ok) throw new Error(`Imagem indisponível: ${p.images[0]}`)
}

const oldIds = existing.map(p => p.id)
for (let i = 0; i < oldIds.length; i += 50) {
  await request(`/rest/v1/products?id=in.(${oldIds.slice(i, i + 50).join(',')})`, { method: 'DELETE' })
}
const final = await request(`/rest/v1/products?category_id=eq.${categoryId}&description=eq.${encodeURIComponent('Modelo: Lisa')}&select=id&limit=1000`)
await writeFile(path.join(output, `result-${stamp}.json`), JSON.stringify({ deleted: oldIds, created: [...newIds] }, null, 2))
console.log(`Concluído: ${oldIds.length} Lisas antigas excluídas, ${products.length} novas criadas. Total Lisa agora: ${final.length}.`)
