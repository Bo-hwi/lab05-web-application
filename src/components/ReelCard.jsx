import { useEffect, useRef, useState } from 'react'

export function ReelCard({ reel }) {
  const cardRef = useRef(null)
  const videoRef = useRef(null)
  const [isMuted, setIsMuted] = useState(true)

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
            // The browser may reject automatic playback.
          })
        } else {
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

  return (
    <article
      ref={cardRef}
      className="reel-card"
      aria-labelledby={`title-${reel._id}`}
    >
      <video
        ref={videoRef}
        className="reel-video"
        src={reel.videoSrc}
        muted={isMuted}
        loop
        playsInline
        preload="metadata"
        aria-label={`${reel.title} video`}
      />

      <div className="reel-overlay">
        <div className="reel-marquee" aria-hidden="true">
          <span>
            EVIDENCE ARCHIVE | VERIFIED GAMEPLAY | HANDCAM REVIEW |
            EVIDENCE ARCHIVE | VERIFIED GAMEPLAY | HANDCAM REVIEW |
          </span>
        </div>

        <p className="reel-creator">{reel.creator}</p>
        <h2 id={`title-${reel._id}`}>{reel.title}</h2>
        <p>{reel.caption}</p>

        <div className="reel-audio-controls">
          <span className="reel-audio-status" aria-live="polite">
            {isMuted ? 'Audio muted' : 'Audio on'}
          </span>

          <button
            type="button"
            className="reel-audio-button"
            onClick={() => setIsMuted((muted) => !muted)}
          >
            {isMuted ? 'Unmute audio' : 'Mute audio'}
          </button>
        </div>
      </div>
    </article>
  )
}