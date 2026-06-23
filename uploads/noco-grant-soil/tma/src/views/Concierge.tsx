import { useEffect, useRef, useState, useCallback } from 'react'
import { api } from '../lib/api'
import { useStore } from '../store'
import type { ConciergeGrantRef } from '../lib/types'

interface ChatMessage {
  role: 'user' | 'agent'
  text: string
  grants?: ConciergeGrantRef[]
  choices?: string[]
  step?: string
  done?: boolean
}

export function Concierge() {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const { setSelectedGrant } = useStore()

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [])

  useEffect(() => {
    scrollToBottom()
  }, [messages, scrollToBottom])

  // Initialize on mount
  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError(null)
    api.concierge
      .start()
      .then((res: any) => {
        if (cancelled) return
        const greeting = res.greeting || res
        setMessages([
          {
            role: 'agent',
            text: greeting.message,
            grants: greeting.grants,
            choices: greeting.choices,
            step: greeting.step,
            done: greeting.done,
          },
        ])
        setLoading(false)
      })
      .catch((e: Error) => {
        if (cancelled) return
        setError(e.message)
        setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [])

  const sendMessage = useCallback(
    async (text: string) => {
      const trimmed = text.trim()
      if (!trimmed || loading) return

      setMessages((prev) => [...prev, { role: 'user', text: trimmed }])
      setInput('')
      setLoading(true)
      setError(null)

      try {
        const res: any = await api.concierge.chat(trimmed)
        setMessages((prev) => [
          ...prev,
          {
            role: 'agent',
            text: res.message,
            grants: res.grants,
            choices: res.choices,
            step: res.step,
            done: res.done,
          },
        ])
      } catch (e) {
        setError((e as Error).message)
      } finally {
        setLoading(false)
        inputRef.current?.focus()
      }
    },
    [loading],
  )

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    sendMessage(input)
  }

  const handleChoice = (choice: string) => {
    sendMessage(choice)
  }

  const handleGrantTap = (grant: ConciergeGrantRef) => {
    setSelectedGrant(grant.detail)
  }

  return (
    <div className="concierge-view">
      <div className="concierge-messages">
        {messages.map((msg, i) => (
          <div key={i}>
            <div
              className={`concierge-message ${
                msg.role === 'user' ? 'concierge-message--user' : 'concierge-message--agent'
              }`}
            >
              <div className="concierge-bubble">{msg.text}</div>
            </div>

            {msg.grants && msg.grants.length > 0 && (
              <div className="concierge-grants">
                {msg.grants.map((g) => (
                  <button
                    key={g.id}
                    className="concierge-grant-card"
                    onClick={() => handleGrantTap(g)}
                  >
                    <div className="concierge-grant-title">{g.title}</div>
                    <div className="concierge-grant-meta">
                      <span className="concierge-grant-deadline">{g.deadline}</span>
                      <span className="sector-chip sector-chip--active">{g.sector}</span>
                    </div>
                    <div className="concierge-grant-why">{g.why}</div>
                  </button>
                ))}
              </div>
            )}

            {msg.choices && msg.choices.length > 0 && (
              <div className="concierge-choices">
                {msg.choices.map((choice, ci) => (
                  <button
                    key={ci}
                    className="sector-chip"
                    onClick={() => handleChoice(choice)}
                  >
                    {choice}
                  </button>
                ))}
              </div>
            )}
          </div>
        ))}

        {loading && (
          <div className="concierge-message concierge-message--agent">
            <div className="concierge-bubble concierge-bubble--loading">
              <span className="concierge-dot-pulse" />
            </div>
          </div>
        )}

        {error && (
          <div className="concierge-error">
            Connection error: {error}
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      <form className="concierge-input" onSubmit={handleSubmit}>
        <input
          ref={inputRef}
          type="text"
          className="concierge-input-field"
          placeholder="Type a message..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          disabled={loading}
        />
        <button
          type="submit"
          className="concierge-input-btn"
          disabled={loading || !input.trim()}
        >
          Send
        </button>
      </form>
    </div>
  )
}
