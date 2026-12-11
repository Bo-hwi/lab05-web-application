export const initialState = {
  theme: 'dark',
  activeTab: 'reels',
  reels: [],
  reelsStatus: 'idle',
  reelsError: null,
  filterPlayer: 'all',
  filterStage: 'all',
  currentPage: 1,
  pageSize: 3,
  endorsedIds: [],
  activeRoom: 'appeal-hub',
  messagesByRoom: {},
}

function addOnce(ids, id) {
  return ids.includes(id) ? ids : [...ids, id]
}

// Decision C9: merge by _id, so the sender's echo from Pusher never duplicates a bubble.
function mergeMessages(existing, incoming) {
  const seen = new Set(existing.map((message) => message._id))
  const additions = incoming.filter((message) => message?._id && !seen.has(message._id) && seen.add(message._id))
  if (additions.length === 0) return existing
  return [...existing, ...additions].sort(
    (a, b) => Date.parse(a.createdAt) - Date.parse(b.createdAt) || a._id.localeCompare(b._id),
  )
}

function withRoomMessages(state, roomId, incoming) {
  const existing = state.messagesByRoom[roomId] ?? []
  const merged = mergeMessages(existing, incoming)
  if (merged === existing && state.messagesByRoom[roomId]) return state
  return { ...state, messagesByRoom: { ...state.messagesByRoom, [roomId]: merged } }
}

// Pure reducer: no fetch, no storage, no DOM. Same input → same output.
export function appReducer(state, action) {
  switch (action.type) {
    case 'TOGGLE_THEME':
      return { ...state, theme: state.theme === 'dark' ? 'light' : 'dark' }

    case 'SET_ACTIVE_TAB':
      return { ...state, activeTab: action.payload }

    case 'REELS_LOADING':
      return { ...state, reelsStatus: 'loading', reelsError: null }

    case 'REELS_LOADED':
      return { ...state, reels: action.payload, reelsStatus: 'ready', reelsError: null }

    case 'REELS_FAILED':
      return { ...state, reelsStatus: 'error', reelsError: action.payload }

    case 'SET_FILTER': {
      const { key, value } = action.payload
      if (key !== 'filterPlayer' && key !== 'filterStage') return state
      // A new filter always starts from page 1.
      return { ...state, [key]: value, currentPage: 1 }
    }

    case 'SET_PAGE':
      return { ...state, currentPage: Math.max(1, action.payload) }

    case 'REEL_ENDORSED': {
      const updated = action.payload
      return {
        ...state,
        reels: state.reels.map((reel) => (reel._id === updated._id ? updated : reel)),
        endorsedIds: addOnce(state.endorsedIds, updated._id),
      }
    }

    case 'REEL_ALREADY_ENDORSED':
      return { ...state, endorsedIds: addOnce(state.endorsedIds, action.payload) }

    case 'SET_ACTIVE_ROOM':
      return state.activeRoom === action.payload ? state : { ...state, activeRoom: action.payload }

    case 'ROOM_HISTORY_LOADED':
      return withRoomMessages(state, action.payload.roomId, action.payload.messages)

    case 'APPEND_MESSAGE':
      return withRoomMessages(state, action.payload.roomId, [action.payload])

    default:
      return state
  }
}
