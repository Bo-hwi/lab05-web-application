import { useEffect } from 'react'
import { useAppDispatch } from '../context/hooks.js'
import { API_BASE } from '../lib/api.js'

// The feed's only data effect: fetch reels once, abort on unmount.
// Filtering and pagination are derived during render, not here.
export function useEvidenceReels() {
  const dispatch = useAppDispatch()

  useEffect(() => {
    const controller = new AbortController()
    dispatch({ type: 'REELS_LOADING' })

    async function load() {
      try {
        const res = await fetch(`${API_BASE}/api/v2/reels`, { signal: controller.signal })
        if (!res.ok) throw new Error(`Request failed with status ${res.status}`)
        dispatch({ type: 'REELS_LOADED', payload: await res.json() })
      } catch (err) {
        if (err.name === 'AbortError') return
        dispatch({ type: 'REELS_FAILED', payload: err.message })
      }
    }

    load()
    return () => controller.abort()
  }, [dispatch])
}
