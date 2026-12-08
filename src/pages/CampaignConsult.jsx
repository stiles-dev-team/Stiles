import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import Layout from '../layout/Layout'
import './campaign.css'

const HELP_OPTIONS = [
  'Samples',
  'Quantities',
  'Pricing',
  'Delivery',
  'General advice',
]

const PROJECT_TYPES = [
  'Commercial',
  'Residential',
]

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

const PHONE_PATTERN = '(?=.*\\d(?:.*\\d){9}).{10,24}'

const DUPLICATE_EMAIL_MESSAGE = 'We have already captured your email and will keep you updated with the product range.'

const FIELD_MESSAGES = {
  name: { valueMissing: 'Enter your name.' },
  email: { valueMissing: 'Enter your email address.', typeMismatch: 'Enter a valid email address.' },
  phone: { valueMissing: 'Enter your phone number.', patternMismatch: 'Enter a valid phone number.' },
  town: { valueMissing: 'Choose a town or nearest branch.' },
  projectType: { valueMissing: 'Choose commercial or residential.' },
  message: { valueMissing: 'Tell us about your project.' },
}

const applyValidity = (input) => {
  input.setCustomValidity('')
  const messages = FIELD_MESSAGES[input.name]
  if (!messages) return ''

  const trimmed = input.value.trim()
  if ((input.name === 'name' || input.name === 'message' || input.name === 'phone') && trimmed === '') {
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

  input.setCustomValidity(messages.valueMissing)
  return messages.valueMissing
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

const CampaignConsult = () => {
  const navigate = useNavigate()
  const formRef = useRef(null)
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    town: '',
    help: 'Samples',
    projectType: '',
    message: '',
    website: '',
  })
  const [error, setError] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})
  const [attempted, setAttempted] = useState(false)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  useEffect(() => {
    if (!attempted || !formRef.current) return
    setFieldErrors(validateFields(formRef.current).errors)
  }, [formData, attempted])

  const handleChange = (event) => {
    const { name, value } = event.target
    if (name === 'email') setError('')
    setFormData((current) => ({ ...current, [name]: value }))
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
      const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/campaign-email.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          campaign: 'twiggy',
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

      navigate('/campaigns/twiggy/confirmation', { state: { submitted: true } })
    } catch (err) {
      setError(err.message || 'We could not send your enquiry. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Layout>
      <Helmet>
        <title>Connect with a consultant | Twiggy | Stiles</title>
        <meta
          name="description"
          content="Talk to a Stiles consultant about the Twiggy collection. Ask about samples, quantities, pricing and delivery."
        />
      </Helmet>

      <div className="campaign-page">
        <section className="cp-sec cp-sec--alt">
          <div className="cp-wrap">
            <div className="cp-form-page">
              <p className="cp-kicker">The Twiggy Collection</p>
              <h1 className="cp-h2">Connect with a Specialist Style consultant</h1>
              <p>
                Tell us about your project and a specialist sales consultant will help with samples, quantities, pricing and delivery.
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
                  <label htmlFor="name">Name</label>
                  <input
                    id="name"
                    name="name"
                    type="text"
                    required
                    autoComplete="name"
                    value={formData.name}
                    onChange={handleChange}
                    disabled={loading}
                    aria-invalid={Boolean(fieldErrors.name)}
                    aria-describedby={fieldErrors.name ? 'name-error' : undefined}
                  />
                  {fieldErrors.name && <p className="cp-field__error" id="name-error">{fieldErrors.name}</p>}
                </div>

                <div className="cp-form__row">
                  <div className={`cp-field${fieldErrors.email ? ' is-invalid' : ''}`}>
                    <label htmlFor="email">Email</label>
                    <input
                      id="email"
                      name="email"
                      type="email"
                      required
                      autoComplete="email"
                      value={formData.email}
                      onChange={handleChange}
                      disabled={loading}
                      aria-invalid={Boolean(fieldErrors.email)}
                      aria-describedby={fieldErrors.email ? 'email-error' : undefined}
                    />
                    {fieldErrors.email && <p className="cp-field__error" id="email-error">{fieldErrors.email}</p>}
                  </div>
                  <div className={`cp-field${fieldErrors.phone ? ' is-invalid' : ''}`}>
                    <label htmlFor="phone">Phone</label>
                    <input
                      id="phone"
                      name="phone"
                      type="tel"
                      required
                      autoComplete="tel"
                      inputMode="tel"
                      pattern={PHONE_PATTERN}
                      value={formData.phone}
                      onChange={handleChange}
                      disabled={loading}
                      aria-invalid={Boolean(fieldErrors.phone)}
                      aria-describedby={fieldErrors.phone ? 'phone-error' : undefined}
                    />
                    {fieldErrors.phone && <p className="cp-field__error" id="phone-error">{fieldErrors.phone}</p>}
                  </div>
                </div>

                <div className="cp-form__row">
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
                    <label htmlFor="help">How can we help?</label>
                    <CampaignSelect
                      id="help"
                      name="help"
                      value={formData.help}
                      options={HELP_OPTIONS}
                      disabled={loading}
                      onChange={handleChange}
                    />
                  </div>
                </div>

                <div className={`cp-field${fieldErrors.projectType ? ' is-invalid' : ''}`}>
                  <label htmlFor="projectType">Type of project</label>
                  <CampaignSelect
                    id="projectType"
                    name="projectType"
                    value={formData.projectType}
                    options={PROJECT_TYPES}
                    placeholder="Select"
                    required
                    invalid={Boolean(fieldErrors.projectType)}
                    disabled={loading}
                    onChange={handleChange}
                  />
                  {fieldErrors.projectType && <p className="cp-field__error" id="projectType-error">{fieldErrors.projectType}</p>}
                </div>

                <div className={`cp-field${fieldErrors.message ? ' is-invalid' : ''}`}>
                  <label htmlFor="message">Project details</label>
                  <textarea
                    id="message"
                    name="message"
                    required
                    value={formData.message}
                    onChange={handleChange}
                    disabled={loading}
                    placeholder="Space, finish (Matt or Lux), quantities, or anything else we should know."
                    aria-invalid={Boolean(fieldErrors.message)}
                    aria-describedby={fieldErrors.message ? 'message-error' : undefined}
                  />
                  {fieldErrors.message && <p className="cp-field__error" id="message-error">{fieldErrors.message}</p>}
                </div>

                <div className="cp-form__actions">
                  <button className="cp-btn cp-btn--black cp-btn--lg" type="submit" disabled={loading}>
                    {loading ? 'Sending…' : 'Send enquiry'}
                  </button>
                  <Link className="cp-btn cp-btn--outline cp-btn--lg" to="/campaigns/twiggy">
                    Back to the collection
                  </Link>
                </div>
              </form>
            </div>
          </div>
        </section>
      </div>
    </Layout>
  )
}

export default CampaignConsult
