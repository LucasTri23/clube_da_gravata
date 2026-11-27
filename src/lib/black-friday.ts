export const blackFriday = {
  enabled: true,
  startsAt: '2026-11-27T00:00:00-03:00',
  endsAt: '2026-11-28T00:00:00-03:00',
  date: '27/11/2026',
  edition: '27 de novembro | Edição exclusiva',
  intervalMs: 5000,
  offerSection: 'ofertas-black-friday',
  maxDiscount: 30,
  tieDiscount: 30,
  suitDiscounts: [15, 20],
  giftThreshold: 200,
  singleShirt: 155,
  shirtGiftsValue: 50,
  shirtPair: { original: 310, promotional: 249.90 },
  ties: [
    { id: 'lisa', name: 'Gravata Lisa', original: 22.90, price: 17.90, eligible: true },
    { id: 'com-lenco', name: 'Gravata Com Lenço', original: 40, price: 29.90, eligible: true },
    { id: 'premium-seda', name: 'Gravata Premium Seda', original: 44.90, price: 32.90, eligible: true },
    { id: 'tradicional-7-5cm', name: 'Gravata Tradicional 7,5 cm', original: 33.90, price: 29.90, eligible: false },
    { id: 'seda', name: 'Gravata Seda', original: 44.90, price: 32.90, eligible: true },
    { id: 'kashmir-floral', name: 'Gravata Kashmir/Floral', original: 29.99, price: 22.90, eligible: true },
    { id: 'xadrez-detalhado', name: 'Gravata Xadrez Detalhada', original: 29.99, price: 22.90, eligible: true },
    { id: 'com-abotoadura', name: 'Gravata Com Abotoadura', original: 70, price: 49.90, eligible: true },
  ],
  shirtCombos: [
    ['Camisa + Gravata Lisa', 139.90],
    ['Camisa + Gravata Com Lenço', 149.90],
    ['Camisa + Premium Seda', 159.90],
    ['Camisa + Gravata Seda', 159.90],
    ['Camisa + Gravata Com Abotoadura', 179.90],
  ],
  suits: [
    { name: 'Indiano', original: 489.90, price: 429.90, combo: 549.90 },
    { name: 'Microfibra', original: 500, price: 449.90, combo: 559.90 },
    { name: 'Poliviscose', original: 590, price: 529.90, combo: 649.90 },
    { name: 'Heritage Intreccio', original: 669.90, price: 599.90, combo: 729.90 },
    { name: 'Elastomuliéster', original: 719.90, price: 649.90, combo: 779.90 },
  ],
  photos: {
    opening: ['/black-friday/abertura.webp'],
    ties: ['/black-friday/gravata.webp', '/black-friday/kit-vinho.webp', '/black-friday/xadrez.webp', '/black-friday/prendedor.webp'],
    shirts: ['/black-friday/camisa-branca.webp', '/black-friday/camisa-azul.webp', '/black-friday/camisa-preta.webp'],
    suits: ['/black-friday/terno.webp', '/black-friday/microfibra.webp', '/black-friday/indiano.webp'],
    combo: ['/black-friday/indiano.webp', '/black-friday/camisa-branca.webp', '/black-friday/gravata.webp', '/black-friday/prendedor.webp'],
    gifts: ['/black-friday/kit-dourado.webp', '/black-friday/gravata.webp'],
  },
} as const

export const campaignStart = Date.parse(blackFriday.startsAt)
export const campaignEnd = Date.parse(blackFriday.endsAt)
export const campaignActive = (now: number) =>
  blackFriday.enabled && now >= campaignStart && now < campaignEnd

export function qualifiesForTraditionalTieGift(regularTotal: number, now: number) {
  return campaignActive(now) && Math.round(regularTotal * 100) > blackFriday.giftThreshold * 100
}

export const reais = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format
type TiePromotion = 'discount' | 'holder'
type Offer = { name: string; detail: string; window?: { id: string; start: number; end: number }; selection?: TiePromotion | 'suits'; original?: number; price?: number }

const c = blackFriday
export const eligibleTies = c.ties.filter(tie => tie.eligible)
export const percentOff = (original: number, price: number) => Math.round(100 * (original - price) / original)
export const discountedUnit = (original: number, discount: number) =>
  Math.round(Math.round(original * 100) * (100 - discount) / 100) / 100
export const comboOriginal = (suit: { original: number }) => suit.original + c.singleShirt + c.shirtGiftsValue
export function quoteSelectedTies(promotion: TiePromotion, quantities: Partial<Record<string, number>>, now: number) {
  const quote = selectedLines(promotion === 'holder' ? c.ties : eligibleTies, quantities, now)
  if (!quote || (promotion === 'holder' ? quote.count !== 2 : quote.count < 3)) return null
  const discount = promotion === 'discount' ? c.tieDiscount : 0
  return { selected: quote.selected, total: selectionTotal(quote.selected, discount) }
}

export const selectableSuits = c.suits.map(suit => ({ ...suit, id: suit.name }))
export function quoteSelectedSuits(quantities: Partial<Record<string, number>>, now: number) {
  const quote = selectedLines(selectableSuits, quantities, now)
  if (!quote || quote.count < 2) return null
  const discount = quote.count === 2 ? c.suitDiscounts[0] : c.suitDiscounts[1]
  return { selected: quote.selected, total: selectionTotal(quote.selected, discount) }
}

function selectionTotal(lines: { original: number; quantity: number }[], discount: number) {
  return lines.reduce((sum, item) => sum + Math.round(discountedUnit(item.original, discount) * 100) * item.quantity, 0) / 100
}

function selectedLines(
  products: readonly { id: string; name: string; original: number }[],
  quantities: Partial<Record<string, number>>,
  now: number,
) {
  if (!campaignActive(now)) return null
  const selection = Object.entries(quantities).filter(([, quantity]) => quantity !== 0)
  if (selection.some(([id, quantity]) => !products.some(product => product.id === id) ||
      !quantity || !Number.isSafeInteger(quantity) || quantity < 0 || quantity > 99)) return null
  const selected = products.map(product => ({ ...product, quantity: quantities[product.id] ?? 0 }))
    .filter(product => product.quantity > 0)
  return {
    selected,
    count: selected.reduce((sum, line) => sum + line.quantity, 0),
  }
}
export const flashDeals = [
  { id: 'gravatas-lisas', name: '3 gravatas lisas', original: c.ties[0].original * 3, price: 39.90, start: 9, end: 11 },
  { id: 'camisa-social', name: 'Camisa social', original: c.singleShirt, price: 119.90, start: 13, end: 15 },
  { id: 'terno-indiano', name: 'Terno Indiano', original: c.suits[0].original, price: 399.90, start: 18, end: 20, madeToOrder: true },
]
export const hourLabel = (hour: number) => String(hour).padStart(2, '0') + 'h'
export function flashStatus(window: { start: number; end: number }, now: number) {
  const start = campaignStart + window.start * 3_600_000
  const end = campaignStart + window.end * 3_600_000
  if (now < start) return 'upcoming'
  return campaignActive(now) && now < end ? 'active' : 'ended'
}

const priced = (name: string, price: number): Offer => ({ name, detail: reais(price) })
const comparePrice = (name: string, original: number, price: number): Offer => ({
  name, original, price, detail: 'De ' + reais(original) + ' por ' + reais(price) + '.',
})
const tieConditions: Offer[] = [
  { name: c.tieDiscount + '% OFF na compra de 3 ou mais gravatas selecionadas', detail: 'Sobre os preços originais. Combine modelos diferentes. Exceto Tradicional 7,5 cm.', selection: 'discount' },
  { name: '2 gravatas + prendedor de presente', detail: 'Compre pelo preço normal. Todos os oito modelos participam.', selection: 'holder' },
]
const shirtPair = {
  name: '2 camisas sociais',
  detail: 'De ' + reais(c.shirtPair.original) + ' por ' + reais(c.shirtPair.promotional) +
    '. Economize ' + reais(c.shirtPair.original - c.shirtPair.promotional) + '.',
}
const shirtGift = {
  name: '1 camisa social por ' + reais(c.singleShirt),
  detail: 'Ganhe uma gravata com lenço e um prendedor, no valor de ' + reais(c.shirtGiftsValue) + '.',
}
const suitConditions: Offer[] = [{
  name: 'Desconto progressivo em ternos',
  detail: 'Compre 2 e ganhe ' + c.suitDiscounts[0] + '% OFF. Compre 3 ou mais e ganhe ' + c.suitDiscounts[1] + '% OFF. Descontos sobre os preços originais. Produtos sob encomenda.',
  selection: 'suits',
}]
export const tieGift = {
  name: 'Gravata de presente',
  detail: 'Nas compras acima de ' + reais(c.giftThreshold) + ' pelos preços normais, ganhe uma gravata com lenço no valor de ' + reais(c.ties[1].original) + '.',
}
export const flashOffers: Offer[] = flashDeals.map(deal => ({
  ...comparePrice('Relâmpago · ' + deal.name, deal.original, deal.price),
  detail: comparePrice(deal.name, deal.original, deal.price).detail +
    ' Economize ' + reais(deal.original - deal.price) + '. Somente das ' + hourLabel(deal.start) + ' às ' + hourLabel(deal.end) + ' (Brasília).' +
    (deal.madeToOrder ? ' Produto sob encomenda. Consulte o prazo de entrega.' : ''),
  window: deal,
}))

type Slide = {
  id: keyof typeof c.photos
  category: string
  title: string
  kicker?: string
  highlight: string
  price?: number
  originalPrice?: number
  summary: string
  note?: string
  button: string
  featuredOffers?: Offer[]
  offers?: Offer[]
}

export const slides: Slide[] = [
  {
    id: 'opening', category: 'Abertura', kicker: c.edition, title: 'Big Promo\nBlack Friday',
    highlight: 'Até ' + c.maxDiscount + '% OFF',
    summary: 'Sua elegância merece uma oportunidade única.',
    note: 'Ternos, camisas, gravatas, combos exclusivos e presentes especiais.',
    button: 'Explorar ofertas',
  },
  {
    id: 'ties', category: 'Gravatas e acessórios', title: 'Elegância em cada detalhe',
    highlight: 'Gravatas a partir de', price: c.ties[0].price,
    summary: 'Na compra de 3 ou mais gravatas selecionadas, ganhe ' + c.tieDiscount + '% OFF sobre os preços originais.',
    note: 'Compre 2 gravatas pelo preço normal e ganhe um prendedor.',
    button: 'Escolher minhas gravatas',
    featuredOffers: c.ties.slice(0, 4).map(({ name, price }) => priced(name, price)),
    offers: [...c.ties.map(({ name, original, price }) => comparePrice(name, original, price)), ...tieConditions],
  },
  {
    id: 'shirts', category: 'Camisas sociais', title: 'Renove seu estilo',
    highlight: '2 camisas sociais', price: c.shirtPair.promotional, originalPrice: c.shirtPair.original,
    summary: 'Economize ' + reais(c.shirtPair.original - c.shirtPair.promotional) + '.',
    note: 'Combos de camisa e gravata a partir de ' + reais(c.shirtCombos[0][1]) + '.',
    button: 'Aproveitar oferta',
    offers: [shirtPair, shirtGift, ...c.shirtCombos.map(([name, price]) => priced(name, price))],
  },
  {
    id: 'suits', category: 'Ternos', title: 'Vista-se para grandes momentos',
    highlight: 'Ternos a partir de', price: c.suits[0].price,
    summary: suitConditions[0].detail,
    button: 'Encontrar meu terno',
    featuredOffers: c.suits.map(({ name, price }) => priced(name, price)),
    offers: [...c.suits.map(({ name, original, price }) => ({
      ...comparePrice('Terno ' + name, original, price), detail: comparePrice(name, original, price).detail + ' Produto sob encomenda. Consulte o prazo de entrega.',
    })), ...suitConditions],
  },
  {
    id: 'combo', category: 'Big Combo', title: 'Big Combo\nBlack Friday',
    highlight: 'A partir de', price: c.suits[0].combo,
    summary: 'Seu visual completo por um preço surpreendente.',
    note: 'Terno + camisa social + gravata com lenço + prendedor',
    button: 'Montar meu combo',
    featuredOffers: c.suits.map(({ name, combo }) => priced(name, combo)),
    offers: c.suits.map(suit => ({
      ...comparePrice('Big Combo ' + suit.name, comboOriginal(suit), suit.combo),
      detail: comparePrice(suit.name, comboOriginal(suit), suit.combo).detail + ' Terno, camisa social, gravata com lenço e prendedor. Consulte o prazo da encomenda.',
    })),
  },
  {
    id: 'gifts', category: 'Brindes e ofertas relâmpago', title: 'Comprou, ganhou!',
    highlight: tieGift.name, summary: tieGift.detail,
    note: 'Ofertas relâmpago às ' + flashDeals.map(deal => hourLabel(deal.start)).join(', ') + '. Acompanhe nossos Stories.',
    button: 'Conferir promoções', offers: [tieGift, ...flashOffers],
  },
]

export const promoMessages = [
  'BIG PROMO BLACK FRIDAY — Só nesta sexta-feira!',
  'Gravatas a partir de ' + reais(c.ties[0].price) + '.',
  'Combos de camisa a partir de ' + reais(c.shirtCombos[0][1]) + ' · Duas camisas por ' + reais(c.shirtPair.promotional) + '.',
  'Ternos a partir de ' + reais(c.suits[0].price) + '.',
  'Combos completos a partir de ' + reais(c.suits[0].combo) + '.',
  'Aproveite nossas ofertas e brindes exclusivos.',
]

export const regulation = 'Ofertas válidas exclusivamente em ' + c.date +
  ', somente para produtos adultos elegíveis e sujeitas à disponibilidade de modelos, cores e tamanhos. ' +
  'Promoções não cumulativas. Consulte as condições de pagamento e os prazos de entrega dos produtos sob encomenda.'
