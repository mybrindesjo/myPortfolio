import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { useSettings } from '../settings.jsx'
import { greeting, topics, fallback, findTopic } from '../data/assistant.js'

const reducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

// Chattassistent med förskrivna svar. Inget skickas eller sparas.
export default function AskMe({ paused = false }) {
  const { t } = useSettings()
  const [messages, setMessages] = useState([{ id: 0, role: 'bot', text: greeting }])
  const [streaming, setStreaming] = useState(null) // { id, count }
  const [thinking, setThinking] = useState(false)
  const [input, setInput] = useState('')
  const [asked, setAsked] = useState([])
  const [inView, setInView] = useState(false)
  const logRef = useRef(null)
  const inputRef = useRef(null)
  const sectionRef = useRef(null)
  const nextId = useRef(1)
  const instant = paused || reducedMotion()
  const busy = thinking || streaming !== null

  // Håll senaste meddelandet synligt i chattfönstret
  useEffect(() => {
    const el = logRef.current
    if (el) el.scrollTop = el.scrollHeight
  }, [messages, streaming, thinking])

  // Skrivanimation ord för ord
  useEffect(() => {
    if (!streaming) return
    const msg = messages.find((m) => m.id === streaming.id)
    const total = t(msg.text).split(' ').length
    if (instant || streaming.count >= total) return setStreaming(null)
    const timer = setTimeout(() => setStreaming((s) => s && { ...s, count: s.count + 1 }), 32)
    return () => clearTimeout(timer)
  }, [streaming, messages, instant, t])

  // Visa den flytande knappen bara när chatten inte syns
  useEffect(() => {
    const el = sectionRef.current
    if (!el || !('IntersectionObserver' in window)) return
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.15 })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  const ask = (question, topic = findTopic(question)) => {
    if (busy || !question.trim()) return
    const userMsg = { id: nextId.current++, role: 'user', text: question.trim() }
    setMessages((m) => [...m, userMsg])
    setInput('')
    if (topic) setAsked((a) => [...new Set([...a, topic.id])])
    setThinking(true)
    setTimeout(() => {
      const id = nextId.current++
      setMessages((m) => [...m, { id, role: 'bot', text: topic ? topic.answer : fallback, action: topic?.action }])
      setThinking(false)
      setStreaming({ id, count: 0 })
    }, instant ? 0 : 650)
  }

  const reset = () => {
    setMessages([{ id: 0, role: 'bot', text: greeting }])
    setAsked([])
    setStreaming(null)
    setThinking(false)
    nextId.current = 1
    inputRef.current?.focus()
  }

  const suggestions = topics.filter((tp) => !asked.includes(tp.id)).slice(0, 4)
  const tokens = messages.reduce((n, m) => n + (m.role === 'user' ? m.text : t(m.text)).split(' ').length, 0)

  return (
    <>
      <section id="fraga" ref={sectionRef} className="section ask" aria-labelledby="ask-title">
        <div className="container ask-grid">
          <div className="ask-intro">
            <p className="eyebrow">{t('Fråga My', 'Ask My')}</p>
            <h2 id="ask-title">
              {t('Prata med min', 'Chat with my')} <em>{t('portfolio', 'portfolio')}</em>.
            </h2>
            <p className="muted">
              {t(
                'Hellre chatta än scrolla? Ställ en fråga om min erfarenhet, mina kompetenser eller min bakgrund.',
                'Rather chat than scroll? Ask a question about my experience, skills or background.'
              )}
            </p>
            <div className="ask-notice">
              <strong>{t('Vad assistenten kan och inte kan', 'What the assistant can and cannot do')}</strong>
              <ul>
                <li>✓ {t('Svarar på frågor om mig, med svar jag har skrivit', 'Answers questions about me, with answers I wrote')}</li>
                <li>✓ {t('Sparar eller skickar ingenting du skriver', 'Stores or sends nothing you type')}</li>
                <li>✕ {t('Är ingen språkmodell – den kan inte svara på allt', 'Is not a language model – it cannot answer everything')}</li>
              </ul>
            </div>
          </div>

          <div className="assistant">
            <div className="assistant-top">
              <span className="assistant-avatar" aria-hidden="true">✦</span>
              <div>
                <p className="assistant-name">My-assistenten</p>
                <p className="assistant-state">
                  <span className="dot" aria-hidden="true" />
                  {busy ? t('Skriver…', 'Typing…') : t('Online · förskrivna svar', 'Online · pre-written answers')}
                </p>
              </div>
              <button className="assistant-reset" onClick={reset}>{t('Ny chatt', 'New chat')}</button>
            </div>

            <div className="assistant-log" ref={logRef} role="log" aria-live="polite" aria-label={t('Konversation', 'Conversation')} tabIndex={0}>
              {messages.map((m) => {
                if (m.role === 'user') {
                  return (
                    <div key={m.id} className="msg msg-user">
                      <span className="sr-only">{t('Du:', 'You:')} </span>{m.text}
                    </div>
                  )
                }
                const full = t(m.text)
                const isStreaming = streaming?.id === m.id
                const shown = isStreaming ? full.split(' ').slice(0, streaming.count).join(' ') : full
                return (
                  <div key={m.id} className="msg msg-bot">
                    <span className="sr-only">{t('Assistenten:', 'Assistant:')} {full}</span>
                    <span aria-hidden="true">
                      {shown}
                      {isStreaming && <span className="caret" />}
                    </span>
                    {m.action && !isStreaming && (
                      <Link className="msg-action" to="/" state={{ section: m.action.section, at: Date.now() }}>
                        {t(m.action.label)} →
                      </Link>
                    )}
                  </div>
                )
              })}
              {thinking && (
                <div className="msg msg-bot msg-thinking">
                  <span className="sr-only">{t('Assistenten skriver', 'The assistant is typing')}</span>
                  <i aria-hidden="true" /><i aria-hidden="true" /><i aria-hidden="true" />
                </div>
              )}
            </div>

            {suggestions.length > 0 && (
              <ul className="assistant-suggestions" aria-label={t('Förslag på frågor', 'Suggested questions')}>
                {suggestions.map((tp) => (
                  <li key={tp.id}>
                    <button onClick={() => ask(t(tp.question), tp)} disabled={busy}>{t(tp.question)}</button>
                  </li>
                ))}
              </ul>
            )}

            <form className="assistant-form" onSubmit={(e) => { e.preventDefault(); ask(input) }}>
              <label htmlFor="ask-input" className="sr-only">{t('Skriv en fråga', 'Type a question')}</label>
              <input
                id="ask-input"
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={t('Fråga något om My…', 'Ask something about My…')}
                autoComplete="off"
                maxLength={200}
              />
              <button type="submit" disabled={busy || !input.trim()} aria-label={t('Skicka', 'Send')}>↑</button>
            </form>
            <p className="assistant-meta" aria-hidden="true">
              <span>{tokens} tokens</span>
              <span className="meter"><span style={{ width: `${Math.min(100, tokens / 6)}%` }} /></span>
            </p>
          </div>
        </div>
      </section>

      <button
        className={`ask-launcher${inView ? ' is-hidden' : ''}`}
        tabIndex={inView ? -1 : 0}
        aria-hidden={inView}
        onClick={() => {
          sectionRef.current?.scrollIntoView({ behavior: instant ? 'auto' : 'smooth' })
          setTimeout(() => inputRef.current?.focus({ preventScroll: true }), instant ? 0 : 500)
        }}
      >
        <span aria-hidden="true">✦</span> {t('Fråga My', 'Ask My')}
      </button>
    </>
  )
}
