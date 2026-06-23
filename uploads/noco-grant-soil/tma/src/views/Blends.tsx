import { useStore } from '../store'

const BLEND_ICONS: Record<string, string> = {
  'Grant Soil': '🌱',
  'Sovereign': '◈',
  'Book DNA': '📖',
  'Property': '🏠',
}

export function Blends() {
  const { blends, blendsLoading, fetchBlends } = useStore()

  return (
    <div className="blends-view">
      <h2 className="blends-title">Intelligence Sources</h2>
      <p className="blends-subtitle">
        Each source is an n8n workflow. Add new blends by wiring a workflow.
      </p>

      {blendsLoading ? (
        <div className="feed-empty">Loading...</div>
      ) : blends.length === 0 ? (
        <div className="feed-empty">
          <p>No blends registered yet.</p>
          <button onClick={fetchBlends} className="blends-retry">Refresh</button>
        </div>
      ) : (
        <div className="blends-list">
          {blends.map((b) => (
            <div key={b.id} className="blend-card">
              <div className="blend-header">
                <span className="blend-icon">
                  {BLEND_ICONS[b.name] || '⊞'}
                </span>
                <div className="blend-info">
                  <span className="blend-name">{b.name}</span>
                  <span className="blend-desc">{b.description}</span>
                </div>
                <span
                  className="blend-status"
                  style={{
                    background: b.active ? '#2b7a4a' : '#5a6478',
                  }}
                >
                  {b.active ? 'ON' : 'OFF'}
                </span>
              </div>
              <div className="blend-stats">
                <div className="blend-stat">
                  <span className="blend-stat-value">{b.total_records}</span>
                  <span className="blend-stat-label">Records</span>
                </div>
                <div className="blend-stat">
                  <span className="blend-stat-value blend-stat-urgent">
                    {b.urgent_count}
                  </span>
                  <span className="blend-stat-label">Urgent</span>
                </div>
                <div className="blend-stat">
                  <span className="blend-stat-value">
                    {b.last_fetch
                      ? new Date(b.last_fetch).toLocaleDateString()
                      : '—'}
                  </span>
                  <span className="blend-stat-label">Last Run</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
