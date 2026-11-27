import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import ts from 'typescript'

const source = await readFile('src/lib/admin-products.ts', 'utf8')
const { outputText } = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2020 } })
const { filterAdminProducts, adminProductsReturn } = await import(`data:text/javascript;base64,${Buffer.from(outputText).toString('base64')}`)
const category = (slug) => ({ id: slug, slug, name: slug, order_index: 1 })
const products = [
  { id: 'a', name: 'Gravata Seda 7cm 002', description: 'Modelo: Seda 7cm', price: 44.9, active: true, category: category('gravatas'), created_at: '2026-11-27' },
  { id: 'b', name: 'Terno Microfibra - Cinza 6132', description: 'Tamanhos disponíveis: 52 | Modelo: Microfibra', price: 500, active: true, category: category('ternos'), created_at: '2026-11-26' },
  { id: 'c', name: 'Gravata Com Lenço 001', description: 'Modelo: Com Lenço', price: 40, active: false, category: category('gravatas'), created_at: '2026-11-25' },
]
const ids = (q) => filterAdminProducts(products, new URLSearchParams(q)).map(p => p.id)
assert.deepEqual(ids('q=lenco'), ['c'])
assert.deepEqual(ids('q=cinza+6132'), ['b'])
assert.deepEqual(ids('categoria=gravatas&modelo=Seda+7cm&status=ativo&min=44,90&max=44.90'), ['a'])
assert.deepEqual(ids('categoria=gravatas&status=inativo'), ['c'])
assert.deepEqual(ids('min=600&max=10'), [])
assert.deepEqual(ids('q=inexistente'), [])
assert.deepEqual(ids('ordem=menor-preco'), ['c', 'a', 'b'])
assert.deepEqual(ids('ordem=maior-preco'), ['b', 'a', 'c'])
assert.deepEqual(ids('min=invalido'), ['a', 'b', 'c'])
assert.deepEqual(products.map(p => p.id), ['a', 'b', 'c'])
const path = '/admin/produtos?categoria=gravatas&modelo=Seda+7cm&pagina=2'
assert.equal(adminProductsReturn(path), path)
for (const url of ['https://other.example/admin/produtos', '//other.example/admin/produtos', '/admin/produtos/novo', 'javascript:alert(1)']) {
  assert.equal(adminProductsReturn(url), '/admin/produtos')
}
console.log('Verificados: busca sem acentos, código, filtros combinados, preços, status, ordenação e retorno seguro com filtros.')
