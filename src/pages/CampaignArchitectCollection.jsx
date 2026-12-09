import { useEffect, useRef, useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import Layout from '../layout/Layout'
import ProductCard from '../components/ProductCard'
import { CircularPagination } from '../components/CircularPagination'
import './campaign.css'

const PER_PAGE = 15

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
    title: 'The Eterea Collection',
    lede: 'Timeless stone. Contemporary versatility.',
    description: 'Inspired by the timeless beauty of natural stone, Eterea brings understated elegance and contemporary sophistication to both indoor and outdoor spaces. Available in four refined colours, the collection offers exceptional versatility for floor and wall applications. Combining the authentic character of natural stone with superior durability and resistance, Eterea strikes the perfect balance between modern aesthetics and everyday functionality, creating beautifully cohesive spaces that stand the test of time.',
    // body: 'Soft mineral colour and a light surface movement keep large planes from feeling flat. Pair one tone across a room, or set two close shades against each other for a tailored, continuous floor.',
    hero: shot('eterea-hero', 1600, 900),
    heroAlt: 'Pale stone floor in a bright living room',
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
      ['General', 'Spec Sheet', 'PDF', '2.4 MB', ''],
      ['Outside', 'Spec Sheet', 'PDF', '420 KB', ''],
      ['Outside', 'Spec Sheet', 'PDF', '420 KB', ''],
    ],
  },
  'cortina-stone': {
    name: 'Cortina Stone',
    title: 'The Cortina Stone Collection',
    lede: 'Understated elegance. Refined textures.',
    description: 'Inspired by the enduring beauty of natural stone, Cortina Stone captures a sense of purity and timeless elegance. Its delicate veining, reminiscent of memories etched in stone, brings subtle character and depth to its refined aesthetic.',
    body: 'Available in four sophisticated colours and a variety of textures, the collection offers exceptional versatility and creative freedom. Combining the authentic character of natural stone with contemporary sophistication, Cortina Stone creates beautifully balanced spaces that embody simplicity, refinement and lasting style.',
    hero: shot('cortina-hero', 1600, 900),
    heroAlt: 'Warm stone kitchen with pale textured tiles',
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
      ['Cortina Stone Catalogue', 'Catalogue', 'PDF', '3.1 MB', ''],
      ['Cortina Stone Spec Sheet', 'Spec Sheet', 'PDF', '380 KB', ''],
    ],
  },
  'dolomia-stone': {
    name: 'Dolomia Stone',
    title: 'The Dolomia Stone Collection',
    lede: 'Organic textures. Natural harmony.',
    description: 'Inspired by the organic beauty of natural stone, Dolomia Stone captures the richness of earthy textures and intricate mineral detailing. Its distinctive stone patterns and elegant vein-cut designs bring depth, character and a sense of natural harmony to contemporary spaces.',
    body: 'Available in three refined colours, White, Grey and Almond, the collection offers a variety of sizes, textured and semi-polished finishes and decorative mosaics. Combining authentic stone aesthetics with the durability of porcelain, Dolomia Stone offers exceptional design versatility, creating a seamless connection between indoor and outdoor living.',
    hero: shot('dolomia-hero', 1600, 900),
    heroAlt: 'Beige stone surface beside a timber chair',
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
      ['Dolomia Stone Catalogue', 'Catalogue', 'PDF', '2.8 MB', ''],
      ['Dolomia Stone Spec Sheet', 'Spec Sheet', 'PDF', '410 KB', ''],
    ],
  },
  easy: {
    name: 'Easy',
    title: 'The Easy Collection',
    lede: 'Artisanal character. Creative expression.',
    description: 'The Easy Collection celebrates the beauty of the handcraft look, combining artisanal charm with contemporary design. Its subtle tonal variations, rich colour palette and distinctive geometric patterns bring warmth, texture and individuality to any space.',
    body: 'Available in ten carefully curated colours, the collection features three distinctive designs, Easy Block, Easy Limit and Easy Long, in a 320 × 625 mm porcelain format, with both gloss and matt finishes. From soft neutrals and earthy tones to expressive greens and deep blues, Easy offers exceptional creative freedom. Combining the visual appeal of small-format tiles with the practicality of a larger format, the collection is ideal for creating striking feature walls, stylish splashbacks and beautifully personalised spaces.',
    hero: shot('easy-hero', 1600, 900),
    heroAlt: 'Sage kitchen with a glossy tiled backsplash',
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
      ['Easy Catalogue', 'Catalogue', 'PDF', '1.9 MB', ''],
      ['Easy Spec Sheet', 'Spec Sheet', 'PDF', '360 KB', ''],
    ],
  },
  beret: {
    name: 'Beret',
    title: 'The Beret Collection',
    lede: 'Expressive colour. Distinctive detail.',
    description: 'The Beret collection reimagines the charm of traditional handcrafted tiles through a contemporary lens. Its rich tonal variations, expressive colour palette and artisanal aesthetic bring depth, texture and individuality to spaces, striking a beautiful balance between classic character and modern design.',
    body: 'Available in a variety of carefully curated colours, the porcelain collection features two small formats (50 × 150 mm and 120 × 120 mm), in both gloss and matt finishes, complemented by geometric decorative designs. From soft pastels and timeless neutrals to rich greens and deep blues, Beret offers exceptional creative freedom for floor and wall applications, allowing for distinctive patterns and beautifully personalised spaces.',
    hero: shot('beret-hero', 1600, 900),
    heroAlt: 'Glossy rectangular wall tiles in red, teal and cream',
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
      ['Beret Catalogue', 'Catalogue', 'PDF', '2.2 MB', ''],
      ['Beret Spec Sheet', 'Spec Sheet', 'PDF', '340 KB', ''],
    ],
  },
}

const fetchProducts = async (query) => {
  const params = new URLSearchParams({ q: query, limit: '15', offset: '0' })
  const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/search.php?${params}`)
  if (!res.ok) return []
  const data = await res.json()
  if (data.status !== 'success') return []
  return data.data || []
}

const slugForName = async (name) => {
  const words = name.toLowerCase().split(/\s+/).filter(Boolean)
  const phrases = [name]
  for (let size = words.length - 1; size >= 1; size -= 1) {
    for (let start = 0; start <= words.length - size; start += 1) {
      phrases.push(words.slice(start, start + size).join(' '))
    }
  }

  for (const phrase of phrases) {
    const products = await fetchProducts(phrase)
    const match = products.find((product) => {
      const title = String(product.title || '').toLowerCase()
      return typeof product.slug === 'string' && words.every((word) => title.includes(word))
    })
    if (match) return match.slug
  }

  return null
}

const CampaignArchitectCollection = () => {
  const { slug } = useParams()
  const collection = COLLECTIONS[slug]
  const [page, setPage] = useState(1)
  const [products, setProducts] = useState([])
  const [playing, setPlaying] = useState(false)
  const videoRef = useRef(null)

  useEffect(() => {
    window.scrollTo(0, 0)
    setPage(1)
    setPlaying(false)
  }, [slug])

  useEffect(() => {
    if (!collection) return undefined
    let cancelled = false

    setProducts([])

    const loadProducts = async () => {
      try {
        const slugs = await Promise.all(collection.products.map((name) => slugForName(name)))
        const unique = [...new Set(slugs.filter(Boolean))]
        if (!cancelled) setProducts(unique)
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

  if (!collection) return <Navigate to="/error" replace />

  const embed = mediaEmbed(collection.video)
  const fileVideo = !embed && isFileVideo(collection.video)
  const total = products.length

  const playFile = () => {
    const video = videoRef.current
    if (!video) return
    setPlaying(true)
    const attempt = video.play()
    if (attempt) attempt.catch(() => {})
  }
  const pages = Math.max(1, Math.ceil(total / PER_PAGE))
  const current = Math.min(Math.max(1, page), pages)
  const start = (current - 1) * PER_PAGE
  const visible = products.slice(start, start + PER_PAGE)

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
            <div className="cp-points">
              {collection.points.map((point, index) => (
                <div className="cp-point" key={point.title}>
                  <span className="cp-point__n">{`0${index + 1}`}</span>
                  <h3>{point.title}</h3>
                  <p>{point.text}</p>
                </div>
              ))}
            </div>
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

            {pages > 1 && (
              <CircularPagination
                totalItems={total}
                itemsPerPage={PER_PAGE}
                currentPage={current}
                onPageChange={setPage}
              />
            )}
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
                  download={href ? '' : undefined}
                  key={title}
                  aria-label={href ? `Download ${title} (${type}, ${size})` : `${title} (${type}, ${size})`}
                >
                  <span className="cp-drow__type" aria-hidden="true">{type}</span>
                  <span>
                    <span className="cp-drow__title">{title}</span>
                    <span className="cp-drow__meta">{category} · {size}</span>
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
              <Link className="cp-btn cp-btn--black cp-btn--lg" to="/campaigns/architects#enquiry">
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
