'use client'

import Image from 'next/image'
import { ChevronLeft, ChevronRight, Gift, Pause, Play } from 'lucide-react'
import { type ReactNode, useEffect, useRef, useState } from 'react'
import { blackFriday, campaignActive, campaignStart, campaignEnd, discountedUnit, eligibleTies, flashStatus, percentOff, promoMessages, quoteSelectedSuits, quoteSelectedTies, reais, regulation, selectableSuits, slides } from '@/lib/black-friday'
import { buildWhatsAppOfferURL } from '@/lib/whatsapp'
import styles from './BlackFriday.module.css'

export default function BlackFriday({ navbar, hero, initialTime }: {
  navbar: ReactNode
  hero: ReactNode
  initialTime: number
}) {
  const [now, setNow] = useState(initialTime)

  useEffect(() => {
    if (!blackFriday.enabled) return
    let timer: number
    function sync() {
      window.clearTimeout(timer)
      const current = Date.now()
      setNow(current)
      if (current < campaignStart) {
        timer = window.setTimeout(sync, Math.min(campaignStart - current, 2_147_483_647))
      } else if (current < campaignEnd) {
        timer = window.setTimeout(sync, Math.min(1000 - current % 1000, campaignEnd - current))
      }
    }
    sync()
    document.addEventListener('visibilitychange', sync)
    return () => {
      window.clearTimeout(timer)
      document.removeEventListener('visibilitychange', sync)
    }
  }, [])

  const active = campaignActive(now)
  return (
    <>
      {active && <PromoBar />}
      {navbar}
      {active ? (
        <>
          <Carousel />
          <Countdown now={now} />
          <Offers now={now} />
        </>
      ) : hero}
    </>
  )
}

function PromoBar() {
  const [index, setIndex] = useState(0)
  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    const timer = window.setInterval(() => {
      if (!media.matches && !document.hidden) {
        setIndex(current => (current + 1) % promoMessages.length)
      }
    }, blackFriday.intervalMs)
    return () => window.clearInterval(timer)
  }, [])
  return <div className={styles.promoBar}>{promoMessages[index]}</div>
}

function Carousel() {
  const [index, setIndex] = useState(0)
  const [direction, setDirection] = useState(1)
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  const [touching, setTouching] = useState(false)
  const [paused, setPaused] = useState(false)
  const [reduced, setReduced] = useState(false)
  const [hidden, setHidden] = useState(false)
  const touch = useRef<{ x: number; y: number } | null>(null)
  const auto = !(hovered || focused || touching || paused || reduced || hidden)
  const slide = slides[index]
  const count = slides.length
  const target = '#' + blackFriday.offerSection

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    const syncMotion = () => setReduced(media.matches)
    const syncVisibility = () => setHidden(document.hidden)
    syncMotion()
    syncVisibility()
    media.addEventListener('change', syncMotion)
    document.addEventListener('visibilitychange', syncVisibility)
    return () => {
      media.removeEventListener('change', syncMotion)
      document.removeEventListener('visibilitychange', syncVisibility)
    }
  }, [])

  useEffect(() => {
    if (!auto) return
    const timer = window.setTimeout(() => {
      setDirection(1)
      setIndex((index + 1) % count)
    }, blackFriday.intervalMs)
    return () => window.clearTimeout(timer)
  }, [auto, count, index])

  function move(offset: number) {
    setDirection(offset)
    setIndex(current => (current + offset + count) % count)
  }

  return (
    <section
      className={styles.carousel}
      aria-label="Banners da Black Friday"
      aria-roledescription="carrossel"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={event => {
        if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false)
      }}
      onKeyDown={event => {
        if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
        event.preventDefault()
        move(event.key === 'ArrowLeft' ? -1 : 1)
      }}
      onTouchStart={event => {
        const point = event.touches[0]
        touch.current = { x: point.clientX, y: point.clientY }
        setTouching(true)
      }}
      onTouchCancel={() => {
        touch.current = null
        setTouching(false)
      }}
      onTouchEnd={event => {
        const point = event.changedTouches[0]
        if (touch.current) {
          const x = point.clientX - touch.current.x
          const y = point.clientY - touch.current.y
          if (Math.abs(x) > 48 && Math.abs(x) > Math.abs(y)) move(x < 0 ? 1 : -1)
        }
        touch.current = null
        setTouching(false)
      }}
    >
      <div className={styles.stage} aria-live={auto ? 'off' : 'polite'}>
        <article
          key={slide.id}
          className={styles.slide}
          data-slide={slide.id}
          data-direction={direction}
          aria-label={`${index + 1} de ${count} · ${slide.category}`}
          aria-roledescription="banner"
        >
          <div className={styles.visual} aria-hidden="true">
            {blackFriday.photos[slide.id].map((photo, position) => (
              <CampaignPhoto key={photo} photo={photo} opening={slide.id === 'opening'} position={position} />
            ))}
            {slide.id === 'gifts' && <Gift className={styles.giftIcon} />}
          </div>
          <div className={styles.copy}>
            {slide.id !== 'combo' && <p className={styles.kicker}>{slide.kicker ?? slide.category}</p>}
            <h1 className={styles.title}>{slide.title}</h1>
            <div className={styles.highlight}>
              <span>{slide.highlight}</span>
              {slide.originalPrice !== undefined && <del>De {reais(slide.originalPrice)}</del>}
              {slide.originalPrice !== undefined && <span className={styles.pricePrefix}>Por</span>}
              {slide.price !== undefined && <strong>{reais(slide.price)}</strong>}
            </div>
            <p className={styles.summary}>{slide.summary}</p>
            {slide.note && <p className={styles.note}>{slide.note}</p>}
            {slide.featuredOffers && (
              <dl className={styles.prices}>
                {slide.featuredOffers.map(offer => (
                  <div key={offer.name}><dt>{offer.name}</dt><dd>{offer.detail}</dd></div>
                ))}
              </dl>
            )}
            <a className={styles.cta} href={slide.offers ? target + '-' + slide.id : target}>{slide.button}</a>
          </div>
        </article>
      </div>
      <div className={styles.controls} aria-label="Navegação dos banners">
        <button type="button" aria-label="Banner anterior" onClick={() => move(-1)}><ChevronLeft size={21} /></button>
        <div className={styles.indicators}>
          {slides.map((item, position) => (
            <button
              type="button"
              key={item.id}
              aria-label={item.category}
              aria-current={position === index ? 'true' : undefined}
              onClick={() => {
                setDirection(position < index ? -1 : 1)
                setIndex(position)
              }}
            ><span /></button>
          ))}
        </div>
        <button type="button" aria-label="Próximo banner" onClick={() => move(1)}><ChevronRight size={21} /></button>
        {!reduced && (
          <button type="button" aria-label={paused ? 'Retomar rotação' : 'Pausar rotação'} onClick={() => setPaused(current => !current)}>
            {paused ? <Play size={16} /> : <Pause size={16} />}
          </button>
        )}
      </div>
      <div className={styles.progress} aria-hidden="true">
        {auto && <span key={index} style={{ animationDuration: blackFriday.intervalMs + 'ms' }} />}
      </div>
    </section>
  )
}

function CampaignPhoto({ photo, opening, position }: { photo: string; opening: boolean; position: number }) {
  return (
    <div className={styles.photo} data-position={position}>
      <Image
        src={photo}
        alt=""
        loading={opening ? 'eager' : 'lazy'}
        fetchPriority={opening ? 'high' : undefined}
        fill
      />
    </div>
  )
}

function Countdown({ now }: { now: number }) {
  const seconds = Math.max(0, Math.ceil((campaignEnd - now) / 1000))
  const units = [
    [Math.floor(seconds / 3600), 'horas'],
    [Math.floor(seconds / 60) % 60, 'minutos'],
    [seconds % 60, 'segundos'],
  ] as const
  return (
    <section className={styles.countdown} aria-label="Contagem regressiva">
      <h2>A Black Friday termina em:</h2>
      <div role="timer" className={styles.clock}>
        {units.map(([value, label]) => (
          <span key={label}><b>{String(value).padStart(2, '0')}</b> {label}</span>
        ))}
      </div>
    </section>
  )
}

function Offers({ now }: { now: number }) {
  return (
    <section id={blackFriday.offerSection} className={styles.offers} aria-labelledby="black-friday-heading">
      <div className={styles.offersInner}>
        <p className={styles.kicker}>{blackFriday.edition}</p>
        <h2 id="black-friday-heading">Ofertas Black Friday</h2>
        <p className={styles.instructions}>Escolha uma oferta para consultar a disponibilidade e pedir pelo WhatsApp.</p>
        <div className={styles.offerGrid}>
          {slides.filter(slide => slide.offers).map(slide => (
            <article key={slide.id} id={blackFriday.offerSection + '-' + slide.id} className={styles.offerGroup} data-slide={slide.id}>
              <h3>{slide.category}</h3>
              <ul>
                {slide.offers?.map(offer => (
                  <li key={offer.name}><OfferAction offer={offer} now={now} /></li>
                ))}
              </ul>
            </article>
          ))}
        </div>
        <aside className={styles.regulation}>
          <h3>Regulamento</h3>
          <p>{regulation}</p>
        </aside>
      </div>
    </section>
  )
}

type CampaignOffer = NonNullable<(typeof slides)[number]['offers']>[number]

function OfferAction({ offer, now }: { offer: CampaignOffer; now: number }) {
  const status = offer.window ? flashStatus(offer.window, now) : 'active'
  if (offer.selection) return <ProductSelection offer={offer} selection={offer.selection} now={now} />
  if (status !== 'active') return (
    <div className={styles.offerNotice}>
      <strong>{offer.name}</strong>
      <span>{offer.detail}</span>
      <span>{status === 'upcoming' ? 'Em breve' : 'Oferta encerrada'}</span>
    </div>
  )
  return (
    <a href={offer.window ? '/api/black-friday/' + offer.window.id : buildWhatsAppOfferURL(blackFriday.date, offer.name, offer.detail + ' Promoções não cumulativas.')}
      target="_blank" rel="noopener noreferrer" onClick={event => {
        const time = Date.now()
        if (!campaignActive(time) || (offer.window && flashStatus(offer.window, time) !== 'active')) event.preventDefault()
      }}>
      <strong>{offer.name}</strong>
      {offer.original !== undefined && offer.price !== undefined && (
        <div className={styles.offerPrice}>
          <del>{reais(offer.original)}</del> <b>{reais(offer.price)}</b> <small>{percentOff(offer.original, offer.price)}% OFF</small>
        </div>
      )}
      <span>{offer.detail}</span>
    </a>
  )
}

function ProductSelection({ offer, selection, now }: {
  offer: CampaignOffer; selection: NonNullable<CampaignOffer['selection']>; now: number
}) {
  const [quantities, setQuantities] = useState<Record<string, number>>({})
  const products = selection === 'suits' ? selectableSuits : selection === 'holder' ? blackFriday.ties : eligibleTies
  const getQuote = (time: number) => selection === 'suits'
    ? quoteSelectedSuits(quantities, time)
    : quoteSelectedTies(selection, quantities, time)
  const quote = getQuote(now)
  const instruction = {
    holder: 'Selecione exatamente 2 gravatas.',
    discount: 'Selecione pelo menos 3 gravatas.',
    suits: 'Selecione pelo menos 2 ternos.',
  }[selection]

  return (
    <details className={styles.offerNotice}>
      <summary><strong>{offer.name}</strong></summary>
      <p>{offer.detail}</p>
      {products.map(product => (
        <label key={product.id}><span>{product.name}<small className={styles.unitPrice}>
          {selection === 'suits'
            ? blackFriday.suitDiscounts.map(discount => reais(discountedUnit(product.original, discount))).join(' / ') + ' por unidade (15% / 20%)'
            : reais(discountedUnit(product.original, selection === 'discount' ? blackFriday.tieDiscount : 0)) + ' por unidade'}
        </small></span>
          <input type="number" min="0" max="99" step="1" value={quantities[product.id] ?? 0}
            onChange={event => setQuantities(current => ({ ...current, [product.id]: Number(event.target.value) }))} />
        </label>
      ))}
      {quote ? (
        <a href={buildWhatsAppOfferURL(blackFriday.date, offer.name,
          quote.selected.map(tie => tie.quantity + ' × ' + tie.name).join('\n') +
          '\nTotal estimado: ' + reais(quote.total) + '. Promoções não cumulativas.')}
          target="_blank" rel="noopener noreferrer" onClick={event => {
            if (!getQuote(Date.now())) event.preventDefault()
          }}>Pedir por {reais(quote.total)} no WhatsApp</a>
      ) : <span>{instruction}</span>}
    </details>
  )
}
