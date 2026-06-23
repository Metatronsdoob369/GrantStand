import { useEffect } from 'react'
import { useStore } from '../store'

export function Landscape() {
  const { stats, fetchStats, grants, setGrants } = useStore()

  useEffect(() => {
    if (!stats) fetchStats()
    if (grants.length === 0) {
      fetch(`http://localhost:8100/api/v1/grants?per_page=200&sort=deadline`)
        .then(r => r.json())
        .then(d => setGrants(d.records))
        .catch(() => {})
    }
  }, [])

  if (!stats) return <div className="feed-empty">Loading landscape...</div>

  const sectors = Object.entries(stats.sectors).sort((a, b) => b[1] - a[1])
  const maxSectorCount = sectors[0]?.[1] || 1

  const agencyCounts: Record<string, number> = {}
  grants.forEach(g => {
    const a = g.agency || 'Unknown'
    agencyCounts[a] = (agencyCounts[a] || 0) + 1
  })
  const topAgencies = Object.entries(agencyCounts).sort((a, b) => b[1] - a[1]).slice(0, 8)
  const maxAgencyCount = topAgencies[0]?.[1] || 1

  return (
    <div className="landscape-view">
      <div className="summary-bar">
        <div className="summary-item">
          <span className="summary-value">{stats.total}</span>
          <span className="summary-label">Total</span>
        </div>
        <div className="summary-item">
          <span className="summary-value summary-urgent">{stats.urgent}</span>
          <span className="summary-label">Closing ≤30d</span>
        </div>
        <div className="summary-item">
          <span className="summary-value">{stats.sources.length}</span>
          <span className="summary-label">Sources</span>
        </div>
        <div className="summary-item">
          <span className="summary-value">{stats.open_deadline}</span>
          <span className="summary-label">Open</span>
        </div>
      </div>

      <div className="landscape-grid">
        <div className="landscape-card">
          <h3 className="landscape-card-title">Sectors</h3>
          <p className="landscape-card-sub">What's available by category</p>
          <div className="landscape-bars">
            {sectors.map(([sector, count]) => (
              <div key={sector} className="landscape-bar-row">
                <span className="landscape-bar-label">{sector}</span>
                <div className="landscape-bar-track">
                  <div
                    className="landscape-bar-fill landscape-bar-fill--sector"
                    style={{ width: `${(count / maxSectorCount) * 100}%` }}
                  />
                </div>
                <span className="landscape-bar-value">{count}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="landscape-card">
          <h3 className="landscape-card-title">Top Agencies</h3>
          <p className="landscape-card-sub">Who's funding</p>
          <div className="landscape-bars">
            {topAgencies.map(([agency, count]) => (
              <div key={agency} className="landscape-bar-row">
                <span className="landscape-bar-label">{agency.length > 20 ? agency.slice(0, 20) + '…' : agency}</span>
                <div className="landscape-bar-track">
                  <div
                    className="landscape-bar-fill landscape-bar-fill--agency"
                    style={{ width: `${(count / maxAgencyCount) * 100}%` }}
                  />
                </div>
                <span className="landscape-bar-value">{count}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="landscape-card">
          <h3 className="landscape-card-title">Sources</h3>
          <p className="landscape-card-sub">Where data comes from</p>
          <div className="landscape-bars">
            {stats.sources.map((s: { source: string; cnt: number }) => (
              <div key={s.source} className="landscape-bar-row">
                <span className="landscape-bar-label">{s.source}</span>
                <div className="landscape-bar-track">
                  <div
                    className="landscape-bar-fill landscape-bar-fill--source"
                    style={{ width: `${(s.cnt / stats.total) * 100}%` }}
                  />
                </div>
                <span className="landscape-bar-value">{s.cnt}</span>
              </div>
            ))}
          </div>
          <div className="landscape-note">
            Last updated: {stats.last_updated ? new Date(stats.last_updated).toLocaleString() : 'N/A'}
          </div>
        </div>
      </div>
    </div>
  )
}
