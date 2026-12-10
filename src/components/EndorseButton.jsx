import { useState } from 'react'
import { useAppDispatch } from '../context/hooks.js'
import { API_BASE } from '../lib/api.js'
import { getVoterId } from '../lib/voter.js'

export function EndorseButton({ reelId, endorsements, endorsed }) {
  const dispatch = useAppDispatch()
  const [status, setStatus] = useState('idle')
  const [message, setMessage] = useState('')

  async function handleClick() {
    setStatus('sending')
    setMessage('')

    try {
      const res = await fetch(`${API_BASE}/api/v2/reels/${reelId}/endorse`, {
        method: 'PATCH',
        headers: { 'X-Voter-Id': getVoterId() },
      })

      if (res.status === 409) {
        dispatch({ type: 'REEL_ALREADY_ENDORSED', payload: reelId })
        setMessage('Already endorsed')
      } else if (!res.ok) {
        throw new Error(`Request failed with status ${res.status}`)
      } else {
        const body = await res.json()
        dispatch({ type: 'REEL_ENDORSED', payload: body.reel })
        setMessage('Endorsement recorded')
      }
    } catch {
      setMessage('Could not endorse. Try again.')
    } finally {
      setStatus('idle')
    }
  }

  return (
    <div className="endorse">
      <button
        type="button"
        className="endorse-button"
        aria-pressed={endorsed}
        disabled={status === 'sending'}
        onClick={handleClick}
      >
        {status === 'sending' ? 'Sending…' : endorsed ? 'Endorsed' : 'Endorse appeal'}
      </button>
      <span className="endorse-count">{endorsements} endorsements</span>
      <span className="endorse-message" role="status">
        {message}
      </span>
    </div>
  )
}
