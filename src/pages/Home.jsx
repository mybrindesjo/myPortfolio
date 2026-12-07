import { useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { useSettings, img } from '../settings.jsx'
import { useChat, answerText, tokens } from '../chat.jsx'
import View from '../components/Views.jsx'
import Icon from '../components/Icon.jsx'
import { topicById, blurbs, fallback } from '../data/assistant.js'
import { agentById } from '../data/agents.js'
import { sources, topicSources } from '../data/sources.js'
import { fileSize } from '../lib/format.js'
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

const dateFmt = (at, lang) => new Date(at).toLocaleString(lang === 'sv' ? 'sv-SE' : 'en-GB', { hour: '2-digit', minute: '2-digit', day: 'numeric', month: 'short' })

// Långa meddelanden (t.ex. en inklistrad annons) fälls ihop
function Bubble({ text }) {
  const { t } = useSettings()
  const [open, setOpen] = useState(false)
  const long = text.length > 320
  return (
    <div className="bubble">
      <p>{long && !open ? `${text.slice(0, 280).trim()}…` : text}</p>
      {long && (
        <button className="bubble-more" aria-expanded={open} onClick={() => setOpen(!open)}>
          {open ? t('Visa mindre', 'Show less') : t('Visa hela', 'Show all')}
        </button>
      )}
    </div>
  )
}

function Message({ m, isLast, ref, onAsk }) {
  const { t, lang } = useSettings()
  const { prefs } = useChat()
  const data = m.topic ?? fallback
  const full = answerText(t, m)
  const shown = m.status === 'streaming' ? full.split(' ').slice(0, m.count).join(' ') : full
  const done = m.status === 'done'

  return (
    <article className="exchange" ref={ref} aria-label={m.question || t('Bifogad fil', 'Attached file')}>
      {prefs.meta && m.at && (
        <p className="msg-meta">
          <time dateTime={new Date(m.at).toISOString()}>{dateFmt(m.at, lang)}</time>
          {' · '}{tokens(m.question) + (done ? tokens(full) : 0)} tokens
        </p>
      )}
      <div className="msg-user">
        <h2 className="sr-only">{t('Du skrev', 'You wrote')}</h2>
        {m.files?.length > 0 && (
          <ul className="file-list" aria-label={t('Bifogade filer', 'Attached files')}>
            {m.files.map((f, i) => (
              <li key={i} className="file-chip">
                <Icon name="file" size={16} />
                <span className="file-name">{f.name}</span>
                <span className="file-size">{fileSize(f.size)}</span>
              </li>
            ))}
          </ul>
        )}
        {m.question && <Bubble text={m.question} />}
      </div>
      <div className="msg-bot">
        <div className="bot-body">
          <h2 className="sr-only">{t('Assistenten svarade', 'The assistant replied')}</h2>
          {m.status === 'thinking' ? (
            <p className="typing">
              <span className="dots" aria-hidden="true"><i /><i /><i /></span>
              <span className="sr-only">{t('Assistenten skriver…', 'The assistant is typing…')}</span>
            </p>
          ) : (
            <>
              <p className="answer">
                <span className="sr-only">{full}</span>
                <span aria-hidden="true">{shown}{m.status === 'streaming' && <span className="caret" />}</span>
              </p>
              {done && agentById[m.agent]?.lens[m.topic?.id] && (
                <p className="lens">
                  <Icon name={agentById[m.agent].icon} size={16} />
                  <span><strong>{t(agentById[m.agent].name)}:</strong> {t(agentById[m.agent].lens[m.topic.id])}</span>
                </p>
              )}
              {done && m.mode !== 'mini' && m.topic?.images && (
                <div className="mood-images">
                  {/* Stämningsbilder: AI-genererade miljöer utan information – dekorativa, därför alt="" */}
                  {/* srcset: rutnätet har en kolumn först under ca 321 px (då hela bredden minus marginal),
                      annars är bilderna ca 140–215 px breda. 185px är en avvägning: 600 px-versionen räcker
                      för skärmar med hög upplösning, men högre värde skulle få 3x-skärmar att alltid hämta 1200 px */}
                  {m.topic.images.map((src) => (
                    <img
                      key={src}
                      src={img(src)}
                      srcSet={`${img(src.replace('.webp', '-600.webp'))} 600w, ${img(src)} 1200w`}
                      sizes="(max-width: 321px) calc(100vw - 2rem), 185px"
                      alt="" width="1200" height="800" loading="lazy"
                    />
                  ))}
                  <p className="mood-note">{t('Illustrationer: AI-genererade', 'Illustrations: AI-generated')}</p>
                </div>
              )}
              {done && m.mode !== 'mini' && m.topic?.view && <View name={m.topic.view} data={m.match} />}
              {done && <Sources topicId={m.topic?.id} onAsk={onAsk} />}
              {done && <Actions text={full} isLast={isLast} />}
              {done && isLast && prefs.followUps && (
                <ul className="follow-ups" aria-label={t('Föreslagna följdfrågor', 'Suggested follow-up questions')}>
                  {data.followUps.map((id) => (
                    <li key={id}>
                      <button onClick={() => onAsk(id)}>
                        {t(topicById[id].question)}
                        <Icon name="arrowRight" size={15} />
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

// Källor: visar vad svaret bygger på, så att det går att granska
function Sources({ topicId, onAsk }) {
  const { t } = useSettings()
  const { busy } = useChat()
  const ids = topicSources[topicId]
  if (!ids?.length) return null

  return (
    <div className="sources">
      <span className="sources-title" aria-hidden="true">{t('Källor', 'Sources')}</span>
      <ol aria-label={t('Källor till svaret', 'Sources for the answer')}>
        {ids.map((id, i) => {
          const src = sources[id]
          const content = (
            <>
              <span className="source-num" aria-hidden="true">{i + 1}</span>
              {t(src.label)}
              <span className="sr-only">, {t(src.detail)}</span>
            </>
          )
          const to = src.to ?? {}
          let el
          if (to.href) {
            el = (
              <a className="source" href={to.href} target="_blank" rel="noreferrer" title={t(src.detail)}>
                {content}
                <Icon name="external" size={13} />
                <span className="sr-only"> {t('(öppnas i ny flik)', '(opens in a new tab)')}</span>
              </a>
            )
          } else if (to.project) {
            el = <Link className="source" to={`/projekt/${to.project}`} title={t(src.detail)}>{content}</Link>
          } else if (to.topic && to.topic !== topicId) {
            el = <button className="source" onClick={() => onAsk(to.topic)} disabled={busy} title={t(src.detail)}>{content}</button>
          } else {
            el = <span className="source is-static" title={t(src.detail)}>{content}</span>
          }
          return <li key={id}>{el}</li>
        })}
      </ol>
    </div>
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
    : rating ? t('Tack för feedbacken!', 'Thanks for the feedback!')
    : ''

  return (
    <div className="actions-row">
      <ActionButton label={copied ? t('Kopierat', 'Copied') : t('Kopiera', 'Copy')} onClick={copy} icon={copied ? 'check' : 'copy'} />
      {canSpeak && (
        <ActionButton label={speaking ? t('Sluta läsa upp', 'Stop reading') : t('Läs upp', 'Read aloud')} onClick={speak} pressed={speaking} icon={speaking ? 'stop' : 'speaker'} />
      )}
      <ActionButton label={t('Bra svar', 'Good answer')} onClick={() => setRating(rating === 'up' ? null : 'up')} pressed={rating === 'up'} icon="thumb" />
      <ActionButton label={t('Dåligt svar', 'Bad answer')} onClick={() => setRating(rating === 'down' ? null : 'down')} pressed={rating === 'down'} icon="thumbDown" />
      {isLast && <ActionButton label={t('Generera om', 'Regenerate')} onClick={regenerate} icon="retry" />}
      <span className="action-status" role="status">{status}</span>
    </div>
  )
}

function ActionButton({ label, onClick, pressed, icon }) {
  return (
    <button className="icon-action" onClick={onClick} aria-pressed={pressed} title={label}>
      <Icon name={icon} size={16} />
      <span className="sr-only">{label}</span>
    </button>
  )
}
