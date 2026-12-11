import { AgentBridge } from './components/AgentBridge.jsx'
import { lazy, Suspense } from 'react'
import { CaseTimeline } from './components/CaseTimeline.jsx'
import { EvidenceGrid } from './components/EvidenceGrid.jsx'
import { ReelsSection } from './components/ReelsSection.jsx'
import { ThemeToggle } from './components/ThemeToggle.jsx'
import { useAppDispatch, useAppState } from './context/hooks.js'
import { sampleClips } from './data/clips.js'
import './App.css'

// Firebase and pusher-js load only when the chat tab opens.
const ChatWorkspace = lazy(() => import('./components/ChatWorkspace.jsx'))

const TABS = [
  { value: 'reels', label: 'Reels' },
  { value: 'evidence', label: 'Evidence' },
  { value: 'timeline', label: 'Case timeline' },
  { value: 'chat', label: 'Chat rooms' },
]

function SectionControls() {
  const { activeTab } = useAppState()
  const dispatch = useAppDispatch()

  return (
    <div className="section-controls" role="group" aria-label="Archive sections">
      {TABS.map((tab) => (
        <button
          key={tab.value}
          type="button"
          className="control"
          aria-pressed={activeTab === tab.value}
          onClick={() => dispatch({ type: 'SET_ACTIVE_TAB', payload: tab.value })}
        >
          {tab.label}
        </button>
      ))}
    </div>
  )
}

function ActiveSection() {
  const { activeTab } = useAppState()

  if (activeTab === 'evidence') return <EvidenceGrid clips={sampleClips} />
  if (activeTab === 'timeline') return <CaseTimeline />
  if (activeTab === 'chat') {
    return (
      <Suspense fallback={<p className="feed-status">Loading chat…</p>}>
        <ChatWorkspace />
      </Suspense>
    )
  }
  return <ReelsSection />
}

// App reads no context, so state changes never re-render the header.
function App() {
  return (
    <div className="app-shell">
      <main className="app-content">
        <header className="app-header">
          <div>
            <p className="eyebrow">UIT Lab 5 | Homework 1</p>
            <h1>#JusticeForHimassTanVuu Evidence Archive</h1>
            <p className="intro">
              Handcam reels with sample telemetry, community endorsements and a sourced case timeline.
            </p>
          </div>
          <ThemeToggle />
        </header>

        <AgentBridge />
        <SectionControls />
        <ActiveSection />
      </main>
    </div>
  )
}

export default App
