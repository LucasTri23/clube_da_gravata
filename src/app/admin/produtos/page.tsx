import { Suspense } from 'react'
import { createClient } from '@/lib/supabase-server'
import type { Product } from '@/types'
import ProductList from '@/components/admin/ProductList'
import PageLoading from '@/components/layout/PageLoading'

export default async function AdminProdutosPage() {
  const supabase = await createClient()
  const products: Product[] = []
  for (let offset = 0; ; offset += 1000) {
    const { data, error } = await supabase.from('products')
      .select('*, category:categories(id,name,slug,order_index)')
      .order('created_at', { ascending: false }).order('id')
      .range(offset, offset + 999)
    if (error) return <div role="alert" className="rounded-xl border border-red-900 p-6 text-red-300">Não foi possível carregar os produtos. Recarregue a página para tentar novamente.</div>
    products.push(...(data as Product[]))
    if (data.length < 1000) break
  }
  return <Suspense fallback={<PageLoading />}><ProductList products={products} /></Suspense>
}
