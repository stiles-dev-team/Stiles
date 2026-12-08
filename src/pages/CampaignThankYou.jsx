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
      navigate('/campaigns/twiggy/connect', { replace: true })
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
              <h1 className="cp-h2">Your next project starts here!</h1>
              <p>
                Thank you for sharing your project requirements with Stiles. We look forward to exploring the possibilities with you.
              </p>
              <p>
                Our team is currently taking a short festive break and will be attending to project enquiries from 4 January 2027.
              </p>
              <p>
                In the meantime, we invite you to continue exploring our collections and gathering inspiration for your upcoming projects.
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
