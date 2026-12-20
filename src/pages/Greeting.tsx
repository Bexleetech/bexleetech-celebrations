
import { useEffect, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Gift,
  Heart,
  Cake,
  Star,
  Sparkles,
  Flower2,
  PartyPopper,
  Music2,
  Play,
  Pause,
  Volume2,
  VolumeX,
  ArrowRight,
} from 'lucide-react'
import { supabase } from '../lib/supabase'

type GreetingData = {
  recipient_name: string
  sender_name: string
  occasion: string
  message: string
  music_track: string
}

const musicTracks: Record<string, string> = {
  'birthday-happy': '/music/birthday.mp3',
  'birthday-party': '/music/birthday-party.mp3',
  'christmas-jingle': '/music/christmas.mp3',
  'christmas-wonder': '/music/christmas-wonder.mp3',
  'valentine-romance': '/music/valentine.mp3',
  'valentine-love': '/music/valentine-love.mp3',
  'anniversary-forever': '/music/anniversary.mp3',
  'anniversary-memories': '/music/anniversary-memories.mp3',
  'congrats-victory': '/music/congratulations.mp3',
  'congrats-achievement': '/music/achievement.mp3',
  'other-special': '/music/other.mp3',
  'other-calm': '/music/gentle.mp3',
}

const themes: Record<
  string,
  {
    title: string
    subtitle: string
    icon: typeof Gift
    emoji: string
    background: string
    accent: string
  }
> = {
  birthday: {
    title: 'Happy Birthday!',
    subtitle: 'Today is all about celebrating you.',
    icon: Cake,
    emoji: '🎂',
    background: 'radial-gradient(circle at top, #713f12, #1c102b 55%, #080e1b)',
    accent: '#fbbf24',
  },
  christmas: {
    title: 'Merry Christmas!',
    subtitle: 'May your season be filled with warmth and joy.',
    icon: Gift,
    emoji: '🎄',
    background: 'radial-gradient(circle at top, #14532d, #10251d 55%, #080e1b)',
    accent: '#4ade80',
  },
  valentine: {
    title: 'With Love ❤️',
    subtitle: 'A little reminder of how special you are.',
    icon: Heart,
    emoji: '💝',
    background: 'radial-gradient(circle at top, #881337, #301126 55%, #080e1b)',
    accent: '#fb7185',
  },
  anniversary: {
    title: 'Happy Anniversary!',
    subtitle: 'Celebrating beautiful memories together.',
    icon: Star,
    emoji: '💍',
    background: 'radial-gradient(circle at top, #713f12, #291b30 55%, #080e1b)',
    accent: '#facc15',
  },
  congratulations: {
    title: 'Congratulations!',
    subtitle: 'Your achievement deserves to be celebrated.',
    icon: PartyPopper,
    emoji: '🎉',
    background: 'radial-gradient(circle at top, #164e63, #172554 55%, #080e1b)',
    accent: '#38bdf8',
  },
  other: {
    title: 'A Special Surprise!',
    subtitle: 'Someone wanted to make your day brighter.',
    icon: Sparkles,
    emoji: '✨',
    background: 'radial-gradient(circle at top, #4c1d95, #1e1b4b 55%, #080e1b)',
    accent: '#c084fc',
  },
}

export default function Greeting() {
  const { shareCode } = useParams<{ shareCode: string }>()
  const navigate = useNavigate()

  const [greeting, setGreeting] = useState<GreetingData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [opened, setOpened] = useState(false)
  const [playing, setPlaying] = useState(false)
  const [muted, setMuted] = useState(false)

  const audioRef = useRef<HTMLAudioElement | null>(null)

  useEffect(() => {
    let active = true

    async function loadGreeting() {
      if (!shareCode) {
        setError('This greeting link is invalid.')
        setLoading(false)
        return
      }

      try {
        const { data, error: fetchError } = await supabase.rpc(
          'get_greeting',
          { share_code_input: shareCode }
        )

        if (fetchError) throw fetchError

        if (!data) {
          throw new Error('This greeting could not be found.')
        }

        if (active) {
          setGreeting(data as GreetingData)
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : 'Something went wrong while loading this greeting.'
          )
        }
      } finally {
        if (active) setLoading(false)
      }
    }

    loadGreeting()

    return () => {
      active = false
    }
  }, [shareCode])

  const theme = greeting
    ? themes[greeting.occasion] || themes.other
    : themes.other

  const musicUrl = greeting
    ? musicTracks[greeting.music_track]
    : undefined

  useEffect(() => {
    if (!musicUrl) return

    const audio = new Audio(musicUrl)
    audio.loop = true
    audio.volume = muted ? 0 : 0.65
    audioRef.current = audio

    return () => {
      audio.pause()
      audioRef.current = null
    }
  }, [musicUrl])

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = muted ? 0 : 0.65
    }
  }, [muted])

  const openGreeting = async () => {
    setOpened(true)

    if (audioRef.current && musicUrl) {
      try {
        await audioRef.current.play()
        setPlaying(true)
      } catch {
        setPlaying(false)
      }
    }
  }

  const toggleMusic = async () => {
    const audio = audioRef.current
    if (!audio) return

    if (playing) {
      audio.pause()
      setPlaying(false)
    } else {
      try {
        await audio.play()
        setPlaying(true)
      } catch {
        setPlaying(false)
      }
    }
  }

  if (loading) {
    return (
      <main className="greeting-loading">
        <div className="loading-symbol">
          <Sparkles size={32} />
        </div>
        <h2>Preparing something special...</h2>
        <p>Your surprise is almost ready.</p>

        <style>{`
          .greeting-loading {
            min-height: 100vh;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            background: #080e1b;
            color: #eaf0fa;
            font-family: Inter, system-ui, sans-serif;
            text-align: center;
            padding: 25px;
          }
          .loading-symbol {
            color: #38bdf8;
            animation: greetingPulse 1.5s infinite;
          }
          .greeting-loading p { color: #94a3b8; }
          @keyframes greetingPulse {
            50% { transform: scale(1.25); opacity: .5; }
          }
        `}</style>
      </main>
    )
  }

  if (error || !greeting) {
    return (
      <main className="greeting-error">
        <Gift size={45} />
        <h1>Oops! This surprise isn't available.</h1>
        <p>{error || 'We could not find this greeting.'}</p>
        <a href="/">Visit BexleeTech</a>

        <style>{`
          .greeting-error {
            min-height: 100vh;
            display: flex;
            flex-direction: column;
            justify-content: center;
            align-items: center;
            text-align: center;
            padding: 25px;
            background: #080e1b;
            color: #eaf0fa;
            font-family: Inter, system-ui, sans-serif;
          }
          .greeting-error svg { color: #38bdf8; }
          .greeting-error p { color: #94a3b8; }
          .greeting-error a {
            color: #38bdf8;
            margin-top: 15px;
            text-decoration: none;
          }
        `}</style>
      </main>
    )
  }

  const Icon = theme.icon

  return (
    <main
      className="greeting-page"
      style={{ background: theme.background }}
    >
      <div className="greeting-glow" />

      <header className="greeting-brand">
        <div className="greeting-brand-mark">B</div>
        <span>
          Bexlee<strong>Tech</strong>
        </span>
      </header>

      <div className="floating-decoration decoration-one">
        {theme.emoji}
      </div>
      <div className="floating-decoration decoration-two">
        {theme.emoji}
      </div>
      <div className="floating-decoration decoration-three">
        ✨
      </div>

      <AnimatePresence mode="wait">
        {!opened ? (
          <motion.section
            key="cover"
            className="greeting-cover"
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.08 }}
            transition={{ duration: 0.6 }}
          >
            <div
              className="cover-icon"
              style={{ color: theme.accent }}
            >
              <Icon size={48} strokeWidth={1.5} />
            </div>

            <div className="cover-label">
              <Sparkles size={14} />
              SOMEONE HAS A SURPRISE FOR YOU
            </div>

            <h1>Hey, {greeting.recipient_name}!</h1>

            <p>You have a special message waiting for you.</p>

            <motion.button
              className="open-surprise-btn"
              onClick={openGreeting}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.96 }}
              style={{
                background: theme.accent,
                color: '#101827',
              }}
            >
              <Gift size={19} />
              Open your surprise
              <ArrowRight size={17} />
            </motion.button>

            <span className="cover-small">
              Made with a little love and creativity.
            </span>
          </motion.section>
        ) : (
          <motion.section
            key="message"
            className="greeting-message"
            initial={{ opacity: 0, y: 35 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <motion.div
              className="message-icon"
              style={{ color: theme.accent }}
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{
                type: 'spring',
                stiffness: 180,
                delay: 0.2,
              }}
            >
              <Icon size={48} strokeWidth={1.4} />
            </motion.div>

            <div
              className="message-label"
              style={{ color: theme.accent }}
            >
              {theme.emoji} A MESSAGE JUST FOR YOU {theme.emoji}
            </div>

            <h1>{theme.title}</h1>
            <p className="message-subtitle">{theme.subtitle}</p>

            <div className="personal-message-card">
              <div className="recipient-heading">
                Dear {greeting.recipient_name},
              </div>

              <div className="personal-message">
                {greeting.message}
              </div>

              <div className="message-signature">
                With love,
                <strong>{greeting.sender_name}</strong>
                <Heart
                  size={18}
                  fill={theme.accent}
                  color={theme.accent}
                />
              </div>
            </div>

            {musicUrl && (
              <div className="music-controls">
                <Music2 size={18} />

                <span>
                  {playing
                    ? 'Music is playing'
                    : 'Your special soundtrack'}
                </span>

                <button
                  onClick={toggleMusic}
                  aria-label={playing ? 'Pause music' : 'Play music'}
                >
                  {playing ? <Pause size={18} /> : <Play size={18} />}
                </button>

                <button
                  onClick={() => setMuted(value => !value)}
                  aria-label={muted ? 'Unmute music' : 'Mute music'}
                >
                  {muted ? (
                    <VolumeX size={18} />
                  ) : (
                    <Volume2 size={18} />
                  )}
                </button>
              </div>
            )}

            <div className="ending-decoration">
              <Flower2 size={20} />
              <span>Made to make you smile.</span>
              <Sparkles size={20} />
            </div>

            <motion.div
              className="create-own-section"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5, duration: 0.6 }}
            >
              <p>
                Loved this surprise? Make someone else's day special too.
              </p>

              <motion.button
                className="create-own-btn"
                onClick={() => navigate('/create')}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.96 }}
              >
                <Gift size={19} />
                Create Your Own Greeting
                <ArrowRight size={17} />
              </motion.button>

              <span className="create-own-note">
                Personalise a message and share your own surprise.
              </span>
            </motion.div>
          </motion.section>
        )}
      </AnimatePresence>

      <footer className="greeting-footer">
        <span>
          Created with <Heart size={12} fill="#fb7185" color="#fb7185" /> by
        </span>
        <strong>BexleeTech</strong>
      </footer>

      <style>{`
        * {
          box-sizing: border-box;
        }

        .greeting-page {
          min-height: 100vh;
          width: 100%;
          position: relative;
          overflow: hidden;
          display: flex;
          flex-direction: column;
          align-items: center;
          padding: 25px 18px 35px;
          color: #f8fafc;
          font-family: Inter, system-ui, sans-serif;
        }

        .greeting-glow {
          position: absolute;
          width: 500px;
          height: 500px;
          border-radius: 50%;
          background: ${theme.accent};
          opacity: .07;
          filter: blur(110px);
          top: 15%;
          left: 50%;
          transform: translateX(-50%);
          pointer-events: none;
        }

        .greeting-brand {
          z-index: 2;
          display: flex;
          align-items: center;
          gap: 10px;
          font-size: 17px;
          font-weight: 750;
          letter-spacing: -.5px;
        }

        .greeting-brand strong {
          color: #38bdf8;
        }

        .greeting-brand-mark {
          width: 35px;
          height: 35px;
          display: grid;
          place-items: center;
          border-radius: 11px;
          background: linear-gradient(135deg, #38bdf8, #2563eb);
          color: #fff;
          font-size: 21px;
          font-weight: 900;
        }

        .floating-decoration {
          position: absolute;
          font-size: 35px;
          opacity: .25;
          animation: floatDecoration 5s ease-in-out infinite;
          pointer-events: none;
        }

        .decoration-one {
          top: 23%;
          left: 9%;
        }

        .decoration-two {
          bottom: 24%;
          right: 9%;
          animation-delay: 1.5s;
        }

        .decoration-three {
          top: 52%;
          right: 12%;
          font-size: 25px;
          animation-delay: 2s;
        }

        @keyframes floatDecoration {
          50% { transform: translateY(-18px) rotate(12deg); }
        }

        .greeting-cover,
        .greeting-message {
          position: relative;
          z-index: 1;
          width: 100%;
          max-width: 650px;
          margin: auto;
          text-align: center;
          padding: 45px 25px;
        }

        .cover-icon,
        .message-icon {
          margin-bottom: 25px;
        }

        .cover-label,
        .message-label {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          font-size: 10px;
          letter-spacing: 2px;
          font-weight: 800;
          color: ${theme.accent};
          margin-bottom: 20px;
        }

        .greeting-cover h1,
        .greeting-message h1 {
          font-size: clamp(36px, 8vw, 65px);
          line-height: 1.08;
          letter-spacing: -2.5px;
          margin: 0 0 17px;
          font-weight: 850;
        }

        .greeting-cover p,
        .message-subtitle {
          color: #cbd5e1;
          font-size: 16px;
          line-height: 1.7;
        }

        .open-surprise-btn {
          margin-top: 30px;
          border: none;
          border-radius: 50px;
          padding: 17px 25px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 12px;
          font-size: 14px;
          font-weight: 800;
          cursor: pointer;
          box-shadow: 0 12px 40px rgba(0,0,0,.25);
        }

        .cover-small {
          display: block;
          color: #94a3b8;
          font-size: 11px;
          margin-top: 28px;
        }

        .personal-message-card {
          margin: 35px auto 0;
          max-width: 550px;
          padding: 32px 28px;
          border: 1px solid rgba(255,255,255,.14);
          background: rgba(255,255,255,.075);
          backdrop-filter: blur(18px);
          border-radius: 25px;
          box-shadow: 0 20px 65px rgba(0,0,0,.2);
          text-align: left;
        }

        .recipient-heading {
          font-size: 18px;
          font-weight: 750;
          margin-bottom: 22px;
          color: ${theme.accent};
        }

        .personal-message {
          white-space: pre-wrap;
          overflow-wrap: anywhere;
          color: #f1f5f9;
          font-size: 16px;
          line-height: 1.95;
        }

        .message-signature {
          display: flex;
          align-items: center;
          gap: 9px;
          margin-top: 30px;
          padding-top: 22px;
          border-top: 1px solid rgba(255,255,255,.12);
          color: #cbd5e1;
          flex-wrap: wrap;
        }

        .message-signature strong {
          color: #fff;
        }

        .music-controls {
          margin: 25px auto 0;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 13px;
          color: #cbd5e1;
          font-size: 12px;
        }

        .music-controls button {
          width: 37px;
          height: 37px;
          display: grid;
          place-items: center;
          border: 1px solid rgba(255,255,255,.2);
          border-radius: 50%;
          background: rgba(255,255,255,.08);
          color: white;
          cursor: pointer;
        }

        .ending-decoration {
          display: flex;
          justify-content: center;
          align-items: center;
          gap: 12px;
          color: ${theme.accent};
          margin-top: 32px;
          font-size: 12px;
        }

        .create-own-section {
          margin: 35px auto 5px;
          padding: 25px 20px;
          max-width: 500px;
          border: 1px solid rgba(56, 189, 248, .2);
          background: rgba(15, 23, 42, .45);
          border-radius: 22px;
          text-align: center;
        }

        .create-own-section p {
          color: #cbd5e1;
          font-size: 14px;
          line-height: 1.7;
          margin: 0 0 18px;
        }

        .create-own-btn {
          padding: 15px 24px;
          border: 1px solid rgba(56, 189, 248, .4);
          border-radius: 50px;
          background: linear-gradient(135deg, #0284c7, #2563eb);
          color: white;
          font-size: 14px;
          font-weight: 800;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 12px;
          cursor: pointer;
          box-shadow: 0 10px 35px rgba(2, 132, 199, .2);
        }

        .create-own-note {
          display: block;
          margin-top: 14px;
          color: #94a3b8;
          font-size: 11px;
          line-height: 1.6;
        }

        .greeting-footer {
          position: relative;
          z-index: 2;
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          justify-content: center;
          gap: 5px;
          color: #94a3b8;
          font-size: 11px;
          padding-top: 20px;
        }

        .greeting-footer span {
          display: flex;
          align-items: center;
          gap: 4px;
        }

        .greeting-footer strong {
          color: #38bdf8;
        }

        @media (max-width: 600px) {
          .greeting-page {
            padding: 20px 12px 25px;
          }

          .greeting-cover,
          .greeting-message {
            padding: 35px 12px;
          }

          .personal-message-card {
            padding: 25px 20px;
            border-radius: 20px;
          }

          .personal-message {
            font-size: 15px;
          }

          .decoration-one {
            left: 3%;
          }

          .decoration-two {
            right: 3%;
          }

          .create-own-section {
            padding: 22px 14px;
          }

          .create-own-btn {
            width: 100%;
            padding: 15px 12px;
            font-size: 12px;
            gap: 8px;
          }
        }
      `}</style>
    </main>
  )
}
