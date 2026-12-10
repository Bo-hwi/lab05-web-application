import assert from 'node:assert/strict'
import { test } from 'vitest'
import { appReducer, initialState } from '../src/context/appReducer.js'

const reelA = { _id: 'a', player: 'Himass', stage: 'final', endorsements: 0 }
const reelB = { _id: 'b', player: 'TanVuu', stage: 'group', endorsements: 2 }

test('initial state: dark theme, reels tab, empty feed on page 1', () => {
  assert.equal(initialState.theme, 'dark')
  assert.equal(initialState.activeTab, 'reels')
  assert.deepEqual(initialState.reels, [])
  assert.equal(initialState.filterPlayer, 'all')
  assert.equal(initialState.filterStage, 'all')
  assert.equal(initialState.currentPage, 1)
  assert.deepEqual(initialState.endorsedIds, [])
})

test('TOGGLE_THEME switches dark to light and back', () => {
  const light = appReducer(initialState, { type: 'TOGGLE_THEME' })
  assert.equal(light.theme, 'light')
  assert.equal(appReducer(light, { type: 'TOGGLE_THEME' }).theme, 'dark')
})

test('SET_ACTIVE_TAB changes only the active tab', () => {
  const next = appReducer(initialState, { type: 'SET_ACTIVE_TAB', payload: 'timeline' })
  assert.deepEqual(next, { ...initialState, activeTab: 'timeline' })
})

test('REELS_LOADING, REELS_LOADED and REELS_FAILED track the fetch', () => {
  const loading = appReducer(initialState, { type: 'REELS_LOADING' })
  assert.equal(loading.reelsStatus, 'loading')

  const loaded = appReducer(loading, { type: 'REELS_LOADED', payload: [reelA, reelB] })
  assert.equal(loaded.reelsStatus, 'ready')
  assert.deepEqual(loaded.reels, [reelA, reelB])

  const failed = appReducer(loading, { type: 'REELS_FAILED', payload: 'HTTP 500' })
  assert.equal(failed.reelsStatus, 'error')
  assert.equal(failed.reelsError, 'HTTP 500')
})

test('SET_FILTER changes one filter and resets to page 1', () => {
  const onPage3 = { ...initialState, currentPage: 3 }
  const next = appReducer(onPage3, { type: 'SET_FILTER', payload: { key: 'filterPlayer', value: 'Himass' } })
  assert.equal(next.filterPlayer, 'Himass')
  assert.equal(next.filterStage, 'all')
  assert.equal(next.currentPage, 1)
})

test('SET_FILTER ignores unknown keys', () => {
  const next = appReducer(initialState, { type: 'SET_FILTER', payload: { key: 'theme', value: 'x' } })
  assert.strictEqual(next, initialState)
})

test('SET_PAGE never goes below 1', () => {
  assert.equal(appReducer(initialState, { type: 'SET_PAGE', payload: 2 }).currentPage, 2)
  assert.equal(appReducer(initialState, { type: 'SET_PAGE', payload: 0 }).currentPage, 1)
})

test('REEL_ENDORSED replaces the reel by _id and records it once', () => {
  const state = { ...initialState, reels: [reelA, reelB] }
  const updated = { ...reelA, endorsements: 1 }

  const once = appReducer(state, { type: 'REEL_ENDORSED', payload: updated })
  const twice = appReducer(once, { type: 'REEL_ENDORSED', payload: updated })

  assert.equal(once.reels[0].endorsements, 1)
  assert.strictEqual(once.reels[1], reelB)
  assert.deepEqual(twice.endorsedIds, ['a'])
})

test('REEL_ALREADY_ENDORSED marks the reel without changing counts', () => {
  const state = { ...initialState, reels: [reelA] }
  const next = appReducer(state, { type: 'REEL_ALREADY_ENDORSED', payload: 'a' })
  assert.deepEqual(next.endorsedIds, ['a'])
  assert.strictEqual(next.reels, state.reels)
})

test('unknown actions return the same state object', () => {
  assert.strictEqual(appReducer(initialState, { type: 'UNKNOWN' }), initialState)
})

test('the reducer never mutates its inputs', () => {
  const state = Object.freeze({ ...initialState, reels: Object.freeze([reelA]) })
  const action = Object.freeze({ type: 'REEL_ENDORSED', payload: Object.freeze({ ...reelA, endorsements: 5 }) })
  assert.doesNotThrow(() => appReducer(state, action))
  assert.equal(state.reels[0].endorsements, 0)
})
