import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import type { Chat, ChatFile, Message, Mode, Reply, Translate } from '../types.ts'
import { attachmentTopic, fallback, findTopic, matchTopic } from '../data/assistant.ts'
import { analyzeJobAd, isJobAd } from '../features/match/match.ts'

// Samtalen ligger i en context så att de finns kvar när man öppnar
// ett projekt. De sparas bara i minnet – inte i webbläsaren eller någon annanstans.
type ChatState = {
  messages: Message[]
  archive: Chat[]
  ask: (question: string, topic?: Reply | null, files?: ChatFile[]) => void
  stop: () => void
  newChat: () => void
  openChat: (id: string) => void
  deleteChat: (id: string) => void
  regenerate: () => void
  busy: boolean
  finish: (id: number) => void
  mode: Mode
  setMode: (v: Mode) => void
  agent: string
  setAgent: (v: string) => void
}

const ChatContext = createContext<ChatState | null>(null)

export const reducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

// Ungefärligt antal tokens: cirka fyra tecken per token
export const tokens = (text = '') => Math.ceil(text.length / 4)
export const CONTEXT_LIMIT = 4000

// Texten som ska visas för ett svar, beroende på modell
export function answerText(t: Translate, m: Message) {
  const full = t(m.answer ?? m.topic?.answer ?? fallback.answer)
  if (m.mode !== 'mini') return full
  return full.split(/(?<=[.!?])\s/)[0]
}

export function ChatProvider({ children }: { children: ReactNode }) {
  const [messages, setMessages] = useState<Message[]>([]) // aktuellt samtal: { id, question, files, topic, mode, status, count, at }
  const [archive, setArchive] = useState<Chat[]>([]) // tidigare samtal: { id, title, at, messages }
  const [mode, setMode] = useState<Mode>('pro')
  const [agent, setAgent] = useState<string>('general') // perspektiv, se src/data/agents.ts
  const nextId = useRef(1)
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  const current = messages[messages.length - 1]
  const busy = !!current && current.status !== 'done'

  // Preferenserna är borttagna (#118); rensa det som sparades tidigare
  useEffect(() => { localStorage.removeItem('prefs') }, [])

  const update = useCallback((id: number, patch: Partial<Message> | ((m: Message) => Partial<Message>)) =>
    setMessages((m) => m.map((x) => (x.id === id ? { ...x, ...(typeof patch === 'function' ? patch(x) : patch) } : x))), [])

  const startAnswer = useCallback((id: number) => {
    clearTimeout(timer.current)
    timer.current = setTimeout(
      () => update(id, { status: reducedMotion() ? 'done' : 'streaming', count: 0 }),
      reducedMotion() ? 0 : 700
    )
  }, [update])

  // files: [{ name, size }] – bara namn och storlek, filen läses aldrig
  const ask = useCallback((question: string, topic?: Reply | null, files: ChatFile[] = []) => {
    const q = question.trim()
    if ((!q && !files.length) || busy) return
    const id = nextId.current++
    const msg: Message = { id, question: q, files, mode, agent, status: 'thinking', count: 0, at: Date.now() }
    // En inklistrad jobbannons jämförs med Mys kompetenser
    if (!topic && isJobAd(q)) {
      const result = analyzeJobAd(q)
      Object.assign(msg, { topic: matchTopic, match: result, answer: result.answer })
    } else {
      msg.topic = topic ?? (q ? findTopic(q) : null) ?? (files.length ? attachmentTopic : null)
    }
    setMessages((m) => [...m, msg])
    startAnswer(id)
  }, [busy, mode, agent, startAnswer])

  const regenerate = () => {
    if (!current || busy) return
    update(current.id, { status: 'thinking', count: 0, mode })
    startAnswer(current.id)
  }

  // Skrivanimationen sköts av meddelandet självt, ett ord i taget (#138). Här ändras bara
  // läget när svaret är klart – annars renderas hela appen om för varje ord
  const finish = useCallback((id: number) => update(id, { status: 'done' }), [update])

  // Fliktiteln sätts i Layout, där sidan är känd (#109)

  const stop = () => {
    clearTimeout(timer.current)
    if (current) update(current.id, { status: 'done' })
  }

  // Lägg undan det aktuella samtalet i historiken
  const stash = (list: Message[]) => {
    if (!list.length) return
    const done = list.map((m): Message => ({ ...m, status: 'done' }))
    const title = done[0].question || done[0].files?.[0]?.name || '…'
    setArchive((a) => [{ id: `c${done[0].id}`, title, at: done[done.length - 1].at, messages: done }, ...a])
  }

  const leave = () => {
    clearTimeout(timer.current)
    if ('speechSynthesis' in window) window.speechSynthesis.cancel()
    stash(messages)
  }

  const newChat = () => { leave(); setMessages([]) }

  const openChat = (id: string) => {
    const chat = archive.find((c) => c.id === id)
    if (!chat) return
    leave()
    setArchive((a) => a.filter((c) => c.id !== id))
    setMessages(chat.messages)
  }

  const deleteChat = (id: string) => setArchive((a) => a.filter((c) => c.id !== id))

  return (
    <ChatContext.Provider
      value={{
        messages, archive, ask, stop, newChat, openChat, deleteChat, regenerate, busy, finish,
        mode, setMode, agent, setAgent,
      }}
    >
      {children}
    </ChatContext.Provider>
  )
}

export const useChat = () => {
  const ctx = useContext(ChatContext)
  if (!ctx) throw new Error('useChat måste användas inom ChatProvider')
  return ctx
}
