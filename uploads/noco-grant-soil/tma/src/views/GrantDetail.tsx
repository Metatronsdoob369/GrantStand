import { useEffect, useState } from 'react'
import { useStore } from '../store'
import { api } from '../lib/api'

function fmt(n: number | null | undefined): string {
  if (n == null) return '—'
  if (n >= 1_000_000) return `$${(n / 1_000_000).toFixed(1)}M`
  if (n >= 1_000) return `$${(n / 1_000).toFixed(0)}K`
  return `$${n.toLocaleString()}`
}

function truncate(s: string | null | undefined, max: number): string {
  if (!s) return ''
  return s.length > max ? s.slice(0, max) + '…' : s
}

export function GrantDetail() {
  const { selectedGrant, setSelectedGrant } = useStore()
  const [caps, setCaps] = useState<any[]>([])
  const g = selectedGrant
  if (!g) return null

  useEffect(() => {
    if (g?.external_id) {
      api.grants.detail(g.external_id).then(res => {
        setCaps(res.capabilities || [])
      }).catch(() => {})
    }
  }, [g?.external_id])

  return (
    <div className="detail-view">
      <button className="detail-back" onClick={() => setSelectedGrant(null)}>
        ← Back to grants
      </button>

      {/* Header */}
      <div className="detail-header">
        <h1 className="detail-title">{g.title}</h1>
        <div className="detail-meta-row">
          <span className="detail-agency">{g.agency || g.source}</span>
        </div>
      </div>

      <div className="detail-body">
        {/* Row 1: Funding + Timeline */}
        <div className="detail-grid-2col">
          <div className="detail-section">
            <h3 className="detail-section-title">Funding</h3>
            <div className="detail-stat-grid">
              <div className="detail-stat">
                <span className="detail-stat-label">Award Ceiling</span>
                <span className="detail-stat-value">{fmt(g.award_ceiling)}</span>
              </div>
              <div className="detail-stat">
                <span className="detail-stat-label">Award Floor</span>
                <span className="detail-stat-value">{fmt(g.award_floor)}</span>
              </div>
              <div className="detail-stat">
                <span className="detail-stat-label">Total Program</span>
                <span className="detail-stat-value">{fmt(g.estimated_funding)}</span>
              </div>
              <div className="detail-stat">
                <span className="detail-stat-label">Awards</span>
                <span className="detail-stat-value">{g.number_of_awards ?? '—'}</span>
              </div>
            </div>
          </div>

          <div className="detail-section">
            <h3 className="detail-section-title">Timeline</h3>
            <div className="detail-stat-grid">
              <div className="detail-stat">
                <span className="detail-stat-label">Deadline</span>
                <span className="detail-stat-value" style={{ color: g.days_until_close && g.days_until_close <= 30 ? 'var(--urgent)' : undefined }}>
                  {g.close_date || 'Open'}
                </span>
              </div>
              <div className="detail-stat">
                <span className="detail-stat-label">Days Left</span>
                <span className="detail-stat-value" style={{ color: g.days_until_close && g.days_until_close <= 7 ? 'var(--urgent)' : undefined }}>
                  {g.days_until_close && g.days_until_close < 999 ? `${g.days_until_close}d` : 'Open'}
                </span>
              </div>
              <div className="detail-stat">
                <span className="detail-stat-label">Urgency</span>
                <span className="detail-stat-value">{g.urgency}</span>
              </div>
              <div className="detail-stat">
                <span className="detail-stat-label">Effort</span>
                <span className="detail-stat-value">{g.effort}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Row 2: Eligibility + Contact */}
        <div className="detail-grid-2col">
          <div className="detail-section">
            <h3 className="detail-section-title">Eligibility</h3>
            <div className="detail-stack">
              {g.cost_sharing && (
                <span className={`detail-tag ${g.cost_sharing === 'Yes' ? 'detail-tag--warn' : 'detail-tag--ok'}`}>
                  {g.cost_sharing === 'Yes' ? 'Cost Sharing Required' : 'No Cost Sharing'}
                </span>
              )}
              {g.funding_instruments && (
                <div className="detail-tag-row">
                  {g.funding_instruments.split('; ').map((s, i) => (
                    <span key={i} className="detail-tag detail-tag--info">{s}</span>
                  ))}
                </div>
              )}
              {g.applicant_eligibility ? (
                <p className="detail-text-sm">{truncate(g.applicant_eligibility, 200)}</p>
              ) : (
                <p className="detail-text-dim">Eligibility info not available</p>
              )}
            </div>
          </div>

          <div className="detail-section">
            <h3 className="detail-section-title">Contact</h3>
            {g.contact_info ? (
              <div className="detail-stack">
                {g.contact_info.split(' | ').map((part, i) => (
                  <span key={i} className="detail-contact-line">
                    {part.includes('@') ? (
                      <a href={`mailto:${part}`} className="detail-link">{part}</a>
                    ) : part}
                  </span>
                ))}
              </div>
            ) : (
              <p className="detail-text-dim">Contact info not available</p>
            )}
          </div>
        </div>

        {/* Row 3: Requirements */}
        <div className="detail-section">
          <h3 className="detail-section-title">Requirements</h3>
          {g.forecast_description ? (
            <p className="detail-text">{truncate(g.forecast_description, 600)}</p>
          ) : (
            <p className="detail-text-dim">Full description not available. Check grants.gov for details.</p>
          )}
        </div>

        {/* Row 4: Matched Capabilities + Why Match */}
        <div className="detail-grid-2col">
          <div className="detail-section">
            <h3 className="detail-section-title">Matched Capabilities</h3>
            {caps.length > 0 ? (
              <div className="cap-list">
                {caps.map((c, i) => (
                  <div key={i} className="cap-item">
                    <span className="cap-name">{c.capability || c.keywords?.[0] || 'Match'}</span>
                    <span className="cap-score">{(c.score || 0).toFixed(2)}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="detail-text-dim">No capability matches</p>
            )}
          </div>

          <div className="detail-section">
            <h3 className="detail-section-title">Why It's a Match</h3>
            {g.why_match ? (
              <p className="detail-text">{g.why_match}</p>
            ) : (
              <p className="detail-text-dim">No match explanation available</p>
            )}
          </div>
        </div>

        {/* Row 5: Actionable Advice */}
        {g.actionable_advice && (
          <div className="detail-section">
            <h3 className="detail-section-title">Actionable Advice</h3>
            <div className="detail-advice">
              {g.actionable_advice.split('\n').map((line, i) => (
                <p key={i} className="advice-line">{line}</p>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
