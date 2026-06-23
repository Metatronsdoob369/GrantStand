import { useStore } from '../store'
import type { GrantRecord } from '../lib/types'

interface GrantCardProps {
  grant: GrantRecord
  bookmarked?: boolean
  onToggleBookmark?: () => void
}

function formatDeadline(days: number | null, date: string | null): { text: string; urgent: boolean } {
  if (!days || days >= 999) {
    if (date) return { text: `Closes ${date}`, urgent: false }
    return { text: 'Open deadline', urgent: false }
  }
  if (days <= 1) return { text: 'Closes today!', urgent: true }
  if (days <= 7) return { text: `Closes in ${days}d`, urgent: true }
  if (days <= 30) return { text: `Closes in ${days}d`, urgent: true }
  return { text: `Closes ${date} (${days}d)`, urgent: false }
}

function detectSector(g: GrantRecord): string {
  const caps = (g.matched_capabilities || '').toLowerCase()
  const title = g.title.toLowerCase()
  const combined = caps + ' ' + title
  if (combined.includes('sbir') || combined.includes('sttr')) return 'SBIR/STTR'
  if (combined.includes('geospatial') || combined.includes('gis') || combined.includes('mapping')) return 'Geospatial'
  if (combined.includes('housing')) return 'Housing'
  if (combined.includes('community')) return 'Community Dev'
  if (combined.includes('small business')) return 'Small Business'
  if (combined.includes('research') || combined.includes('development')) return 'Research'
  if (combined.includes('data') || combined.includes('analytics')) return 'Data/Analytics'
  if (combined.includes('financial') || combined.includes('treasury') || combined.includes('compliance')) return 'Financial'
  if (combined.includes('artificial intelligence') || combined.includes('machine learning') || combined.includes('ai')) return 'AI/ML'
  return 'Other'
}

function sectorClass(sector: string): string {
  const map: Record<string, string> = {
    'AI/ML': 'grant-card--ai-ml',
    'SBIR/STTR': 'grant-card--sbir-sttr',
    'Geospatial': 'grant-card--geospatial',
    'Community Dev': 'grant-card--community',
    'Housing': 'grant-card--housing',
    'Research': 'grant-card--research',
    'Data/Analytics': 'grant-card--data',
    'Financial': 'grant-card--financial',
    'Small Business': 'grant-card--small-biz',
  }
  return map[sector] || 'grant-card--other'
}

function truncate(s: string, max: number): string {
  return s.length > max ? s.slice(0, max) + '…' : s
}

export function GrantCard({ grant, bookmarked, onToggleBookmark }: GrantCardProps) {
  const { setSelectedGrant } = useStore()
  const deadline = formatDeadline(grant.days_until_close, grant.close_date)
  const sector = detectSector(grant)

  let caps: { capability: string; score: number }[] = []
  try {
    caps = JSON.parse(grant.matched_capabilities || '[]')
  } catch {}

  return (
    <article
      className={`grant-card ${sectorClass(sector)}`}
      onClick={() => setSelectedGrant(grant)}
    >
      <div className="grant-card-top">
        <span className="grant-agency-label">{grant.agency || grant.source}</span>
        {deadline.urgent && <span className="grant-deadline-urgent">{deadline.text}</span>}
        {onToggleBookmark && (
          <span
            className={`grant-bookmark ${bookmarked ? 'grant-bookmark--active' : ''}`}
            onClick={e => { e.stopPropagation(); onToggleBookmark() }}
          >
            {bookmarked ? '★' : '☆'}
          </span>
        )}
      </div>

      <h3 className="grant-title">{truncate(grant.title, 80)}</h3>

      <div className="grant-tags">
        <span className="grant-tag grant-tag--sector">{sector}</span>
        {grant.days_until_close !== null && grant.days_until_close < 999 && (
          <span className="grant-tag grant-tag--deadline">
            {grant.days_until_close <= 1 ? 'Today' : `${grant.days_until_close}d`}
          </span>
        )}
        {caps.length > 0 && caps[0].score > 0 && (
          <span className="grant-tag grant-tag--amount">
            {caps[0].capability.slice(0, 20)}
          </span>
        )}
      </div>

      {!deadline.urgent && (
        <div className="grant-meta">
          <span className="grant-deadline">{deadline.text}</span>
        </div>
      )}

      {grant.why_match && (
        <p className="grant-why">{truncate(grant.why_match, 120)}</p>
      )}
    </article>
  )
}
