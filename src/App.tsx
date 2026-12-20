
import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import {
  Route,
  Routes,
  useLocation,
  useNavigate,
} from 'react-router-dom'

import Studio from './pages/studio'
import Greeting from './pages/Greeting'
import Admin from './pages/Admin'

import {
  ArrowRight,
  Sparkles,
  Gift,
  Cake,
  Heart,
  PartyPopper,
  Star,
  Send,
  Globe2,
  CheckCircle2,
  ShieldCheck,
} from 'lucide-react'

const SITE_URL =
  'https://bexleetech-celebration.beckhamnuwamanya.workers.dev'

const occasions = [
  {
    id: 'birthday',
    title: 'Birthdays',
    description: 'Make their special day unforgettable.',
    icon: Cake,
  },
  {
    id: 'christmas',
    title: 'Christmas',
    description: 'Share warmth, joy and festive surprises.',
    icon: Gift,
  },
  {
    id: 'valentine',
    title: "Valentine's Day",
    description: 'Express your love in a special way.',
    icon: Heart,
  },
  {
    id: 'anniversary',
    title: 'Anniversaries',
    description: 'Celebrate memories and beautiful moments.',
    icon: Star,
  },
  {
    id: 'congratulations',
    title: 'Congratulations',
    description: 'Celebrate achievements and milestones.',
    icon: PartyPopper,
  },
  {
    id: 'other',
    title: 'Other occasions',
    description: 'Create a surprise for any special moment.',
    icon: Sparkles,
  },
]

const steps = [
  {
    number: '01',
    title: 'Choose an occasion',
    description:
      'Select the celebration and discover a beautiful greeting template.',
  },
  {
    number: '02',
    title: 'Make it personal',
    description:
      'Add names, your message and other special touches.',
  },
  {
    number: '03',
    title: 'Complete payment and share',
    description:
      'Submit your payment reference and receive your greeting link after verification.',
  },
]

function RouteSEO() {
  const { pathname } = useLocation()

  useEffect(() => {
    const isHome = pathname === '/'
    const isAdmin =
      pathname === '/admin' || pathname.startsWith('/admin/')

    let pageTitle = 'BexleeTech Celebrations'
    let robotsContent = 'noindex, follow'

    if (isHome) {
      pageTitle =
        'BexleeTech Celebrations | Personalised Digital Greetings'
      robotsContent = 'index, follow, max-image-preview:large'
    } else if (pathname === '/create') {
      pageTitle =
        'Create a Personalised Greeting | BexleeTech Celebrations'
    } else if (pathname.startsWith('/greeting/')) {
      pageTitle =
        'Your Personalised Greeting | BexleeTech Celebrations'
    } else if (isAdmin) {
      pageTitle = 'Administrator | BexleeTech Celebrations'
      robotsContent = 'noindex, nofollow'
    }

    document.title = pageTitle

    let robots = document.querySelector(
      'meta[name="robots"]'
    ) as HTMLMetaElement | null

    if (!robots) {
      robots = document.createElement('meta')
      robots.name = 'robots'
      document.head.appendChild(robots)
    }

    robots.content = robotsContent

    let canonical = document.querySelector(
      'link[rel="canonical"]'
    ) as HTMLLinkElement | null

    if (isHome) {
      if (!canonical) {
        canonical = document.createElement('link')
        canonical.rel = 'canonical'
        document.head.appendChild(canonical)
      }

      canonical.href = `${SITE_URL}/`
    } else if (canonical) {
      canonical.remove()
    }
  }, [pathname])

  return null
}

function HomePage() {
  const navigate = useNavigate()
  const [selectedOccasion, setSelectedOccasion] =
    useState<string | null>(null)

  const scrollToOccasions = () => {
    document.getElementById('occasions')?.scrollIntoView({
      behavior: 'smooth',
    })
  }

  const handleCreate = () => {
    if (!selectedOccasion) {
      scrollToOccasions()
      return
    }

    navigate(`/create?occasion=${selectedOccasion}`)
  }

  return (
    <div className="home-page">
      <header className="container">
        <nav className="navbar">
          <a
            href="/"
            className="brand"
            aria-label="BexleeTech Celebrations home"
          >
            <div className="brand-mark">B</div>
            <div>
              Bexlee<span>Tech</span>
              <small className="brand-subtitle">CELEBRATIONS</small>
            </div>
          </a>

          <div className="nav-links">
            <a href="/">Home</a>
            <a href="#occasions">Occasions</a>
            <a href="#how-it-works">How it works</a>
            <a href="#about">About</a>
          </div>

          <button className="nav-cta" onClick={scrollToOccasions}>
            Create greeting <ArrowRight size={15} />
          </button>
        </nav>
      </header>

      <main>
        <section className="container hero">
          <motion.div
            className="hero-content"
            initial={{ opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
          >
            <div className="eyebrow">
              <Sparkles size={14} />
              BEXLEETECH CELEBRATIONS
            </div>

            <h1>
              Make every moment
              <br />
              <span className="gradient-text">feel special.</span>
            </h1>

            <p className="hero-description">
              Turn meaningful moments into unforgettable surprises.
              Create beautiful personalised digital greetings, add
              your own heartfelt message and share something special
              with the people who matter.
            </p>

            <div className="hero-actions">
              <button className="primary-btn" onClick={scrollToOccasions}>
                Create a greeting <ArrowRight size={17} />
              </button>

              <a href="#how-it-works" className="secondary-btn">
                Discover how it works
              </a>
            </div>

            <p className="hero-note">
              <CheckCircle2 size={13} style={{ verticalAlign: 'middle' }} />{' '}
              Personalised surprises · Easy sharing · Made for meaningful moments
            </p>
          </motion.div>
        </section>

        <section className="container section" id="occasions">
          <motion.div
            className="section-heading"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <div className="eyebrow">
              <Gift size={14} /> FIND YOUR MOMENT
            </div>

            <h2>What are we celebrating?</h2>

            <p>
              Every special moment deserves a thoughtful surprise.
              Choose an occasion and let's create something memorable.
            </p>
          </motion.div>

          <div className="occasions">
            {occasions.map((occasion, index) => {
              const Icon = occasion.icon
              const isSelected = selectedOccasion === occasion.id

              return (
                <motion.button
                  key={occasion.id}
                  type="button"
                  className={`home-occasion-card ${isSelected ? 'selected' : ''}`}
                  onClick={() => setSelectedOccasion(occasion.id)}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.07 }}
                  aria-pressed={isSelected}
                >
                  <div className="occasion-icon">
                    <Icon size={22} />
                  </div>

                  <h3>{occasion.title}</h3>
                  <p>{occasion.description}</p>
                </motion.button>
              )
            })}
          </div>

          {selectedOccasion && (
            <motion.div
              className="selected-message"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              <CheckCircle2 size={16} />{' '}
              {occasions.find(
                item => item.id === selectedOccasion
              )?.title}{' '}
              selected.
            </motion.div>
          )}

          <div style={{ textAlign: 'center', marginTop: 27 }}>
            <button className="primary-btn" onClick={handleCreate}>
              Continue to create <ArrowRight size={17} />
            </button>
          </div>
        </section>

        <section className="container section" id="how-it-works">
          <div className="section-heading">
            <div className="eyebrow">
              <Sparkles size={14} /> SIMPLE AND SPECIAL
            </div>

            <h2>Three steps. One beautiful surprise.</h2>

            <p>
              Creating and sharing a personalised greeting should be effortless.
            </p>
          </div>

          <div className="how-grid">
            {steps.map((step, index) => (
              <motion.div
                key={step.number}
                className="how-card"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.12 }}
              >
                <div className="step-number">STEP {step.number}</div>
                <h3>{step.title}</h3>
                <p>{step.description}</p>
              </motion.div>
            ))}
          </div>
        </section>

        <section className="container section" id="about">
          <div className="income-banner">
            <div>
              <div className="eyebrow">
                <Globe2 size={14} /> MADE TO CONNECT THE WORLD
              </div>

              <h2>A special message knows no borders.</h2>

              <p>
                From Uganda to the rest of the world, BexleeTech is
                building beautiful digital experiences that bring
                people closer, one meaningful moment at a time.
              </p>
            </div>

            <button className="primary-btn" onClick={handleCreate}>
              Start creating <Send size={16} />
            </button>
          </div>
        </section>
      </main>

      <footer className="container footer">
        <div>
          © {new Date().getFullYear()} <strong>BexleeTech</strong>. All rights
          reserved.
        </div>

        <div>Make Every Moment Feel Special.</div>

        <div className="footer-admin">
          <button
            type="button"
            className="secondary-btn"
            onClick={() => navigate('/admin')}
          >
            <ShieldCheck size={15} />
            Administrator
          </button>
        </div>
      </footer>
    </div>
  )
}

function App() {
  return (
    <>
      <RouteSEO />

      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/create" element={<Studio />} />
        <Route path="/greeting/:shareCode" element={<Greeting />} />
        <Route path="/admin" element={<Admin />} />
        <Route path="/admin/login" element={<Admin />} />
        <Route path="*" element={<HomePage />} />
      </Routes>
    </>
  )
}

export default App
