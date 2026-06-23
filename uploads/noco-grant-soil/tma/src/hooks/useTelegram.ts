import { useEffect, useState } from 'react'
import type { TelegramWebApp, TelegramUser } from '../lib/telegram'

export function useTelegram() {
  const tg = (window as any).Telegram?.WebApp as TelegramWebApp | undefined
  const [user, setUser] = useState<TelegramUser | null>(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    if (!tg) return
    tg.ready()
    tg.expand()
    setUser(tg.initDataUnsafe?.user ?? null)
    setReady(true)

    // Bind Telegram theme
    const tp = tg.themeParams
    if (tp) {
      const root = document.documentElement
      root.style.setProperty('--tg-bg', tp.bg_color ?? '#0b0e14')
      root.style.setProperty('--tg-text', tp.text_color ?? '#d4d8e0')
      root.style.setProperty('--tg-hint', tp.hint_color ?? '#6a7280')
      root.style.setProperty('--tg-section-bg', tp.section_bg_color ?? '#11151f')
      root.style.setProperty('--tg-accent', tp.accent_text_color ?? '#4a7dff')
      root.style.setProperty('--tg-button', tp.button_color ?? '#2b5fd9')
    }
  }, [])

  return { user, tg, ready }
}
