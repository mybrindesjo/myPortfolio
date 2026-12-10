import { useCallback, useEffect, useRef } from 'react'
import { useSearchParams } from 'react-router'
import { useSettings } from '../context/settings.tsx'
import { useChat } from '../context/chat.tsx'
import { topicById } from '../data/assistant.ts'
import Welcome, { Suggestions } from '../components/chat/Welcome.tsx'
import Conversation from '../components/chat/Conversation.tsx'
import Composer from '../components/chat/Composer.tsx'
import { useMediaQuery } from '../hooks/useMediaQuery.ts'

export default function Home() {
  const { t } = useSettings()
  const { messages, ask } = useChat()
  const [params, setParams] = useSearchParams()
  const inputRef = useRef<HTMLTextAreaElement>(null)
  const empty = messages.length === 0
  // Samma brytpunkt som mobilens startsida i src/styles/mobile.css
  const narrow = useMediaQuery('(width <= 600px)')

  // Stabil mellan renderingar, så att meddelandena inte behöver renderas om (#138)
  const askTopic = useCallback((id: string) => {
    const tp = topicById[id]
    ask(t(tp.question), tp)
    inputRef.current?.focus({ preventScroll: true })
  }, [ask, t])

  // Direktlänk: #/?q=ragnar startar den frågan
  useEffect(() => {
    const id = params.get('q')
    if (id && topicById[id] && messages.length === 0) askTopic(id)
    if (id) setParams({}, { replace: true })
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  // "/" fokuserar skrivfältet
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = document.activeElement as HTMLElement | null
      if (e.key === '/' && !['INPUT', 'TEXTAREA', 'SELECT'].includes(el?.tagName ?? '') && !el?.isContentEditable) {
        e.preventDefault()
        inputRef.current?.focus()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return (
    <div className={`chat${empty ? ' is-empty' : ''}`}>
      {empty ? <Welcome /> : <Conversation onAsk={askTopic} />}
      {/* Skrivfältet har samma plats i trädet, så att texten finns kvar om fönstret ändras */}
      {empty && narrow && <Suggestions key="above" onAsk={askTopic} />}
      <Composer key="composer" inputRef={inputRef} />
      {empty && !narrow && <Suggestions key="below" onAsk={askTopic} />}
    </div>
  )
}
