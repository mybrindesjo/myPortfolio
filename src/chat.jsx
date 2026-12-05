import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import { useSettings } from './settings.jsx'
import { attachmentTopic, fallback, findTopic } from './data/assistant.js'

// Samtalen ligger i en context så att de finns kvar när man öppnar
// ett projekt. De sparas bara i minnet – inte i webbläsaren eller någon annanstans.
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
  const [messages, setMessages] = useState([]) // aktuellt samtal: { id, question, files, topic, mode, status, count }
  const [archive, setArchive] = useState([]) // tidigare samtal: { id, title, at, messages }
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

  // files: [{ name, size }] – bara namn och storlek, filen läses aldrig
  const ask = useCallback((question, topic, files = []) => {
    const q = question.trim()
    if ((!q && !files.length) || busy) return
    const match = topic ?? (q ? findTopic(q) : null) ?? (files.length ? attachmentTopic : null)
    const id = nextId.current++
    setMessages((m) => [...m, { id, question: q, files, topic: match, mode, status: 'thinking', count: 0, at: Date.now() }])
    startAnswer(id)
  }, [busy, mode])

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
    document.title = messages[0]?.question ? `${messages[0].question} – My Brindesjö` : 'My Brindesjö – UX/UI-designer & frontendutvecklare'
  }, [messages])

  const stop = () => {
    clearTimeout(timer.current)
    if (current) update(current.id, { status: 'done' })
  }

  // Lägg undan det aktuella samtalet i historiken (färdigt svar)
  const stash = (list) => {
    if (!list.length) return
    const done = list.map((m) => ({ ...m, status: 'done' }))
    const title = done[0].question || done[0].files?.[0]?.name || '…'
    setArchive((a) => [{ id: `c${done[0].id}`, title, at: done[done.length - 1].at, messages: done }, ...a])
  }

  const newChat = () => {
    clearTimeout(timer.current)
    stash(messages)
    setMessages([])
  }

  const openChat = (id) => {
    const chat = archive.find((c) => c.id === id)
    if (!chat) return
    clearTimeout(timer.current)
    setArchive((a) => a.filter((c) => c.id !== id))
    stash(messages)
    setMessages(chat.messages)
  }

  const deleteChat = (id) => setArchive((a) => a.filter((c) => c.id !== id))

  return (
    <ChatContext.Provider value={{ messages, archive, ask, stop, newChat, openChat, deleteChat, regenerate, busy, mode, setMode }}>
      {children}
    </ChatContext.Provider>
  )
}

export const useChat = () => useContext(ChatContext)
