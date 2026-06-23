const API_BASE = import.meta.env.VITE_API_URL ?? '/api/v1'
const CONCIERGE_API_URL = 'http://localhost:8101/api'

export const api = {
  // Stats
  stats: {
    get: () => get<import('../lib/types').StatsResponse>('/stats'),
  },

  // Grants (paginated)
  grants: {
    list: (params?: { page?: number; per_page?: number; sort?: string; sector?: string; source?: string; deadline?: string; min_score?: number; q?: string }) => {
      const qs = new URLSearchParams()
      if (params) {
        Object.entries(params).forEach(([k, v]) => {
          if (v !== undefined && v !== null && v !== '' && v !== 0) qs.set(k, String(v))
        })
      }
      return get<import('../lib/types').PaginatedResponse>(`/grants?${qs.toString()}`)
    },
    bySector: () => get<{ groups: import('../lib/types').SectorGroup[] }>('/grants/by-sector'),
    detail: (id: string) => get<{ record: import('../lib/types').GrantRecord; capabilities: any[] }>(`/grants/${id}`),
  },

  // Blends
  blends: {
    list: () => get<{ blends: import('../lib/types').BlendSummary[] }>('/blends'),
    status: (id: string) => get<{ blend: import('../lib/types').BlendSummary }>(`/blends/${id}`),
  },

  // Feed
  feed: {
    list: () => get<{ items: any[] }>('/feed'),
  },

  // Bookmarks
  bookmarks: {
    list: (telegramId: string) => get<{ bookmarks: string[] }>(`/bookmarks?telegram_id=${telegramId}`),
    toggle: (telegramId: string, externalId: string) =>
      post<{ bookmarked: boolean }>('/bookmarks/toggle', { telegram_id: telegramId, external_id: externalId }),
  },

  // User
  user: {
    register: (telegramId: string, username: string) =>
      post('/user/register', { telegram_id: telegramId, username }),
    subscribe: (telegramId: string) => post('/user/subscribe', { telegram_id: telegramId }),
    unsubscribe: (telegramId: string) => post('/user/unsubscribe', { telegram_id: telegramId }),
    status: (telegramId: string) => get<{ user: any }>(`/user/${telegramId}`),
  },

  // Concierge
  concierge: {
    start: () => conciergePost<import('../lib/types').ConciergeResponse>('/v1/concierge/new'),
    chat: (message: string) =>
      conciergePost<import('../lib/types').ConciergeResponse>('/v1/concierge/message', { text: message }),
  },
}

async function get<T>(path: string): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`)
  if (!res.ok) throw new Error(`${res.status} ${path}`)
  return res.json() as Promise<T>
}

async function post<T>(path: string, body: any): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  if (!res.ok) throw new Error(`${res.status} ${path}`)
  return res.json() as Promise<T>
}

async function conciergePost<T>(path: string, body?: any): Promise<T> {
  const res = await fetch(`${CONCIERGE_API_URL}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  })
  if (!res.ok) throw new Error(`${res.status} ${path}`)
  return res.json() as Promise<T>
}
