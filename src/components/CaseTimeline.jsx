import { caseTimeline } from '../data/caseTimeline.js'

const dateFormat = new Intl.DateTimeFormat('en-GB', { dateStyle: 'long', timeZone: 'UTC' })

export function CaseTimeline() {
  return (
    <section className="timeline" aria-labelledby="timeline-heading">
      <h2 id="timeline-heading" className="section-heading">
        Case timeline
      </h2>
      <p className="timeline-note">
        Press-reported events only. Each entry links to its source.
      </p>
      <ol className="timeline-list">
        {caseTimeline.map((event) => (
          <li key={event._id} className="timeline-item">
            <time dateTime={event.date}>{dateFormat.format(new Date(event.date))}</time>
            <h3>{event.title}</h3>
            <p>{event.summary}</p>
            <a href={event.url} target="_blank" rel="noreferrer">
              Source: {event.source}
            </a>
          </li>
        ))}
      </ol>
    </section>
  )
}
