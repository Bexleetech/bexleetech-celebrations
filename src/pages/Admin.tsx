
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import {
  ShieldCheck,
  LogOut,
  RefreshCw,
  CheckCircle,
  XCircle,
  Clock,
  Copy,
  ExternalLink,
  LockKeyhole,
} from 'lucide-react'

type PaymentRequest = {
  share_code?: string | null
  id: string
  recipient_name: string
  sender_name: string
  occasion: string
  message: string
  music_track: string
  amount: number
  currency: string
  payment_method: string
  merchant_code: string
  transaction_reference: string | null
  status: string
  created_at: string
}

export default function Admin() {
  const navigate = useNavigate()

  const [email, setEmail] = useState('bexleetech@gmail.com')
  const [password, setPassword] = useState('')
  const [loggedIn, setLoggedIn] = useState(false)
  const [checking, setChecking] = useState(true)
  const [loading, setLoading] = useState(false)
  const [requests, setRequests] = useState<PaymentRequest[]>([])
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const [approvedLink, setApprovedLink] = useState('')

  useEffect(() => {
    const checkSession = async () => {
      const { data } = await supabase.auth.getSession()

      if (data.session) {
        await verifyAdmin()
      }

      setChecking(false)
    }

    checkSession()
  }, [])

  const verifyAdmin = async () => {
    const { data, error: adminError } =
      await supabase.rpc('is_app_admin')

    if (adminError || !data) {
      await supabase.auth.signOut()
      setLoggedIn(false)
      setError('This account is not authorised to access the admin dashboard.')
      return false
    }

    setLoggedIn(true)
    await loadRequests()
    return true
  }

  const login = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setSuccess('')
    setLoading(true)

    const { error: loginError } =
      await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      })

    if (loginError) {
      setError('Login failed. Check your email and password.')
      setLoading(false)
      return
    }

    const authorised = await verifyAdmin()

    if (!authorised) {
      setLoading(false)
      return
    }

    setPassword('')
    setLoading(false)
  }

  const loadRequests = async () => {
    setLoading(true)
    setError('')

    const { data, error: requestError } =
      await supabase.rpc('admin_list_payment_requests')

    if (requestError) {
      setError(requestError.message)
      setLoading(false)
      return
    }

    setRequests((data || []) as PaymentRequest[])
    setLoading(false)
  }

  const approvePayment = async (request: PaymentRequest) => {
    const confirmed = window.confirm(
      `Have you confirmed receipt of UGX ${request.amount.toLocaleString()} in your Airtel Money merchant account for transaction ${request.transaction_reference}?`
    )

    if (!confirmed) return

    setLoading(true)
    setError('')
    setSuccess('')
    setApprovedLink('')

    const { data, error: approvalError } =
      await supabase.rpc('admin_approve_payment', {
        request_id_input: request.id,
      })

    if (approvalError) {
      setError(approvalError.message)
      setLoading(false)
      return
    }

    const link = `${window.location.origin}/greeting/${data}`

    setApprovedLink(link)
    setSuccess(
      `Payment approved! Greeting for ${request.recipient_name} has been created.`
    )

    await loadRequests()
    setLoading(false)
  }

  const rejectPayment = async (request: PaymentRequest) => {
    const confirmed = window.confirm(
      `Reject the payment submitted for ${request.recipient_name}?`
    )

    if (!confirmed) return

    setLoading(true)
    setError('')

    const { error: rejectionError } =
      await supabase.rpc('admin_reject_payment', {
        request_id_input: request.id,
        admin_note_input: 'Payment could not be verified.',
      })

    if (rejectionError) {
      setError(rejectionError.message)
    } else {
      setSuccess('Payment request rejected.')
      await loadRequests()
    }

    setLoading(false)
  }

  const logout = async () => {
    await supabase.auth.signOut()
    setLoggedIn(false)
    setRequests([])
    navigate('/')
  }

  const copyLink = async () => {
    if (!approvedLink) return

    await navigator.clipboard.writeText(approvedLink)
    setSuccess('Greeting link copied successfully.')
  }

  const pending = requests.filter(
    item => item.status === 'pending_verification'
  )

  const awaiting = requests.filter(
    item => item.status === 'awaiting_payment'
  )

  const approved = requests.filter(
    item => item.status === 'approved'
  )

  if (checking) {
    return (
      <main className="admin-loading">
        <RefreshCw className="spin" size={28} />
        <p>Preparing secure dashboard...</p>
      </main>
    )
  }

  if (!loggedIn) {
    return (
      <main className="admin-page">
        <div className="admin-login">
          <div className="admin-logo">
            <ShieldCheck size={32} />
          </div>

          <p className="admin-eyebrow">BEXLEETECH CELEBRATIONS</p>
          <h1>Administrator Login</h1>
          <p className="admin-muted">
            Sign in to manage customer payments and greetings.
          </p>

          <form onSubmit={login}>
            <label>Email address</label>
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
              autoComplete="username"
            />

            <label>Password</label>
            <input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
              autoComplete="current-password"
            />

            {error && <div className="admin-error">{error}</div>}

            <button className="admin-primary" disabled={loading}>
              <LockKeyhole size={18} />
              {loading ? 'Signing in...' : 'Secure Login'}
            </button>
          </form>

          <button className="admin-back" onClick={() => navigate('/')}>
            Return to website
          </button>
        </div>

        <AdminStyles />
      </main>
    )
  }

  return (
    <main className="admin-page">
      <header className="admin-header">
        <div>
          <p className="admin-eyebrow">BEXLEETECH CELEBRATIONS</p>
          <h1>Payment Dashboard</h1>
          <p className="admin-muted">
            Manage and verify customer payments.
          </p>
        </div>

        <button className="admin-logout" onClick={logout}>
          <LogOut size={17} /> Logout
        </button>
      </header>

      <section className="admin-stats">
        <div className="admin-stat">
          <Clock />
          <span>Awaiting verification</span>
          <strong>{pending.length}</strong>
        </div>

        <div className="admin-stat">
          <RefreshCw />
          <span>Awaiting payment</span>
          <strong>{awaiting.length}</strong>
        </div>

        <div className="admin-stat">
          <CheckCircle />
          <span>Approved</span>
          <strong>{approved.length}</strong>
        </div>
      </section>

      {error && <div className="admin-error">{error}</div>}
      {success && <div className="admin-success">{success}</div>}

      {approvedLink && (
        <section className="admin-link">
          <h3>Greeting link created</h3>
          <p>Share this link with the customer.</p>

          <div className="admin-link-row">
            <input readOnly value={approvedLink} />
            <button onClick={copyLink}>
              <Copy size={17} /> Copy
            </button>
            <button onClick={() => window.open(approvedLink, '_blank')}>
              <ExternalLink size={17} />
            </button>
          </div>
        </section>
      )}

      <div className="admin-section-heading">
        <div>
          <h2>Customer payments</h2>
          <p>Check the transaction reference before approving.</p>
        </div>

        <button
          className="admin-refresh"
          onClick={loadRequests}
          disabled={loading}
        >
          <RefreshCw size={17} /> Refresh
        </button>
      </div>

      {requests.length === 0 ? (
        <div className="admin-empty">
          <ShieldCheck size={36} />
          <h3>No payment requests yet</h3>
          <p>New customer submissions will appear here.</p>
        </div>
      ) : (
        <div className="admin-request-list">
          {requests.map(request => (
            <article className="admin-request" key={request.id}>
              <div className="admin-request-top">
                <div>
                  <h3>{request.recipient_name}</h3>
                  <p>From {request.sender_name}</p>
                </div>

                <span className={`admin-status ${request.status}`}>
                  {request.status.replaceAll('_', ' ')}
                </span>
              </div>

              <div className="admin-details">
                <p>
                  <strong>Occasion:</strong> {request.occasion}
                </p>
                <p>
                  <strong>Amount:</strong> {request.currency}{' '}
                  {request.amount.toLocaleString()}
                </p>
                <p>
                  <strong>Payment:</strong> {request.payment_method}
                </p>
                <p>
                  <strong>Merchant:</strong> {request.merchant_code}
                </p>
                <p>
                  <strong>Transaction reference:</strong>{' '}
                  {request.transaction_reference || 'Not submitted yet'}
                </p>
                <p>
                  <strong>Submitted:</strong>{' '}
                  {new Date(request.created_at).toLocaleString()}
                </p>
              </div>

              {request.status === 'pending_verification' && (
                <div className="admin-actions">
                  <button
                    className="admin-approve"
                    onClick={() => approvePayment(request)}
                    disabled={loading}
                  >
                    <CheckCircle size={17} /> Approve payment
                  </button>

                  <button
                    className="admin-reject"
                    onClick={() => rejectPayment(request)}
                    disabled={loading}
                  >
                    <XCircle size={17} /> Reject
                  </button>
                </div>
              )}

              {request.status === 'approved' && request.share_code && (
                <p className="admin-approved-note">
                  <CheckCircle size={16} /> Greeting successfully released.
                </p>
              )}
            </article>
          ))}
        </div>
      )}

      <AdminStyles />
    </main>
  )
}

function AdminStyles() {
  return (
    <style>{`
      .admin-page {
        min-height: 100vh;
        background: #080e1b;
        color: #eaf0fa;
        padding: 36px 5%;
        font-family: Inter, system-ui, sans-serif;
      }

      .admin-loading {
        min-height: 100vh;
        display: grid;
        place-content: center;
        gap: 14px;
        text-align: center;
        background: #080e1b;
        color: #38bdf8;
      }

      .admin-login {
        width: min(430px, 100%);
        margin: 7vh auto;
        padding: 32px;
        border: 1px solid #263449;
        border-radius: 22px;
        background: #101a2b;
      }

      .admin-logo {
        width: 58px;
        height: 58px;
        display: grid;
        place-items: center;
        border-radius: 17px;
        background: #12314b;
        color: #38bdf8;
        margin-bottom: 22px;
      }

      .admin-eyebrow {
        color: #38bdf8;
        font-size: 11px;
        font-weight: 800;
        letter-spacing: 2px;
      }

      .admin-login h1, .admin-header h1 {
        font-size: clamp(25px, 4vw, 36px);
        margin: 10px 0;
      }

      .admin-muted {
        color: #91a2b9;
        line-height: 1.6;
      }

      .admin-login form {
        display: grid;
        gap: 11px;
        margin-top: 26px;
      }

      .admin-login label {
        color: #c8d5e5;
        font-size: 13px;
        font-weight: 600;
      }

      .admin-login input, .admin-link input {
        width: 100%;
        min-width: 0;
        padding: 13px;
        border: 1px solid #34445b;
        border-radius: 10px;
        color: white;
        background: #091322;
        outline: none;
      }

      .admin-login input:focus, .admin-link input:focus {
        border-color: #38bdf8;
      }

      .admin-primary, .admin-approve, .admin-reject,
      .admin-refresh, .admin-logout, .admin-link button {
        display: inline-flex;
        justify-content: center;
        align-items: center;
        gap: 9px;
        border: 0;
        border-radius: 10px;
        padding: 12px 16px;
        cursor: pointer;
        font-weight: 700;
      }

      .admin-primary {
        margin-top: 12px;
        color: #06111e;
        background: #38bdf8;
      }

      .admin-back {
        width: 100%;
        margin-top: 20px;
        border: 0;
        background: transparent;
        color: #91a2b9;
        cursor: pointer;
      }

      .admin-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 20px;
        max-width: 1150px;
        margin: 0 auto 32px;
      }

      .admin-logout, .admin-refresh {
        color: #dce9f8;
        background: #17263a;
        border: 1px solid #304158;
      }

      .admin-stats {
        max-width: 1150px;
        margin: auto;
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 15px;
      }

      .admin-stat {
        background: #101a2b;
        border: 1px solid #24354b;
        border-radius: 16px;
        padding: 20px;
        display: grid;
        gap: 10px;
      }

      .admin-stat svg { color: #38bdf8; }
      .admin-stat span { color: #9aabc0; font-size: 13px; }
      .admin-stat strong { font-size: 28px; }

      .admin-section-heading {
        max-width: 1150px;
        margin: 42px auto 18px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 15px;
      }

      .admin-section-heading h2 { margin: 0 0 7px; }
      .admin-section-heading p { color: #91a2b9; margin: 0; }

      .admin-request-list {
        max-width: 1150px;
        margin: auto;
        display: grid;
        gap: 16px;
      }

      .admin-request {
        background: #101a2b;
        border: 1px solid #26384f;
        border-radius: 16px;
        padding: 22px;
      }

      .admin-request-top {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        gap: 12px;
      }

      .admin-request-top h3 { margin: 0 0 6px; }
      .admin-request-top p { color: #91a2b9; margin: 0; }

      .admin-status {
        padding: 7px 10px;
        border-radius: 20px;
        background: #24354b;
        color: #dce9f8;
        font-size: 11px;
        text-transform: capitalize;
      }

      .admin-status.pending_verification {
        color: #fbbf24;
        background: #493719;
      }

      .admin-status.approved {
        color: #86efac;
        background: #153c2b;
      }

      .admin-status.rejected {
        color: #fca5a5;
        background: #492326;
      }

      .admin-details {
        margin: 18px 0;
        display: grid;
        gap: 9px;
        color: #b7c6d8;
        font-size: 13px;
        overflow-wrap: anywhere;
      }

      .admin-details p { margin: 0; }
      .admin-details strong { color: #eaf0fa; }

      .admin-actions {
        display: flex;
        flex-wrap: wrap;
        gap: 10px;
      }

      .admin-approve {
        color: #052515;
        background: #4ade80;
      }

      .admin-reject {
        color: #fff;
        background: #9f343c;
      }

      .admin-empty {
        max-width: 1150px;
        margin: auto;
        padding: 50px 20px;
        text-align: center;
        border: 1px dashed #34445b;
        border-radius: 16px;
        color: #91a2b9;
      }

      .admin-empty svg { color: #38bdf8; }
      .admin-empty h3 { color: #eaf0fa; }

      .admin-error, .admin-success {
        max-width: 1150px;
        margin: 16px auto;
        padding: 13px 16px;
        border-radius: 10px;
      }

      .admin-error {
        color: #fecaca;
        background: #421e25;
      }

      .admin-success {
        color: #bbf7d0;
        background: #153c2b;
      }

      .admin-link {
        max-width: 1150px;
        margin: 20px auto;
        padding: 20px;
        border: 1px solid #28754c;
        border-radius: 14px;
        background: #102b20;
      }

      .admin-link p { color: #a7cdb5; }

      .admin-link-row {
        display: flex;
        gap: 9px;
      }

      .admin-link button {
        color: #06111e;
        background: #38bdf8;
        flex-shrink: 0;
      }

      .admin-approved-note {
        display: flex;
        gap: 8px;
        align-items: center;
        color: #86efac;
      }

      .spin { animation: admin-spin 1s linear infinite; }

      @keyframes admin-spin {
        to { transform: rotate(360deg); }
      }

      @media (max-width: 650px) {
        .admin-page { padding: 25px 16px; }
        .admin-login { padding: 24px; }
        .admin-header { align-items: flex-start; }
        .admin-stats { grid-template-columns: 1fr; }
        .admin-section-heading { align-items: flex-start; }
        .admin-link-row { flex-wrap: wrap; }
        .admin-link-row input { flex-basis: 100%; }
      }
    `}</style>
  )
}
