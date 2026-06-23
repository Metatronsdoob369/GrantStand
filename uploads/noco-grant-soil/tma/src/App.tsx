import { useEffect } from 'react'
import { useTelegram } from './hooks/useTelegram'
import { useStore } from './store'
import { Feed } from './views/Feed'
import { Blends } from './views/Blends'
import { Landscape } from './views/Landscape'
import { Concierge } from './views/Concierge'
import { GrantDetail } from './views/GrantDetail'
import { TabBar } from './ui/TabBar'

export default function App() {
  const { user } = useTelegram()
  const { tab, selectedGrant, fetchGrants, fetchStats, fetchBlends } = useStore()

  useEffect(() => {
    fetchGrants({ page: 1 })
    fetchStats()
    fetchBlends()
  }, [])

  return (
    <div className="app-root">
      <header className="app-header">
        <div className="app-brand">
          <img
            src="./logo-grants-gov.png"
            alt="Grant Soil"
            className="app-logo-img"
            width="28"
            height="28"
            style={{ objectFit: 'contain' }}
          />
          <span className="app-title">Grant Soil</span>
        </div>
        {user && (
          <span className="app-user">{user.first_name}</span>
        )}
      </header>

      <main className="app-main">
        {selectedGrant ? (
          <GrantDetail />
        ) : tab === 'feed' ? (
          <Feed />
        ) : tab === 'landscape' ? (
          <Landscape />
        ) : tab === 'concierge' ? (
          <Concierge />
        ) : (
          <Blends />
        )}
      </main>

      {!selectedGrant && <TabBar />}
    </div>
  )
}
