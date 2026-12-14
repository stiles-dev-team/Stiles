import { Link } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import Layout from '../layout/Layout'
import './campaign.css'

const HERO_IMAGE = 'https://stiles.co.za/images/6b11532a7ab75_1796297514_0.png'

const COLLECTIONS = [
  {
    name: 'Eterea',
    text: 'Timeless stone. Contemporary versatility.',
    image: 'https://stiles.co.za/images/698b286aadf5e_1770727530_1.png?v=1796814786520',
    alt: 'Stone-look porcelain floor in a sunlit living room',
    href: '/campaigns/architects/eterea',
  },
  {
    name: 'Cortina Stone',
    text: 'Understated elegance. Refined textures.',
    image: 'https://stiles.co.za/images/2025/04/Cortina-Stone-Millerighe-Sabbia-Matt-610x1222mm_Stiles_Lifestyle_Image.png?v=1796814959447',
    alt: 'Pale stone kitchen with a farmhouse sink and black-framed windows',
    href: '/campaigns/architects/cortina-stone',
  },
  {
    name: 'Dolomia Stone',
    text: 'Organic textures. Natural harmony.',
    image: 'https://stiles.co.za/images/2024/07/Tuscania-Ceramiche-Dolomia-Vein-Cut-Almond-Matt-Rectified-610x1222mm_Stiles_Lifestyle_Image.png?v=1796815226490',
    alt: 'Close view of a warm beige stone surface beside a timber chair',
    href: '/campaigns/architects/dolomia-stone',
  },
  {
    name: 'Easy',
    text: 'Artisanal character. Creative expression.',
    image: 'https://stiles.co.za/images/69c4e17639cba_1774510454_9.png?v=1796815366944',
    alt: 'Sage kitchen with a glossy pale-green tiled backsplash',
    href: '/campaigns/architects/easy',
  },
  {
    name: 'Beret',
    text: 'Expressive colour. Distinctive detail.',
    image: 'https://stiles.co.za/images/69665c948c382_1768316052_7.png?v=1796815486667',
    alt: 'Wall of glossy rectangular tiles in red, teal, pink and cream',
    href: '/campaigns/architects/beret',
  },
  {
    name: 'Twiggy',
    text: 'A chromatic story of 10 modern shades, in Matt and Lux finishes.',
    image: '/images/twiggy/hero.jpg',
    alt: 'Twiggy tiles in a warm, modern living space',
    href: '/campaigns/twiggy',
  },
]

const POINTS = [
  { title: 'Material and product selection', text: 'Help identifying the right surfaces for your next project.' },
  { title: 'Technical specification support', text: 'From concept through to specification.' },
  { title: 'Sample requests', text: 'Materials you can review before they are specified.' },
  { title: 'Project-specific quotations', text: 'Quotations prepared around the project at hand.' },
  { title: 'Residential and commercial projects', text: 'Support for homes and commercial spaces, from concept through to specification.' },
]

const ArrowRight = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
)

const CampaignArchitects = () => {
  return (
    <Layout>
      <Helmet>
        <title>Architectural Collections | Stiles</title>
        <meta
          name="description"
          content="Discover a curated collection of architectural surfaces. Explore Eterea, Cortina Stone, Dolomia Stone, Easy, Beret and Twiggy at Stiles."
        />
      </Helmet>

      <div className="campaign-page">
        <section className="cp-hero" aria-label="Featured">
          <div className="cp-hero__media">
            <img src={HERO_IMAGE} alt="A stone-clad living room with floor-to-ceiling glazing" />
          </div>
          <div className="cp-wrap cp-hero__copy">
            <p className="cp-kicker">Stiles | Architectural Collections</p>
            <h1>Surfaces that shape spaces</h1>
            <p className="cp-hero__lede">
              Designed for vision. Specified for performance. Discover a curated collection of architectural surfaces that bring your design vision to life.
            </p>
            <div className="cp-hero__actions">
              <a className="cp-btn cp-btn--white" href="#collections">Explore the collections</a>
              <Link className="cp-btn cp-btn--ghost" to="/campaigns/architects/connect">Discuss your project</Link>
            </div>
          </div>
        </section>

        <section className="cp-sec" id="intro">
          <div className="cp-wrap">
            <div className="cp-intro">
              <h2 className="cp-h2">Considered surfaces. Exceptional spaces.</h2>
              <div className="cp-intro__body">
                <p>Architecture begins with a vision. The materials we choose define how that vision is experienced.</p>
                <p>
                  Explore our curated selection of porcelain surfaces, where international design, authentic textures and technical performance meet.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="cp-sec cp-sec--alt" id="collections">
          <div className="cp-wrap">
            <div className="cp-sec-head">
              <h2 className="cp-h2">Explore the collections</h2>
            </div>
            <div className="cp-collections">
              {COLLECTIONS.map((collection) => (
                <article className={collection.wide ? 'cp-collection cp-collection--wide' : 'cp-collection'} key={collection.name}>
                  <Link className="cp-collection__media" to={collection.href}>
                    <img src={collection.image} alt={collection.alt} />
                  </Link>
                  <h3>{collection.name}</h3>
                  <p>{collection.text}</p>
                  <Link className="cp-collection__go" to={collection.href}>
                    Explore collection
                    <ArrowRight />
                  </Link>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="cp-sec cp-cta" id="expertise">
          <div className="cp-wrap">
            <div className="cp-cta__inner">
              <h2 className="cp-h2">Your vision. Our expertise.</h2>
              <p>From concept to specification, our team is here to help you identify the right surfaces for your next project.</p>
            </div>
            <div className="cp-points cp-points--5">
              {POINTS.map((point, index) => (
                <div className="cp-point" key={point.title}>
                  <span className="cp-point__n">{`0${index + 1}`}</span>
                  <h3>{point.title}</h3>
                  <p>{point.text}</p>
                </div>
              ))}
            </div>
            <Link className="cp-btn cp-btn--black cp-btn--lg" to="/campaigns/architects/connect">
              Discuss your project
              <ArrowRight />
            </Link>
          </div>
        </section>
      </div>
    </Layout>
  )
}

export default CampaignArchitects
