import { useCallback, useEffect, useRef } from 'react'
import { useSearchParams } from 'react-router'
import { useSettings } from '../context/settings.jsx'
import { useChat } from '../context/chat.jsx'
import { topicById } from '../data/assistant.js'
import Welcome from '../components/chat/Welcome.jsx'
import Conversation from '../components/chat/Conversation.jsx'
import Composer from '../components/chat/Composer.jsx'

export default function Home() {
  const { t } = useSettings()
  const { messages, ask } = useChat()
  const [params, setParams] = useSearchParams()
  const inputRef = useRef(null)
  const empty = messages.length === 0

  // Stabil mellan renderingar, så att meddelandena inte behöver renderas om (#138)
  const askTopic = useCallback((id) => {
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
    const onKey = (e) => {
      const el = document.activeElement
      if (e.key === '/' && !['INPUT', 'TEXTAREA', 'SELECT'].includes(el?.tagName) && !el?.isContentEditable) {
        e.preventDefault()
        inputRef.current?.focus()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return (
    <div className={`chat${empty ? ' is-empty' : ''}`}>
      {empty ? <Welcome onAsk={askTopic} /> : <Conversation onAsk={askTopic} />}
      <Composer inputRef={inputRef} />
    </div>
  )
}
