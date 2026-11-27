import { blackFriday as c, flashDeals, percentOff, hourLabel, reais } from './campanha.ts'

const money = amount => reais(amount).replace(/\u00a0/g, ' ')
const saving = (original, price) => 'Economize ' + money(original - price)
const tieRows = c.ties.map(t => [t.name, money(t.price), money(t.original)])
const suitRows = c.suits.map(t => [t.name, money(t.price), money(t.original)])
const comboRows = c.suits.map(t => [t.name, money(t.combo)])
const comboContents = 'Terno + camisa social + gravata com lenço tradicional + prendedor.'
const catalogPhoto = (id, n = 1) => 'catalogo-' + id + '-' + n + '.webp'
const lisa = [1,2,3].map(n => catalogPhoto('lisa',n))
const model = n => 'modelo-' + n + '.webp'
const ties = [catalogPhoto('lisa'),catalogPhoto('com-lenco'),catalogPhoto('xadrez-detalhado')]
const flash = (index, photos) => {
  const d = flashDeals[index]
  return {
    style: 'flash', kicker: 'Oferta relâmpago', title: d.name, lead: 'Por apenas',
    big: money(d.price), before: money(d.original), accent: saving(d.original, d.price) + (index === 0 ? ' · ≈ ' + percentOff(d.original,d.price) + '% OFF' : ''),
    notes: ['Somente das ' + hourLabel(d.start) + ' às ' + hourLabel(d.end) + '.', ...(d.madeToOrder ? ['Produto sob encomenda.'] : [])],
    photos, sticker: index < 2,
  }
}

export const stories = [
  { file:'01-abertura', time:'07h30', style:'cover', kicker:'27 de novembro', title:'Big Promo\nBlack Friday', big:'É hoje!', notes:['Sua elegância merece uma oportunidade única.'], photos:[model(1)], animated:true },
  { file:'02-apresentacao', time:'07h30', style:'editorial', kicker:'Big Promo Black Friday', title:'A Black Friday mais elegante do ano', big:'Até ' + c.maxDiscount + '% OFF', notes:['Gravatas, camisas e ternos.','Combos exclusivos. Presentes especiais. Ofertas relâmpago.','Confira todas as ofertas no nosso site.'], photos:[model(3),model(5),'kit-vinho.webp'], sticker:true },
  { file:'03-gravatas-parte-1', time:'08h00', style:'table tie-table', kicker:'Black Friday', title:'Gravatas com preços imperdíveis', rows:tieRows.slice(0,4), photos:c.ties.slice(0,4).map(tie=>catalogPhoto(tie.id)) },
  { file:'04-gravatas-parte-2', time:'08h00', style:'table tie-table', kicker:'Black Friday', title:'Elegância em cada detalhe', rows:tieRows.slice(4,8), photos:c.ties.slice(4,8).map(tie=>tie.id==='com-abotoadura'?'kit-vinho.webp':catalogPhoto(tie.id)) },
  { file:'05-desconto-gravatas', time:'08h15', style:'discount', kicker:'Quanto mais, melhor!', title:'Leve 3 ou mais gravatas selecionadas', lead:'E ganhe', big:c.tieDiscount + '% OFF', notes:['Escolha seus modelos favoritos. Desconto sobre os preços originais.', 'Exceto Tradicional 7,5 cm.'], photos:ties },
  { file:'06-prendedor-brinde', time:'08h15', style:'gift', kicker:'Comprou, ganhou!', title:'Compre duas gravatas pelo preço normal', big:'E ganhe um prendedor', accent:'De presente!', notes:['Elegância em cada detalhe.'], photos:['prendedor.webp',catalogPhoto('lisa'),catalogPhoto('com-lenco')] },
  { file:'07-relampago-gravatas', time:'09h00', ...flash(0,lisa), animated:true },
  { file:'08-duas-camisas', time:'10h30', style:'editorial', kicker:'Renove seu estilo', title:'2 camisas sociais', before:money(c.shirtPair.original), lead:'Por apenas', big:money(c.shirtPair.promotional), accent:saving(c.shirtPair.original,c.shirtPair.promotional), notes:['Cada camisa sai por ' + money(c.shirtPair.promotional / 2) + '.'], photos:['camisa-branca.webp','camisa-azul.webp'] },
  { file:'09-camisa-brindes', time:'10h30', style:'gift', kicker:'Presente duplo', title:'Compre uma camisa social por', big:money(c.singleShirt), accent:money(c.shirtGiftsValue) + ' em presentes!', notes:['E ganhe 1 gravata com lenço tradicional + 1 prendedor.'], photos:['camisa-branca.webp',catalogPhoto('com-lenco'),'prendedor.webp'] },
  { file:'10-combos-camisas', time:'10h30', style:'table', kicker:'Combine estilo e economia', title:'Combos Black Friday', rows:c.shirtCombos.filter((_, index)=>index!==3).map(([name, price], index)=>[index===2?'Camisa + Premium Seda ou Seda':name,money(price)]), notes:['Escolha a combinação perfeita para você.'], photos:['camisa-azul.webp','premium-1.webp','kit-dourado.webp'] },
  { file:'11-ternos', time:'11h30', style:'table', kicker:'Vista-se para grandes momentos', title:'Ternos em promoção', rows:suitRows, notes:['Produtos sob encomenda.'], photos:[model(3),model(1)] },
  { file:'12-relampago-camisa', time:'13h00', ...flash(1,['camisa-azul.webp','camisa-branca.webp']), animated:true },
  { file:'13-desconto-ternos', time:'14h30', style:'discount', kicker:'Junte os amigos!', title:'Comprar juntos sai mais barato', rows:[['2 ternos',c.suitDiscounts[0]+'% OFF'],['3 ou mais ternos',c.suitDiscounts[1]+'% OFF']], notes:['Escolham modelos e tamanhos diferentes. Compartilhe com seus amigos!', 'Descontos sobre os preços originais.'], photos:[model(1),model(3)] },
  { file:'14-big-combo', time:'16h00', style:'combo', kicker:'A grande oferta da Black Friday', title:'Big Combo', lead:'Seu visual completo a partir de', big:money(c.suits[0].combo), notes:[comboContents], photos:[model(3),'camisa-branca.webp',catalogPhoto('com-lenco'),'prendedor.webp'], animated:true },
  { file:'15-big-combo-precos', time:'16h00', style:'table', kicker:'Big Combo Black Friday', title:'Escolha seu terno', rows:comboRows, notes:[comboContents,'Produtos sob encomenda.'], photos:[model(1)] },
  { file:'16-gravata-brinde', time:'17h00', style:'gift', kicker:'Suas compras valem um presente!', title:'Nas compras acima de', big:money(c.giftThreshold), accent:'Ganhe uma gravata com lenço de presente!', notes:['Válido para compras pelos preços normais.'], photos:[catalogPhoto('com-lenco')] },
  { file:'17-relampago-terno', time:'18h00', ...flash(2,['indiano.webp']), animated:true },
  { file:'18-reforco', time:'20h00', style:'table', kicker:'Ainda dá tempo!', title:'Big Promo\nBlack Friday', rows:[['Gravatas a partir de',money(c.ties[0].price)],['Combos de camisa e gravata a partir de',money(c.shirtCombos[0][1])],['Ternos a partir de',money(c.suits[0].price)],['Big Combo a partir de',money(c.suits[0].combo)]], notes:['Garanta seu pedido!'], photos:['indiano.webp','camisa-branca.webp','xadrez.webp'], sticker:true },
  { file:'19-ultimas-horas', time:'22h00', style:'closing', kicker:'Últimas horas!', title:'Faltam apenas', big:'2 horas', accent:'Para o fim da Black Friday', notes:['Não deixe essa oportunidade passar.'], sticker:true, animated:true },
  { file:'20-ultima-chamada', time:'23h30', style:'closing last', kicker:'Última chamada!', title:'Black Friday', big:'30 minutos', accent:'Para o fim da Black Friday', notes:['Garanta seu pedido antes da meia-noite.'], animated:true },
]

export const terms = 'Ofertas válidas em ' + c.date + '. Promoções não cumulativas. Sujeitas à disponibilidade de modelos, cores e tamanhos. Consulte condições de pagamento e entrega.'
