'use client'

import Link from 'next/link'
import Image from 'next/image'
import { useSearchParams } from 'next/navigation'
import ProductFilters, { setProductFilter } from './ProductFilters'
import { filterAdminProducts } from '@/lib/admin-products'
import { Product } from '@/types'
import DeleteProductButton from '@/components/admin/DeleteProductButton'

export default function ProductList({ products: allProducts }: { products: Product[] }) {
  const search = useSearchParams()
  const params = new URLSearchParams(search.toString())
  const products = filterAdminProducts(allProducts, params)
  const pageCount = Math.max(1, Math.ceil(products.length / 25))
  const page = Math.min(pageCount, Math.max(1, Math.floor(Number(params.get('pagina')) || 1)))
  const visible = products.slice((page - 1) * 25, page * 25)
  const returnHref = '/admin/produtos' + (params.size ? '?' + params.toString() : '')

  return (
    <div>
      <div className="flex items-center justify-between flex-wrap gap-3 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-white">Produtos</h1>
          <p className="text-[#6b7280] text-sm mt-1">{products.length} de {allProducts.length} produto(s)</p>
        </div>
        <div className="flex gap-3 flex-wrap">
          <Link
            href="/admin/importar-pdf"
            className="bg-[#141414] border border-[#2a2a2a] hover:border-[#C9A84C] text-[#e0e0e0] font-semibold px-4 py-2 rounded-lg text-sm transition-colors"
          >
            Importar PDF
          </Link>
          <Link
            href="/admin/produtos/novo"
            className="bg-[#C9A84C] hover:bg-[#E2C87A] text-black font-semibold px-4 py-2 rounded-lg text-sm transition-colors"
          >
            + Novo Produto
          </Link>
        </div>
      </div>

      <ProductFilters products={allProducts} />
      <p role="status" className="text-sm text-[#b8b0a5] mb-4">{products.length} produto(s) encontrado(s)</p>
      {products.length === 0 ? (
        <div className="text-center py-20 bg-[#141414] border border-[#2a2a2a] rounded-xl">
          <p className="text-[#6b7280] mb-4">Nenhum produto encontrado. Ajuste ou limpe os filtros.</p>
          <Link
            href="/admin/produtos/novo"
            className="text-[#C9A84C] hover:underline text-sm"
          >
            Criar primeiro produto →
          </Link>
        </div>
      ) : (
        <div className="bg-[#141414] border border-[#2a2a2a] rounded-xl overflow-hidden">
          <div className="overflow-x-auto"><table className="w-full min-w-[560px]">
            <thead>
              <tr className="border-b border-[#2a2a2a]">
                <th className="text-left text-xs text-[#6b7280] uppercase tracking-wider px-5 py-3">
                  Produto
                </th>
                <th className="text-left text-xs text-[#6b7280] uppercase tracking-wider px-5 py-3 hidden md:table-cell">
                  Categoria
                </th>
                <th className="text-left text-xs text-[#6b7280] uppercase tracking-wider px-5 py-3">
                  Preço
                </th>
                <th className="text-left text-xs text-[#6b7280] uppercase tracking-wider px-5 py-3 hidden sm:table-cell">
                  Status
                </th>
                <th className="px-5 py-3" />
              </tr>
            </thead>
            <tbody>
              {visible.map(p => (
                <tr
                  key={p.id}
                  className="border-b border-[#2a2a2a] last:border-0 hover:bg-[#1a1a1a] transition-colors"
                >
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      <div className="relative w-10 h-10 rounded-lg overflow-hidden bg-[#2a2a2a] flex-shrink-0">
                        {p.images?.[0] ? (
                          <Image
                            src={p.images[0]}
                            alt={p.name}
                            fill
                            className="object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-[#6b7280] text-xs">
                            —
                          </div>
                        )}
                      </div>
                      <span className="text-white text-sm font-medium line-clamp-1">
                        {p.name}
                      </span>
                    </div>
                  </td>
                  <td className="px-5 py-3 hidden md:table-cell">
                    <span className="text-[#6b7280] text-sm">
                      {p.category?.name ?? '—'}
                    </span>
                  </td>
                  <td className="px-5 py-3">
                    <span className="text-[#C9A84C] font-semibold text-sm">
                      R${p.price.toFixed(2).replace('.', ',')}
                    </span>
                  </td>
                  <td className="px-5 py-3 hidden sm:table-cell">
                    <span
                      className={`text-xs font-medium px-2.5 py-1 rounded-full ${
                        p.active
                          ? 'bg-green-500/15 text-green-400'
                          : 'bg-[#2a2a2a] text-[#6b7280]'
                      }`}
                    >
                      {p.active ? 'Ativo' : 'Inativo'}
                    </span>
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-2 justify-end">
                      <Link
                        href={`/admin/produtos/${p.id}?retorno=${encodeURIComponent(returnHref)}`}
                        className="text-xs text-[#6b7280] hover:text-[#C9A84C] transition-colors"
                      >
                        Editar
                      </Link>
                      <DeleteProductButton id={p.id} name={p.name} />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table></div>
        </div>
      )}
      {products.length > 0 && <nav aria-label="Paginacao de produtos" className="mt-5 flex flex-wrap items-center justify-between gap-3 text-sm text-[#b8b0a5]">
        <span>{(page - 1) * 25 + 1}–{Math.min(page * 25, products.length)} de {products.length} produtos</span>
        <div className="flex items-center gap-3">
          <button disabled={page <= 1} onClick={() => setProductFilter(params, 'pagina', String(page - 1))} className="rounded-lg border border-[#333] px-3 py-2 disabled:opacity-40">Anterior</button>
          <span>Página {page} de {pageCount}</span>
          <button disabled={page >= pageCount} onClick={() => setProductFilter(params, 'pagina', String(page + 1))} className="rounded-lg border border-[#333] px-3 py-2 disabled:opacity-40">Próxima</button>
        </div>
      </nav>}
    </div>
  )
}
