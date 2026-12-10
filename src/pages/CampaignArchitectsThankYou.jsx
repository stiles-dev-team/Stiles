import { useEffect } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import Layout from '../layout/Layout'
import './campaign.css'

const CampaignArchitectsThankYou = () => {
  const location = useLocation()
  const navigate = useNavigate()
  const submitted = Boolean(location.state?.submitted)

  useEffect(() => {
    if (!submitted) {
      navigate('/campaigns/architects', { replace: true })
      return
    }
    window.scrollTo(0, 0)
  }, [submitted, navigate])

  if (!submitted) return null

  return (
    <Layout>
      <Helmet>
        <title>Thank you | Architectural Collections | Stiles</title>
        <meta name="description" content="Your architectural project enquiry has been received." />
      </Helmet>

      <div className="campaign-page">
        <section className="cp-sec cp-sec--alt">
          <div className="cp-wrap">
            <div className="cp-thanks">
              <p className="cp-kicker">Project enquiry</p>
              <h1 className="cp-h2">Your next project starts here</h1>
              <p>
                Thank you for sharing your project requirements with Stiles. We look forward to exploring the possibilities with you.
              </p>
              <p>
                Our team is taking a short festive break. Enquiries submitted during this period will be attended to from 4 January 2027.
              </p>
              <p>
                In the meantime, we invite you to continue exploring our collections and gathering inspiration for your upcoming projects.
              </p>
              <Link className="cp-btn cp-btn--black cp-btn--lg" to="/campaigns/architects">
                Explore the collections
              </Link>
            </div>
          </div>
        </section>
      </div>
    </Layout>
  )
}

export default CampaignArchitectsThankYou
