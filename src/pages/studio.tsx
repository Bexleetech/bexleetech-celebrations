import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'

import {
  ArrowLeft,
  ArrowRight,
  Cake,
  Gift,
  Heart,
  Star,
  Sparkles,
  Eye,
  X,
  Trophy,
  Flower2,
  Music2,
  Play,
  Pause,
  Volume2,
  VolumeX,
  Check,
  Copy,
  MessageCircle,
  Send,
  Share2,
  ShieldCheck,
  Smartphone,
  Clock,
  AlertCircle,
  RefreshCw,
} from 'lucide-react'

import { supabase } from '../lib/supabase'

const occasions = [
  { id: 'birthday', name: 'Birthday', icon: Cake },
  { id: 'christmas', name: 'Christmas', icon: Gift },
  { id: 'valentine', name: "Valentine's Day", icon: Heart },
  { id: 'anniversary', name: 'Anniversary', icon: Flower2 },
  { id: 'congratulations', name: 'Congratulations', icon: Trophy },
  { id: 'other', name: 'Other occasion', icon: Star },
]

type OccasionId = typeof occasions[number]['id']

const themes: Record<OccasionId, {
  heading: string
  subtitle: string
  background: string
  accent: string
  label: string
}> = {
  birthday: {
    heading: 'HAPPY BIRTHDAY',
    subtitle: 'Today is all about celebrating you!',
    background: 'linear-gradient(145deg,#260b39,#79235e,#d85d65,#f6a45d)',
    accent: '#ffe7a5',
    label: 'LET THE CELEBRATION BEGIN',
  },
  christmas: {
    heading: 'MERRY CHRISTMAS',
    subtitle: 'May your home be filled with warmth, peace and joy.',
    background: 'linear-gradient(145deg,#031d18,#075239,#14764c,#092c25)',
    accent: '#f8dc91',
    label: 'A SEASON OF WONDER',
  },
  valentine: {
    heading: 'HAPPY VALENTINE’S DAY',
    subtitle: 'A little reminder that you are truly special.',
    background: 'linear-gradient(145deg,#320519,#8b123e,#d82c65,#f0809d)',
    accent: '#ffd4e1',
    label: 'SENT WITH LOVE',
  },
  anniversary: {
    heading: 'HAPPY ANNIVERSARY',
    subtitle: 'Here is to love, memories and forever.',
    background: 'linear-gradient(145deg,#1a100b,#57351d,#98703c,#d1ad70)',
    accent: '#ffebbd',
    label: 'A BEAUTIFUL JOURNEY',
  },
  congratulations: {
    heading: 'CONGRATULATIONS!',
    subtitle: 'Your dedication has brought you this wonderful moment.',
    background: 'linear-gradient(145deg,#10153e,#263e83,#5746a0,#a16bc0)',
    accent: '#ffe58b',
    label: 'A MOMENT OF TRIUMPH',
  },
  other: {
    heading: 'JUST FOR YOU',
    subtitle: 'Some moments deserve a beautiful celebration.',
    background: 'linear-gradient(145deg,#0b2238,#245474,#477e96,#91b7c5)',
    accent: '#e2f8ff',
    label: 'A SPECIAL MESSAGE',
  },
}

type Track = {
  id: string
  name: string
  description: string
  icon: string
  src: string
}

type PaymentMethod = {
  method_code: string
  display_name: string
  merchant_code: string
  instructions: string
  amount: number
  currency: string
}

type PaymentStatus = {
  status: string
  share_code: string | null
  amount: number
  currency: string
  payment_method: string
}

type ExchangeRate = {
  currency_code: string
  currency_name: string
  currency_symbol: string | null
  exchange_rate: number
  rate_date: string
}

const musicLibrary: Record<OccasionId, Track[]> = {
  birthday: [
    {
      id: 'birthday-happy',
      name: 'Birthday Celebration',
      description: 'Cheerful and joyful birthday instrumental',
      icon: '🎂',
      src: '/music/birthday.mp3',
    },
    {
      id: 'birthday-party',
      name: 'Party Time',
      description: 'A lively party atmosphere',
      icon: '🎉',
      src: '/music/birthday-party.mp3',
    },
  ],
  christmas: [
    {
      id: 'christmas-jingle',
      name: 'Jingle Bells',
      description: 'Festive Christmas bells and melody',
      icon: '🔔',
      src: '/music/christmas.mp3',
    },
    {
      id: 'christmas-wonder',
      name: 'Christmas Wonder',
      description: 'Peaceful and magical Christmas music',
      icon: '❄️',
      src: '/music/christmas-wonder.mp3',
    },
  ],
  valentine: [
    {
      id: 'valentine-romance',
      name: 'Romantic Moments',
      description: 'Soft romantic piano instrumental',
      icon: '❤️',
      src: '/music/valentine.mp3',
    },
    {
      id: 'valentine-love',
      name: 'Love Melody',
      description: 'A beautiful melody for someone special',
      icon: '🌹',
      src: '/music/valentine-love.mp3',
    },
  ],
  anniversary: [
    {
      id: 'anniversary-forever',
      name: 'Forever Together',
      description: 'Elegant and emotional instrumental',
      icon: '💍',
      src: '/music/anniversary.mp3',
    },
    {
      id: 'anniversary-memories',
      name: 'Beautiful Memories',
      description: 'Gentle music for unforgettable memories',
      icon: '✨',
      src: '/music/anniversary-memories.mp3',
    },
  ],
  congratulations: [
    {
      id: 'congrats-victory',
      name: 'Victory Celebration',
      description: 'An energetic celebration soundtrack',
      icon: '🏆',
      src: '/music/congratulations.mp3',
    },
    {
      id: 'congrats-achievement',
      name: 'A Big Achievement',
      description: 'A triumphant and uplifting instrumental',
      icon: '🌟',
      src: '/music/achievement.mp3',
    },
  ],
  other: [
    {
      id: 'other-special',
      name: 'Something Special',
      description: 'A cheerful melody for any moment',
      icon: '🎁',
      src: '/music/other.mp3',
    },
    {
      id: 'other-calm',
      name: 'Gentle Moments',
      description: 'A calm and peaceful instrumental',
      icon: '🌙',
      src: '/music/gentle.mp3',
    },
  ],
}

const birthdayDecor = [
  { emoji: '✦', left: '8%', top: '18%', delay: '0s' },
  { emoji: '✧', left: '24%', top: '7%', delay: '.8s' },
  { emoji: '★', left: '76%', top: '12%', delay: '.4s' },
  { emoji: '✦', left: '90%', top: '36%', delay: '1.2s' },
  { emoji: '✧', left: '13%', top: '75%', delay: '.5s' },
  { emoji: '★', left: '85%', top: '78%', delay: '1s' },
]

export default function Studio() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()

  const requestedOccasion = searchParams.get('occasion') as OccasionId | null
  const initialOccasion: OccasionId =
    occasions.some(item => item.id === requestedOccasion)
      ? requestedOccasion!
      : 'birthday'

  const [occasionId, setOccasionId] = useState<OccasionId>(initialOccasion)
  const [recipient, setRecipient] = useState('')
  const [sender, setSender] = useState('')
  const [message, setMessage] = useState('')
  const [showPreview, setShowPreview] = useState(false)
  const [surpriseOpened, setSurpriseOpened] = useState(false)

  const [selectedTrack, setSelectedTrack] = useState(
    musicLibrary[initialOccasion][0].id,
  )
  const [playingTrack, setPlayingTrack] = useState<string | null>(null)
  const [musicPlaying, setMusicPlaying] = useState(false)
  const [musicError, setMusicError] = useState('')

  // Payment states
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([])
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState('')
  const [paymentMethodsLoading, setPaymentMethodsLoading] = useState(true)
  const [isAdmin, setIsAdmin] = useState(false)
  const [isAdminChecking, setIsAdminChecking] = useState(true)
  const [paymentRequestId, setPaymentRequestId] = useState<string | null>(null)
  const [transactionReference, setTransactionReference] = useState('')
  const [paymentStatus, setPaymentStatus] = useState('')
  const [paymentBusy, setPaymentBusy] = useState(false)
  const [paymentError, setPaymentError] = useState('')
  const [, setPaymentInfo] = useState<PaymentStatus | null>(null)

  // Exchange-rate states
  const [exchangeRates, setExchangeRates] = useState<ExchangeRate[]>([])
  const [selectedCurrency, setSelectedCurrency] = useState('UGX')
  const [exchangeRatesLoading, setExchangeRatesLoading] = useState(true)
  const [exchangeRatesError, setExchangeRatesError] = useState('')

  const [shareLink, setShareLink] = useState('')
  const [copied, setCopied] = useState(false)

  const audioRef = useRef<HTMLAudioElement | null>(null)

  const theme = themes[occasionId]
  const tracks = musicLibrary[occasionId]
  const currentTrack = tracks.find(track => track.id === selectedTrack)

  const selectedMethod = paymentMethods.find(
    method => method.method_code === selectedPaymentMethod,
  )

  // Check whether the current signed-in user is an authorised administrator.
  useEffect(() => {
    let active = true

    const checkAdminAccess = async () => {
      const { data, error } = await supabase.rpc('is_app_admin')

      if (!active) return

      if (error) {
        console.error('Admin access check error:', error)
        setIsAdmin(false)
      } else {
        setIsAdmin(data === true)
      }

      setIsAdminChecking(false)
    }

    void checkAdminAccess()

    return () => {
      active = false
    }
  }, [])

  // Load available payment methods.
  useEffect(() => {
    let active = true

    const loadPaymentMethods = async () => {
      setPaymentMethodsLoading(true)

      const { data, error } = await supabase.rpc(
        'get_active_payment_methods',
      )

      if (!active) return

      if (error) {
        console.error('Payment methods error:', error)
        setPaymentError(
          'Payment options could not be loaded. Please refresh and try again.',
        )
      } else {
        const methods = (data ?? []) as PaymentMethod[]
        setPaymentMethods(methods)

        if (methods.length > 0) {
          setSelectedPaymentMethod(methods[0].method_code)
        }
      }

      setPaymentMethodsLoading(false)
    }

    void loadPaymentMethods()

    return () => {
      active = false
    }
  }, [])

  // Load the latest public exchange rates from Supabase.
  useEffect(() => {
    let active = true

    const loadExchangeRates = async () => {
      setExchangeRatesLoading(true)
      setExchangeRatesError('')

      const { data, error } = await supabase.rpc(
        'get_public_exchange_rates',
      )

      if (!active) return

      if (error) {
        console.error('Exchange rates error:', error)
        setExchangeRatesError(
          'Currency conversion is temporarily unavailable.',
        )
        setExchangeRates([])
      } else {
        const rates = (data ?? []) as ExchangeRate[]

        setExchangeRates(
          rates.filter(
            rate =>
              rate.currency_code &&
              Number(rate.exchange_rate) > 0,
          ),
        )
      }

      setExchangeRatesLoading(false)
    }

    void loadExchangeRates()

    return () => {
      active = false
    }
  }, [])

  // Convert the UGX 1,000 base price into the selected display currency.
  const selectedExchangeRate = exchangeRates.find(
    rate => rate.currency_code === selectedCurrency,
  )

  const convertedPrice =
    selectedCurrency === 'UGX'
      ? 1000
      : selectedExchangeRate
        ? 1000 * Number(selectedExchangeRate.exchange_rate)
        : null

  const formatLocalPrice = (amount: number, currency: string) => {
    try {
      return new Intl.NumberFormat(undefined, {
        style: 'currency',
        currency,
        maximumFractionDigits: 2,
      }).format(amount)
    } catch {
      return `${currency} ${amount.toLocaleString()}`
    }
  }

  const stopMusic = () => {
    if (audioRef.current) {
      audioRef.current.pause()
      audioRef.current.currentTime = 0
      audioRef.current.onended = null
      audioRef.current.onerror = null
      audioRef.current = null
    }

    setPlayingTrack(null)
    setMusicPlaying(false)
  }

  const playMusic = async (track: Track, loop: boolean) => {
    stopMusic()
    setMusicError('')

    const audio = new Audio(track.src)
    audio.preload = 'auto'
    audio.volume = 0.65
    audio.loop = loop
    audioRef.current = audio

    audio.onended = () => {
      if (audioRef.current === audio) {
        setPlayingTrack(null)
        setMusicPlaying(false)
      }
    }

    audio.onerror = () => {
      if (audioRef.current === audio) {
        setPlayingTrack(null)
        setMusicPlaying(false)
        setMusicError(
          `Could not load ${track.name}. Check that ${track.src} exists in your public/music folder.`,
        )
      }
    }

    try {
      await audio.play()

      if (audioRef.current === audio) {
        setPlayingTrack(track.id)
        setMusicPlaying(true)
      }
    } catch {
      if (audioRef.current === audio) {
        setPlayingTrack(null)
        setMusicPlaying(false)
        setMusicError(
          'Music could not start. Check the MP3 file and try again.',
        )
      }
    }
  }

  const previewTrack = (track: Track) => {
    setSelectedTrack(track.id)

    if (playingTrack === track.id) {
      stopMusic()
      return
    }

    void playMusic(track, false)
  }

  const startGreetingMusic = () => {
    if (!currentTrack || selectedTrack === 'none') return
    void playMusic(currentTrack, true)
  }

  // Create a payment request instead of immediately creating a greeting.
  const saveGreeting = async () => {
    setPaymentError('')
    setShareLink('')
    setCopied(false)

    if (!recipient.trim() || !sender.trim() || !message.trim()) {
      setPaymentError(
        'Please enter the recipient name, your name and your personal message before continuing.',
      )
      return
    }

    if (!isAdmin && !selectedPaymentMethod) {
      setPaymentError('Please select an available payment method.')
      return
    }

    if (paymentBusy || paymentRequestId) return

    setPaymentBusy(true)

    try {
      if (isAdmin) {
        const { data, error } = await supabase.rpc(
          'create_admin_greeting',
          {
            recipient_name_input: recipient.trim(),
            sender_name_input: sender.trim(),
            occasion_input: occasionId,
            message_input: message.trim(),
            music_track_input: selectedTrack,
          },
        )

        if (error) throw error

        if (!data) {
          throw new Error('Supabase did not return a greeting share code.')
        }

        setShareLink(`${window.location.origin}/greeting/${data}`)
        setCopied(false)
        return
      }

      const { data, error } = await supabase.rpc(
        'create_payment_request',
        {
          recipient_name_input: recipient.trim(),
          sender_name_input: sender.trim(),
          occasion_input: occasionId,
          message_input: message.trim(),
          music_track_input: selectedTrack,
          payment_method_input: selectedPaymentMethod,
        },
      )

      if (error) throw error

      if (!data) {
        throw new Error('Supabase did not return a payment request.')
      }

      setPaymentRequestId(data as string)
      setPaymentStatus('awaiting_payment')
      setPaymentInfo(null)
      setTransactionReference('')
    } catch (error) {
      console.error('Payment request error:', error)
      setPaymentError(
        error instanceof Error
          ? error.message
          : 'Could not start your payment. Please try again.',
      )
    } finally {
      setPaymentBusy(false)
    }
  }

  // Submit the Airtel Money transaction reference for admin verification.
  const submitPaymentReference = async () => {
    setPaymentError('')

    if (!paymentRequestId) {
      setPaymentError('Please create a payment request first.')
      return
    }

    if (!transactionReference.trim()) {
      setPaymentError('Please enter your Airtel Money transaction reference.')
      return
    }

    if (paymentBusy) return

    setPaymentBusy(true)

    try {
      const { data, error } = await supabase.rpc(
        'submit_payment_reference',
        {
          request_id_input: paymentRequestId,
          transaction_reference_input: transactionReference.trim(),
        },
      )

      if (error) throw error

      if (!data) {
        throw new Error(
          'This payment request could not be submitted. It may already have been submitted.',
        )
      }

      setPaymentStatus('pending_verification')
      setPaymentError('')
    } catch (error) {
      console.error('Payment reference error:', error)
      setPaymentError(
        error instanceof Error
          ? error.message
          : 'Could not submit your transaction reference.',
      )
    } finally {
      setPaymentBusy(false)
    }
  }

  // Customer can check status. Only the admin approval function creates a greeting.
  const checkPaymentStatus = async () => {
    if (!paymentRequestId || paymentBusy) return

    setPaymentBusy(true)
    setPaymentError('')

    try {
      const { data, error } = await supabase.rpc('get_payment_status', {
        request_id_input: paymentRequestId,
      })

      if (error) throw error

      if (!data) {
        throw new Error('Payment request could not be found.')
      }

      const result = data as PaymentStatus
      setPaymentInfo(result)
      setPaymentStatus(result.status)

      if (result.status === 'approved' && result.share_code) {
        setShareLink(
          `${window.location.origin}/greeting/${result.share_code}`,
        )
        setCopied(false)
      } else if (result.status === 'rejected') {
        setPaymentError(
          'Your payment was not approved. Please contact BexleeTech Celebrations for assistance.',
        )
      }
    } catch (error) {
      console.error('Payment status error:', error)
      setPaymentError(
        error instanceof Error
          ? error.message
          : 'Could not check your payment status.',
      )
    } finally {
      setPaymentBusy(false)
    }
  }

  const copyShareLink = async () => {
    if (!shareLink) return

    try {
      await navigator.clipboard.writeText(shareLink)
      setCopied(true)
      setPaymentError('')
    } catch {
      setPaymentError(
        'Could not copy automatically. Select and copy the link manually.',
      )
    }
  }

  const shareOnWhatsApp = () => {
    if (!shareLink) return

    const text = `I made a special greeting for you! 🎁 Open it here: ${shareLink}`

    window.open(
      `https://wa.me/?text=${encodeURIComponent(text)}`,
      '_blank',
      'noopener,noreferrer',
    )
  }

  const shareOnTelegram = () => {
    if (!shareLink) return

    const text = 'I made a special greeting for you! 🎁'

    window.open(
      `https://t.me/share/url?url=${encodeURIComponent(shareLink)}&text=${encodeURIComponent(text)}`,
      '_blank',
      'noopener,noreferrer',
    )
  }

  const shareWithFriend = async () => {
    if (!shareLink) return

    try {
      if (navigator.share) {
        await navigator.share({
          title: 'A special greeting for you!',
          text: 'I made a special greeting for you. Open your surprise!',
          url: shareLink,
        })
      } else {
        await copyShareLink()
      }
    } catch (error) {
      if (error instanceof Error && error.name !== 'AbortError') {
        setPaymentError(
          'Sharing failed. Please copy the link and send it to your friend.',
        )
      }
    }
  }

  const startAgain = () => {
    stopMusic()
    setPaymentRequestId(null)
    setTransactionReference('')
    setPaymentStatus('')
    setPaymentInfo(null)
    setPaymentError('')
    setShareLink('')
    setCopied(false)
  }

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause()
        audioRef.current.onended = null
        audioRef.current.onerror = null
        audioRef.current = null
      }
    }
  }, [])

  const changeOccasion = (id: OccasionId) => {
    if (paymentRequestId) return

    stopMusic()
    setOccasionId(id)
    setSelectedTrack(musicLibrary[id][0].id)
    setMusicError('')
    setSurpriseOpened(false)
    setShareLink('')
    setCopied(false)
    setPaymentError('')
  }

  const cardStyle = {
    background: theme.background,
    '--accent': theme.accent,
  } as CSSProperties

  const greetingCard = (
    <motion.div
      key={occasionId}
      className={`g-card g-card-${occasionId}`}
      style={cardStyle}
      initial={{ opacity: 0, scale: 0.96, y: 12 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.45 }}
    >
      <div className="card-glow card-glow-one" />
      <div className="card-glow card-glow-two" />

      {occasionId === 'birthday' && (
        <div className="birthday-art">
          {birthdayDecor.map((item, index) => (
            <span
              key={index}
              className="birthday-sparkle"
              style={{
                left: item.left,
                top: item.top,
                animationDelay: item.delay,
              }}
            >
              {item.emoji}
            </span>
          ))}
          <span className="balloon balloon-one">🎈</span>
          <span className="balloon balloon-two">🎈</span>
          <span className="balloon balloon-three">🎈</span>
          <span className="balloon balloon-four">🎈</span>
          <div className="birthday-cake-wrap">
            <div className="cake-candle">🕯️</div>
            <div className="birthday-cake">🎂</div>
            <div className="cake-caption">MAKE A WISH</div>
          </div>
          <div className="party-confetti">✦　✧　★　✦　✧　★　✦</div>
        </div>
      )}

      {occasionId === 'christmas' && (
        <div className="christmas-art">
          <div className="christmas-snow snow-one">❄</div>
          <div className="christmas-snow snow-two">✦</div>
          <div className="christmas-snow snow-three">❄</div>
          <div className="christmas-snow snow-four">✧</div>
          <div className="christmas-snow snow-five">❄</div>
          <div className="christmas-stars">✦　✧　❄　✧　✦</div>
          <div className="christmas-tree-wrap">
            <div className="christmas-tree-star">⭐</div>
            <div className="christmas-tree">🎄</div>
            <div className="tree-glow" />
          </div>
          <div className="christmas-gifts">🎁　🎁　🎁</div>
          <div className="christmas-lights">●　✦　●　✧　●　✦　●</div>
          <div className="christmas-message">MAGIC IS IN THE AIR</div>
        </div>
      )}

      {occasionId === 'valentine' && (
        <div className="valentine-art">
          <span className="floating-heart heart-one">♥</span>
          <span className="floating-heart heart-two">♡</span>
          <span className="floating-heart heart-three">♥</span>
          <span className="floating-heart heart-four">♡</span>
          <span className="rose rose-left">🌹</span>
          <span className="rose rose-right">🌹</span>
          <span className="rose rose-bottom-left">🌹</span>
          <span className="rose rose-bottom-right">🌹</span>
          <div className="valentine-heart-wrap">
            <div className="valentine-heart">♥</div>
            <div className="love-script">With all my heart</div>
          </div>
          <div className="tiny-hearts">♡　♥　♡　♥　♡</div>
        </div>
      )}

      {occasionId === 'anniversary' && (
        <div className="anniversary-art">
          <div className="anniversary-corner anniversary-corner-one">✿</div>
          <div className="anniversary-corner anniversary-corner-two">✿</div>
          <div className="anniversary-orbit">
            <span className="orbit-ring orbit-ring-one" />
            <span className="orbit-ring orbit-ring-two" />
            <span className="anniversary-ring">💍</span>
          </div>
          <div className="anniversary-flower">✿　✧　❀　✧　✿</div>
          <div className="anniversary-script">Together is beautiful</div>
          <div className="anniversary-years">LOVE · MEMORIES · FOREVER</div>
        </div>
      )}

      {occasionId === 'congratulations' && (
        <div className="achievement-art">
          <div className="achievement-rays">✦　✧　★　✧　✦</div>
          <div className="achievement-stars">★　✦　★　✦　★</div>
          <div className="achievement-trophy-wrap">
            <span className="trophy-side trophy-left">🏅</span>
            <div className="achievement-trophy">🏆</div>
            <span className="trophy-side trophy-right">🏅</span>
          </div>
          <div className="achievement-ribbon">A WELL-DESERVED SUCCESS</div>
          <div className="achievement-stars">✧　★　✧　★　✧</div>
          <div className="achievement-message">DREAM BIG. ACHIEVE BIGGER.</div>
        </div>
      )}

      {occasionId === 'other' && (
        <div className="other-art">
          <div className="other-orbit orbit-a" />
          <div className="other-orbit orbit-b" />
          <div className="other-floating other-float-one">✦</div>
          <div className="other-floating other-float-two">✧</div>
          <div className="other-floating other-float-three">★</div>
          <div className="other-frame">
            <Sparkles size={32} />
            <span>A MOMENT</span>
            <strong>TO REMEMBER</strong>
            <Sparkles size={32} />
          </div>
          <div className="other-stars">✧　✦　✧　✦　✧</div>
        </div>
      )}

      <div className="g-card-content">
        <div className="g-card-brand">
          <Sparkles size={14} /> BEXLEETECH CELEBRATIONS <Sparkles size={14} />
        </div>
        <div className="g-card-recipient">
          {recipient.trim()
            ? `FOR ${recipient.trim().toUpperCase()}`
            : theme.label}
        </div>
        <h2 className="g-card-heading">{theme.heading}</h2>
        <p className="g-card-subtitle">{theme.subtitle}</p>
        <div className="g-card-divider"><span />♥<span /></div>
        <h3 className="g-card-dear">
          Dear {recipient.trim() || 'someone special'},
        </h3>
        <p className="g-card-message">
          {message.trim() ||
            'Your beautiful personal message will appear here. Write something special from your heart.'}
        </p>
        <div className="g-card-signature">
          With warm wishes,
          <strong>{sender.trim() || 'Your name'}</strong>
        </div>
        <div className="g-card-footer">MADE WITH LOVE <span>♥</span></div>
      </div>
    </motion.div>
  )

  return (
    <main className="studio-page">
      <style>{`
        .studio-page{min-height:100vh;padding:0 5% 60px;color:#f8fafc;background:#080d1b}
        .studio-header{min-height:76px;display:flex;align-items:center;justify-content:space-between;gap:15px;border-bottom:1px solid rgba(255,255,255,.09)}
        .studio-back{display:flex;align-items:center;gap:8px;background:transparent;border:0;color:#cbd5e1;cursor:pointer;font-size:13px}
        .studio-brand{font-size:17px;font-weight:800}.studio-brand span:last-child{color:#38bdf8}
        .studio-logo{display:inline-grid;place-items:center;width:31px;height:31px;margin-right:8px;border-radius:9px;background:#38bdf8;color:#07111e}
        .studio-secure{display:flex;align-items:center;gap:7px;font-size:10px;letter-spacing:1.5px;color:#38bdf8}
        .studio-heading{text-align:center;padding:50px 0 35px}
        .studio-eyebrow{display:inline-flex;align-items:center;gap:8px;color:#38bdf8;font-size:11px;letter-spacing:2px}
        .studio-heading h1{font-size:clamp(27px,4vw,43px);margin:16px 0}
        .studio-heading h1 span{color:#38bdf8}.studio-heading p{color:#94a3b8;line-height:1.7}
        .studio-layout{display:grid;grid-template-columns:minmax(280px,.85fr) minmax(320px,1.15fr);gap:35px;max-width:1150px;margin:auto;align-items:start}
        .studio-form{padding:27px;border:1px solid #25334a;border-radius:17px;background:#101827}
        .studio-form-heading{display:flex;align-items:center;gap:13px;margin-bottom:27px}
        .form-heading-icon{display:grid;place-items:center;width:43px;height:43px;border-radius:12px;background:#17344c;color:#38bdf8}
        .studio-form-heading h2{font-size:17px;margin:0 0 5px}.studio-form-heading p{font-size:12px;color:#94a3b8;margin:0}
        .studio-form label{display:block;margin:21px 0 10px;font-size:13px;font-weight:650}
        .occasion-select-grid{display:grid;grid-template-columns:1fr 1fr;gap:9px}
        .studio-occasion{position:relative;display:flex;align-items:center;gap:9px;padding:12px 9px;border:1px solid #29384e;border-radius:10px;background:#0b1321;color:#dbeafe;text-align:left;cursor:pointer;font-size:12px;transition:.2s}
        .studio-occasion.active{border-color:#38bdf8;background:#102b40;color:white}
        .studio-occasion:disabled{opacity:.55;cursor:not-allowed}
        .studio-occasion-icon{color:#38bdf8}.occasion-selected{margin-left:auto;color:#38bdf8}
        .studio-form input,.studio-form textarea{width:100%;padding:13px;border:1px solid #2c3b50;border-radius:9px;background:#0a1220;color:white;outline:none;font:inherit;font-size:13px;box-sizing:border-box}
        .studio-form input:focus,.studio-form textarea:focus{border-color:#38bdf8}
        .studio-form input:disabled,.studio-form textarea:disabled{opacity:.65;cursor:not-allowed}
        .studio-form textarea{resize:vertical}
        .studio-character-count{text-align:right;color:#94a3b8;font-size:11px;margin-top:7px}
        .studio-continue{display:flex;align-items:center;justify-content:center;gap:10px;width:100%;padding:14px;margin-top:23px;border:0;border-radius:10px;background:#38bdf8;color:#07111e;font-size:14px;font-weight:800;cursor:pointer;transition:.2s}
        .studio-continue:hover{background:#7dd3fc;transform:translateY(-2px)}
        .studio-continue:disabled{opacity:.65;cursor:not-allowed;transform:none}
        .studio-footnote{display:flex;align-items:center;gap:7px;color:#94a3b8;font-size:11px}
        .preview-section{min-width:0}.preview-header{display:flex;align-items:center;justify-content:space-between;margin:0 0 15px;font-size:11px;letter-spacing:1px}
        .preview-live-dot{display:inline-block;width:8px;height:8px;border-radius:50%;background:#22c55e;margin-right:8px}
        .preview-status{color:#38bdf8}
        .g-card{position:relative;isolation:isolate;overflow:hidden;min-height:640px;width:100%;box-sizing:border-box;border:1px solid var(--accent);border-radius:19px;padding:28px 24px;color:white;box-shadow:0 25px 65px rgba(0,0,0,.35)}
        .g-card:before{content:"";position:absolute;inset:9px;border:1px solid rgba(255,255,255,.18);border-radius:12px;pointer-events:none;z-index:2}
        .g-card:after{content:"";position:absolute;inset:0;z-index:0;pointer-events:none;background:radial-gradient(ellipse at 50% 25%,rgba(255,255,255,.13),transparent 48%),linear-gradient(135deg,rgba(255,255,255,.04),transparent 50%)}
        .card-glow{position:absolute;width:230px;height:230px;border-radius:50%;filter:blur(70px);opacity:.18;z-index:0;pointer-events:none}
        .card-glow-one{top:8%;left:-90px;background:var(--accent)}
        .card-glow-two{right:-100px;bottom:8%;background:#fff}
        .g-card-content{position:relative;z-index:3;display:flex;flex-direction:column;align-items:center;text-align:center}
        .g-card-brand{display:flex;align-items:center;gap:7px;color:var(--accent);font-size:9px;font-weight:800;letter-spacing:2px}
        .g-card-recipient{margin-top:30px;color:var(--accent);font-size:9px;font-weight:800;letter-spacing:2px}
        .g-card-heading{margin:15px 0 8px;color:var(--accent);font-family:Georgia,serif;font-size:clamp(24px,3vw,35px);line-height:1.2;text-shadow:0 3px 20px rgba(0,0,0,.2)}
        .g-card-subtitle{max-width:320px;color:#fff;font-size:13px;line-height:1.7}
        .g-card-divider{display:flex;align-items:center;gap:13px;margin:20px 0;color:var(--accent)}
        .g-card-divider span{width:55px;height:1px;background:var(--accent)}
        .g-card-dear{font-family:Georgia,serif;font-size:20px;font-weight:500}
        .g-card-message{max-width:340px;min-height:45px;color:#fff;font-family:Georgia,serif;font-size:14px;line-height:1.8;white-space:pre-wrap;overflow-wrap:anywhere}
        .g-card-signature{display:flex;flex-direction:column;gap:7px;margin-top:20px;color:#eee;font-size:12px}
        .g-card-signature strong{color:var(--accent);font-family:Georgia,serif;font-size:21px}
        .g-card-footer{margin-top:25px;color:var(--accent);font-size:9px;font-weight:800;letter-spacing:3px}.g-card-footer span{margin-left:5px}
        .birthday-art,.christmas-art,.valentine-art,.anniversary-art,.achievement-art,.other-art{position:relative;z-index:1;text-align:center;margin:15px auto 0;width:100%;min-height:160px}
        .birthday-art{min-height:185px}
        .balloon{position:absolute;font-size:43px;filter:drop-shadow(0 8px 10px rgba(0,0,0,.2));animation:balloonFloat 4s ease-in-out infinite}
        .balloon-one{left:5%;top:25px}.balloon-two{right:5%;top:38px;animation-delay:.7s}
        .balloon-three{left:25%;top:0;font-size:30px;animation-delay:1.2s}.balloon-four{right:25%;top:5px;font-size:30px;animation-delay:1.8s}
        @keyframes balloonFloat{0%,100%{transform:translateY(0) rotate(-5deg)}50%{transform:translateY(-17px) rotate(7deg)}}
        .birthday-sparkle{position:absolute;color:var(--accent);font-size:19px;animation:sparkle 2.5s ease-in-out infinite}
        @keyframes sparkle{0%,100%{opacity:.35;transform:scale(.7) rotate(0)}50%{opacity:1;transform:scale(1.3) rotate(35deg)}}
        .birthday-cake-wrap{position:relative;display:flex;flex-direction:column;align-items:center;padding-top:35px}
        .cake-candle{font-size:24px;line-height:1;filter:drop-shadow(0 0 10px #ffe7a5)}
        .birthday-cake{font-size:72px;line-height:1.2;filter:drop-shadow(0 10px 13px rgba(0,0,0,.3))}
        .cake-caption{font-size:8px;letter-spacing:4px;color:var(--accent);font-weight:900;margin-top:0}
        .party-confetti{margin-top:8px;color:var(--accent);letter-spacing:7px;font-size:15px}
        .christmas-art{min-height:225px;border-radius:15px;background:radial-gradient(ellipse at center,rgba(255,255,255,.15),transparent 65%)}
        .christmas-stars{padding-top:7px;color:var(--accent);font-size:18px;text-shadow:0 0 12px var(--accent)}
        .christmas-tree-wrap{position:relative;width:145px;margin:0 auto}
        .christmas-tree{position:relative;z-index:1;font-size:105px;line-height:1.25;filter:drop-shadow(0 9px 12px rgba(0,0,0,.35))}
        .christmas-tree-star{position:absolute;z-index:2;top:0;left:58px;font-size:20px;animation:starGlow 2s infinite}
        .tree-glow{position:absolute;inset:30px 15px 0;border-radius:50%;background:#f8dc91;filter:blur(30px);opacity:.25}
        @keyframes starGlow{50%{filter:drop-shadow(0 0 12px #fff);transform:scale(1.2)}}
        .christmas-gifts{font-size:27px;margin-top:-4px;filter:drop-shadow(0 5px 8px rgba(0,0,0,.25))}
        .christmas-lights{margin-top:9px;color:var(--accent);font-size:14px;text-shadow:0 0 9px var(--accent)}
        .christmas-message{font-size:8px;letter-spacing:4px;color:var(--accent);margin-top:9px}
        .christmas-snow{position:absolute;color:white;font-size:19px;opacity:.8;animation:snowFall 5s linear infinite}
        .snow-one{left:12%;top:0}.snow-two{left:28%;top:45px;animation-delay:1s}
        .snow-three{right:13%;top:15px;animation-delay:2s}.snow-four{right:27%;top:75px;animation-delay:1.5s}.snow-five{left:50%;top:5px;animation-delay:2.5s}
        @keyframes snowFall{0%{transform:translateY(-5px) rotate(0);opacity:0}30%{opacity:1}100%{transform:translateY(175px) rotate(180deg);opacity:0}}
        .g-card-christmas{border:4px double var(--accent)}
        .valentine-art{min-height:190px}.valentine-heart-wrap{position:relative;z-index:1;padding-top:5px}
        .valentine-heart{display:block;color:#ffb2cb;font-size:100px;text-shadow:0 0 20px rgba(255,100,150,.65),0 0 55px rgba(255,100,150,.4);line-height:1.1;animation:heartBeat 2s ease-in-out infinite}
        @keyframes heartBeat{0%,100%{transform:scale(1)}15%{transform:scale(1.12)}30%{transform:scale(1)}45%{transform:scale(1.08)}}
        .rose{position:absolute;top:55px;font-size:39px;filter:drop-shadow(0 5px 8px rgba(0,0,0,.3))}
        .rose-left{left:3%;transform:rotate(-20deg)}.rose-right{right:3%;transform:rotate(20deg)}
        .rose-bottom-left{left:17%;top:125px;font-size:25px}.rose-bottom-right{right:17%;top:125px;font-size:25px}
        .love-script{color:var(--accent);font-family:Georgia,serif;font-style:italic;font-size:20px;text-shadow:0 2px 10px rgba(0,0,0,.2)}
        .tiny-hearts{margin-top:10px;color:var(--accent);letter-spacing:8px}
        .floating-heart{position:absolute;color:#ffc2d6;font-size:23px;animation:heartFloat 4s ease-in-out infinite}
        .heart-one{left:17%;top:12px}.heart-two{right:17%;top:15px;animation-delay:1s}
        .heart-three{left:8%;bottom:12px;animation-delay:2s}.heart-four{right:8%;bottom:15px;animation-delay:1.5s}
        @keyframes heartFloat{50%{transform:translateY(-18px) rotate(15deg);opacity:.5}}
        .g-card-valentine .g-card-heading{font-style:italic}
        .anniversary-art{min-height:200px}
        .anniversary-orbit{position:relative;display:flex;align-items:center;justify-content:center;width:130px;height:130px;margin:auto;border:1px solid var(--accent);border-radius:50%;box-shadow:0 0 35px rgba(255,230,160,.2),inset 0 0 25px rgba(255,230,160,.08)}
        .anniversary-orbit:before,.anniversary-orbit:after{content:"";position:absolute;border:1px solid rgba(255,235,189,.5);border-radius:50%;inset:9px}
        .anniversary-orbit:after{inset:-9px;border-style:dashed;opacity:.6;animation:orbitSpin 20s linear infinite}
        @keyframes orbitSpin{to{transform:rotate(360deg)}}
        .orbit-ring{position:absolute;width:12px;height:12px;border-radius:50%;background:var(--accent);box-shadow:0 0 15px var(--accent)}
        .orbit-ring-one{top:12px;left:18px}.orbit-ring-two{bottom:15px;right:15px}
        .anniversary-ring{font-size:55px;filter:drop-shadow(0 0 12px rgba(255,235,189,.4))}
        .anniversary-flower{margin-top:13px;color:var(--accent);font-size:21px}
        .anniversary-script{margin-top:8px;color:var(--accent);font-family:Georgia,serif;font-style:italic;font-size:17px}
        .anniversary-years{margin-top:10px;font-size:8px;letter-spacing:3px;color:#fff0cb}
        .anniversary-corner{position:absolute;color:var(--accent);font-size:30px;opacity:.7}
        .anniversary-corner-one{left:8%;top:15px}.anniversary-corner-two{right:8%;top:15px}
        .g-card-anniversary{border:4px double var(--accent)}
        .achievement-art{min-height:195px}.achievement-stars{color:var(--accent);font-size:18px;letter-spacing:5px;text-shadow:0 0 12px var(--accent)}
        .achievement-trophy-wrap{position:relative;display:flex;align-items:center;justify-content:center}
        .achievement-trophy{font-size:100px;line-height:1.3;filter:drop-shadow(0 10px 12px rgba(0,0,0,.3));animation:trophyRise 3s ease-in-out infinite}
        @keyframes trophyRise{0%,100%{transform:translateY(0)}50%{transform:translateY(-8px)}}
        .trophy-side{position:absolute;top:35px;font-size:30px}.trophy-left{left:12%}.trophy-right{right:12%}
        .achievement-ribbon{display:inline-block;padding:9px 19px;background:linear-gradient(90deg,#d4a83f,#fff0a5,#d4a83f);color:#30200b;font-size:9px;font-weight:900;letter-spacing:2px;clip-path:polygon(0 0,100% 0,94% 50%,100% 100%,0 100%,6% 50%);box-shadow:0 5px 15px rgba(0,0,0,.2)}
        .achievement-message{margin-top:12px;color:var(--accent);font-size:8px;letter-spacing:3px}
        .achievement-rays{position:absolute;left:0;right:0;top:55px;color:var(--accent);font-size:22px;opacity:.55}
        .g-card-congratulations{border:3px solid var(--accent)}
        .other-art{min-height:180px;display:grid;place-items:center}
        .other-frame{position:relative;z-index:2;display:flex;flex-direction:column;align-items:center;gap:9px;width:180px;height:145px;justify-content:center;border:1px solid var(--accent);outline:1px solid var(--accent);outline-offset:7px;color:var(--accent);background:rgba(255,255,255,.04);box-shadow:0 0 35px rgba(217,243,255,.12)}
        .other-frame span{font-size:10px;letter-spacing:4px}.other-frame strong{font-family:Georgia,serif;font-size:17px}
        .other-stars{margin-top:17px;color:var(--accent);letter-spacing:8px}
        .other-orbit{position:absolute;width:190px;height:190px;border:1px solid rgba(226,248,255,.3);border-radius:50%;animation:orbitSpin 25s linear infinite}
        .orbit-b{width:225px;height:135px;transform:rotate(45deg);border-style:dashed;animation-direction:reverse}
        .other-floating{position:absolute;color:var(--accent);font-size:24px;animation:sparkle 3s infinite}
        .other-float-one{left:12%;top:15%}.other-float-two{right:12%;top:20%;animation-delay:1s}.other-float-three{right:18%;bottom:10%;animation-delay:1.7s}
        .preview-note{display:flex;align-items:center;gap:8px;color:#94a3b8;font-size:12px;line-height:1.6}
        .preview-tip{display:flex;align-items:center;gap:14px;margin-top:20px;padding:17px;border:1px solid #25334a;border-radius:12px;background:#101827;color:#38bdf8}
        .preview-tip strong{color:#e2e8f0;font-size:13px}.preview-tip p{color:#94a3b8;font-size:11px;margin:6px 0 0}
        .full-preview-overlay{position:fixed;inset:0;z-index:1000;overflow:auto;display:flex;align-items:center;justify-content:center;padding:35px 15px;background:rgba(3,7,18,.96)}
        .full-preview-content{width:min(560px,100%);text-align:center}
        .full-preview-title{margin-bottom:15px;color:#38bdf8;letter-spacing:2px;font-size:12px}
        .close-full-preview{position:fixed;top:20px;right:25px;border:0;background:transparent;color:white;cursor:pointer}
        .surprise-cover{min-height:520px;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:30px 20px;box-sizing:border-box;border:1px solid rgba(255,255,255,.3);border-radius:20px;background:radial-gradient(circle at 50% 40%,rgba(56,189,248,.2),transparent 45%),linear-gradient(145deg,#101b35,#172b4a,#080d1b);text-align:center;overflow:hidden;position:relative}
        .surprise-sparkles{color:#38bdf8;display:flex;gap:22px;margin-bottom:35px}.surprise-gift{font-size:100px;line-height:1.3;filter:drop-shadow(0 0 25px rgba(56,189,248,.4))}
        .surprise-cover h2{color:#fff;font-family:Georgia,serif;font-size:clamp(25px,5vw,37px);margin:25px 0 12px}
        .surprise-cover p{color:#cbd5e1;font-size:13px;line-height:1.8;max-width:330px}
        .surprise-open-button{display:flex;align-items:center;justify-content:center;gap:10px;margin-top:25px;padding:15px 25px;border:0;border-radius:50px;background:linear-gradient(135deg,#38bdf8,#818cf8);color:#07111e;font-size:14px;font-weight:850;cursor:pointer;box-shadow:0 10px 35px rgba(56,189,248,.25)}
        .surprise-brand{position:absolute;bottom:22px;color:#94a3b8;font-size:9px;letter-spacing:3px}
        .music-library{margin-top:25px;padding:18px;border:1px solid #29384e;border-radius:13px;background:#0b1321}
        .music-library-heading{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:6px}
        .music-library-heading strong{display:flex;align-items:center;gap:8px;font-size:14px}
        .music-library-intro{font-size:11px;color:#94a3b8;margin:0 0 14px}
        .music-track{display:flex;align-items:center;gap:10px;width:100%;padding:11px;margin-top:8px;text-align:left;border:1px solid #29384e;border-radius:10px;background:#101827;color:#e2e8f0;cursor:pointer}
        .music-track.selected{border-color:#38bdf8;background:#102b40}
        .music-track:disabled,.no-music:disabled{opacity:.55;cursor:not-allowed}
        .music-track-icon{font-size:22px}.music-track-info{flex:1;min-width:0}
        .music-track-info strong{display:block;font-size:12px}.music-track-info small{display:block;color:#94a3b8;font-size:10px;margin-top:4px}
        .music-track-action{display:grid;place-items:center;width:32px;height:32px;border-radius:50%;background:#17344c;color:#38bdf8}
        .music-selected-label{display:flex;align-items:center;gap:5px;color:#38bdf8;font-size:10px;margin-top:12px}
        .no-music{display:flex;align-items:center;gap:10px;width:100%;padding:11px;margin-top:8px;text-align:left;border:1px solid #29384e;border-radius:10px;background:#101827;color:#e2e8f0;cursor:pointer;font-size:12px}
        .no-music.selected{border-color:#38bdf8;background:#102b40}
        .recipient-music-controls{display:flex;justify-content:center;align-items:center;gap:12px;margin:14px 0;padding:12px;border:1px solid #29445b;border-radius:12px;background:#101827}
        .recipient-music-controls button{display:flex;align-items:center;gap:7px;border:0;border-radius:8px;padding:9px 13px;background:#17344c;color:#7dd3fc;cursor:pointer;font-size:12px}
        .music-error{margin-top:12px;color:#fca5a5;font-size:11px;line-height:1.5}
        .payment-panel{margin-top:22px;padding:18px;border:1px solid #256b87;border-radius:13px;background:#0b1c2c}
        .payment-heading{display:flex;align-items:center;gap:9px;color:#7dd3fc;font-size:15px;font-weight:800}
        .payment-panel p{color:#cbd5e1;font-size:12px;line-height:1.7}
        .payment-amount{margin:17px 0;padding:16px;border-radius:10px;background:#07111e;text-align:center}
        .payment-amount small{display:block;color:#94a3b8;font-size:10px;letter-spacing:1.5px}
        .payment-amount strong{display:block;margin-top:5px;color:#7dd3fc;font-size:27px}
        .payment-method-option{display:flex;align-items:center;gap:10px;width:100%;padding:13px;border:1px solid #31516a;border-radius:9px;background:#101827;color:#fff;text-align:left;cursor:pointer}
        .payment-method-option.active{border-color:#38bdf8;background:#102b40}
        .payment-instructions{margin-top:15px;padding:14px;border:1px solid #31516a;border-radius:9px;background:#07111e}
        .payment-instructions strong{color:#7dd3fc;font-size:13px}
        .payment-instructions p{margin-bottom:0}
        .payment-input{margin-top:13px}
        .payment-action{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;padding:13px;margin-top:13px;border:0;border-radius:9px;background:#38bdf8;color:#07111e;font-size:13px;font-weight:800;cursor:pointer}
        .payment-action:disabled{opacity:.6;cursor:not-allowed}
        .payment-status{display:flex;align-items:flex-start;gap:10px;margin-top:14px;padding:13px;border:1px solid #31516a;border-radius:9px;background:#101827;color:#cbd5e1;font-size:12px;line-height:1.6}
        .payment-status strong{display:block;color:#7dd3fc;margin-bottom:3px}
        .payment-error{padding:11px 13px;margin-top:13px;border:1px solid #7f1d1d;border-radius:8px;background:#35151c;color:#fecaca;font-size:12px;line-height:1.5}
        .payment-locked{margin-top:12px;color:#94a3b8;font-size:11px;line-height:1.6}
        .share-result{margin-top:18px;padding:17px;border:1px solid #256b87;border-radius:12px;background:#0b1c2c}
        .share-result-heading{display:flex;align-items:center;gap:9px;color:#7dd3fc;font-size:14px;font-weight:800}
        .share-result p{color:#cbd5e1;font-size:12px;line-height:1.6}
        .share-link-field{display:flex;gap:8px;align-items:center;margin-top:12px}
        .share-link-field input{flex:1;min-width:0;padding:11px;border:1px solid #31516a;border-radius:8px;background:#07111e;color:#e0f2fe;font-size:11px}
        .copy-link-button{display:flex;align-items:center;justify-content:center;gap:7px;width:100%;margin-top:12px;padding:12px;border:0;border-radius:8px;background:#38bdf8;color:#07111e;font-weight:800;cursor:pointer;transition:.2s}
        .copy-link-button:hover{background:#7dd3fc;transform:translateY(-1px)}
        .secondary-payment-button{background:#17344c;color:#7dd3fc;border:1px solid #31516a}
        .start-again-button{display:block;width:100%;margin-top:13px;padding:11px;border:1px solid #31516a;border-radius:8px;background:transparent;color:#cbd5e1;cursor:pointer}

        /* Currency selector */
        .currency-display{margin:15px 0;padding:15px;border:1px solid #31516a;border-radius:10px;background:#101827}
        .currency-display label{display:block;margin:0 0 9px;color:#cbd5e1;font-size:12px;font-weight:700}
        .currency-display select{width:100%;padding:12px;border:1px solid #31516a;border-radius:8px;background:#07111e;color:#fff;font-size:13px;outline:none}
        .currency-display select:focus{border-color:#38bdf8}
        .currency-estimate{margin-top:13px;padding-top:12px;border-top:1px solid #29445b;text-align:center}
        .currency-estimate small{display:block;color:#94a3b8;font-size:10px;letter-spacing:1px}
        .currency-estimate strong{display:block;margin-top:5px;color:#7dd3fc;font-size:23px}
        .currency-estimate p{margin:7px 0 0;color:#94a3b8;font-size:10px}
        .currency-error{color:#fbbf24!important;font-size:11px!important}
        .currency-loading{color:#94a3b8;font-size:11px}

        @media(max-width:850px){.studio-layout{grid-template-columns:1fr;max-width:600px}}
        @media(max-width:550px){
          .studio-page{padding-left:15px;padding-right:15px}
          .studio-secure{display:none}
          .studio-header{min-height:65px}
          .studio-brand{font-size:14px}
          .studio-heading{padding:35px 0 25px}
          .studio-form{padding:19px}
          .g-card{min-height:600px;padding:24px 14px}
          .g-card-brand{font-size:8px;letter-spacing:1px}
          .g-card-heading{font-size:25px}
          .rose{font-size:29px}
          .balloon{font-size:32px}
          .birthday-cake{font-size:62px}
          .music-library{padding:13px}
          .trophy-left{left:4%}.trophy-right{right:4%}
          .other-orbit{width:155px;height:155px}
          .other-frame{width:155px;height:130px}
          .share-link-field{flex-direction:column}
          .share-link-field input{width:100%;box-sizing:border-box}
        }
        @media(prefers-reduced-motion:reduce){
          .studio-page *{animation-duration:.01ms!important;animation-iteration-count:1!important;scroll-behavior:auto!important}
        }
      `}</style>

      <header className="studio-header">
        <button className="studio-back" onClick={() => navigate('/')}>
          <ArrowLeft size={17} /> Back home
        </button>

        <div className="studio-brand">
          <span className="studio-logo">B</span>
          BexleeTech <span>Celebrations</span>
        </div>

        <div className="studio-secure">
          <ShieldCheck size={15} /> SECURE CHECKOUT
        </div>
      </header>

      <section className="studio-heading">
        <span className="studio-eyebrow">
          <Sparkles size={15} /> YOUR MOMENT, YOUR DESIGN
        </span>
        <h1>Create a greeting <span>worth remembering.</span></h1>
        <p>
          Choose your occasion, add your personal message and watch your greeting come to life.
        </p>
      </section>

      <div className="studio-layout">
        <motion.section
          className="studio-form"
          initial={{ opacity: 0, x: -18 }}
          animate={{ opacity: 1, x: 0 }}
        >
          <div className="studio-form-heading">
            <div className="form-heading-icon"><Gift size={21} /></div>
            <div>
              <h2>Personalise your greeting</h2>
              <p>Every detail makes it more meaningful.</p>
            </div>
          </div>

          <label>1. Select your occasion</label>
          <div className="occasion-select-grid">
            {occasions.map(item => {
              const Icon = item.icon

              return (
                <button
                  type="button"
                  key={item.id}
                  disabled={!!paymentRequestId}
                  onClick={() => changeOccasion(item.id)}
                  className={`studio-occasion ${occasionId === item.id ? 'active' : ''}`}
                >
                  <span className="studio-occasion-icon">
                    <Icon size={19} />
                  </span>
                  <span>{item.name}</span>
                  {occasionId === item.id && (
                    <span className="occasion-selected">✓</span>
                  )}
                </button>
              )
            })}
          </div>

          <label htmlFor="recipient">2. Who is this greeting for?</label>
          <input
            id="recipient"
            value={recipient}
            disabled={!!paymentRequestId}
            onChange={e => setRecipient(e.target.value)}
            placeholder="Enter recipient's name"
            maxLength={50}
          />

          <label htmlFor="sender">3. Who is it from?</label>
          <input
            id="sender"
            value={sender}
            disabled={!!paymentRequestId}
            onChange={e => setSender(e.target.value)}
            placeholder="Enter your name"
            maxLength={50}
          />

          <label htmlFor="message">4. Write your personal message</label>
          <textarea
            id="message"
            value={message}
            disabled={!!paymentRequestId}
            onChange={e => setMessage(e.target.value)}
            placeholder="Write something special from your heart..."
            rows={5}
            maxLength={500}
          />

          <div className="studio-character-count">
            {message.length}/500 characters
          </div>

          <div className="music-library">
            <div className="music-library-heading">
              <strong><Music2 size={17} /> Choose your background music</strong>
              <span style={{ color: '#38bdf8', fontSize: 10 }}>
                MUSIC LIBRARY
              </span>
            </div>

            <p className="music-library-intro">
              Preview the instrumental tracks and choose the perfect sound for your occasion.
            </p>

            {tracks.map(track => (
              <button
                type="button"
                key={track.id}
                disabled={!!paymentRequestId}
                className={`music-track ${selectedTrack === track.id ? 'selected' : ''}`}
                onClick={() => previewTrack(track)}
              >
                <span className="music-track-icon">{track.icon}</span>
                <span className="music-track-info">
                  <strong>{track.name}</strong>
                  <small>{track.description}</small>
                </span>
                {selectedTrack === track.id && (
                  <Check size={16} color="#38bdf8" />
                )}
                <span className="music-track-action">
                  {playingTrack === track.id
                    ? <Pause size={15} />
                    : <Play size={15} />}
                </span>
              </button>
            ))}

            <button
              type="button"
              disabled={!!paymentRequestId}
              className={`no-music ${selectedTrack === 'none' ? 'selected' : ''}`}
              onClick={() => {
                stopMusic()
                setSelectedTrack('none')
                setMusicError('')
              }}
            >
              <VolumeX size={18} />
              <span>No music – keep it silent</span>
              {selectedTrack === 'none' && (
                <Check size={16} color="#38bdf8" />
              )}
            </button>

            <div className="music-selected-label">
              <Check size={13} />
              {selectedTrack === 'none'
                ? 'No music selected'
                : `Selected: ${currentTrack?.name ?? 'Music'}`}
            </div>

            {musicError && (
              <p className="music-error">{musicError}</p>
            )}
          </div>

          <button
            type="button"
            className="studio-continue"
            onClick={() => {
              stopMusic()
              setSurpriseOpened(false)
              setShowPreview(true)
            }}
          >
            Preview my greeting <Eye size={18} />
          </button>

          {!isAdminChecking && !paymentRequestId && (
            <>
              {isAdmin ? (
                <div className="payment-panel">
                  <div className="payment-heading">
                    <ShieldCheck size={20} />
                    Administrator access
                  </div>
                  <p>
                    Your administrator account can create greetings without payment.
                    Customer payments remain unchanged.
                  </p>
                  <button
                    type="button"
                    className="studio-continue"
                    onClick={saveGreeting}
                    disabled={paymentBusy}
                  >
                    {paymentBusy ? 'Creating greeting...' : 'Create greeting for free'}
                    <ArrowRight size={18} />
                  </button>
                </div>
              ) : (
                <div className="payment-panel">
                <div className="payment-heading">
                  <ShieldCheck size={20} />
                  Secure your greeting
                </div>

                <p>
                  Your greeting costs UGX 1,000. You can view an estimated
                  equivalent in your preferred currency below. After payment,
                  submit your transaction reference for verification. Your
                  sharing link will be released after approval.
                </p>

                <div className="payment-amount">
                  <small>BASE PRICE · ONE GREETING</small>
                  <strong>UGX 1,000</strong>
                </div>

                <div className="currency-display">
                  <label htmlFor="display-currency">
                    View price in your currency
                  </label>

                  <select
                    id="display-currency"
                    value={selectedCurrency}
                    onChange={e => setSelectedCurrency(e.target.value)}
                  >
                    <option value="UGX">UGX – Ugandan Shilling</option>

                    {exchangeRates.map(rate => (
                      <option
                        key={rate.currency_code}
                        value={rate.currency_code}
                      >
                        {rate.currency_code} – {rate.currency_name}
                      </option>
                    ))}
                  </select>

                  <div className="currency-estimate">
                    <small>ESTIMATED LOCAL PRICE</small>

                    {exchangeRatesLoading ? (
                      <p className="currency-loading">
                        Loading exchange rates...
                      </p>
                    ) : convertedPrice !== null ? (
                      <>
                        <strong>
                          {formatLocalPrice(convertedPrice, selectedCurrency)}
                        </strong>

                        {selectedCurrency !== 'UGX' &&
                          selectedExchangeRate && (
                            <p>
                              Based on the exchange rate dated{' '}
                              {selectedExchangeRate.rate_date}
                            </p>
                          )}

                        {selectedCurrency === 'UGX' && (
                          <p>Base price in Ugandan Shillings</p>
                        )}
                      </>
                    ) : (
                      <p className="currency-error">
                        No exchange rate is currently available for this currency.
                      </p>
                    )}

                    {exchangeRatesError && (
                      <p className="currency-error">
                        {exchangeRatesError} Showing the base price in UGX.
                      </p>
                    )}
                  </div>
                </div>

                <label>Choose a payment method</label>

                {paymentMethodsLoading ? (
                  <p>Loading available payment methods...</p>
                ) : paymentMethods.length === 0 ? (
                  <p>
                    No payment methods are currently available. Please try again later.
                  </p>
                ) : (
                  paymentMethods.map(method => (
                    <button
                      type="button"
                      key={method.method_code}
                      className={`payment-method-option ${selectedPaymentMethod === method.method_code ? 'active' : ''}`}
                      onClick={() => setSelectedPaymentMethod(method.method_code)}
                    >
                      <Smartphone size={19} color="#38bdf8" />
                      <span style={{ flex: 1 }}>
                        <strong>{method.display_name}</strong>
                        <small style={{ display: 'block', color: '#94a3b8', marginTop: 3 }}>
                          {method.currency} payment
                        </small>
                      </span>
                      {selectedPaymentMethod === method.method_code && (
                        <Check size={18} color="#38bdf8" />
                      )}
                    </button>
                  ))
                )}

                <p style={{ fontSize: 10, color: '#94a3b8' }}>
                  Currency conversion is for price display only. Your actual
                  payment will be processed using the selected payment method's
                  configured amount and currency.
                </p>

                <button
                  type="button"
                  className="studio-continue"
                  onClick={saveGreeting}
                  disabled={
                    paymentBusy ||
                    paymentMethodsLoading ||
                    paymentMethods.length === 0
                  }
                >
                  {paymentBusy ? 'Preparing payment...' : 'Continue to payment'}
                  <ArrowRight size={18} />
                </button>
                </div>
              )}
            </>
          )}

          {paymentRequestId && !shareLink && (
            <div className="payment-panel">
              <div className="payment-heading">
                <Smartphone size={20} />
                Complete your payment
              </div>

              {selectedMethod && (
                <>
                  <div className="payment-amount">
                    <small>AMOUNT TO PAY</small>
                    <strong>
                      {selectedMethod.currency} {selectedMethod.amount.toLocaleString()}
                    </strong>
                  </div>

                  <div className="payment-instructions">
                    <strong>{selectedMethod.display_name}</strong>
                    <p>{selectedMethod.instructions}</p>
                    <p>
                      Merchant code:
                      <strong> {selectedMethod.merchant_code}</strong>
                    </p>
                  </div>
                </>
              )}

              {paymentStatus === 'awaiting_payment' && (
                <>
                  <p>
                    Complete the payment using the instructions above. Then
                    enter the transaction reference from your payment message.
                  </p>

                  <label htmlFor="transaction-reference">
                    Mobile Money transaction reference
                  </label>
                  <input
                    id="transaction-reference"
                    className="payment-input"
                    value={transactionReference}
                    onChange={e => setTransactionReference(e.target.value)}
                    placeholder="Enter transaction ID/reference"
                    maxLength={100}
                  />

                  <button
                    type="button"
                    className="payment-action"
                    onClick={submitPaymentReference}
                    disabled={paymentBusy || !transactionReference.trim()}
                  >
                    {paymentBusy ? 'Submitting...' : 'Submit payment reference'}
                    <ArrowRight size={17} />
                  </button>
                </>
              )}

              {paymentStatus === 'pending_verification' && (
                <div className="payment-status">
                  <Clock size={21} color="#fbbf24" />
                  <div>
                    <strong>Payment pending verification</strong>
                    Your transaction reference has been submitted. BexleeTech
                    will verify the payment before releasing your greeting link.
                  </div>
                </div>
              )}

              {paymentStatus === 'rejected' && (
                <div className="payment-status">
                  <AlertCircle size={21} color="#f87171" />
                  <div>
                    <strong>Payment not approved</strong>
                    Please contact BexleeTech Celebrations for help.
                  </div>
                </div>
              )}

              <button
                type="button"
                className="payment-action secondary-payment-button"
                onClick={checkPaymentStatus}
                disabled={paymentBusy}
              >
                <RefreshCw size={16} />
                {paymentBusy ? 'Checking...' : 'Check payment status'}
              </button>

              <p className="payment-locked">
                <ShieldCheck size={14} />
                Your greeting link will only become available after administrator approval.
              </p>
            </div>
          )}

          {shareLink && (
            <motion.div
              className="share-result"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <div className="share-result-heading">
                <Check size={19} />
                {isAdmin
                  ? 'Your greeting is ready!'
                  : 'Payment approved! Your greeting is ready.'}
              </div>

              <p>
                Your unique greeting link has been created. Share this special
                surprise with your friend.
              </p>

              <div className="share-link-field">
                <input
                  aria-label="Greeting sharing link"
                  readOnly
                  value={shareLink}
                  onFocus={e => e.currentTarget.select()}
                />
              </div>

              <button
                type="button"
                className="copy-link-button"
                onClick={copyShareLink}
              >
                {copied ? <Check size={17} /> : <Copy size={17} />}
                {copied ? 'Link copied!' : 'Copy sharing link'}
              </button>

              <button
                type="button"
                className="copy-link-button"
                onClick={shareOnWhatsApp}
              >
                <MessageCircle size={17} />
                Share on WhatsApp
              </button>

              <button
                type="button"
                className="copy-link-button"
                onClick={shareOnTelegram}
              >
                <Send size={17} />
                Share on Telegram
              </button>

              <button
                type="button"
                className="copy-link-button"
                onClick={shareWithFriend}
              >
                <Share2 size={17} />
                Share with a friend
              </button>
            </motion.div>
          )}

          {paymentError && (
            <div className="payment-error" role="alert">
              {paymentError}
            </div>
          )}

          {paymentRequestId && (
            <button
              type="button"
              className="start-again-button"
              onClick={startAgain}
            >
              Start a new greeting
            </button>
          )}

          <p className="studio-footnote">
            <Sparkles size={13} />
            Your greeting updates as you personalise it.
          </p>
        </motion.section>

        <section className="preview-section">
          <div className="preview-header">
            <div>
              <span className="preview-live-dot" />
              LIVE PREVIEW
            </div>
            <span className="preview-status">
              {occasionId.toUpperCase()} DESIGN
            </span>
          </div>

          {greetingCard}

          <p className="preview-note">
            <Sparkles size={14} />
            Every occasion has its own visual design.
          </p>

          <div className="preview-tip">
            <Music2 size={20} />
            <div>
              <strong>A little surprise awaits</strong>
              <p>
                Choose music and let your recipient enjoy a special opening experience.
              </p>
            </div>
          </div>
        </section>
      </div>

      <AnimatePresence>
        {showPreview && (
          <motion.div
            className="full-preview-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <button
              className="close-full-preview"
              onClick={() => {
                stopMusic()
                setShowPreview(false)
              }}
              aria-label="Close preview"
            >
              <X size={24} />
            </button>

            <div className="full-preview-content">
              {!surpriseOpened ? (
                <motion.div
                  className="surprise-cover"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.5 }}
                >
                  <div className="surprise-sparkles">
                    <Sparkles size={23} />
                    <Star size={18} />
                    <Heart size={23} />
                  </div>

                  <motion.div
                    className="surprise-gift"
                    animate={{ y: [0, -12, 0], rotate: [0, 4, -4, 0] }}
                    transition={{ duration: 3, repeat: Infinity }}
                  >
                    🎁
                  </motion.div>

                  <h2>
                    {recipient.trim()
                      ? `${recipient.trim()}, something special awaits...`
                      : 'Something special awaits you...'}
                  </h2>

                  <p>
                    Someone has prepared a beautiful surprise just for you.
                    Take a moment, and open your heart to the celebration.
                  </p>

                  {currentTrack && selectedTrack !== 'none' && (
                    <p style={{ color: '#7dd3fc', fontSize: 11 }}>
                      <Music2 size={14} /> {currentTrack.name}
                    </p>
                  )}

                  <button
                    className="surprise-open-button"
                    onClick={() => {
                      setSurpriseOpened(true)

                      if (selectedTrack !== 'none' && currentTrack) {
                        startGreetingMusic()
                      }
                    }}
                  >
                    <Gift size={19} />
                    Open your surprise
                    <Sparkles size={17} />
                  </button>

                  <div className="surprise-brand">
                    A LITTLE SURPRISE GOES A LONG WAY · BEXLEETECH
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  initial={{ opacity: 0, scale: 0.8, y: 25 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  transition={{ duration: 0.8, ease: 'easeOut' }}
                >
                  <div className="full-preview-title">
                    <Sparkles size={17} /> YOUR SPECIAL SURPRISE
                  </div>

                  {greetingCard}

                  {selectedTrack !== 'none' && currentTrack && (
                    <div className="recipient-music-controls">
                      <Volume2 size={17} color="#38bdf8" />
                      <span>{currentTrack.name}</span>

                      <button
                        onClick={() => {
                          if (musicPlaying) {
                            audioRef.current?.pause()
                            setMusicPlaying(false)
                          } else if (
                            audioRef.current &&
                            audioRef.current.currentTime > 0
                          ) {
                            void audioRef.current.play()
                              .then(() => setMusicPlaying(true))
                              .catch(() => startGreetingMusic())
                          } else {
                            startGreetingMusic()
                          }
                        }}
                      >
                        {musicPlaying
                          ? <Pause size={15} />
                          : <Play size={15} />}
                        {musicPlaying ? 'Pause' : 'Play again'}
                      </button>
                    </div>
                  )}

                  {musicError && (
                    <p className="music-error">{musicError}</p>
                  )}

                  <button
                    className="studio-continue"
                    onClick={() => {
                      stopMusic()
                      setShowPreview(false)
                    }}
                  >
                    Back to editing
                  </button>
                </motion.div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  )
}