import type { Product } from '@/types'

export function productModel(product: Product): string {
  return product.description?.match(/Modelo:\s*([^|]+)/)?.[1]?.trim() || ''
}

export function normalizeSearch(value: string): string {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('pt-BR')
}

export function filterAdminProducts(products: Product[], params: URLSearchParams): Product[] {
  const terms = normalizeSearch(params.get('q') || '').trim().split(/\s+/).filter(Boolean)
  const category = params.get('categoria') || ''
  const model = params.get('modelo') || ''
  const status = params.get('status') || ''
  function price(value: string | null) {
    if (!value?.trim()) return null
    const number = Number(value.replace(',', '.'))
    return Number.isFinite(number) && number >= 0 ? number : null
  }
  const min = price(params.get('min')), max = price(params.get('max'))
  const rows = products.filter(p => {
    if (category && p.category?.slug !== category) return false
    if (model && productModel(p) !== model) return false
    if (status === 'ativo' && !p.active) return false
    if (status === 'inativo' && p.active) return false
    if (min !== null && p.price < min) return false
    if (max !== null && p.price > max) return false
    const text = normalizeSearch(`${p.name} ${p.description || ''} ${p.category?.name || ''} ${p.id}`)
    return terms.every(term => text.includes(term))
  })
  const order = params.get('ordem') || 'recentes'
  return rows.sort((a, b) => {
    if (order === 'nome') return a.name.localeCompare(b.name, 'pt-BR', { numeric: true }) || a.id.localeCompare(b.id)
    if (order === 'menor-preco') return a.price - b.price || a.name.localeCompare(b.name, 'pt-BR')
    if (order === 'maior-preco') return b.price - a.price || a.name.localeCompare(b.name, 'pt-BR')
    return b.created_at.localeCompare(a.created_at) || a.id.localeCompare(b.id)
  })
}

export function adminProductsReturn(value?: string): string {
  if (value) {
    try {
      const url = new URL(value, 'https://admin.local')
      if (url.origin === 'https://admin.local' && url.pathname === '/admin/produtos') return url.pathname + url.search
    } catch {}
  }
  return '/admin/produtos'
}
