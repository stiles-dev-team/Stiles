import { useEffect } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import Layout from '../layout/Layout'
import './campaign.css'

const CampaignThankYou = () => {
  const location = useLocation()
  const navigate = useNavigate()
  const submitted = Boolean(location.state?.submitted)

  useEffect(() => {
    if (!submitted) {
      navigate('/campaigns/twiggy/consult', { replace: true })
      return
    }
    window.scrollTo(0, 0)
  }, [submitted, navigate])

  if (!submitted) return null

  return (
    <Layout>
      <Helmet>
        <title>Thank you | Twiggy | Stiles</title>
        <meta name="description" content="Your Twiggy consultant enquiry has been received." />
      </Helmet>

      <div className="campaign-page">
        <section className="cp-sec cp-sec--alt">
          <div className="cp-wrap">
            <div className="cp-thanks">
              <p className="cp-kicker">The Twiggy Collection</p>
              <h1 className="cp-h2">Thank you</h1>
              <p>
                Your enquiry is with our sales team. A specialist consultant will be in touch about samples, quantities, pricing and delivery.
              </p>
              <Link className="cp-btn cp-btn--black cp-btn--lg" to="/campaigns/twiggy">
                Back to the collection
              </Link>
            </div>
          </div>
        </section>
      </div>
    </Layout>
  )
}

export default CampaignThankYou
