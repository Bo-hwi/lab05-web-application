import { useEffect, useRef, useState } from 'react'
import { EndorseButton } from './EndorseButton.jsx'
import { RecoilTelemetryHud } from './RecoilTelemetryHud.jsx'

export function ReelCard({ reel, endorsed = false }) {
  const cardRef = useRef(null)
  const videoRef = useRef(null)
  const [isMuted, setIsMuted] = useState(true)
  const [isPlaying, setIsPlaying] = useState(false)
  const [videoFailed, setVideoFailed] = useState(false)

  useEffect(() => {
    const card = cardRef.current
    const video = videoRef.current

    if (!card || !video || !('IntersectionObserver' in window)) {
      return undefined
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && entry.intersectionRatio >= 0.75) {
          video.play().catch(() => {
            // Decision C12: unmuted autoplay was blocked; mute and retry once.
            video.muted = true
            setIsMuted(true)
            video.play().catch(() => {})
          })
        } else {
          // Free the decoder when the reel leaves the viewport.
          video.pause()
        }
      },
      { threshold: 0.75 },
    )

    observer.observe(card)

    return () => {
      observer.disconnect()
      video.pause()
    }
  }, [])

  function togglePlayback() {
    const video = videoRef.current
    if (!video) return
    if (video.paused) {
      video.play().catch(() => {})
    } else {
      video.pause()
    }
  }

  return (
    <article ref={cardRef} className="reel-card" aria-labelledby={`title-${reel._id}`}>
      <video
        ref={videoRef}
        className="reel-video"
        src={reel.videoUrl}
        muted={isMuted}
        loop
        playsInline
        preload="metadata"
        aria-label={`${reel.title} video`}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onError={() => setVideoFailed(true)}
      />

      {videoFailed && (
        <p className="reel-video-fallback" role="status">
          Video unavailable. The telemetry and endorsements below still work.
        </p>
      )}

      <div className="reel-overlay">
        <p className="reel-creator">
          {reel.player} · <span className="reel-stage">{reel.stage}</span>
        </p>
        <h2 id={`title-${reel._id}`}>{reel.title}</h2>

        <RecoilTelemetryHud telemetry={reel} />

        <div className="reel-controls">
          <button
            type="button"
            className="reel-control-button"
            aria-pressed={isPlaying}
            aria-label="Toggle reel playback"
            onClick={togglePlayback}
          >
            {isPlaying ? 'Pause' : 'Play'}
          </button>

          <button
            type="button"
            className="reel-control-button"
            onClick={() => setIsMuted((muted) => !muted)}
          >
            {isMuted ? 'Unmute audio' : 'Mute audio'}
          </button>
          <span className="reel-audio-status" aria-live="polite">
            {isMuted ? 'Audio muted' : 'Audio on'}
          </span>
        </div>

        <EndorseButton reelId={reel._id} endorsements={reel.endorsements} endorsed={endorsed} />
      </div>
    </article>
  )
}
