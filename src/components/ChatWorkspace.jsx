import { useId, useState } from 'react'
import { useAppDispatch, useAppState } from '../context/hooks.js'
import { ROOMS } from '../data/rooms.js'
import { useAuth } from '../hooks/useAuth.js'
import { useRealtimeRoom } from '../hooks/useRealtimeRoom.js'
import { firebaseAuthApi } from '../lib/authApi.js'
import { sendRoomMessage } from '../lib/chatApi.js'
import './ChatWorkspace.css'

const timeFormat = new Intl.DateTimeFormat('en-GB', { timeStyle: 'short' })

const SIGN_IN_HINTS = {
  'auth/popup-blocked': 'The browser blocked the sign-in popup. Allow popups for this site and try again.',
  'auth/popup-closed-by-user': 'The sign-in popup was closed before finishing.',
  'auth/unauthorized-domain': 'This domain is not in Firebase Authentication → Settings → Authorized domains.',
  'auth/operation-not-allowed': 'Google sign-in is disabled in Firebase Authentication → Sign-in method.',
  'auth/configuration-not-found': 'Google sign-in is not enabled for this Firebase project.',
  'auth/invalid-api-key': 'VITE_FIREBASE_API_KEY is wrong.',
}

function AuthControls({ auth }) {
  const [error, setError] = useState('')

  if (!auth.available) {
    return <p className="chat-auth-note">Sign-in is not configured; chat is read-only.</p>
  }
  if (!auth.ready) return <p className="chat-auth-note">Checking sign-in…</p>
  if (!auth.user) {
    return (
      <div className="chat-auth">
        <button
          type="button"
          className="control chat-auth-button"
          onClick={() => {
            setError('')
            auth.signIn().catch((err) => {
              console.error('Google sign-in failed:', err)
              const code = err?.code ?? 'unknown'
              setError(`Sign-in failed (${code}). ${SIGN_IN_HINTS[code] ?? err?.message ?? ''}`)
            })
          }}
        >
          Sign in with Google
        </button>
        <p className="chat-auth-error" role="alert">
          {error}
        </p>
      </div>
    )
  }
  return (
    <div className="chat-auth">
      <span className="chat-auth-note">Signed in as {auth.user.displayName ?? auth.user.email}</span>
      <button type="button" className="control chat-auth-button" onClick={() => auth.signOut()}>
        Sign out
      </button>
    </div>
  )
}

export default function ChatWorkspace({ authApi = firebaseAuthApi }) {
  const { activeRoom, messagesByRoom } = useAppState()
  const dispatch = useAppDispatch()
  const auth = useAuth(authApi)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [draft, setDraft] = useState('')
  const [sending, setSending] = useState(false)
  const [status, setStatus] = useState('')
  const drawerId = useId()
  const inputId = useId()

  useRealtimeRoom(activeRoom)

  const room = ROOMS.find((candidate) => candidate.id === activeRoom) ?? ROOMS[0]
  const messages = messagesByRoom[activeRoom] ?? []
  const canSend = Boolean(auth.user) && !sending

  function selectRoom(roomId) {
    dispatch({ type: 'SET_ACTIVE_ROOM', payload: roomId })
    setDrawerOpen(false)
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const text = draft.trim()
    if (!text || !auth.user) return

    setSending(true)
    setStatus('')
    try {
      const idToken = await auth.user.getIdToken()
      const message = await sendRoomMessage(activeRoom, text, idToken)
      // The Pusher echo carries the same _id and is ignored by the reducer.
      dispatch({ type: 'APPEND_MESSAGE', payload: message })
      setDraft('')
    } catch (err) {
      setStatus(`Message not sent: ${err.message}`)
    } finally {
      setSending(false)
    }
  }

  return (
    <section className="chat-workspace-container" aria-labelledby="chat-heading">
      <div className="chat-workspace">
        <header className="chat-header">
          <button
            type="button"
            className="drawer-toggle"
            aria-expanded={drawerOpen}
            aria-controls={drawerId}
            onClick={() => setDrawerOpen((open) => !open)}
          >
            Rooms
          </button>
          <div className="chat-title">
            <h2 id="chat-heading">{room.name}</h2>
            <p className="chat-topic">{room.topic}</p>
          </div>
          <AuthControls auth={auth} />
        </header>

        <nav id={drawerId} className="chat-drawer" data-open={drawerOpen} aria-label="Chat rooms">
          <ul className="chat-room-list">
            {ROOMS.map((candidate) => (
              <li key={candidate.id}>
                <button
                  type="button"
                  className="chat-room-button"
                  aria-pressed={candidate.id === activeRoom}
                  onClick={() => selectRoom(candidate.id)}
                >
                  <span className="chat-room-name">{candidate.name}</span>
                  <span className="chat-room-topic">{candidate.topic}</span>
                </button>
              </li>
            ))}
          </ul>
        </nav>

        <div className="chat-main">
          <ol className="chat-messages" aria-live="polite" aria-label={`Messages in ${room.name}`}>
            {messages.length === 0 && <li className="chat-empty">No messages yet.</li>}
            {messages.map((message) => (
              <li key={message._id} className="chat-bubble">
                <p className="chat-meta">
                  <strong>{message.senderName}</strong>
                  {message.role === 'moderator' && <span className="chat-role">moderator</span>}
                  <time dateTime={message.createdAt}>{timeFormat.format(new Date(message.createdAt))}</time>
                </p>
                <p className="chat-text">{message.text}</p>
              </li>
            ))}
          </ol>

          <form className="chat-form" onSubmit={handleSubmit}>
            <label htmlFor={inputId} className="chat-label">
              {auth.user ? 'Message' : 'Sign in with Google to send messages'}
            </label>
            <div className="chat-form-row">
              <input
                id={inputId}
                className="chat-input"
                value={draft}
                maxLength={500}
                disabled={!auth.user}
                onChange={(event) => setDraft(event.target.value)}
              />
              <button type="submit" className="chat-send-btn" disabled={!canSend || !draft.trim()}>
                {sending ? 'Sending…' : 'Send'}
              </button>
            </div>
            <p className="chat-status" role="status">
              {status}
            </p>
          </form>
        </div>
      </div>
    </section>
  )
}
