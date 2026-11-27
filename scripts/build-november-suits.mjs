import { readFile, writeFile } from 'node:fs/promises'
const root = '.local/suit-replacement-2026-11'
const ocr = JSON.parse((await readFile(`${root}/ocr.json`, 'utf8')).replace(/^\uFEFF/, ''))
const existing = JSON.parse(await readFile(`${root}/current-products.json`, 'utf8'))
const codes = {
  microfibra: `6029 5557 4865 5779 5782 6020 6215 6187 3894 5875 5273 5872 5661 3655 5878 calcario 3589 4365 3761 3658 3580 2514 5554 5119 4371 4291 4798 4568 3577 3686 4430 3300 5548 1330 4786 4273 4804 4517 3604 4018 3677 3306 4421 3437 5219 5222 5258 5270 5261 5228 6132 6190 3776 5125 4383 3773 5122 5404 5745 5605 5649 5590 5551 5542 5652 6032 5667 5602 3607 3897 4856 5463 3253 5255 4868 004460 3253 5664 4285 5755 5401 5539 5398 5884 2870 5655 6026 5748 5788 5599 5935 4859 4520 3431 4514 4574 4506 4494 4862 5764`,
  poliviscose: `5950 5441 5685 4707 4442 5822 5019 5703 4966 4960 4544 4532 4538 4547 4535 4218 005706 4969 4221 5457 5451 5700 5016 4998 500 5697 4212 5454 5834 5828 4710 5013 4261 5438 5444 4972 5447 4963 4713 4699 995 002888 4850 780101 3464 3946 3827 4201 4853 152011 3949 3943 4207 786 3934 4844 3928 000011 4847 1818 3937 1821 2237 3872 3714 3702 3708 3699 3869 3875 5897`,
  elastomultiester: `3417 3414 3411 3408 4356 4164 4362 4353 4161 4359 4350 4158 4155 4347 4344 4155 4152`,
  'linha-a-identificar': '1174 1171 1180 1177',
  trajes: '4765 4749 5486 5470 4753 4761 4773 4769 5474 4757 5482',
}
const names = {
  'microfibra/6029': 'Padrão Detalhado - Azul 6029',
  'microfibra/5557': 'Padrão Detalhado - Classic 5557',
  'microfibra/4865': 'Padrão Detalhado - Marinho 4865',
  'microfibra/5779': 'Padrão Detalhado - Marrom 5779',
  'microfibra/5782': 'Padrão Detalhado - Cinza 5782',
  'microfibra/6020': 'Padrão Detalhado - Cinza 6020',
  'microfibra/6215': 'Viena Liso - Cinza 6215',
  'microfibra/6187': 'Viena Liso - Cinza 6187',
  'microfibra/3894': 'Premium Firenze Check - Aço 3894',
  'microfibra/5875': 'Premium Detalhado - Blue Ink 5875',
  'microfibra/5872': 'Premium Detalhado - Magneto 5872',
  'microfibra/3655': 'Stretch Liso - Branco 3655',
  'microfibra/5878': 'Premium Detalhado - Grey 5878',
  'microfibra/calcario': 'Premium Detalhado - Calcário',
  'microfibra/3761': 'Stretch Liso - Asphalt 3761',
  'microfibra/3658': 'Stretch Liso - Asphalt 3658',
  'microfibra/3580': 'Stretch Liso - Asphalt 3580',
  'microfibra/2514': 'Stretch Liso - Asphalt 2514',
  'microfibra/5554': 'Padrão Liso - Preto 5554',
  'microfibra/5119': 'Stretch Liso - Black Jet 5119',
  'microfibra/4291': 'Padrão Liso - Prata 4291',
  'microfibra/4798': 'Padrão Liso - Prata 4798',
  'microfibra/4568': 'Padrão Liso - Homus 4568',
  'microfibra/3577': 'Padrão Liso - Branco 3577',
  'microfibra/3686': 'Padrão Liso - Caqui 3686',
  'microfibra/4430': 'Padrão Liso - Homus 4430',
  'microfibra/3300': 'Padrão Liso - Areia 3300',
  'microfibra/5548': 'Padrão Liso - Areia 5548',
  'microfibra/1330': 'Padrão Liso - Verde Sálvia Lote 1330',
  'microfibra/4421': 'Padrão Liso - Navy 4421',
  'microfibra/5228': 'Firenze Check - Preto 5228',
  'microfibra/6132': 'Premium Viena Liso - Cinza 6132',
  'microfibra/6190': 'Modelo 6190',
  'microfibra/5404': 'Modelo 5404',
  'microfibra/5605': 'Padrão Liso - Granito 5605',
  'microfibra/5551': 'Padrão Liso - Cinza 5551',
  'microfibra/6032': 'Padrão Liso - Preto 6032',
  'microfibra/5667': 'Padrão Liso - Preto Texturizado 5667',
  'microfibra/5602': 'Padrão Liso - Preto 5602',
  'microfibra/3253': 'Padrão Liso - Preto 3253',
  'microfibra/004460': 'Padrão Detalhado - Chumbo 004460',
  'microfibra/5664': 'Padrão Detalhado - Cinza 5664',
  'microfibra/4285': 'Padrão Detalhado - Branco 4285',
  'microfibra/2870': 'Padrão Liso - Preto 2870',
  'microfibra/5655': 'Padrão Detalhado - Preto 5655',
  'microfibra/6026': 'Padrão Liso - Militar 6026',
  'microfibra/5788': 'Padrão Liso - Midnight 5788',
  'microfibra/5935': 'Padrão Liso - Marinho 5935',
  'microfibra/4859': 'Padrão Liso - Cinza 4859',
  'microfibra/4494': 'Padrão Liso - Ice Lote 4494',
  'poliviscose/5950': 'Antuérpia Prime Fosco - Preto 5950',
  'poliviscose/5441': 'Antuérpia Prime London Noble - Azul 5441',
  'poliviscose/5685': 'Antuérpia Prime Fosco - Grap Leap 5685',
  'poliviscose/5822': 'Antuérpia Prime Fosco - Astral 5822',
  'poliviscose/5019': 'Stretch Antuérpia Prime Mescla - Marsala 5019',
  'poliviscose/5703': 'Stretch Antuérpia Prime Mescla - Zinc 5703',
  'poliviscose/4966': 'Stretch Antuérpia Prime Fosco - Cinza 4966',
  'poliviscose/4544': 'Stretch Antuérpia Prime Fosco - Marsala 4544',
  'poliviscose/005706': 'Stretch Antuérpia Prime Fosco - Cognac 005706',
  'poliviscose/4969': 'Stretch Antuérpia Prime Fosco - Azul Noite 4969',
  'poliviscose/5457': 'Stretch Antuérpia Prime Fosco - Choco 5457',
  'poliviscose/5700': 'Stretch Antuérpia Prime Fosco - Cinza 5700',
  'poliviscose/5016': 'Antuérpia Prime London Noble - Azul 5016',
  'poliviscose/4998': 'Stretch Antuérpia Prime Detalhado - Preto 4998',
  'poliviscose/500': 'Stretch Antuérpia Prime Detalhado - Magneto 500',
  'poliviscose/5697': 'Stretch Antuérpia Prime Detalhado - Cinza 5697',
  'poliviscose/5834': 'Antuérpia Prime Fosco - Kraft 5834',
  'poliviscose/5828': 'Antuérpia Prime Fosco - Grap Leap 5828',
  'poliviscose/5438': 'Antuérpia Prime Fosco - Preto 5438',
  'poliviscose/5444': 'Antuérpia Prime Encerado - Azul 5444',
  'poliviscose/5447': 'Antuérpia Prime Encerado - Gray 5447',
  'poliviscose/3949': 'Antuérpia Semi Encerado - Preto 3949',
  'poliviscose/3943': 'Antuérpia Fosco - Cinza 3943',
  'poliviscose/786': 'Antuérpia Fosco - Kraft 786',
  'poliviscose/000011': 'Antuérpia Encerado - Preto 000011',
  'poliviscose/1821': 'Antuérpia Xadrez - Chumbo 1821',
  'poliviscose/5897': 'Stretch Liso - Preto 5897',
  'linha-a-identificar/1174': 'Tech Malha Stretch Antuérpia Liso - Homus 1174',
  'linha-a-identificar/1171': 'Tech Malha Stretch Antuérpia Liso - Army Green 1171',
  'linha-a-identificar/1180': 'Tech Malha Stretch Antuérpia Liso - Midnight 1180',
  'linha-a-identificar/1177': 'Tech Malha Stretch Antuérpia Liso - Cinza Mescla 1177',
  'trajes/4765': 'Poliviscose Stretch Antuérpia Prime Regulagem Mescla - Urban 4765',
  'trajes/4749': 'Poliviscose Stretch Antuérpia Prime Regulagem Fosco - Cinza 4749',
  'trajes/5486': 'Microfibra Antuérpia Prime Liso - Cinza 5486',
  'trajes/5470': 'Microfibra Antuérpia Prime Liso - Preto Lote 5470',
  'trajes/4753': 'Poliviscose Stretch Antuérpia Prime Fosco - Preto 4753',
  'trajes/4761': 'Poliviscose Stretch Antuérpia Prime Regulagem Mescla - Zinc 4761',
  'trajes/4773': 'Poliviscose Stretch Antuérpia Prime Regulagem Fosco - Bege 4773',
  'trajes/4769': 'Poliviscose Stretch Antuérpia Prime Regulagem Fosco - Moc 4769',
  'trajes/5474': 'Microfibra Antuérpia Prime Liso - Modelo 5474',
  'trajes/4757': 'Poliviscose Stretch Antuérpia Regulagem Fosco - Marinho 4757',
  'trajes/5482': 'Microfibra Antuérpia Prime Liso - Marlin 5482',
}
const overrideFile = `${root}/size-overrides.json`
let overrides = {}
try { overrides = JSON.parse(await readFile(overrideFile, 'utf8')) } catch (error) { if (error.code !== 'ENOENT') throw error }
const plan = [], issues = []
for (const [slug, list] of Object.entries(codes)) {
  const pages = ocr.filter(p => p.slug === slug)
  const codeList = list.split(' ')
  if (codeList.length !== pages.length) throw new Error(`Páginas divergentes: ${slug}`)
  for (const [index, code] of codeList.entries()) {
    const page = index + 1, key = `${slug}/${page}`
    const p = pages.find(p => p.page === page)
    const old = existing.find(p => p.name.endsWith(` ${code}`) && p.name.startsWith(`Terno ${slug === 'microfibra' ? 'Microfibra' : slug === 'poliviscose' ? 'Poliviscose' : 'Elastomultiéster'}`))
    const type = slug === 'linha-a-identificar' ? 'Heritage Intreccio' : slug === 'elastomultiester' ? 'Elastomultiéster' : slug === 'poliviscose' ? 'Poliviscose' : 'Microfibra'
    let name = names[`${slug}/${code}`]
    if (name) name = slug === 'trajes' ? `Traje ${name}` : `Terno ${type} ${name}`
    else name = old?.name
    if (!name) throw new Error(`Nome não mapeado: ${key} / ${code}`)
    const model = slug === 'trajes' ? (name.includes('Microfibra') ? 'Traje Microfibra' : 'Traje Poliviscose') : type
    const price = model === 'Traje Microfibra' ? 600 : model === 'Traje Poliviscose' ? 750 : type === 'Microfibra' ? 500 : type === 'Poliviscose' ? 589.90 : type === 'Heritage Intreccio' ? 649.99 : 719.90
    const numeric = p.lines.filter(line => /^[\d\s/,aoAO.\-]+$/.test(line) && /\b(?:4[2468]|5[02468]|6[0246])\b/.test(line))
    const raw = overrides[key] ?? numeric.join('/')
    const parts = raw.toLowerCase().replace(/\s*ao\s*/g, ' ao ').replace(/[\s,\-]+/g, '/').replace(/\/ao\//g, ' ao ').replace(/\/{2,}/g, '/').replace(/^\/|\/$/g, '').split('/')
    const sizes = []
    let invalid = !raw
    for (const part of parts) {
      const m = part.match(/^(\d{2})(?: ao (\d{2}))?$/)
      if (!m || +m[1] < 42 || +m[1] > 66 || +m[1] % 2 || (m[2] && (+m[2] > 66 || +m[2] % 2 || +m[2] < +m[1]))) { invalid = true; continue }
      for (let size = +m[1]; size <= +(m[2] || m[1]); size += 2) sizes.push(size)
    }
    if (invalid) issues.push({ key, name, raw })
    const item = plan.find(p => p.name === name) || { name, model, price, sizes: [], images: [], sourcePages: [] }
    item.sizes.push(...sizes)
    item.images.push(`${root}/clean/${slug}/${String(page).padStart(3, '0')}.jpg`)
    item.sourcePages.push({ slug, page })
    if (!plan.includes(item)) plan.push(item)
  }
}
for (const p of plan) {
  p.sizes = [...new Set(p.sizes)].sort((a,b) => a-b)
  p.description = `Tamanhos disponíveis: ${p.sizes.join('/')} | Modelo: ${p.model}`
}
await writeFile(`${root}/plan.json`, JSON.stringify(plan, null, 2))
await writeFile(`${root}/size-issues.json`, JSON.stringify(issues, null, 2))
console.log(`${plan.length} produtos; ${ocr.length} fotos; ${issues.length} grades para revisão.`)
console.log(JSON.stringify(issues))
