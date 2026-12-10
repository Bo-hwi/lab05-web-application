import { useMemo } from 'react'
import { useAppDispatch, useAppState } from '../context/hooks.js'
import { useEvidenceReels } from '../hooks/useEvidenceReels.js'
import { ReelCard } from './ReelCard.jsx'

const PLAYER_OPTIONS = [
  { value: 'all', label: 'All players' },
  { value: 'Himass', label: 'Himass' },
  { value: 'TanVuu', label: 'TanVuu' },
]

const STAGE_OPTIONS = [
  { value: 'all', label: 'All stages' },
  { value: 'qualifier', label: 'Qualifier' },
  { value: 'group', label: 'Group' },
  { value: 'final', label: 'Final' },
]

function FilterGroup({ label, filterKey, options, selected }) {
  const dispatch = useAppDispatch()

  return (
    <div className="filter-group" role="group" aria-label={label}>
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          className="control"
          aria-pressed={selected === option.value}
          onClick={() =>
            dispatch({ type: 'SET_FILTER', payload: { key: filterKey, value: option.value } })
          }
        >
          {option.label}
        </button>
      ))}
    </div>
  )
}

export function ReelsSection() {
  useEvidenceReels()
  const dispatch = useAppDispatch()
  const { reels, reelsStatus, reelsError, filterPlayer, filterStage, currentPage, pageSize, endorsedIds } =
    useAppState()

  // Zero-effect derived filtering and pagination: computed during render.
  const filtered = useMemo(
    () =>
      reels.filter(
        (reel) =>
          (filterPlayer === 'all' || reel.player === filterPlayer) &&
          (filterStage === 'all' || reel.stage === filterStage),
      ),
    [reels, filterPlayer, filterStage],
  )
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize))
  const page = Math.min(currentPage, totalPages)
  const visible = useMemo(
    () => filtered.slice((page - 1) * pageSize, page * pageSize),
    [filtered, page, pageSize],
  )

  return (
    <section className="reels-section" aria-labelledby="reels-heading">
      <h2 id="reels-heading" className="section-heading">
        Evidence reels
      </h2>

      <div className="filters">
        <FilterGroup label="Filter by player" filterKey="filterPlayer" options={PLAYER_OPTIONS} selected={filterPlayer} />
        <FilterGroup label="Filter by stage" filterKey="filterStage" options={STAGE_OPTIONS} selected={filterStage} />
      </div>

      <p className="feed-status" role="status">
        {reelsStatus === 'loading' && 'Loading reels…'}
        {reelsStatus === 'error' && `Could not load reels: ${reelsError}`}
        {reelsStatus === 'ready' && `${filtered.length} reels match the filters`}
      </p>

      {visible.length > 0 && (
        <div className="reel-feed" aria-label="Evidence reels feed">
          {visible.map((reel) => (
            <ReelCard key={reel._id} reel={reel} endorsed={endorsedIds.includes(reel._id)} />
          ))}
        </div>
      )}

      <nav className="pagination" aria-label="Reels pagination">
        <button
          type="button"
          className="pagination-button"
          disabled={page <= 1}
          onClick={() => dispatch({ type: 'SET_PAGE', payload: page - 1 })}
        >
          Previous
        </button>
        <p className="page-status">
          Page {page} of {totalPages}
        </p>
        <button
          type="button"
          className="pagination-button"
          disabled={page >= totalPages}
          onClick={() => dispatch({ type: 'SET_PAGE', payload: page + 1 })}
        >
          Next
        </button>
      </nav>
    </section>
  )
}
