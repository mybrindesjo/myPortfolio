import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import { useSettings } from './settings.jsx'
import { fallback, findTopic } from './data/assistant.js'

// Samtalet ligger i en context så att det finns kvar när man öppnar
// ett projekt och tillbaka. Inget sparas utanför fliken.
const ChatContext = createContext(null)

export const reducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

// "Modeller" – Pro ger fullständiga svar, Mini korta
export const models = [
  { id: 'pro', name: 'My Pro', desc: { sv: 'Fullständiga svar med innehåll', en: 'Full answers with content' } },
  { id: 'mini', name: 'My Mini', desc: { sv: 'Korta, snabba svar', en: 'Short, quick answers' } },
  { id: 'ultra', name: 'My Ultra', desc: { sv: 'Riktig språkmodell – kommer snart', en: 'A real language model – coming soon' }, disabled: true },
]

// Texten som ska visas för ett svar, beroende på modell
export function answerText(t, m) {
  const full = t((m.topic ?? fallback).answer)
  if (m.mode !== 'mini') return full
  return full.split(/(?<=[.!?])\s/)[0]
}

export function ChatProvider({ children }) {
  const { t } = useSettings()
  const [messages, setMessages] = useState([]) // { id, question, topic, mode, status, count }
  const [mode, setMode] = useState('pro')
  const nextId = useRef(1)
  const timer = useRef(null)

  const current = messages[messages.length - 1]
  const busy = !!current && current.status !== 'done'

  const update = (id, patch) =>
    setMessages((m) => m.map((x) => (x.id === id ? { ...x, ...(typeof patch === 'function' ? patch(x) : patch) } : x)))

  const startAnswer = (id) => {
    clearTimeout(timer.current)
    timer.current = setTimeout(
      () => update(id, { status: reducedMotion() ? 'done' : 'streaming', count: 0 }),
      reducedMotion() ? 0 : 700
    )
  }

  const ask = useCallback((question, topic = findTopic(question)) => {
    const q = question.trim()
    if (!q || busy) return
    const id = nextId.current++
    setMessages((m) => [...m, { id, question: q, topic, mode, status: 'thinking', count: 0 }])
    startAnswer(id)
  }, [busy, mode])

  // Generera om senaste svaret
  const regenerate = () => {
    if (!current || busy) return
    update(current.id, { status: 'thinking', count: 0, mode })
    startAnswer(current.id)
  }

  // Skrivanimation: ett ord i taget
  useEffect(() => {
    if (!current || current.status !== 'streaming') return
    const total = answerText(t, current).split(' ').length
    if (current.count >= total) return update(current.id, { status: 'done' })
    timer.current = setTimeout(() => update(current.id, (x) => ({ count: x.count + 1 })), 28)
    return () => clearTimeout(timer.current)
  }, [current, t])

  // Fliktiteln följer samtalet
  useEffect(() => {
    document.title = messages.length ? `${messages[0].question} – My Brindesjö` : 'My Brindesjö – UX/UI-designer & frontendutvecklare'
  }, [messages])

  const stop = () => {
    clearTimeout(timer.current)
    if (current) update(current.id, { status: 'done' })
  }

  const reset = () => {
    clearTimeout(timer.current)
    setMessages([])
  }

  return (
    <ChatContext.Provider value={{ messages, ask, stop, reset, regenerate, busy, mode, setMode }}>
      {children}
    </ChatContext.Provider>
  )
}

export const useChat = () => useContext(ChatContext)
