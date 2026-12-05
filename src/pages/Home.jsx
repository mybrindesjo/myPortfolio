import { useEffect, useRef, useState } from 'react'
import { useSettings } from '../settings.jsx'
import { useChat } from '../chat.jsx'
import View from '../components/Views.jsx'
import { topicById, starters, fallback } from '../data/assistant.js'

export default function Home() {
  const { t } = useSettings()
  const { messages, ask } = useChat()
  const inputRef = useRef(null)
  const empty = messages.length === 0

  const askTopic = (id) => {
    const tp = topicById[id]
    ask(t(tp.question), tp)
    inputRef.current?.focus({ preventScroll: true })
  }

  return (
    <div className={`chat${empty ? ' is-empty' : ''}`}>
      {empty ? <Welcome /> : <Conversation onAsk={askTopic} />}

      <Composer inputRef={inputRef} />

      {empty && (
        <ul className="starters" aria-label={t('Förslag', 'Suggestions')}>
          {starters.map((id) => {
            const tp = topicById[id]
            return (
              <li key={id}>
                <button className="starter" onClick={() => askTopic(id)}>
                  <span className="starter-icon" aria-hidden="true">{tp.icon}</span>
                  {t(tp.question)}
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}

function Welcome() {
  const { t } = useSettings()
  const h = new Date().getHours()
  const hello = h < 5 ? t('God natt', 'Good night')
    : h < 10 ? t('God morgon', 'Good morning')
    : h < 18 ? t('Hej', 'Hello')
    : t('God kväll', 'Good evening')

  return (
    <div className="welcome">
      <span className="orb" aria-hidden="true" />
      <h1>
        {hello}! <span className="welcome-sub">{t('Vad vill du veta om My?', 'What would you like to know about My?')}</span>
      </h1>
      <p className="muted">
        {t('Jag är en assistent för My Brindesjös portfolio – UX/UI-designer och frontendutvecklare.', "I'm the assistant for My Brindesjö's portfolio – UX/UI designer and frontend developer.")}
      </p>
    </div>
  )
}

function Conversation({ onAsk }) {
  const { t } = useSettings()
  const { messages } = useChat()
  const last = messages[messages.length - 1]
  const lastRef = useRef(null)

  // Ny fråga: scrolla så att frågan hamnar överst, som i ett chattgränssnitt
  useEffect(() => {
    lastRef.current?.scrollIntoView({ block: 'start', behavior: 'smooth' })
  }, [messages.length])

  // Skärmläsare får hela svaret en gång, inte ord för ord
  const announce = last && last.status !== 'thinking' ? t((last.topic ?? fallback).answer) : ''

  return (
    <div className="conversation">
      <h1 className="sr-only">{t('My Brindesjö – portfolio', 'My Brindesjö – portfolio')}</h1>
      <div className="sr-only" aria-live="polite">{announce}</div>
      {messages.map((m) => (
        <Message key={m.id} m={m} isLast={m === last} ref={m === last ? lastRef : null} onAsk={onAsk} />
      ))}
    </div>
  )
}

function Message({ m, isLast, ref, onAsk }) {
  const { t } = useSettings()
  const data = m.topic ?? fallback
  const full = t(data.answer)
  const shown = m.status === 'streaming' ? full.split(' ').slice(0, m.count).join(' ') : full
  const done = m.status === 'done'

  return (
    <article className="exchange" id={`fraga-${m.id}`} ref={ref} aria-label={m.question}>
      <div className="msg-user"><span className="sr-only">{t('Du:', 'You:')} </span>{m.question}</div>
      <div className="msg-bot">
        <span className="avatar" aria-hidden="true" />
        <div className="bot-body">
          {m.status === 'thinking' ? (
            <p className="thinking">{t('Letar i Mys portfolio…', "Searching My's portfolio…")}</p>
          ) : (
            <>
              <p className="answer">
                <span className="sr-only">{t('Assistenten:', 'Assistant:')} {full}</span>
                <span aria-hidden="true">{shown}{m.status === 'streaming' && <span className="caret" />}</span>
              </p>
              {done && m.topic?.view && <View name={m.topic.view} />}
              {done && <Actions text={full} />}
              {done && isLast && (
                <ul className="follow-ups" aria-label={t('Följdfrågor', 'Follow-up questions')}>
                  {data.followUps.map((id) => (
                    <li key={id}>
                      <button onClick={() => onAsk(id)}>
                        {t(topicById[id].question)} <span aria-hidden="true">→</span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </>
          )}
        </div>
      </div>
    </article>
  )
}

function Actions({ text }) {
  const { t } = useSettings()
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch { /* urklipp ej tillgängligt */ }
  }
  return (
    <div className="actions-row">
      <button onClick={copy} className="icon-action">
        {copied ? <CheckIcon /> : <CopyIcon />}
        <span>{copied ? t('Kopierat', 'Copied') : t('Kopiera', 'Copy')}</span>
      </button>
      <span className="sr-only" role="status">{copied ? t('Svaret är kopierat', 'Answer copied') : ''}</span>
    </div>
  )
}

function Composer({ inputRef }) {
  const { t } = useSettings()
  const { ask, stop, busy } = useChat()
  const [value, setValue] = useState('')

  // Väx med texten, max ~6 rader
  useEffect(() => {
    const el = inputRef.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = `${Math.min(el.scrollHeight, 160)}px`
  }, [value, inputRef])

  const send = () => {
    if (busy || !value.trim()) return
    ask(value)
    setValue('')
  }

  return (
    <div className="composer-wrap">
      <form className="composer" onSubmit={(e) => { e.preventDefault(); send() }}>
        <label htmlFor="ask-input" className="sr-only">{t('Fråga My-assistenten', 'Ask the My assistant')}</label>
        <textarea
          id="ask-input"
          ref={inputRef}
          rows={1}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send() }
          }}
          placeholder={t('Fråga något om My…', 'Ask anything about My…')}
          maxLength={300}
        />
        {busy ? (
          <button type="button" className="send stop" onClick={stop}>
            <span className="sr-only">{t('Stoppa svaret', 'Stop the answer')}</span>
            <span className="stop-icon" aria-hidden="true" />
          </button>
        ) : (
          <button type="submit" className="send" disabled={!value.trim()}>
            <span className="sr-only">{t('Skicka', 'Send')}</span>
            <ArrowIcon />
          </button>
        )}
      </form>
      <p className="disclaimer">
        {t('Förskrivna svar, ingen språkmodell. Inget du skriver sparas.', 'Pre-written answers, not a language model. Nothing you type is stored.')}
      </p>
    </div>
  )
}

const ArrowIcon = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 19V5M5 12l7-7 7 7" />
  </svg>
)
const CopyIcon = () => (
  <svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round">
    <rect x="8" y="8" width="12" height="12" rx="2" /><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" />
  </svg>
)
const CheckIcon = () => (
  <svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M5 12.5l4.5 4.5L19 7" />
  </svg>
)
