import sharp from 'sharp'
import { spawn } from 'node:child_process'
import { mkdir, readFile, writeFile, mkdtemp, rm, access, copyFile, readdir } from 'node:fs/promises'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { dirname, join, resolve } from 'node:path'
import { tmpdir } from 'node:os'
const { chromium } = await import(process.env.BF_PLAYWRIGHT ? pathToFileURL(process.env.BF_PLAYWRIGHT).href : 'playwright')

const sources = dirname(fileURLToPath(import.meta.url))
const root = dirname(sources)
try {
  await copyFile(join(root, '..', 'src', 'lib', 'black-friday.ts'), join(sources, 'campanha.ts'))
} catch (error) {
  if (error.code !== 'ENOENT') throw error
}
const { stories, terms } = await import('./stories.mjs')
const work = await mkdtemp(join(tmpdir(), 'clube-bf-'))
const ffmpeg = process.env.BF_FFMPEG || 'ffmpeg'
const animationList = process.argv.find(arg => arg.startsWith('--animacoes='))?.slice('--animacoes='.length).split(',')
const onlyStory = process.argv.find(arg => arg.startsWith('--story='))?.slice('--story='.length)
const outputName = story => story.file.replace(/^(\d{2})-/, '$1-' + story.time + '-')
const escape = value => String(value).replace(/[&<>"']/g, char => ({
  '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;',
})[char])
const asset = name => pathToFileURL(join(root, 'assets', name)).href
const logo = asset('marca.jpg')
const css = (await readFile(join(sources, 'estilo.css'), 'utf8')).replace('../assets/geist.woff2', asset('geist.woff2'))
const portraits = ['modelo-1.webp','modelo-3.webp','modelo-5.webp']
const files = await Promise.all(portraits.map(async file => {
  try { await access(join(root,'assets',file)); return true } catch { return false }
}))
if (files.some(present => !present) && !process.argv.includes('--usar-fotos-do-site')) {
  throw new Error('Adicione os retratos à pasta assets ou indique --usar-fotos-do-site.')
}
const portrait = (file) => {
  const index = portraits.indexOf(file)
  return index >= 0 && !files[index] ? 'abertura.webp' : file
}

const clock = `<svg viewBox="0 0 400 400" class="clock" fill="none" aria-hidden="true">
  <circle cx="200" cy="200" r="187" stroke="#D4AF37" stroke-width="1"/>
  <circle cx="200" cy="200" r="171" stroke="#F5D77A" stroke-width="6" stroke-dasharray="2 15.9"/>
  <circle cx="200" cy="200" r="147" stroke="#D4AF37" stroke-opacity=".3" stroke-width="1"/>
  <path d="M200 89V200L284 231" stroke="#F5D77A" stroke-width="5" stroke-linecap="round"/>
  <circle cx="200" cy="200" r="11" fill="#D4AF37"/>
</svg>`
const bolt = '<svg class="bolt" viewBox="0 0 100 145" fill="none" aria-hidden="true"><path d="M55 4 8 80h39l-7 62 49-85H52L55 4Z" stroke="currentColor" stroke-width="3"/></svg>'

function markup(story, layer) {
  const {
    style, sticker, title, kicker, before, lead, big, accent, rows = [], photos = [], notes = [],
  } = story
  const photoMarkup = [...new Set(photos.map(portrait))].map(file => `<img alt="" src="${asset(file)}">`).join('')
  const table = rows.length ? '<ul class="rows">' + rows.map(([name, price, original]) =>
    `<li class="row"><b>${escape(name)}</b><span>${original ? '<del>' + escape(original) + '</del>' : ''}<strong class="price">${escape(price)}</strong></span></li>`
  ).join('') + '</ul>' : ''
  return `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><title>${escape(title)}</title><style>${css}</style></head>
<body><main class="story ${style} ${sticker ? 'sticker' : ''}" data-file="${story.file}" data-layer="${layer}">
  <div class="scene"><div class="art">${photoMarkup}</div>${style.startsWith('closing') ? clock : ''}<div class="glaze"></div>${style === 'flash' ? bolt : ''}</div>
  <div class="brand"><span><img src="${logo}" alt="">Clube da Gravata</span><small>@clube_dagravata</small></div>
  <section class="copy">
    ${kicker ? '<div class="kicker">' + escape(kicker) + '</div>' : ''}
    <h1 class="${title.includes('Big Promo') ? 'wordmark' : ''}">${escape(title)}</h1>
    ${before ? '<div class="before">De <del>' + escape(before) + '</del></div>' : ''}
    ${lead ? '<div class="lead">' + escape(lead) + '</div>' : ''}
    ${big ? '<div class="big">' + escape(big) + '</div>' : ''}
    ${accent ? '<div class="accent">' + escape(accent) + '</div>' : ''}
    ${table}
    ${notes.length ? '<div class="notes">' + notes.map(note => '<p>' + escape(note) + '</p>').join('') + '</div>' : ''}
  </section>
  <footer class="terms">${escape(terms)}</footer>
</main></body></html>`
}

async function render(page, story, layer, destination) {
  const document = join(work, story.file + '-' + layer + '.html')
  await writeFile(document, markup(story, layer))
  await page.goto(pathToFileURL(document).href)
  await page.evaluate(async () => {
    await document.fonts.ready
    await Promise.all(Array.from(document.images).map(image => image.decode()))
    const copy = document.querySelector('.copy')
    for (const el of [document.querySelector('.brand'), document.querySelector('.terms'), ...copy.children]) {
      const box = el.getBoundingClientRect()
      if (box.top < 250 || box.bottom > 1620 || box.left < 70 || box.right > 1010 ||
          el.scrollWidth > el.clientWidth + 2) throw Error('Texto fora da área de segurança: ' + el.textContent)
    }
    if (copy.lastElementChild.getBoundingClientRect().bottom > copy.getBoundingClientRect().bottom + 2) {
      throw Error('Texto invade área reservada: ' + document.title)
    }
  })
  if (layer === 'full') {
    const screenshot = await page.screenshot()
    await sharp(screenshot).withIccProfile('srgb').png().toFile(destination)
  } else {
    await page.screenshot({ path: destination, omitBackground: true })
  }
}

function encode(story, layers) {
  const [base, overlay, price] = layers
  const output = join(root, 'animacoes', outputName(story) + '.mp4')
  const filter = "[0:v]zoompan=z='min(1+on*0.0002,1.042)':x='iw/2-iw/zoom/2':y='ih/2-ih/zoom/2':d=1:s=1080x1920:fps=30[bg];" +
    "[1:v]format=rgba,fade=t=in:st=0.23:d=0.65:alpha=1[title];[2:v]format=rgba,fade=t=in:st=0.93:d=0.72:alpha=1[price];" +
    "[bg][title]overlay=0:0:format=auto[mix];[mix][price]overlay=0:'if(lt(t,1.65),18*max(0,1-(t-0.93)/0.72),0)':format=auto,format=yuv420p"
  const args = ['-y','-hide_banner','-loglevel','error','-filter_complex_threads','2',
    ...[base,overlay,price].flatMap(file => ['-loop','1','-framerate','30','-i',file]),
    '-filter_complex',filter,'-t','7','-r','30','-an','-c:v','libx264','-threads','3',
    '-preset','ultrafast','-crf','19','-movflags','+faststart',output]
  return new Promise((done, reject) => {
    const process = spawn(ffmpeg, args, { stdio: ['ignore','ignore','inherit'], windowsHide: true })
    process.on('error', reject)
    process.on('exit', code => code === 0 ? done() : reject(Error('FFmpeg falhou em ' + story.file + ': ' + code)))
  })
}

const browser = await chromium.launch({ channel:'chrome', args:['--allow-file-access-from-files'] })
try {
  const page = await browser.newPage({ viewport:{width:1080,height:1920}, deviceScaleFactor:1 })
  for (const directory of ['stories','animacoes','previews']) await mkdir(join(root, directory), { recursive:true })
  const animations = []
  for (const story of stories) {
    if (onlyStory && !story.file.startsWith(onlyStory + '-')) continue
    const png = join(root,'stories',outputName(story)+'.png')
    await render(page, story, 'full', png)
    const { width, height } = await sharp(png).metadata()
    if (width !== 1080 || height !== 1920) throw Error('Dimensão incorreta: '+ story.file)
    await sharp(png).resize(360,640).jpeg({quality:88}).toFile(join(root,'previews',outputName(story)+'.jpg'))
    if (story.animated && !process.argv.includes('--somente-estaticas') &&
        (!animationList || animationList.includes(story.file.slice(0,2)))) {
      const layers = []
      for (const layer of ['base','overlay','price']) {
        const file = join(work,story.file+'-'+layer+'.png')
        await render(page,story,layer,file)
        layers.push(file)
      }
      animations.push({story,layers})
    }
    console.log('PNG', story.file)
  }
  const thumbnails = await Promise.all(stories.map(async (story, index) => ({
    input: await sharp(join(root,'previews',outputName(story)+'.jpg')).resize(216,384).toBuffer(),
    left: 16 + index % 5 * 232, top: 16 + Math.floor(index / 5) * 400,
  })))
  await sharp({create:{width:1176,height:1616,channels:3,background:'#171717'}})
    .composite(thumbnails).jpeg({quality:91}).toFile(join(root,'previews','folha-de-contato.jpg'))
  const schedule = ['# Black Friday | Clube da Gravata','', '27/11/2026 · Horário de Brasília','',
     '| Hora | Story | Formatos |','| --- | --- | --- |',
     ...stories.map(s => `| ${s.time} | ${outputName(s)} | PNG${s.animated ? ' e MP4' : ''} |`),
     '', '## Adesivos sugeridos','',
     'Link para o site nos Stories 02 e 18. Contagem regressiva nos Stories 07, 12 e 19.',
     'Nos Stories 07 e 12, use o fim da oferta como destino do contador. No Story 19, use 00h de 28/11.',
     '', 'As animações têm 7 segundos, 30 fps, 1080 × 1920 e são silenciosas.',
     '', ...(files.some(value => !value) ? ['Abertura e retratos usam provisoriamente a foto original do site.'] : []),
  ].join('\n')
  await writeFile(join(root,'cronograma.md'),schedule)
  const { blackFriday, flashDeals, discountedUnit } = await import('./campanha.ts')
  const { photos, ...commercial } = blackFriday
  await writeFile(join(root, 'promocoes.json'), JSON.stringify({
    ...commercial, fotosSite: photos, flashDeals,
    progressivoGravatas: blackFriday.ties.filter(tie=>tie.eligible).map(tie=>({ id:tie.id, unitario:discountedUnit(tie.original,blackFriday.tieDiscount) })),
    progressivoTernos: blackFriday.suits.map(suit=>({ modelo:suit.name, unitarios:blackFriday.suitDiscounts.map(percent=>discountedUnit(suit.original,percent)) })),
  }, null, 2) + '\n')
  if (!process.argv.includes('--somente-estaticas')) {
    while (animations.length) {
      await Promise.all(animations.splice(0,2).map(async ({ story, layers }) => {
        await encode(story,layers)
        console.log('MP4', story.file)
      }))
    }
  }
  for (const [folder, extension, expected] of [
    ['stories', '.png', stories.map(outputName)],
    ['previews', '.jpg', [...stories.map(outputName), 'folha-de-contato']],
    ...(!process.argv.includes('--somente-estaticas') && !animationList && !onlyStory ? [['animacoes', '.mp4', stories.filter(story => story.animated).map(outputName)]] : []),
  ]) {
    for (const name of await readdir(join(root, folder))) {
      if (/^\d{2}-/.test(name) && name.endsWith(extension) && !expected.includes(name.slice(0, -extension.length))) {
        await rm(join(root, folder, name))
      }
    }
  }
} finally {
  await browser.close()
  // Each output is inside the uniquely created render directory.
  const resolved = resolve(work)
  if (dirname(resolved) === resolve(tmpdir())) await rm(resolved,{recursive:true,force:true})
}
