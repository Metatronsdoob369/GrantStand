import type { TabId } from '../lib/types'
import { useStore } from '../store'

const TABS: { id: TabId; label: string; icon: string }[] = [
  { id: 'feed', label: 'Intelligence', icon: '◈' },
  { id: 'landscape', label: 'Landscape', icon: '⊟' },
  { id: 'blends', label: 'Sources', icon: '⊞' },
  { id: 'concierge', label: 'Concierge', icon: '⊡' },
]

export function TabBar() {
  const { tab, setTab } = useStore()
  return (
    <nav className="tab-bar">
      {TABS.map((t) => (
        <button
          key={t.id}
          onClick={() => setTab(t.id)}
          className={`tab-btn ${tab === t.id ? 'tab-btn--active' : ''}`}
        >
          <span className="tab-icon">{t.icon}</span>
          <span className="tab-label">{t.label}</span>
        </button>
      ))}
    </nav>
  )
}
