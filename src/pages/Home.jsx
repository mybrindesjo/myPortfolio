import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router'
import { useSettings } from '../settings.jsx'
import { useChat, answerText } from '../chat.jsx'
import View from '../components/Views.jsx'
import { topics, topicById, starters, fallback } from '../data/assistant.js'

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
      const tag = document.activeElement?.tagName
      if (e.key === '/' && !['INPUT', 'TEXTAREA'].includes(tag)) {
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

      <Composer inputRef={inputRef} onTool={askTopic} />

      {empty && (
        <ul className="chips" aria-label={t('Förslag', 'Suggestions')}>
          {starters.map((id) => (
            <li key={id}>
              <button className="chip" onClick={() => askTopic(id)}>
                <span aria-hidden="true">{topicById[id].icon}</span> {t(topicById[id].question)}
              </button>
            </li>
          ))}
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
      <h1>
        <span className="welcome-hello"><span className="spark" aria-hidden="true">✦</span> {hello}!</span>
        {t('Vad vill du veta om My?', 'What would you like to know about My?')}
      </h1>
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

  // Visa "hoppa ned"-knappen när man har scrollat upp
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
      <h1 className="sr-only">{t('My Brindesjö – portfolio', 'My Brindesjö – portfolio')}</h1>
      <div className="sr-only" aria-live="polite">{announce}</div>
      {messages.map((m) => (
        <Message key={m.id} m={m} isLast={m === last} ref={m === last ? lastRef : null} onAsk={onAsk} />
      ))}
      {!atBottom && (
        <button
          className="to-bottom"
          onClick={() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'smooth' })}
        >
          <span className="sr-only">{t('Till senaste meddelandet', 'Jump to latest message')}</span>
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 5v14M5 12l7 7 7-7" /></svg>
        </button>
      )}
    </div>
  )
}

function Message({ m, isLast, ref, onAsk }) {
  const { t } = useSettings()
  const data = m.topic ?? fallback
  const full = answerText(t, m)
  const shown = m.status === 'streaming' ? full.split(' ').slice(0, m.count).join(' ') : full
  const done = m.status === 'done'

  return (
    <article className="exchange" id={`fraga-${m.id}`} ref={ref} aria-label={m.question}>
      <div className="msg-user"><span className="sr-only">{t('Du:', 'You:')} </span>{m.question}</div>
      <div className="msg-bot">
        <span className="avatar" aria-hidden="true">✦</span>
        <div className="bot-body">
          {m.status === 'thinking' ? (
            <p className="thinking">{t('Tänker…', 'Thinking…')}</p>
          ) : (
            <>
              <p className="answer">
                <span className="sr-only">{t('Assistenten:', 'Assistant:')} {full}</span>
                <span aria-hidden="true">{shown}{m.status === 'streaming' && <span className="caret" />}</span>
              </p>
              {done && m.mode !== 'mini' && m.topic?.view && <View name={m.topic.view} />}
              {done && <Actions text={full} isLast={isLast} />}
              {done && isLast && (
                <ul className="follow-ups" aria-label={t('Följdfrågor', 'Follow-up questions')}>
                  {data.followUps.map((id) => (
                    <li key={id}>
                      <button onClick={() => onAsk(id)}>
                        <span aria-hidden="true">↳</span> {t(topicById[id].question)}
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

// Kopiera, läs upp, tumme upp/ner och generera om
function Actions({ text, isLast }) {
  const { t, lang } = useSettings()
  const { regenerate } = useChat()
  const [copied, setCopied] = useState(false)
  const [speaking, setSpeaking] = useState(false)
  const [rating, setRating] = useState(null)
  const canSpeak = typeof window !== 'undefined' && 'speechSynthesis' in window

  useEffect(() => () => { if (canSpeak) window.speechSynthesis.cancel() }, [canSpeak])

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch { /* urklipp ej tillgängligt */ }
  }

  const speak = () => {
    const synth = window.speechSynthesis
    if (speaking) { synth.cancel(); setSpeaking(false); return }
    synth.cancel()
    const u = new SpeechSynthesisUtterance(text)
    u.lang = lang === 'sv' ? 'sv-SE' : 'en-GB'
    u.onend = u.onerror = () => setSpeaking(false)
    synth.speak(u)
    setSpeaking(true)
  }

  const status = copied ? t('Svaret är kopierat', 'Answer copied')
    : rating ? t('Tack för feedbacken! Inget skickas, men i ett riktigt AI-system skulle den förbättra svaren.', 'Thanks for the feedback! Nothing is sent, but in a real AI system it would improve the answers.')
    : ''

  return (
    <div className="actions-row">
      <ActionBtn label={copied ? t('Kopierat', 'Copied') : t('Kopiera', 'Copy')} onClick={copy}>
        {copied ? <CheckIcon /> : <CopyIcon />}
      </ActionBtn>
      {canSpeak && (
        <ActionBtn label={speaking ? t('Sluta läsa upp', 'Stop reading') : t('Läs upp', 'Read aloud')} onClick={speak} pressed={speaking}>
          {speaking ? <StopIcon /> : <SpeakerIcon />}
        </ActionBtn>
      )}
      <ActionBtn label={t('Bra svar', 'Good answer')} onClick={() => setRating(rating === 'up' ? null : 'up')} pressed={rating === 'up'}>
        <ThumbIcon />
      </ActionBtn>
      <ActionBtn label={t('Dåligt svar', 'Bad answer')} onClick={() => setRating(rating === 'down' ? null : 'down')} pressed={rating === 'down'}>
        <ThumbIcon down />
      </ActionBtn>
      {isLast && (
        <ActionBtn label={t('Generera om', 'Regenerate')} onClick={regenerate}>
          <RetryIcon />
        </ActionBtn>
      )}
      <span className="action-status" role="status">{status}</span>
    </div>
  )
}

function ActionBtn({ label, onClick, pressed, children }) {
  return (
    <button className="icon-action" onClick={onClick} aria-pressed={pressed} title={label}>
      {children}
      <span className="sr-only">{label}</span>
    </button>
  )
}

function Composer({ inputRef, onTool }) {
  const { t, lang } = useSettings()
  const { ask, stop, busy, mode } = useChat()
  const [value, setValue] = useState('')
  const [listening, setListening] = useState(false)
  const [toolsOpen, setToolsOpen] = useState(false)
  const recRef = useRef(null)
  const toolsRef = useRef(null)
  const Recognition = typeof window !== 'undefined' && (window.SpeechRecognition || window.webkitSpeechRecognition)

  // Väx med texten, max ~6 rader
  useEffect(() => {
    const el = inputRef.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = `${Math.min(el.scrollHeight, 180)}px`
  }, [value, inputRef])

  useEffect(() => () => recRef.current?.abort(), [])

  // Stäng verktygsmenyn vid klick utanför eller Esc
  useEffect(() => {
    if (!toolsOpen) return
    const onDown = (e) => { if (!toolsRef.current?.contains(e.target)) setToolsOpen(false) }
    const onKey = (e) => {
      if (e.key === 'Escape') { setToolsOpen(false); toolsRef.current?.querySelector('.tools-btn')?.focus() }
    }
    document.addEventListener('pointerdown', onDown)
    document.addEventListener('keydown', onKey)
    return () => { document.removeEventListener('pointerdown', onDown); document.removeEventListener('keydown', onKey) }
  }, [toolsOpen])

  const send = () => {
    if (busy || !value.trim()) return
    recRef.current?.stop()
    ask(value)
    setValue('')
  }

  // Röstinmatning med webbläsarens taligenkänning
  const toggleMic = () => {
    if (listening) { recRef.current?.stop(); return }
    const rec = new Recognition()
    rec.lang = lang === 'sv' ? 'sv-SE' : 'en-US'
    rec.interimResults = true
    rec.onresult = (e) => setValue(Array.from(e.results).map((r) => r[0].transcript).join(''))
    rec.onend = () => { setListening(false); inputRef.current?.focus() }
    rec.onerror = () => setListening(false)
    recRef.current = rec
    rec.start()
    setListening(true)
  }

  return (
    <div className="composer-wrap">
      <form className={`composer${listening ? ' is-listening' : ''}`} onSubmit={(e) => { e.preventDefault(); send() }}>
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
          placeholder={listening ? t('Lyssnar…', 'Listening…') : t('Fråga vad som helst om My', 'Ask anything about My')}
          maxLength={300}
        />
        <div className="composer-bar">
          <div className="tools" ref={toolsRef}>
            <button
              type="button"
              className="tools-btn"
              aria-expanded={toolsOpen}
              aria-controls="tools-menu"
              onClick={() => setToolsOpen((v) => !v)}
              title={t('Verktyg', 'Tools')}
            >
              <PlusIcon />
              <span className="sr-only">{t('Verktyg', 'Tools')}</span>
            </button>
            {toolsOpen && (
              <ul id="tools-menu" className="tools-menu">
                {topics.filter((tp) => tp.id !== 'about-bot').map((tp) => (
                  <li key={tp.id}>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => { setToolsOpen(false); onTool(tp.id) }}
                    >
                      <span className="tool-icon" aria-hidden="true">{tp.icon}</span>
                      {t(tp.question)}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <span className="composer-model" aria-hidden="true">{mode === 'mini' ? 'My Mini' : 'My Pro'}</span>
          <span className="spacer" />
          {Recognition && (
            <button type="button" className="icon-action mic" onClick={toggleMic} aria-pressed={listening} title={t('Röstinmatning', 'Voice input')}>
              <MicIcon />
              <span className="sr-only">{listening ? t('Sluta lyssna', 'Stop listening') : t('Röstinmatning', 'Voice input')}</span>
            </button>
          )}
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
        </div>
      </form>
      <p className="disclaimer">
        {t('My-assistenten svarar med förskrivna svar och kan inte allt. Inget du skriver sparas.', 'The My assistant uses pre-written answers and can’t answer everything. Nothing you type is stored.')}
      </p>
    </div>
  )
}

const Svg = ({ children, size = 16, ...rest }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...rest}>
    {children}
  </svg>
)
const ArrowIcon = () => <Svg size={18} strokeWidth="2.2"><path d="M12 19V5M5 12l7-7 7 7" /></Svg>
const PlusIcon = () => <Svg size={19}><path d="M12 5v14M5 12h14" /></Svg>
const CopyIcon = () => <Svg><rect x="8" y="8" width="12" height="12" rx="2" /><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" /></Svg>
const CheckIcon = () => <Svg><path d="M5 12.5l4.5 4.5L19 7" /></Svg>
const SpeakerIcon = () => <Svg><path d="M11 5 6 9H3v6h3l5 4V5Z" /><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13" /></Svg>
const StopIcon = () => <Svg><rect x="6" y="6" width="12" height="12" rx="2" /></Svg>
const RetryIcon = () => <Svg><path d="M20 11a8 8 0 1 0-2.3 5.7" /><path d="M20 4v7h-7" /></Svg>
const MicIcon = () => <Svg size={18}><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5 11a7 7 0 0 0 14 0M12 18v3" /></Svg>
const ThumbIcon = ({ down }) => (
  <Svg style={down ? { transform: 'scaleY(-1)' } : undefined}>
    <path d="M7 10v11H4V10h3Zm0 0 4-7a2 2 0 0 1 3 2l-1 4h6a2 2 0 0 1 2 2.3l-1.3 7A2 2 0 0 1 17.7 20H7" />
  </Svg>
)
