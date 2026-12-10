import { useContext } from 'react'
import { AppDispatchContext, AppStateContext } from './context/AppContexts.js'
import { EvidenceGrid } from './components/EvidenceGrid.jsx'
import { ReelCard } from './components/ReelCard.jsx'
import { sampleClips } from './data/clips.js'
import { sampleReels } from './data/reels.js'
import './App.css'

function ThemeToggle() {
  const { theme } = useContext(AppStateContext)
  const dispatch = useContext(AppDispatchContext)

  return (
    <div className="theme-setting">
      <button
        type="button"
        className="control theme-toggle"
        aria-pressed={theme === 'dark'}
        onClick={() => dispatch({ type: 'TOGGLE_THEME' })}
      >
        Dark theme
      </button>
      <span className="theme-status" aria-hidden="true">
        {theme === 'dark' ? 'On' : 'Off'}
      </span>
    </div>
  )
}

function SectionControls() {
  const { activeTab } = useContext(AppStateContext)
  const dispatch = useContext(AppDispatchContext)

  return (
    <div className="section-controls" role="group" aria-label="Archive sections">
      <button
        type="button"
        className="control"
        aria-pressed={activeTab === 'reels'}
        onClick={() => dispatch({ type: 'SET_ACTIVE_TAB', payload: 'reels' })}
      >
        Reels
      </button>
      <button
        type="button"
        className="control"
        aria-pressed={activeTab === 'evidence'}
        onClick={() => dispatch({ type: 'SET_ACTIVE_TAB', payload: 'evidence' })}
      >
        Evidence
      </button>
    </div>
  )
}

function ActiveSection() {
  const { activeTab } = useContext(AppStateContext)

  if (activeTab === 'evidence') {
    return <EvidenceGrid clips={sampleClips} />
  }

  return (
    <section className="reel-feed" aria-label="Evidence reels">
      {sampleReels.map((reel) => (
        <ReelCard key={reel._id} reel={reel} />
      ))}
    </section>
  )
}

function App() {
  const { theme } = useContext(AppStateContext)

  return (
    <div className="app-shell" data-theme={theme}>
      <main className="app-content">
        <header className="app-header">
          <div>
            <p className="eyebrow">UIT Lab 5 | Homework 1</p>
            <h1>#JusticeForHimassTanVuu Evidence Archive</h1>
            <p className="intro">
              Short-video evidence reels and an evidence archive for the community appeal.
            </p>
          </div>
          <ThemeToggle />
        </header>

        <SectionControls />
        <ActiveSection />
      </main>
    </div>
  )
}

export default App
