import { describe, expect, it } from 'vitest'
import { appReducer, initialState } from '../src/context/appReducer.js'

const msg = (id, roomId = 'appeal-hub', second = 0) => ({
  _id: id,
  roomId,
  text: `text ${id}`,
  senderName: 'Ken',
  role: 'member',
  createdAt: new Date(Date.UTC(2026, 11, 11, 0, 0, second)).toISOString(),
})

describe('chat reducer', () => {
  it('starts in the appeal hub with no messages', () => {
    expect(initialState.activeRoom).toBe('appeal-hub')
    expect(initialState.messagesByRoom).toEqual({})
  })

  it('SET_ACTIVE_ROOM switches room and keeps state identity when unchanged', () => {
    const next = appReducer(initialState, { type: 'SET_ACTIVE_ROOM', payload: 'hen-ho-nhung-khong-yeu' })
    expect(next.activeRoom).toBe('hen-ho-nhung-khong-yeu')
    expect(appReducer(next, { type: 'SET_ACTIVE_ROOM', payload: 'hen-ho-nhung-khong-yeu' })).toBe(next)
  })

  it('APPEND_MESSAGE files messages by room', () => {
    let state = appReducer(initialState, { type: 'APPEND_MESSAGE', payload: msg('a') })
    state = appReducer(state, { type: 'APPEND_MESSAGE', payload: msg('b', 'hen-ho-nhung-khong-yeu') })
    expect(state.messagesByRoom['appeal-hub'].map((m) => m._id)).toEqual(['a'])
    expect(state.messagesByRoom['hen-ho-nhung-khong-yeu'].map((m) => m._id)).toEqual(['b'])
  })

  it('ignores a duplicate _id (the sender’s own echo) and returns the same state', () => {
    const once = appReducer(initialState, { type: 'APPEND_MESSAGE', payload: msg('a') })
    const twice = appReducer(once, { type: 'APPEND_MESSAGE', payload: msg('a') })
    expect(twice).toBe(once)
    expect(twice.messagesByRoom['appeal-hub']).toHaveLength(1)
  })

  it('ROOM_HISTORY_LOADED merges with live messages, deduped and ordered by time', () => {
    const live = appReducer(initialState, { type: 'APPEND_MESSAGE', payload: msg('c', 'appeal-hub', 3) })
    const merged = appReducer(live, {
      type: 'ROOM_HISTORY_LOADED',
      payload: { roomId: 'appeal-hub', messages: [msg('a', 'appeal-hub', 1), msg('c', 'appeal-hub', 3), msg('b', 'appeal-hub', 2)] },
    })
    expect(merged.messagesByRoom['appeal-hub'].map((m) => m._id)).toEqual(['a', 'b', 'c'])
  })

  it('an empty history still marks the room as loaded', () => {
    const next = appReducer(initialState, { type: 'ROOM_HISTORY_LOADED', payload: { roomId: 'appeal-hub', messages: [] } })
    expect(next.messagesByRoom['appeal-hub']).toEqual([])
  })
})
