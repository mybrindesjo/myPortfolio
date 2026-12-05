import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import { useSettings } from './settings.jsx'
import { attachmentTopic, fallback, findTopic, matchTopic } from './data/assistant.js'
import { analyzeJobAd, isJobAd } from './data/match.js'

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

// Preferenser som slås av och på direkt i skrivfältet (som i Ragnar)
export const preferences = [
  {
    id: 'meta',
    name: { sv: 'Visa tid och tokens', en: 'Show time and tokens' },
    desc: { sv: 'Varje fråga får en tidsstämpel och hur många tokens den använder.', en: 'Each question shows a timestamp and how many tokens it uses.' },
  },
  {
    id: 'followUps',
    name: { sv: 'Föreslå följdfrågor', en: 'Suggest follow-ups' },
    desc: { sv: 'Visa förslag på vad du kan fråga härnäst.', en: 'Show suggestions for what to ask next.' },
  },
  {
    id: 'speak',
    name: { sv: 'Läs upp svaren', en: 'Read answers aloud' },
    desc: { sv: 'Assistenten läser upp varje svar när det är klart.', en: 'The assistant reads each answer aloud when it is done.' },
  },
]
const defaultPrefs = { meta: true, followUps: true, speak: false }

// Ungefärligt antal tokens: cirka fyra tecken per token
export const tokens = (text = '') => Math.ceil(text.length / 4)
export const CONTEXT_LIMIT = 4000

// Texten som ska visas för ett svar, beroende på modell
export function answerText(t, m) {
  const full = t(m.answer ?? (m.topic ?? fallback).answer)
  if (m.mode !== 'mini') return full
  return full.split(/(?<=[.!?])\s/)[0]
}

export function ChatProvider({ children }) {
  const { t, lang } = useSettings()
  const [messages, setMessages] = useState([]) // aktuellt samtal: { id, question, files, topic, mode, status, count, at }
  const [archive, setArchive] = useState([]) // tidigare samtal: { id, title, at, messages }
  const [mode, setMode] = useState('pro')
  const [incognito, setIncognito] = useState(false)
  const [agent, setAgent] = useState('general') // perspektiv, se src/data/agents.js
  const [prefs, setPrefs] = useState(() => {
    try { return { ...defaultPrefs, ...JSON.parse(localStorage.getItem('prefs')) } } catch { return defaultPrefs }
  })
  const nextId = useRef(1)
  const timer = useRef(null)

  const current = messages[messages.length - 1]
  const busy = !!current && current.status !== 'done'

  useEffect(() => { localStorage.setItem('prefs', JSON.stringify(prefs)) }, [prefs])
  const togglePref = (id) => setPrefs((p) => ({ ...p, [id]: !p[id] }))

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
    const id = nextId.current++
    const msg = { id, question: q, files, mode, agent, status: 'thinking', count: 0, at: Date.now() }
    // En inklistrad jobbannons jämförs med Mys kompetenser
    if (!topic && isJobAd(q)) {
      const result = analyzeJobAd(q)
      Object.assign(msg, { topic: matchTopic, match: result, answer: result.answer })
    } else {
      msg.topic = topic ?? (q ? findTopic(q) : null) ?? (files.length ? attachmentTopic : null)
    }
    setMessages((m) => [...m, msg])
    startAnswer(id)
  }, [busy, mode, agent])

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

  // Preferens: läs upp svaret när det är klart
  const spokenId = useRef(null)
  useEffect(() => {
    if (!prefs.speak || !current || current.status !== 'done' || spokenId.current === current.id) return
    if (!('speechSynthesis' in window)) return
    spokenId.current = current.id
    const u = new SpeechSynthesisUtterance(answerText(t, current))
    u.lang = lang === 'sv' ? 'sv-SE' : 'en-GB'
    window.speechSynthesis.cancel()
    window.speechSynthesis.speak(u)
  }, [current, prefs.speak, t, lang])

  // Fliktiteln följer samtalet
  useEffect(() => {
    const q = messages[0]?.question
    document.title = q ? `${q.length > 50 ? `${q.slice(0, 50)}…` : q} – My Brindesjö` : 'My Brindesjö – UX/UI-designer & frontendutvecklare'
  }, [messages])

  const stop = () => {
    clearTimeout(timer.current)
    if (current) update(current.id, { status: 'done' })
  }

  // Lägg undan det aktuella samtalet i historiken. Inkognitosamtal sparas aldrig.
  const stash = (list) => {
    if (!list.length || incognito) return
    const done = list.map((m) => ({ ...m, status: 'done' }))
    const title = done[0].question || done[0].files?.[0]?.name || '…'
    setArchive((a) => [{ id: `c${done[0].id}`, title, at: done[done.length - 1].at, messages: done }, ...a])
  }

  const leave = () => {
    clearTimeout(timer.current)
    if ('speechSynthesis' in window) window.speechSynthesis.cancel()
    stash(messages)
  }

  const newChat = () => { leave(); setIncognito(false); setMessages([]) }
  const newIncognito = () => { leave(); setIncognito(true); setMessages([]) }

  const openChat = (id) => {
    const chat = archive.find((c) => c.id === id)
    if (!chat) return
    leave()
    setIncognito(false)
    setArchive((a) => a.filter((c) => c.id !== id))
    setMessages(chat.messages)
  }

  const deleteChat = (id) => setArchive((a) => a.filter((c) => c.id !== id))

  return (
    <ChatContext.Provider
      value={{
        messages, archive, ask, stop, newChat, newIncognito, openChat, deleteChat, regenerate, busy,
        mode, setMode, incognito, prefs, togglePref, agent, setAgent,
      }}
    >
      {children}
    </ChatContext.Provider>
  )
}

export const useChat = () => useContext(ChatContext)
