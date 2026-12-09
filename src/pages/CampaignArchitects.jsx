import { useEffect, useRef, useState } from 'react'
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
    wide: true,
  },
]

const POINTS = [
  { title: 'Material and product selection', text: 'Help identifying the right surfaces for your next project.' },
  { title: 'Technical specification support', text: 'From concept through to specification.' },
  { title: 'Sample requests', text: 'Materials you can review before they are specified.' },
  { title: 'Project-specific quotations', text: 'Quotations prepared around the project at hand.' },
]

const PROJECT_TYPES = ['Residential', 'Commercial']

const COLLECTION_OPTIONS = [
  'Eterea',
  'Cortina Stone',
  'Dolomia Stone',
  'Easy',
  'Beret',
  'Open to recommendations',
]

const ASSISTANCE_OPTIONS = [
  'Product samples',
  'Technical specifications',
  'Project quotation',
  'Product consultation',
]

const DUPLICATE_EMAIL_MESSAGE = 'We have already received an enquiry from this email address and will be in touch.'

const FIELD_MESSAGES = {
  name: { valueMissing: 'Enter your name and surname.' },
  company: { valueMissing: 'Enter your architectural practice or company.' },
  email: { valueMissing: 'Enter your email address.', typeMismatch: 'Enter a valid email address.' },
  phone: { patternMismatch: 'Enter a valid phone number.' },
  projectType: { valueMissing: 'Choose residential or commercial.' },
  consent: { valueMissing: 'Agree to be contacted about your project enquiry.' },
}

const ArrowRight = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
)

const BuildingIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M4 20h16M6 20V6l6-3 6 3v14" />
    <path d="M10 20v-4h4v4M9 9h.01M15 9h.01M9 13h.01M15 13h.01" />
  </svg>
)

const applyValidity = (input) => {
  input.setCustomValidity('')
  const messages = FIELD_MESSAGES[input.name]
  if (!messages) return ''

  if (input.name === 'phone' && input.value.trim() === '') return ''

  const trimmed = input.type === 'checkbox' ? input.checked : input.value.trim()
  if ((input.name === 'name' || input.name === 'company') && trimmed === '') {
    input.setCustomValidity(messages.valueMissing)
    return messages.valueMissing
  }
  if (input.name === 'consent' && !input.checked) {
    input.setCustomValidity(messages.valueMissing)
    return messages.valueMissing
  }

  if (input.checkValidity()) return ''

  if (input.validity.valueMissing) {
    input.setCustomValidity(messages.valueMissing)
    return messages.valueMissing
  }
  if (input.validity.typeMismatch) {
    input.setCustomValidity(messages.typeMismatch)
    return messages.typeMismatch
  }
  if (input.validity.patternMismatch) {
    input.setCustomValidity(messages.patternMismatch)
    return messages.patternMismatch
  }

  input.setCustomValidity(messages.valueMissing || 'Check this field.')
  return input.validationMessage
}

const validateFields = (form) => {
  const errors = {}
  let firstInvalid = ''

  Object.keys(FIELD_MESSAGES).forEach((name) => {
    const input = form.querySelector(`[name="${name}"]`)
    if (!input || typeof input.setCustomValidity !== 'function') return
    const message = applyValidity(input)
    if (!message) return
    errors[name] = message
    if (!firstInvalid) firstInvalid = name
  })

  return { errors, firstInvalid }
}

const EMPTY_ENQUIRY = {
  name: '',
  company: '',
  email: '',
  phone: '',
  project: '',
  projectType: '',
  collection: '',
  assistance: '',
  message: '',
  consent: false,
  website: '',
}

const CampaignArchitects = () => {
  const formRef = useRef(null)
  const [formData, setFormData] = useState(EMPTY_ENQUIRY)
  const [error, setError] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})
  const [attempted, setAttempted] = useState(false)
  const [loading, setLoading] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  useEffect(() => {
    if (!attempted || !formRef.current) return
    setFieldErrors(validateFields(formRef.current).errors)
  }, [formData, attempted])

  const handleChange = (event) => {
    const { name, type, value, checked } = event.target
    if (name === 'email') setError('')
    setFormData((current) => ({
      ...current,
      [name]: type === 'checkbox' ? checked : value,
    }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setAttempted(true)

    const { errors, firstInvalid } = validateFields(event.currentTarget)
    setFieldErrors(errors)
    if (firstInvalid) {
      const target = document.getElementById(firstInvalid)
      target?.focus()
      target?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      return
    }

    const details = [
      `Company: ${formData.company.trim()}`,
      `Project name and location: ${formData.project.trim() || 'Not provided'}`,
      `Collection of interest: ${formData.collection || 'Not specified'}`,
      `How we can assist: ${formData.assistance || 'Not specified'}`,
      '',
      formData.message.trim() || 'No further details provided.',
    ].join('\n')

    setLoading(true)

    try {
      const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/campaign-email.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.name.trim(),
          email: formData.email.trim(),
          phone: formData.phone.trim() || 'Not provided',
          town: formData.project.trim() || formData.company.trim(),
          help: formData.assistance || 'Project enquiry',
          projectType: formData.projectType,
          message: details,
          campaign: 'Architects',
          website: formData.website,
        }),
      })

      const data = await response.json().catch(() => ({}))
      if (data.error === 'email_exists' || response.status === 409) {
        setError(DUPLICATE_EMAIL_MESSAGE)
        document.getElementById('enquiry')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
        return
      }

      if (!response.ok || data.error) {
        throw new Error(data.error || 'We could not send your enquiry. Please try again.')
      }

      setSubmitted(true)
      document.getElementById('enquiry')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    } catch (err) {
      setError(err.message || 'We could not send your enquiry. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Layout>
      <Helmet>
        <title>Architectural Collections | Stiles</title>
        <meta
          name="description"
          content="Discover a curated collection of architectural surfaces. Explore Eterea, Cortina Stone, Dolomia Stone, Easy and Beret at Stiles."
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
              <a className="cp-btn cp-btn--ghost" href="#enquiry">Discuss your project</a>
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
            <div className="cp-points cp-points--4">
              {POINTS.map((point, index) => (
                <div className="cp-point" key={point.title}>
                  <span className="cp-point__n">{`0${index + 1}`}</span>
                  <h3>{point.title}</h3>
                  <p>{point.text}</p>
                </div>
              ))}
            </div>
            <a className="cp-btn cp-btn--black cp-btn--lg" href="#enquiry">
              Discuss your project
              <ArrowRight />
            </a>
          </div>
        </section>

        <section className="cp-sec cp-sec--alt" id="enquiry">
          <div className="cp-wrap">
            <div className="cp-form-page">
              {submitted ? (
                <div className="cp-thanks">
                  <p className="cp-kicker">Project enquiry</p>
                  <h2 className="cp-h2">Your next project starts here</h2>
                  <p>Thank you for sharing your project requirements with Stiles. We look forward to exploring the possibilities with you.</p>
                  <p>Our team is taking a short festive break. Enquiries submitted during this period will be attended to from 4 January 2027.</p>
                  <a className="cp-btn cp-btn--black cp-btn--lg" href="#collections">Explore the collections</a>
                </div>
              ) : (
                <>
                  <div className="cp-enquiry__lead">
                    <BuildingIcon />
                    <p className="cp-kicker">Residential and commercial projects</p>
                  </div>
                  <h2 className="cp-h2">Let’s shape your next project</h2>
                  <p>
                    Planning a project for 2027? Share your vision and requirements with us, and let our team assist you in finding the right surfaces.
                  </p>

                  <form className="cp-form" ref={formRef} onSubmit={handleSubmit} noValidate>
                    {error && (
                      <p className="cp-form__error" role="alert">{error}</p>
                    )}

                    <div className="cp-hp" aria-hidden="true">
                      <label htmlFor="website">Website</label>
                      <input
                        id="website"
                        name="website"
                        type="text"
                        tabIndex={-1}
                        autoComplete="off"
                        value={formData.website}
                        onChange={handleChange}
                      />
                    </div>

                    <div className={`cp-field${fieldErrors.name ? ' is-invalid' : ''}`}>
                      <label htmlFor="name">Full name</label>
                      <input
                        id="name"
                        name="name"
                        type="text"
                        required
                        autoComplete="name"
                        placeholder="Name and surname"
                        value={formData.name}
                        onChange={handleChange}
                        disabled={loading}
                        aria-invalid={Boolean(fieldErrors.name)}
                        aria-describedby={fieldErrors.name ? 'name-error' : undefined}
                      />
                      {fieldErrors.name && <p className="cp-field__error" id="name-error">{fieldErrors.name}</p>}
                    </div>

                    <div className={`cp-field${fieldErrors.company ? ' is-invalid' : ''}`}>
                      <label htmlFor="company">Architectural practice / Company</label>
                      <input
                        id="company"
                        name="company"
                        type="text"
                        required
                        autoComplete="organization"
                        placeholder="Company name"
                        value={formData.company}
                        onChange={handleChange}
                        disabled={loading}
                        aria-invalid={Boolean(fieldErrors.company)}
                        aria-describedby={fieldErrors.company ? 'company-error' : undefined}
                      />
                      {fieldErrors.company && <p className="cp-field__error" id="company-error">{fieldErrors.company}</p>}
                    </div>

                    <div className={`cp-field${fieldErrors.email ? ' is-invalid' : ''}`}>
                      <label htmlFor="email">Email address</label>
                      <input
                        id="email"
                        name="email"
                        type="email"
                        required
                        autoComplete="email"
                        placeholder="Your professional email address"
                        value={formData.email}
                        onChange={handleChange}
                        disabled={loading}
                        aria-invalid={Boolean(fieldErrors.email)}
                        aria-describedby={fieldErrors.email ? 'email-error' : undefined}
                      />
                      {fieldErrors.email && <p className="cp-field__error" id="email-error">{fieldErrors.email}</p>}
                    </div>

                    <div className={`cp-field${fieldErrors.phone ? ' is-invalid' : ''}`}>
                      <label htmlFor="phone">Contact number</label>
                      <input
                        id="phone"
                        name="phone"
                        type="tel"
                        autoComplete="tel"
                        inputMode="tel"
                        placeholder="Contact number"
                        pattern="(?=.*\\d(?:.*\\d){9}).{10,24}"
                        value={formData.phone}
                        onChange={handleChange}
                        disabled={loading}
                        aria-invalid={Boolean(fieldErrors.phone)}
                        aria-describedby={fieldErrors.phone ? 'phone-error' : undefined}
                      />
                      {fieldErrors.phone && <p className="cp-field__error" id="phone-error">{fieldErrors.phone}</p>}
                    </div>

                    <div className="cp-field">
                      <label htmlFor="project">Project name and location</label>
                      <input
                        id="project"
                        name="project"
                        type="text"
                        placeholder="Project details"
                        value={formData.project}
                        onChange={handleChange}
                        disabled={loading}
                      />
                    </div>

                    <div className={`cp-field${fieldErrors.projectType ? ' is-invalid' : ''}`}>
                      <label htmlFor="projectType">Project type</label>
                      <select
                        id="projectType"
                        name="projectType"
                        required
                        value={formData.projectType}
                        onChange={handleChange}
                        disabled={loading}
                        aria-invalid={Boolean(fieldErrors.projectType)}
                        aria-describedby={fieldErrors.projectType ? 'projectType-error' : undefined}
                      >
                        <option value="">Select project type</option>
                        {PROJECT_TYPES.map((type) => (
                          <option key={type} value={type}>{type}</option>
                        ))}
                      </select>
                      {fieldErrors.projectType && <p className="cp-field__error" id="projectType-error">{fieldErrors.projectType}</p>}
                    </div>

                    <fieldset className="cp-field">
                      <legend className="cp-field__label">Collections of interest</legend>
                      <div className="cp-choice" role="radiogroup" aria-label="Collections of interest">
                        {COLLECTION_OPTIONS.map((option) => (
                          <label key={option}>
                            <input
                              type="radio"
                              name="collection"
                              value={option}
                              checked={formData.collection === option}
                              onChange={handleChange}
                              disabled={loading}
                            />
                            {option}
                          </label>
                        ))}
                      </div>
                    </fieldset>

                    <fieldset className="cp-field">
                      <legend className="cp-field__label">How can we assist you?</legend>
                      <div className="cp-choice" role="radiogroup" aria-label="How can we assist you?">
                        {ASSISTANCE_OPTIONS.map((option) => (
                          <label key={option}>
                            <input
                              type="radio"
                              name="assistance"
                              value={option}
                              checked={formData.assistance === option}
                              onChange={handleChange}
                              disabled={loading}
                            />
                            {option}
                          </label>
                        ))}
                      </div>
                    </fieldset>

                    <div className="cp-field">
                      <label htmlFor="message">Tell us more about your project</label>
                      <textarea
                        id="message"
                        name="message"
                        placeholder="Estimated quantities, timelines, design requirements..."
                        value={formData.message}
                        onChange={handleChange}
                        disabled={loading}
                      />
                    </div>

                    <div className={`cp-field${fieldErrors.consent ? ' is-invalid' : ''}`}>
                      <label className="cp-check" htmlFor="consent">
                        <input
                          id="consent"
                          name="consent"
                          type="checkbox"
                          required
                          checked={formData.consent}
                          onChange={handleChange}
                          disabled={loading}
                          aria-invalid={Boolean(fieldErrors.consent)}
                          aria-describedby={fieldErrors.consent ? 'consent-error' : undefined}
                        />
                        I agree to be contacted by Stiles regarding my project enquiry.
                      </label>
                      {fieldErrors.consent && <p className="cp-field__error" id="consent-error">{fieldErrors.consent}</p>}
                    </div>

                    <div className="cp-form__actions">
                      <button className="cp-btn cp-btn--black cp-btn--lg" type="submit" disabled={loading}>
                        {loading ? 'Sending…' : 'Submit project enquiry'}
                      </button>
                    </div>
                    <p className="cp-form__note">
                      Our team is taking a short festive break. Enquiries submitted during this period will be attended to from 4 January 2027.
                    </p>
                  </form>
                </>
              )}
            </div>
          </div>
        </section>
      </div>
    </Layout>
  )
}

export default CampaignArchitects
