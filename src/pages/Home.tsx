import { useCallback, useEffect, useRef } from 'react'
import { useSearchParams } from 'react-router'
import { useSettings } from '../context/settings.tsx'
import { useChat } from '../context/chat.tsx'
import { topicById } from '../data/assistant.ts'
import Welcome, { Suggestions } from '../components/chat/Welcome.tsx'
import Conversation from '../components/chat/Conversation.tsx'
import Composer from '../components/chat/Composer.tsx'

export default function Home() {
  const { t } = useSettings()
  const { messages, ask } = useChat()
  const [params, setParams] = useSearchParams()
  const inputRef = useRef<HTMLTextAreaElement>(null)
  const empty = messages.length === 0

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
      {/* Förslagen ligger ovanför skrivfältet i alla storlekar */}
      {empty && <Suggestions onAsk={askTopic} />}
      <Composer inputRef={inputRef} />
    </div>
  )
}
