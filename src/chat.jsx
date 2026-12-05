import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import { useSettings } from './settings.jsx'
import { fallback, findTopic } from './data/assistant.js'

// Samtalet ligger i en context så att det finns kvar när man
// går till ett projekt och tillbaka. Inget sparas utanför fliken.
const ChatContext = createContext(null)

export const reducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

export function ChatProvider({ children }) {
  const { t } = useSettings()
  const [messages, setMessages] = useState([]) // { id, question, topic, status: 'thinking'|'streaming'|'done', count }
  const nextId = useRef(1)
  const timer = useRef(null)

  const current = messages[messages.length - 1]
  const busy = current && current.status !== 'done'

  const update = (id, patch) =>
    setMessages((m) => m.map((x) => (x.id === id ? { ...x, ...(typeof patch === 'function' ? patch(x) : patch) } : x)))

  const ask = useCallback((question, topic = findTopic(question)) => {
    const q = question.trim()
    if (!q || busy) return
    const id = nextId.current++
    setMessages((m) => [...m, { id, question: q, topic, status: 'thinking', count: 0 }])
    clearTimeout(timer.current)
    timer.current = setTimeout(
      () => update(id, { status: reducedMotion() ? 'done' : 'streaming' }),
      reducedMotion() ? 0 : 700
    )
  }, [busy])

  // Skrivanimation: ett ord i taget
  useEffect(() => {
    if (!current || current.status !== 'streaming') return
    const total = t((current.topic ?? fallback).answer).split(' ').length
    if (current.count >= total) return update(current.id, { status: 'done' })
    timer.current = setTimeout(() => update(current.id, (x) => ({ count: x.count + 1 })), 28)
    return () => clearTimeout(timer.current)
  }, [current, t])

  // Stoppa: visa hela svaret direkt
  const stop = () => {
    clearTimeout(timer.current)
    if (current) update(current.id, { status: 'done' })
  }

  const reset = () => {
    clearTimeout(timer.current)
    setMessages([])
  }

  return (
    <ChatContext.Provider value={{ messages, ask, stop, reset, busy }}>
      {children}
    </ChatContext.Provider>
  )
}

export const useChat = () => useContext(ChatContext)
