import { create } from 'zustand'
import { api } from '../lib/api'
import type { GrantRecord, BlendSummary, TabId, StatsResponse } from '../lib/types'

interface AppStore {
  // Navigation
  tab: TabId
  setTab: (tab: TabId) => void

  // Stats
  stats: StatsResponse | null
  statsLoading: boolean
  fetchStats: () => Promise<void>

  // Grants (paginated)
  grants: GrantRecord[]
  grantsLoading: boolean
  grantsError: string | null
  totalGrants: number
  currentPage: number
  totalPages: number
  setGrants: (grants: GrantRecord[]) => void
  fetchGrants: (params?: { page?: number; sort?: string; sector?: string; source?: string; deadline?: string; min_score?: number; q?: string }) => Promise<void>

  // Sector groups
  sectorGroups: { sector: string; count: number; records: GrantRecord[] }[]
  sectorGroupsLoading: boolean
  fetchSectorGroups: () => Promise<void>

  // Blends
  blends: BlendSummary[]
  blendsLoading: boolean
  fetchBlends: () => Promise<void>

  // Bookmarks
  bookmarks: Set<string>
  fetchBookmarks: (telegramId: string) => Promise<void>
  toggleBookmark: (telegramId: string, externalId: string) => Promise<boolean>

  // Selected grant
  selectedGrant: GrantRecord | null
  selectedGrantCaps: any[]
  setSelectedGrant: (g: GrantRecord | null) => void
}

export const useStore = create<AppStore>((set) => ({
  // Nav
  tab: 'feed',
  setTab: (tab) => set({ tab, selectedGrant: null }),

  // Stats
  stats: null,
  statsLoading: false,
  fetchStats: async () => {
    set({ statsLoading: true })
    try {
      const stats = await api.stats.get()
      set({ stats, statsLoading: false })
    } catch {
      set({ statsLoading: false })
    }
  },

  // Grants
  grants: [],
  grantsLoading: false,
  grantsError: null,
  totalGrants: 0,
  currentPage: 1,
  totalPages: 1,
  fetchGrants: async (params) => {
    set({ grantsLoading: true, grantsError: null })
    try {
      const res = await api.grants.list(params)
      set({
        grants: res.records,
        totalGrants: res.total,
        currentPage: res.page,
        totalPages: res.total_pages,
        grantsLoading: false,
      })
    } catch (e) {
      set({ grantsError: (e as Error).message, grantsLoading: false })
    }
  },

  setGrants: (grants) => set({ grants }),

  // Sector groups
  sectorGroups: [],
  sectorGroupsLoading: false,
  fetchSectorGroups: async () => {
    set({ sectorGroupsLoading: true })
    try {
      const { groups } = await api.grants.bySector()
      set({ sectorGroups: groups, sectorGroupsLoading: false })
    } catch {
      set({ sectorGroupsLoading: false })
    }
  },

  // Blends
  blends: [],
  blendsLoading: false,
  fetchBlends: async () => {
    set({ blendsLoading: true })
    try {
      const { blends } = await api.blends.list()
      set({ blends, blendsLoading: false })
    } catch {
      set({ blendsLoading: false })
    }
  },

  // Bookmarks
  bookmarks: new Set(),
  fetchBookmarks: async (telegramId) => {
    try {
      const { bookmarks } = await api.bookmarks.list(telegramId)
      set({ bookmarks: new Set(bookmarks) })
    } catch {}
  },
  toggleBookmark: async (telegramId, externalId) => {
    const { bookmarked } = await api.bookmarks.toggle(telegramId, externalId)
    set((state) => {
      const next = new Set(state.bookmarks)
      if (bookmarked) next.add(externalId)
      else next.delete(externalId)
      return { bookmarks: next }
    })
    return bookmarked
  },

  // Detail
  selectedGrant: null,
  selectedGrantCaps: [],
  setSelectedGrant: (g) => set({ selectedGrant: g, selectedGrantCaps: [] }),
}))
