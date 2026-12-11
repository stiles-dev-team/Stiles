import { useEffect, useRef, useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import Layout from '../layout/Layout'
import ProductCard from '../components/ProductCard'
import './campaign.css'

const BATCH = 15

const mediaEmbed = (url) => {
  if (!url) return null
  try {
    const parsed = new URL(url)
    const host = parsed.hostname.replace(/^www\./, '')

    if (host === 'instagram.com') {
      const match = parsed.pathname.match(/\/(reel|p|tv)\/([^/]+)/i)
      if (!match) return null
      return {
        src: `https://www.instagram.com/${match[1].toLowerCase()}/${match[2]}/embed`,
        reel: match[1].toLowerCase() === 'reel',
      }
    }

    if (host === 'facebook.com' || host === 'fb.watch') {
      if (parsed.pathname.includes('/plugins/video.php')) return { src: url, reel: false }
      const params = new URLSearchParams({
        href: `${parsed.origin}${parsed.pathname}`,
        show_text: 'false',
        width: '1280',
        height: '720',
      })
      return { src: `https://www.facebook.com/plugins/video.php?${params}`, reel: false }
    }
  } catch {
    return null
  }
  return null
}

const localFileUrl = (href) => {
  try {
    const url = new URL(href, window.location.href)
    const local = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
    if (local && url.hostname === 'stiles.co.za') {
      return `/stiles-files${url.pathname}${url.search}`
    }
    return href
  } catch {
    return href
  }
}

const downloadFile = async (href, title, category) => {
  const res = await fetch(localFileUrl(href))
  if (!res.ok) throw new Error('Download failed')
  const blob = await res.blob()
  const objectUrl = URL.createObjectURL(blob)
  const link = document.createElement('a')
  const safeName = `${title} - ${category}`.replace(/[\\/:*?"<>|]/g, '').trim() || 'download'
  link.href = objectUrl
  link.download = safeName.toLowerCase().endsWith('.pdf') ? safeName : `${safeName}.pdf`
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(objectUrl)
}

const isFileVideo = (url) => {
  if (!url) return false
  try {
    return /\.(mp4|webm|ogg)$/i.test(new URL(url, 'https://stiles.co.za').pathname)
  } catch {
    return false
  }
}

const shot = (seed, width, height) =>
  `https://picsum.photos/seed/stiles-${seed}/${width}/${height}`

const ArrowRight = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
)

const ArrowDown = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M12 4v13M6 12l6 6 6-6" />
  </svg>
)

const COLLECTIONS = {
  eterea: {
    name: 'Eterea',
    query: 'eterea',
    title: 'The Eterea Collection',
    lede: 'Timeless stone. Contemporary versatility.',
    description: 'Inspired by the timeless beauty of natural stone, Eterea brings understated elegance and contemporary sophistication to both indoor and outdoor spaces. Available in four refined colours, the collection offers exceptional versatility for floor and wall applications. Combining the authentic character of natural stone with superior durability and resistance, Eterea strikes the perfect balance between modern aesthetics and everyday functionality, creating beautifully cohesive spaces that stand the test of time.',
    // body: 'Soft mineral colour and a light surface movement keep large planes from feeling flat. Pair one tone across a room, or set two close shades against each other for a tailored, continuous floor.',
    hero: 'https://stiles.co.za/images/698b286aadf5e_1770727530_1.png?v=1796814786520',
    heroAlt: 'Stone-look porcelain floor in a sunlit living room',
    scene: shot('eterea-scene', 1280, 720),
    sceneAlt: 'Eterea stone surface in a finished interior',
    video: 'https://www.instagram.com/reel/DdDwQ-aIQ82/?jplx=cmlkZzFncTNxc3Vi',
    points: [
      { title: 'Stone character', text: 'Mineral colour and light veining for contemporary rooms.' },
      { title: 'Large format', text: 'Surfaces sized for open floors and quiet wall planes.' },
      { title: 'Project ready', text: 'A palette that specifies cleanly across a whole scheme.' },
    ],
    products: [
      'Eterea Calacatta',
      'Eterea Grigio',
      'Eterea Sabbia',
      'Eterea Ivory',
      'Eterea Cloud',
      'Eterea Nero',
    ],
    downloads: [
      ['Eterea Catalogue', 'Catalogue', 'PDF', '', '/pdf/campaigns/eterea/eterea_catalog.pdf'],
    ],
  },
  'cortina-stone': {
    name: 'Cortina Stone',
    query: 'cortina',
    title: 'The Cortina Stone Collection',
    lede: 'Understated elegance. Refined textures.',
    description: 'Inspired by the enduring beauty of natural stone, Cortina Stone captures a sense of purity and timeless elegance. Its delicate veining, reminiscent of memories etched in stone, brings subtle character and depth to its refined aesthetic.',
    body: 'Available in four sophisticated colours and a variety of textures, the collection offers exceptional versatility and creative freedom. Combining the authentic character of natural stone with contemporary sophistication, Cortina Stone creates beautifully balanced spaces that embody simplicity, refinement and lasting style.',
    hero: 'https://stiles.co.za/images/2025/04/Cortina-Stone-Millerighe-Sabbia-Matt-610x1222mm_Stiles_Lifestyle_Image.png?v=1796814959447',
    heroAlt: 'Pale stone kitchen with a farmhouse sink and black-framed windows',
    scene: shot('cortina-scene', 1280, 720),
    sceneAlt: 'Cortina Stone used across a kitchen floor and wall',
    video: 'https://www.instagram.com/reel/DgZSWPTS0xU/?fqnt=ZXI3bnExcDllaTJo%5C',
    points: [
      { title: 'Refined texture', text: 'Fine lines that add depth without dominating the room.' },
      { title: 'Neutral palette', text: 'Sand, grey and warm white tones that sit with timber and metal.' },
      { title: 'Easy to specify', text: 'A consistent stone language for residential and commercial work.' },
    ],
    products: [
      'Cortina Millerighe Sabbia',
      'Cortina Millerighe Grigio',
      'Cortina Linea Bianco',
      'Cortina Linea Tortora',
      'Cortina Stria Beige',
      'Cortina Stria Antracite',
    ],
    downloads: [
      ['Cortina Stone Catalogue', 'Catalogue', 'PDF', '', '/pdf/campaigns/cortina-stone/TUSCANIA_CATALOGO_CORTINA_STONE.pdf'],
    ],
  },
  'dolomia-stone': {
    name: 'Dolomia Stone',
    query: 'dolomia',
    title: 'The Dolomia Stone Collection',
    lede: 'Organic textures. Natural harmony.',
    description: 'Inspired by the organic beauty of natural stone, Dolomia Stone captures the richness of earthy textures and intricate mineral detailing. Its distinctive stone patterns and elegant vein-cut designs bring depth, character and a sense of natural harmony to contemporary spaces.',
    body: 'Available in three refined colours, White, Grey and Almond, the collection offers a variety of sizes, textured and semi-polished finishes and decorative mosaics. Combining authentic stone aesthetics with the durability of porcelain, Dolomia Stone offers exceptional design versatility, creating a seamless connection between indoor and outdoor living.',
    hero: 'https://stiles.co.za/images/2024/07/Tuscania-Ceramiche-Dolomia-Vein-Cut-Almond-Matt-Rectified-610x1222mm_Stiles_Lifestyle_Image.png?v=1796815226490',
    heroAlt: 'Close view of a warm beige stone surface beside a timber chair',
    scene: shot('dolomia-scene', 1280, 720),
    sceneAlt: 'Dolomia Stone across a quiet living space',
    video: 'https://www.instagram.com/reel/DgZSWPTS0xU/?fqnt=ZXI3bnExcDllaTJo',
    points: [
      { title: 'Cut-stone look', text: 'Vein and cross-cut graphics with a natural, irregular read.' },
      { title: 'Warm minerals', text: 'Almond, ivory and taupe for rooms that need softness.' },
      { title: 'Continuous floors', text: 'Tones that carry from one room into the next.' },
    ],
    products: [
      'Dolomia Vein Cut Almond',
      'Dolomia Vein Cut Grey',
      'Dolomia Cross Cut Ivory',
      'Dolomia Cross Cut Taupe',
      'Dolomia Soft Beige',
      'Dolomia Soft Graphite',
    ],
    downloads: [
      ['Dolomia Stone', 'Catalogue', 'PDF', '', '/pdf/campaigns/dolomia-stone/TUSCANIA_CATALOGO_DOLOMIA_STONE.pdf'],
      ['Dolomia', 'Spec Sheet', 'PDF', '', '/pdf/campaigns/dolomia-stone/Tuscania-Cermiche-Dolomia.pdf'],
      ['Dolomia stone vein cut millerighe', 'Spec Sheet', 'PDF', '', '/pdf/campaigns/dolomia-stone/DOLOMIA-STONE-VEIN-CUT-MILLERIGHE.pdf'],
      ['Dolomia LCR', 'Spec Sheet', 'PDF', '', '/pdf/campaigns/dolomia-stone/Dolomia-LCR.pdf'],
      ['Dolomia LCR Semi Polished', 'Spec Sheet', 'PDF', '', '/pdf/campaigns/dolomia-stone/Tuscania-Cermiche-Dolomia-LCR-Semi-Polished.pdf'],
    ],
  },
  easy: {
    name: 'Easy',
    query: 'easy',
    title: 'The Easy Collection',
    lede: 'Artisanal character. Creative expression.',
    description: 'The Easy Collection celebrates the beauty of the handcraft look, combining artisanal charm with contemporary design. Its subtle tonal variations, rich colour palette and distinctive geometric patterns bring warmth, texture and individuality to any space.',
    body: 'Available in ten carefully curated colours, the collection features three distinctive designs, Easy Block, Easy Limit and Easy Long, in a 320 × 625 mm porcelain format, with both gloss and matt finishes. From soft neutrals and earthy tones to expressive greens and deep blues, Easy offers exceptional creative freedom. Combining the visual appeal of small-format tiles with the practicality of a larger format, the collection is ideal for creating striking feature walls, stylish splashbacks and beautifully personalised spaces.',
    hero: 'https://stiles.co.za/images/69c4e17639cba_1774510454_9.png?v=1796815366944',
    heroAlt: 'Sage kitchen with a glossy pale-green tiled backsplash',
    scene: shot('easy-scene', 1280, 720),
    sceneAlt: 'Easy tiles across a kitchen wall',
    video: 'https://stiles.co.za/videos/eazy-campaign-vid.mp4',
    points: [
      // { title: 'Crafted colour', text: 'Gloss and matt shades with a handmade variation.' },
      // { title: 'Small format', text: 'Block and limit sizes for splashbacks and feature walls.' },
      // { title: 'Mixable', text: 'Colours designed to be combined in one installation.' },
    ],
    products: [
      'Easy Block Sage',
      'Easy Block Cream',
      'Easy Limit Moss',
      'Easy Limit Sand',
      'Easy Gloss White',
      'Easy Matt Clay',
    ],
    downloads: [
      ['Easy Catalogue', 'Catalogue', 'PDF', '', '/pdf/campaigns/easy/easy-catalog.pdf'],
    ],
  },
  beret: {
    name: 'Beret',
    query: 'beret',
    title: 'The Beret Collection',
    lede: 'Expressive colour. Distinctive detail.',
    description: 'The Beret collection reimagines the charm of traditional handcrafted tiles through a contemporary lens. Its rich tonal variations, expressive colour palette and artisanal aesthetic bring depth, texture and individuality to spaces, striking a beautiful balance between classic character and modern design.',
    body: 'Available in a variety of carefully curated colours, the porcelain collection features two small formats (50 × 150 mm and 120 × 120 mm), in both gloss and matt finishes, complemented by geometric decorative designs. From soft pastels and timeless neutrals to rich greens and deep blues, Beret offers exceptional creative freedom for floor and wall applications, allowing for distinctive patterns and beautifully personalised spaces.',
    hero: 'https://stiles.co.za/images/69665c948c382_1768316052_7.png?v=1796815486667',
    heroAlt: 'Wall of glossy rectangular tiles in red, teal, pink and cream',
    scene: shot('beret-scene', 1280, 720),
    sceneAlt: 'A Beret colour wall in a finished room',
    video: 'https://www.instagram.com/reel/DghAragSa3x/?lqvp=MTc1eDlxMHRjMnB0NA%3D%3D',
    points: [
      { title: 'Clear colour', text: 'Gloss shades chosen to be used alone or together.' },
      { title: 'Wall format', text: 'A rectangular tile for splashbacks, bars and feature walls.' },
      { title: 'Distinctive detail', text: 'A surface that gives a room one strong material note.' },
    ],
    products: [
      'Beret Rouge',
      'Beret Teal',
      'Beret Blush',
      'Beret Cream',
      'Beret Ink',
      'Beret Olive',
    ],
    downloads: [
      ['Beret 120×120', 'Spec Sheet', 'PDF', '', '/pdf/campaigns/beret/Funky%20Tiles%20Beret%20120x120mm.pdf'],
      ['Beret 50×150', 'Spec Sheet', 'PDF', '', '/pdf/campaigns/beret/Funky%20Tiles%20Beret%2050x150mm.pdf'],
    ],
  },
}

const excludedLabel = (title) => {
  const label = String(title || '').toLowerCase()
  return label.includes('tylon epox') || label.includes('clean')
}

const isSoldOutTile = (product, stock) => {
  if (stock?.onhand === undefined || stock?.onhand === null) return false

  const category = typeof product?.product_category === 'string' ? product.product_category : ''
  const promo = typeof product?.promo === 'string' ? product.promo : ''
  const tag = typeof product?.product_tag === 'string' ? product.product_tag : ''
  const notes = `${promo} ${tag}`
  if (['Coming Soon', 'Backorder', 'Special Order'].some((mark) => notes.includes(mark))) return false

  const onhand = Number(stock.onhand)
  if (category.includes('Sanitary Ware') || category.includes('Slab')) return onhand === 0
  return onhand < 5
}

const keepInStock = async (product) => {
  const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/products.php?slug=${encodeURIComponent(product.slug)}`)
  if (!res.ok) return true
  const data = await res.json()
  const details = data?.data
  if (data.status !== 'success' || !details?.sku) return true

  const stockRes = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/iq_new.php?code=${encodeURIComponent(details.sku)}`)
  if (!stockRes.ok) return true
  const stock = await stockRes.json()
  return !isSoldOutTile(details, stock?.data)
}

const CampaignArchitectCollection = () => {
  const { slug } = useParams()
  const collection = COLLECTIONS[slug]
  const [visibleCount, setVisibleCount] = useState(BATCH)
  const [products, setProducts] = useState([])
  const [playing, setPlaying] = useState(false)
  const videoRef = useRef(null)
  const sentinelRef = useRef(null)

  useEffect(() => {
    window.scrollTo(0, 0)
    setVisibleCount(BATCH)
    setPlaying(false)
  }, [slug])

  useEffect(() => {
    if (!collection) return undefined
    let cancelled = false

    setProducts([])

    const loadProducts = async () => {
      try {
        const params = new URLSearchParams({
          q: collection.query,
          limit: '100',
          offset: '0',
        })
        const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/search.php?${params}`)
        if (!res.ok) throw new Error('Failed to fetch collection products')
        const data = await res.json()
        if (data.status !== 'success') throw new Error('Invalid response format')

        const matches = (data.data || []).filter((product) => (
          typeof product.slug === 'string'
          && product.slug.toLowerCase().includes(collection.query)
          && !excludedLabel(product.title)
        ))

        const available = []
        for (let index = 0; index < matches.length; index += 8) {
          if (cancelled) return
          const batch = matches.slice(index, index + 8)
          const kept = await Promise.all(batch.map(async (product) => {
            try {
              return await keepInStock(product) ? product.slug : null
            } catch {
              return product.slug
            }
          }))
          available.push(...kept.filter(Boolean))
        }

        if (!cancelled) setProducts(available)
      } catch (err) {
        console.error(err)
        if (!cancelled) setProducts([])
      }
    }

    loadProducts()
    return () => {
      cancelled = true
    }
  }, [collection])

  useEffect(() => {
    const node = sentinelRef.current
    if (!node || visibleCount >= products.length) return undefined

    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        setVisibleCount((count) => Math.min(count + BATCH, products.length))
      }
    }, { rootMargin: '480px' })

    observer.observe(node)
    return () => observer.disconnect()
  }, [products.length, visibleCount])

  if (!collection) return <Navigate to="/error" replace />

  const embed = mediaEmbed(collection.video)
  const fileVideo = !embed && isFileVideo(collection.video)
  const visible = products.slice(0, visibleCount)
  const hasMore = visibleCount < products.length

  const playFile = () => {
    const video = videoRef.current
    if (!video) return
    setPlaying(true)
    const attempt = video.play()
    if (attempt) attempt.catch(() => {})
  }

  return (
    <Layout>
      <Helmet>
        <title>{collection.title} | Stiles</title>
        <meta name="description" content={`${collection.lede} Explore ${collection.name} at Stiles.`} />
      </Helmet>

      <div className="campaign-page">
        <section className="cp-hero" aria-label="Featured">
          <div className="cp-hero__media">
            <img src={collection.hero} alt={collection.heroAlt} />
          </div>
          <div className="cp-wrap cp-hero__copy">
            <Link className="cp-back" to="/campaigns/architects">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M19 12H5M11 18l-6-6 6-6" />
              </svg>
              Back
            </Link>
            <p className="cp-kicker">Stiles | Architectural Collections</p>
            <h1>{collection.title}</h1>
            <a className="cp-btn cp-btn--white" href="#products">Explore the Range</a>
          </div>
        </section>

        <section className="cp-sec" id="intro">
          <div className="cp-wrap">
            <div className="cp-intro">
              <h2 className="cp-h2">{collection.lede}</h2>
              <div className="cp-intro__body">
                <p>{collection.description}</p>
                <p>{collection.body}</p>
              </div>
            </div>
            {/* <div className="cp-points">
              {collection.points.map((point, index) => (
                <div className="cp-point" key={point.title}>
                  <span className="cp-point__n">{`0${index + 1}`}</span>
                  <h3>{point.title}</h3>
                  <p>{point.text}</p>
                </div>
              ))}
            </div> */}
          </div>
        </section>

        <section className="cp-sec" id="products">
          <div className="cp-wrap">
            <div className="cp-sec-head">
              <h2 className="cp-h2">Products we are proud of</h2>
            </div>
            <div className="grid grid-cols-2 xl:grid-cols-3 gap-5 w-full">
              {visible.map((productSlug) => (
                <a href={`/product/${productSlug}`} key={productSlug}>
                  <ProductCard prod={productSlug} compactBadges />
                </a>
              ))}
            </div>
            {hasMore && <div ref={sentinelRef} aria-hidden="true" style={{ height: 1 }} />}
          </div>
        </section>

        <section className="cp-sec cp-sec--dark" id="downloads">
          <div className="cp-wrap cp-dl">
            <div className="cp-dl__lead">
              <h2 className="cp-h2">Downloads</h2>
              <p className="cp-sec-sub">Info sheets, catalogues and installation guides for this range.</p>
            </div>
            <div className="cp-drows">
              {collection.downloads.map(([title, category, type, size, href]) => (
                <a
                  className="cp-drow"
                  href={href || undefined}
                  key={title}
                  aria-label={href ? `Download ${title} (${type}, ${size})` : `${title} (${type}, ${size})`}
                  onClick={href ? (event) => {
                    event.preventDefault()
                    downloadFile(href, title, category).catch(() => {})
                  } : undefined}
                >
                  <span className="cp-drow__type" aria-hidden="true">{type}</span>
                  <span>
                    <span className="cp-drow__title">{title}</span>
                    <span className="cp-drow__meta">{category}</span>
                  </span>
                  <span className="cp-drow__go" aria-hidden="true"><ArrowDown /></span>
                </a>
              ))}
            </div>
          </div>
        </section>

        <section className="cp-sec" id="video">
          <div className="cp-wrap cp-video">
            <div className="cp-sec-head cp-sec-head--center">
              <h2 className="cp-h2">See it in action</h2>
            </div>
            <div className={`cp-vwrap${embed?.reel ? ' cp-vwrap--reel' : ''}`}>
              <div className={`cp-player${embed?.reel ? ' cp-player--reel' : ''}`}>
                {embed ? (
                  <iframe
                    src={embed.src}
                    title={`${collection.name} video`}
                    allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share; fullscreen"
                    allowFullScreen
                    scrolling="no"
                  />
                ) : fileVideo ? (
                  <>
                    <video
                      ref={videoRef}
                      className="cp-player__video"
                      src={collection.video}
                      poster={collection.scene}
                      playsInline
                      controls={playing}
                      preload="metadata"
                    />
                    {!playing && (
                      <button type="button" className="cp-player__poster" onClick={playFile}>
                        <img src={collection.scene} alt={collection.sceneAlt} />
                        <span className="cp-player__play" aria-hidden="true">
                          <span>
                            <svg viewBox="0 0 24 24" fill="currentColor">
                              <path d="M8 5v14l11-7z" />
                            </svg>
                          </span>
                        </span>
                      </button>
                    )}
                  </>
                ) : collection.video ? (
                  <a
                    className="cp-player__poster"
                    href={collection.video}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <img src={collection.scene} alt={collection.sceneAlt} />
                    <span className="cp-player__play" aria-hidden="true">
                      <span>
                        <svg viewBox="0 0 24 24" fill="currentColor">
                          <path d="M8 5v14l11-7z" />
                        </svg>
                      </span>
                    </span>
                  </a>
                ) : (
                  <div className="cp-player__poster">
                    <img src={collection.scene} alt={collection.sceneAlt} />
                  </div>
                )}
              </div>
            </div>
            <p className="cp-video__caption">A look at how {collection.name} sits in a finished space.</p>
          </div>
        </section>

        <section className="cp-sec cp-sec--alt cp-cta" id="cta">
          <div className="cp-wrap">
            <div className="cp-cta__inner">
              <h2 className="cp-h2">Talk to a Specialist Style Consultant</h2>
              <p>Planning a project with {collection.name}? Our consultants can help with samples, quantities, pricing and delivery.</p>
              <Link className="cp-btn cp-btn--black cp-btn--lg" to="/campaigns/architects/connect">
                Discuss your project
                <ArrowRight />
              </Link>
            </div>
          </div>
        </section>
      </div>
    </Layout>
  )
}

export default CampaignArchitectCollection
