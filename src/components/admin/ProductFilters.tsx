'use client'

import { useSearchParams } from 'next/navigation'
import { Search, X } from 'lucide-react'
import type { Product } from '@/types'
import { productModel } from '@/lib/admin-products'

export function setProductFilter(params: URLSearchParams, key: string, value: string) {
  const next = new URLSearchParams(params)
  if (value) next.set(key, value)
  else next.delete(key)
  if (key !== 'pagina') next.delete('pagina')
  if (key === 'categoria') next.delete('modelo')
  window.history.replaceState(null, '', `/admin/produtos${next.size ? `?${next}` : ''}`)
}

const control = 'w-full rounded-lg border border-[#333] bg-[#0a0a0a] px-3 py-2.5 text-sm text-white'

export default function ProductFilters({ products }: { products: Product[] }) {
  const search = useSearchParams()
  const params = new URLSearchParams(search.toString())
  const category = params.get('categoria') || ''
  const categories = [...new Map(products.filter(p => p.category).map(p => [p.category!.slug, p.category!])).values()]
    .sort((a,b) => a.order_index - b.order_index)
  const models = [...new Set(products.filter(p => !category || p.category?.slug === category).map(productModel).filter(Boolean))]
    .sort((a,b) => a.localeCompare(b, 'pt-BR'))
  const active = ['q', 'categoria', 'modelo', 'status', 'min', 'max', 'ordem'].some(k => params.get(k))
  const set = (key: string, value: string) => setProductFilter(params, key, value)

  return (
    <div className="mb-6 rounded-xl border border-[#2a2a2a] bg-[#141414] p-4 space-y-4">
      <label className="block text-sm text-[#b8b0a5]">
        Buscar produto
        <div className="relative mt-1">
          <Search size={17} className="absolute top-3 left-3 text-[#8a8a8a]" />
          <input aria-label="Buscar por nome ou código" className={`${control} pl-10`} type="search" placeholder="Nome, código, cor ou descrição..." value={params.get('q') || ''} onChange={e => set('q', e.target.value)} />
        </div>
      </label>
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
        <label className="text-sm text-[#b8b0a5]">Categoria
          <select className={`${control} mt-1`} value={category} onChange={e => set('categoria', e.target.value)}>
            <option value="">Todas as categorias</option>
            {categories.map(c => <option key={c.id} value={c.slug}>{c.name}</option>)}
          </select>
        </label>
        <label className="text-sm text-[#b8b0a5]">Modelo
          <select className={`${control} mt-1`} value={params.get('modelo') || ''} onChange={e => set('modelo', e.target.value)}>
            <option value="">Todos os modelos</option>
            {models.map(m => <option key={m}>{m}</option>)}
          </select>
        </label>
        <label className="text-sm text-[#b8b0a5]">Status
          <select className={`${control} mt-1`} value={params.get('status') || ''} onChange={e => set('status', e.target.value)}>
            <option value="">Ativos e inativos</option><option value="ativo">Ativos</option><option value="inativo">Inativos</option>
          </select>
        </label>
        <label className="text-sm text-[#b8b0a5]">Ordenação
          <select className={`${control} mt-1`} value={params.get('ordem') || 'recentes'} onChange={e => set('ordem', e.target.value)}>
            <option value="recentes">Mais recentes</option><option value="nome">Nome (A–Z)</option><option value="menor-preco">Menor preço</option><option value="maior-preco">Maior preço</option>
          </select>
        </label>
        <label className="text-sm text-[#b8b0a5]">Preço mínimo (R$)
          <input type="number" min="0" step="0.01" className={`${control} mt-1`} placeholder="0,00" value={params.get('min') || ''} onChange={e => set('min', e.target.value)} />
        </label>
        <label className="text-sm text-[#b8b0a5]">Preço máximo (R$)
          <input type="number" min="0" step="0.01" className={`${control} mt-1`} placeholder="Sem limite" value={params.get('max') || ''} onChange={e => set('max', e.target.value)} />
        </label>
      </div>
      {active && <button type="button" onClick={() => window.history.replaceState(null, '', '/admin/produtos')} className="inline-flex items-center gap-2 text-sm text-[#C9A84C] hover:underline"><X size={15} /> Limpar filtros</button>}
    </div>
  )
}
