import { ReelCard } from './components/ReelCard.jsx'
import { sampleReels } from './data/reels.js'
import './App.css'

function App() {
  return (
    <main className="reel-feed" aria-label="Evidence reels">
      {sampleReels.map((reel) => (
        <ReelCard key={reel._id} reel={reel} />
      ))}
    </main>
  )
}

export default App