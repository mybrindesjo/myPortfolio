import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router'
import { useSettings } from '../settings.jsx'
import { useChat, answerText } from '../chat.jsx'
import Icon from '../components/Icon.jsx'
import { topicById, blurbs } from '../data/assistant.js'
import { agentById } from '../data/agents.js'
import Message from '../components/chat/Message.jsx'
import Composer from '../components/chat/Composer.jsx'

export default function Home() {
  const { t } = useSettings()
  const { messages, ask } = useChat()
  const [params, setParams] = useSearchParams()
  const inputRef = useRef(null)
  const empty = messages.length === 0

  const askTopic = (id) => {
    const tp = topicById[id]
    ask(t(tp.question), tp)
    inputRef.current?.focus({ preventScroll: true })
  }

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

function Welcome({ onAsk }) {
  const { t } = useSettings()
  const { agent } = useChat()
  const a = agentById[agent]
  return (
    <div className="welcome">
      <span className="welcome-mark" aria-hidden="true"><Icon name="star" size={22} /></span>
      {agent !== 'general' && <p className="welcome-agent">{t('Agent:', 'Agent:')} {t(a.name)}</p>}
      <h1>{t('Vad vill du veta om My?', 'What would you like to know about My?')}</h1>
      <p className="welcome-intro">{t(a.intro)}</p>
      <h2 className="sr-only">{t('Förslag', 'Suggestions')}</h2>
      <ul className="prompt-grid">
        {a.starters.map((id) => (
          <li key={id}>
            <button className="prompt-card" onClick={() => onAsk(id)}>
              <Icon name={topicById[id].icon} />
              <span className="prompt-title">{t(topicById[id].question)}</span>
              <span className="prompt-blurb">{t(blurbs[id])}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}

function Conversation({ onAsk }) {
  const { t } = useSettings()
  const { messages } = useChat()
  const last = messages[messages.length - 1]
  const lastRef = useRef(null)
  const [atBottom, setAtBottom] = useState(true)

  // Ny fråga: scrolla så att frågan hamnar överst
  useEffect(() => {
    lastRef.current?.scrollIntoView({ block: 'start', behavior: 'smooth' })
  }, [messages.length])

  // Visa "till senaste"-knappen när man har scrollat upp
  useEffect(() => {
    const onScroll = () => {
      const fromBottom = document.documentElement.scrollHeight - window.scrollY - window.innerHeight
      setAtBottom(fromBottom < 240)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => { window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll) }
  }, [messages])

  // Skärmläsare får hela svaret en gång, inte ord för ord
  const announce = last && last.status !== 'thinking' ? answerText(t, last) : ''

  return (
    <div className="conversation">
      <h1 className="sr-only">{t('Samtal med My-assistenten', 'Conversation with the My assistant')}</h1>
      <div className="sr-only" aria-live="polite">{announce}</div>
      {messages.map((m) => (
        <Message key={m.id} m={m} isLast={m === last} ref={m === last ? lastRef : null} onAsk={onAsk} />
      ))}
      {!atBottom && (
        <button
          className="to-bottom"
          title={t('Till senaste meddelandet', 'Jump to latest message')}
          onClick={() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'smooth' })}
        >
          <span className="sr-only">{t('Till senaste meddelandet', 'Jump to latest message')}</span>
          <Icon name="arrowDown" size={17} />
        </button>
      )}
    </div>
  )
}
