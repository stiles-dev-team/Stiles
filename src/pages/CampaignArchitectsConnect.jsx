import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import Layout from '../layout/Layout'
import './campaign.css'

const PROJECT_TYPES = ['Residential', 'Commercial']

const BRANCHES = [
  'Cape Town (Paarden Eiland)',
  'Somerset West',
  'Paarl',
  'West Coast',
  'George',
  'Mossel Bay',
  'Pretoria (Menlyn Maine)',
  'Centurion',
  'Rustenburg',
  'Polokwane',
]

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
  town: { valueMissing: 'Choose a town or nearest branch.' },
  projectType: { valueMissing: 'Choose residential or commercial.' },
  assistance: { valueMissing: 'Choose how we can assist you.' },
  consent: { valueMissing: 'Agree to be contacted about your project enquiry.' },
}

const BuildingIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M4 20h16M6 20V6l6-3 6 3v14" />
    <path d="M10 20v-4h4v4M9 9h.01M15 9h.01M9 13h.01M15 13h.01" />
  </svg>
)

const CampaignSelect = ({ id, name, value, options, placeholder, required, invalid, disabled, onChange }) => {
  const [open, setOpen] = useState(false)
  const rootRef = useRef(null)

  useEffect(() => {
    if (!open) return undefined

    const closeOnOutside = (event) => {
      if (!rootRef.current?.contains(event.target)) setOpen(false)
    }
    const closeOnEscape = (event) => {
      if (event.key === 'Escape') setOpen(false)
    }

    document.addEventListener('pointerdown', closeOnOutside)
    document.addEventListener('keydown', closeOnEscape)
    return () => {
      document.removeEventListener('pointerdown', closeOnOutside)
      document.removeEventListener('keydown', closeOnEscape)
    }
  }, [open])

  const choose = (option) => {
    onChange({ target: { name, value: option } })
    setOpen(false)
  }

  return (
    <div className={`cp-select${open ? ' is-open' : ''}`} ref={rootRef}>
      <button
        id={id}
        type="button"
        className="cp-select__btn"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={`${id}-list`}
        aria-invalid={invalid || undefined}
        aria-describedby={invalid ? `${id}-error` : undefined}
        disabled={disabled}
        onClick={() => setOpen((current) => !current)}
      >
        <span className={value ? undefined : 'is-placeholder'}>{value || placeholder}</span>
      </button>
      {open && (
        <ul id={`${id}-list`} className="cp-select__list" role="listbox" aria-labelledby={id}>
          {options.map((option) => (
            <li key={option}>
              <button
                type="button"
                role="option"
                aria-selected={option === value}
                className={option === value ? 'is-selected' : undefined}
                onClick={() => choose(option)}
              >
                {option}
              </button>
            </li>
          ))}
        </ul>
      )}
      {required && (
        <input
          className="cp-select__required"
          name={name}
          tabIndex={-1}
          aria-hidden="true"
          value={value}
          required
          onChange={() => {}}
        />
      )}
    </div>
  )
}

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
  if (input.name === 'assistance' && !input.form?.querySelector('input[name="assistance"]:checked')) {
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
  town: '',
  help: '',
  project: '',
  projectType: '',
  collection: '',
  assistance: '',
  message: '',
  consent: false,
  website: '',
}

const CampaignArchitectsConnect = () => {
  const formRef = useRef(null)
  const [formData, setFormData] = useState(EMPTY_ENQUIRY)
  const [error, setError] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})
  const [attempted, setAttempted] = useState(false)
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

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

    setLoading(true)

    try {
      const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/campaign-email-architects.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.name.trim(),
          company: formData.company.trim(),
          email: formData.email.trim(),
          phone: formData.phone.trim(),
          town: formData.town,
          help: formData.help,
          project: formData.project.trim(),
          projectType: formData.projectType,
          collection: formData.collection,
          assistance: formData.assistance,
          message: formData.message.trim(),
          consent: formData.consent,
          campaign: 'architects',
          website: formData.website,
        }),
      })

      const data = await response.json().catch(() => ({}))
      if (data.error === 'email_exists' || response.status === 409) {
        setError(DUPLICATE_EMAIL_MESSAGE)
        document.querySelector('.cp-form')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
        return
      }

      if (!response.ok || data.error) {
        throw new Error(data.error || 'We could not send your enquiry. Please try again.')
      }

      navigate('/campaigns/architects/confirmation', { state: { submitted: true } })
    } catch (err) {
      setError(err.message || 'We could not send your enquiry. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Layout>
      <Helmet>
        <title>Project enquiry | Architectural Collections | Stiles</title>
        <meta
          name="description"
          content="Share your project requirements with Stiles and let our team help you find the right architectural surfaces."
        />
      </Helmet>

      <div className="campaign-page">
        <section className="cp-sec cp-sec--alt">
          <div className="cp-wrap">
            <div className="cp-form-page">
              <h1 className="cp-h2">Let’s shape your next project</h1>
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

                <div className={`cp-field${fieldErrors.town ? ' is-invalid' : ''}`}>
                  <label htmlFor="town">Town or nearest branch</label>
                  <CampaignSelect
                    id="town"
                    name="town"
                    value={formData.town}
                    options={BRANCHES}
                    placeholder="Select"
                    required
                    invalid={Boolean(fieldErrors.town)}
                    disabled={loading}
                    onChange={handleChange}
                  />
                  {fieldErrors.town && <p className="cp-field__error" id="town-error">{fieldErrors.town}</p>}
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
                  <CampaignSelect
                    id="projectType"
                    name="projectType"
                    value={formData.projectType}
                    options={PROJECT_TYPES}
                    placeholder="Select project type"
                    required
                    invalid={Boolean(fieldErrors.projectType)}
                    disabled={loading}
                    onChange={handleChange}
                  />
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

                <fieldset className={`cp-field${fieldErrors.assistance ? ' is-invalid' : ''}`} id="assistance">
                  <legend className="cp-field__label">How can we assist you?</legend>
                  <div className="cp-choice" role="radiogroup" aria-label="How can we assist you?" aria-required="true">
                    {ASSISTANCE_OPTIONS.map((option) => (
                      <label key={option}>
                        <input
                          type="radio"
                          name="assistance"
                          value={option}
                          required
                          checked={formData.assistance === option}
                          onChange={handleChange}
                          disabled={loading}
                          aria-invalid={Boolean(fieldErrors.assistance)}
                          aria-describedby={fieldErrors.assistance ? 'assistance-error' : undefined}
                        />
                        {option}
                      </label>
                    ))}
                  </div>
                  {fieldErrors.assistance && <p className="cp-field__error" id="assistance-error">{fieldErrors.assistance}</p>}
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
                  <Link className="cp-btn cp-btn--outline cp-btn--lg" to="/campaigns/architects">
                    Back to the collections
                  </Link>
                </div>
                <p className="cp-form__note">
                  Our team is taking a short festive break. Enquiries submitted during this period will be attended to from 4 January 2027.
                </p>
              </form>
            </div>
          </div>
        </section>
      </div>
    </Layout>
  )
}

export default CampaignArchitectsConnect
