export interface GrantRecord {
  external_id: string
  title: string
  source: string
  agency: string
  close_date: string | null
  days_until_close: number | null
  fit_score: number
  urgency: string
  effort: string
  matched_capabilities: string
  why_match: string
  actionable_advice: string
  scored_at: string
  // Contract requirement fields (from grants.gov detail)
  forecast_description: string | null
  award_ceiling: number | null
  award_floor: number | null
  estimated_funding: number | null
  number_of_awards: number | null
  cost_sharing: string | null
  applicant_eligibility: string | null
  funding_instruments: string | null
  funding_activity_categories: string | null
  contact_info: string | null
}

export interface BlendSummary {
  id: string
  name: string
  description: string
  active: boolean
  total_records: number
  urgent_count: number
  last_fetch: string | null
}

export type TabId = 'feed' | 'blends' | 'landscape' | 'concierge'

export interface PaginatedResponse {
  records: GrantRecord[]
  total: number
  page: number
  per_page: number
  total_pages: number
}

export interface StatsResponse {
  total: number
  urgent: number
  open_deadline: number
  sources: { source: string; cnt: number }[]
  sectors: Record<string, number>
  last_updated: string | null
}

export interface SectorGroup {
  sector: string
  count: number
  records: GrantRecord[]
}

export interface GrantFilters {
  sector: string
  deadline: string
  minScore: number
  source: string
  sort: string
}

export interface ConciergeGrantRef {
  id: string
  title: string
  agency: string
  deadline: string
  sector: string
  why: string
  detail: GrantRecord
}

export interface ConciergeResponse {
  message: string
  grants?: ConciergeGrantRef[]
  choices?: string[]
  step: string
  done: boolean
}
