import { useEffect, useState } from 'react'
import { useStore } from '../store'
import { GrantCard } from '../ui/GrantCard'

const SECTORS = [
  'AI/ML', 'SBIR/STTR', 'Geospatial', 'Community Dev',
  'Housing', 'Small Business', 'Research', 'Data/Analytics', 'Financial'
]

const DEADLINE_OPTIONS = [
  { value: '', label: 'Any Deadline' },
  { value: '7', label: 'Closing this week' },
  { value: '30', label: 'Closing within 30 days' },
  { value: '90', label: 'Closing within 90 days' },
  { value: 'open', label: 'Open deadline' },
]

export function Feed() {
  const {
    grants, grantsLoading, grantsError, totalGrants, currentPage, totalPages,
    fetchGrants, fetchStats, fetchBlends,
    bookmarks, fetchBookmarks, toggleBookmark,
  } = useStore()

  const [search, setSearch] = useState('')
  const [activeSectors, setActiveSectors] = useState<Set<string>>(new Set())
  const [deadline, setDeadline] = useState('')
  const [hasSearched, setHasSearched] = useState(false)

  const telegramId = '6985719694'

  useEffect(() => {
    fetchStats()
    fetchBlends()
    fetchBookmarks(telegramId)
  }, [])

  function runSearch() {
    const sector = activeSectors.size > 0 ? [...activeSectors].join(',') : ''
    if (!sector && !deadline && !search.trim()) return
    setHasSearched(true)
    fetchGrants({ page: 1, sort: 'deadline', sector, deadline, q: search || undefined })
  }

  function goToPage(p: number) {
    const sector = activeSectors.size > 0 ? [...activeSectors].join(',') : ''
    fetchGrants({ page: p, sort: 'deadline', sector, deadline, q: search || undefined })
  }

  function toggleSector(s: string) {
    setActiveSectors(prev => {
      const next = new Set(prev)
      if (next.has(s)) next.delete(s)
      else next.add(s)
      return next
    })
  }

  const canSearch = activeSectors.size > 0 || deadline !== '' || search.trim() !== ''

  return (
    <div className="feed-view">
      {/* Filters — the feature */}
      <div className="feed-filters">
        <div className="filter-section">
          <h2 className="filter-heading">What industry are you looking at?</h2>
          <div className="sector-chips">
            {SECTORS.map(s => (
              <button
                key={s}
                className={`sector-chip ${activeSectors.has(s) ? 'sector-chip--active' : ''}`}
                onClick={() => toggleSector(s)}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        <div className="filter-section">
          <h2 className="filter-heading">When do you need it by?</h2>
          <div className="filter-row">
            <select value={deadline} onChange={e => setDeadline(e.target.value)} className="feed-select">
              {DEADLINE_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
          </div>
        </div>

        <div className="filter-section">
          <h2 className="filter-heading">Search by keyword</h2>
          <div style={{ display: 'flex', gap: 6 }}>
            <input
              className="feed-search"
              type="text"
              placeholder="e.g. AI, housing, SBIR..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && runSearch()}
            />
            <button
              className={`feed-search-btn ${!canSearch ? 'feed-search-btn--disabled' : ''}`}
              onClick={runSearch}
              disabled={!canSearch}
            >
              Find grants
            </button>
          </div>
        </div>
      </div>

      {/* Results */}
      <section className="feed-section">
        {!hasSearched ? (
          <div className="feed-empty">
            <p className="feed-empty-title">Select a sector and deadline to find grants.</p>
            <p className="feed-empty-sub">No results shown until you tell us what you're looking for.</p>
          </div>
        ) : grantsLoading ? (
          <div className="feed-empty">Searching...</div>
        ) : grantsError ? (
          <div className="feed-empty">
            <p>Error: {grantsError}</p>
            <button className="feed-retry" onClick={runSearch}>Retry</button>
          </div>
        ) : grants.length === 0 ? (
          <div className="feed-empty">
            <p>No grants match these filters.</p>
            <button className="feed-retry" onClick={() => {
              setSearch(''); setActiveSectors(new Set()); setDeadline(''); setHasSearched(false)
            }}>Clear and start over</button>
          </div>
        ) : (
          <>
            <div className="feed-list">
              {grants.map((g) => (
                <GrantCard
                  key={g.external_id}
                  grant={g}
                  bookmarked={bookmarks.has(g.external_id)}
                  onToggleBookmark={() => toggleBookmark(telegramId, g.external_id)}
                />
              ))}
            </div>

            {totalPages > 1 && (
              <div className="pagination">
                <button
                  className="page-btn"
                  disabled={currentPage <= 1}
                  onClick={() => goToPage(currentPage - 1)}
                >← Prev</button>
                <span className="page-info">
                  Page {currentPage} of {totalPages} ({totalGrants} total)
                </span>
                <button
                  className="page-btn"
                  disabled={currentPage >= totalPages}
                  onClick={() => goToPage(currentPage + 1)}
                >Next →</button>
              </div>
            )}
          </>
        )}
      </section>
    </div>
  )
}
