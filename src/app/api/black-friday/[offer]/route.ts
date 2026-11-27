import { flashOffers, flashStatus, blackFriday, campaignActive, reais } from '@/lib/black-friday'
import { catalogCampaignTie } from '@/lib/black-friday-catalog'
import { createClient } from '@/lib/supabase-server'
import { buildWhatsAppOfferURL } from '@/lib/whatsapp'

export async function GET(request: Request, { params }: { params: Promise<{ offer: string }> }) {
  const { offer } = await params
  if (offer === 'individual') {
    const id = new URL(request.url).searchParams.get('produto') ?? ''
    const tie = catalogCampaignTie(id)
    if (!tie || !campaignActive(Date.now())) return redirect(new URL('/#ofertas-black-friday-ties', request.url))
    const supabase = await createClient()
    const { data: product } = await supabase.from('products')
      .select('name,category:categories!inner(slug)').eq('id', id).eq('active', true).eq('category.slug', 'gravatas').maybeSingle()
    if (!product || !campaignActive(Date.now())) return redirect(new URL('/#ofertas-black-friday-ties', request.url))
    const detail = tie.name + ' por ' + reais(tie.price) + '. Promoções não cumulativas.\n' +
      new URL('/produto/' + id, request.url).href
    return redirect(buildWhatsAppOfferURL(blackFriday.date, product.name, detail))
  }
  const deal = flashOffers.find(item => item.window?.id === offer)
  if (!deal?.window) return new Response('Oferta desconhecida.', { status: 404 })

  const url = flashStatus(deal.window, Date.now()) === 'active'
    ? buildWhatsAppOfferURL(blackFriday.date, deal.name, deal.detail + ' Promoções não cumulativas.')
    : new URL('/#ofertas-black-friday-gifts', request.url)
  return redirect(url)
}

function redirect(url: string | URL) {
  return new Response(null, { status: 302, headers: { Location: String(url), 'Cache-Control': 'no-store' } })
}
