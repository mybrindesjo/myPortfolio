import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router'
import { img, useSettings } from '../settings.jsx'
import Turn, { UserMsg, BotMsg, reducedMotion } from '../components/Turn.jsx'
import ProjectCard from '../components/ProjectCard.jsx'
import {
  profile, stats, principles, featured, socials, work, education, story, skillGroups,
} from '../data/profile.js'
import { projects } from '../data/projects.js'
import { topics, fallback, findTopic } from '../data/assistant.js'

export default function Home() {
  const { t } = useSettings()
  const label = (s) => (typeof s === 'string' ? s : t(s))

  return (
    <div className="thread">
      {/* ---------- Vem är My? ---------- */}
      <Turn id="start" question={t('Vem är du?', 'Who are you?')} instant className="turn-hero">
        <div className="hero-card">
          <div className="hero-text">
            <p className="status">
              <span className="dot" aria-hidden="true" />
              {t(profile.now)}
            </p>
            <h1>
              <span className="hero-hi">{t('Hej! Jag heter', "Hi! I'm")}</span>
              My Brindesjö<span className="accent">.</span>
            </h1>
            <p className="hero-role">{t(profile.role)}</p>
            <p className="hero-tagline">
              {t('Jag gillar när saker blir enkla –', 'I like it when things get simple –')}{' '}
              <em>{t('för alla.', 'for everyone.')}</em>
            </p>
          </div>
          <div className="hero-visual">
            <div className="arch">
              <img src={img('Me/profilePicture.webp')} alt={t('Illustrerat porträtt av My', 'Illustrated portrait of My')} width="320" height="400" />
            </div>
            <span className="sticker sticker-a" aria-hidden="true">WCAG ✓</span>
            <span className="sticker sticker-b" aria-hidden="true">UX × AI</span>
          </div>
        </div>
        <p className="answer-lead">{t(profile.intro)}</p>
        <ul className="stats">
          {stats.map((s, i) => (
            <li key={i}>
              <strong>{s.value}</strong>
              <span>{t(s.label)}</span>
            </li>
          ))}
        </ul>
      </Turn>

      {/* ---------- Arbetssätt ---------- */}
      <Turn id="arbetssatt" question={t('Hur arbetar du?', 'How do you work?')}>
        <h2>{t('Mina prioriteringar är', 'My priorities are')} <em>{t('tydliga', 'clear')}</em>:</h2>
        <ol className="principle-list">
          {principles.map((p, i) => (
            <li key={i}>
              <span className="principle-num" aria-hidden="true">0{i + 1}</span>
              <h3>{t(p.title)}</h3>
              <p>{t(p.text)}</p>
            </li>
          ))}
        </ol>
      </Turn>

      {/* ---------- Utvalt case ---------- */}
      <Turn id="case" question={t('Vad har du gjort på Jordbruksverket?', 'What have you done at Jordbruksverket?')}>
        <p>{t('Det här är mitt största arbete hittills:', 'This is my biggest piece of work so far:')}</p>
        <article className="case-card">
          <p className="eyebrow">{t(featured.eyebrow)}</p>
          <h2>{t(featured.title)}</h2>
          <p className="case-sub">{t(featured.subtitle)}</p>
          <ol className="steps" aria-label={t('Process', 'Process')}>
            {featured.steps.map((s, i) => (
              <li key={i}><span aria-hidden="true">{i + 1}</span>{t(s)}</li>
            ))}
          </ol>
          <h3 className="case-points-title">{t('Det här gjorde jag', 'What I did')}</h3>
          <ul className="case-points">
            {featured.points.map((p, i) => <li key={i}>{t(p)}</li>)}
          </ul>
          <ul className="chips chips-dark" aria-label={t('Tekniker', 'Technologies')}>
            {featured.tags.map((tag) => <li key={label(tag)}>{label(tag)}</li>)}
          </ul>
          <figure className="quote">
            <blockquote><p>”{t(featured.quote.text)}”</p></blockquote>
            <figcaption>— {t(featured.quote.by)}</figcaption>
          </figure>
        </article>
      </Turn>

      {/* ---------- Projekt ---------- */}
      <Turn id="projekt" question={t('Visa dina projekt', 'Show me your projects')}>
        <h2>{t('Projekt', 'Projects')}</h2>
        <p>{t('Här är fler arbeten – från skiss och moodboard till prototyp och kod. Klicka för att läsa hela caset.', 'Here is more work – from sketch and mood board to prototype and code. Click to read the full case.')}</p>
        <div className="project-grid">
          {projects.map((p, i) => <ProjectCard key={p.slug} project={p} index={i} />)}
        </div>
      </Turn>

      {/* ---------- Från stall till skärm ---------- */}
      <Turn id="om-mig" question={t('Berätta om din bakgrund', 'Tell me about your background')}>
        <div className="story-grid">
          <div className="story-photo">
            <img src={img('Me/my.webp')} alt={t('My tillsammans med en häst i en hage', 'My with a horse in a paddock')} loading="lazy" />
            <span className="photo-tag" aria-hidden="true">{t('Stall → skärm', 'Stable → screen')}</span>
          </div>
          <div className="story-text">
            <h2>{t(story.title)}</h2>
            {story.paragraphs.map((p, i) => <p key={i}>{t(p)}</p>)}
            <ul className="traits">
              {story.traits.map((tr, i) => <li key={i}>{t(tr)}</li>)}
            </ul>
          </div>
        </div>
        <div className="extras">
          {story.extras.map((e, i) => (
            <article key={i} className="extra">
              <h3>{t(e.title)}</h3>
              <p>{t(e.text)}</p>
            </article>
          ))}
        </div>
      </Turn>

      {/* ---------- Erfarenhet ---------- */}
      <Turn id="erfarenhet" question={t('Var har du jobbat och studerat?', 'Where have you worked and studied?')}>
        <h2>{t('Erfarenhet', 'Experience')}</h2>
        <div className="timeline-grid">
          <Timeline title={t('Arbetsliv', 'Work')} items={work} />
          <Timeline title={t('Utbildning', 'Education')} items={education} />
        </div>
      </Turn>

      {/* ---------- Kompetenser ---------- */}
      <Turn id="kompetenser" question={t('Vilka verktyg och tekniker kan du?', 'Which tools and technologies do you know?')}>
        <h2>{t('Kompetenser', 'Skills')}</h2>
        <div className="bento">
          {skillGroups.map((g, i) => (
            <div key={i} className={`bento-card bento-${i}`}>
              <h3>{t(g.title)}</h3>
              <ul className="chips">
                {g.items.map((s) => <li key={label(s)}>{label(s)}</li>)}
              </ul>
            </div>
          ))}
          <div className="bento-card bento-lang">
            <h3>{t('Språk', 'Languages')}</h3>
            <p><strong>{t('Svenska', 'Swedish')}</strong> {t('modersmål', 'native')}</p>
            <p><strong>{t('Engelska', 'English')}</strong> {t('goda kunskaper', 'proficient')}</p>
          </div>
        </div>
      </Turn>

      {/* ---------- Kontakt ---------- */}
      <Turn id="kontakt" question={t('Hur når jag dig?', 'How do I reach you?')}>
        <div className="contact-card">
          <h2>
            {t('Ska vi göra något', "Let's make something")}{' '}
            <em>{t('enkelt', 'simple')}</em> {t('tillsammans?', 'together?')}
          </h2>
          <p>{t('Jag är öppen för nya möjligheter och samarbeten. Mejla mig gärna!', 'I am open to new opportunities and collaborations. Feel free to email me!')}</p>
          <a className="contact-mail" href={`mailto:${profile.email}`}>
            {profile.email} <span aria-hidden="true">↗</span>
          </a>
          <div className="actions">
            {socials.filter((s) => s.href.startsWith('http')).map((s) => (
              <a key={s.name} className="btn btn-outline-light" href={s.href} target="_blank" rel="noreferrer">
                {s.name} <span aria-hidden="true">↗</span>
              </a>
            ))}
          </div>
        </div>
      </Turn>

      <LiveChat />
    </div>
  )
}

// Frågor som besökaren ställer själv, plus skrivfältet längst ned
function LiveChat() {
  const { t } = useSettings()
  const { state } = useLocation()
  const [turns, setTurns] = useState([]) // { id, question, topic, answered }
  const [streaming, setStreaming] = useState(null) // { id, count }
  const [thinking, setThinking] = useState(false)
  const [input, setInput] = useState('')
  const inputRef = useRef(null)
  const endRef = useRef(null)
  const nextId = useRef(1)
  const instant = reducedMotion()
  const busy = thinking || streaming !== null

  // "Ny chatt" i sidopanelen tömmer konversationen
  useEffect(() => {
    if (!state?.reset) return
    setTurns([]); setStreaming(null); setThinking(false); setInput('')
    inputRef.current?.focus({ preventScroll: true })
  }, [state?.reset])

  // Skrivanimation ord för ord
  useEffect(() => {
    if (!streaming) return
    const turn = turns.find((x) => x.id === streaming.id)
    if (!turn) return setStreaming(null)
    const total = t(turn.topic ? turn.topic.answer : fallback).split(' ').length
    if (instant || streaming.count >= total) return setStreaming(null)
    const timer = setTimeout(() => setStreaming((s) => s && { ...s, count: s.count + 1 }), 30)
    return () => clearTimeout(timer)
  }, [streaming, turns, instant, t])

  // Följ med nedåt när en ny fråga ställs och medan svaret skrivs
  useEffect(() => {
    if (turns.length) endRef.current?.scrollIntoView({ block: 'end', behavior: instant ? 'auto' : 'smooth' })
  }, [turns.length, thinking, instant])
  useEffect(() => {
    if (streaming && streaming.count % 8 === 0) endRef.current?.scrollIntoView({ block: 'end' })
  }, [streaming])

  const ask = (question, topic = findTopic(question)) => {
    if (busy || !question.trim()) return
    const id = nextId.current++
    setTurns((x) => [...x, { id, question: question.trim(), topic, answered: false }])
    setInput('')
    setThinking(true)
    setTimeout(() => {
      setTurns((x) => x.map((tr) => (tr.id === id ? { ...tr, answered: true } : tr)))
      setThinking(false)
      setStreaming({ id, count: 0 })
    }, instant ? 0 : 650)
  }

  const asked = turns.map((x) => x.topic?.id)
  const suggestions = topics.filter((tp) => !asked.includes(tp.id)).slice(0, 3)

  return (
    <>
      <div className="live" role="log" aria-live="polite" aria-label={t('Dina frågor', 'Your questions')}>
        {turns.map((tr) => {
          const full = t(tr.topic ? tr.topic.answer : fallback)
          const isStreaming = streaming?.id === tr.id
          const shown = isStreaming ? full.split(' ').slice(0, streaming.count).join(' ') : full
          return (
            <div key={tr.id} className="turn is-done">
              <UserMsg>{tr.question}</UserMsg>
              {tr.answered ? (
                <BotMsg>
                  <p>
                    <span className="sr-only">{full}</span>
                    <span aria-hidden="true">{shown}{isStreaming && <span className="caret" />}</span>
                  </p>
                  {tr.topic?.action && !isStreaming && (
                    <Link className="msg-action" to="/" state={{ section: tr.topic.action.section, at: Date.now() }}>
                      {t(tr.topic.action.label)} →
                    </Link>
                  )}
                </BotMsg>
              ) : (
                <BotMsg typing />
              )}
            </div>
          )
        })}
        <div ref={endRef} className="live-end" />
      </div>

      <div className="composer-wrap">
        <div className="composer">
          {suggestions.length > 0 && (
            <ul className="suggestions" aria-label={t('Förslag på frågor', 'Suggested questions')}>
              {suggestions.map((tp) => (
                <li key={tp.id}>
                  <button onClick={() => ask(t(tp.question), tp)} disabled={busy}>{t(tp.question)}</button>
                </li>
              ))}
            </ul>
          )}
          <form className="composer-form" onSubmit={(e) => { e.preventDefault(); ask(input) }}>
            <label htmlFor="ask-input" className="sr-only">{t('Fråga My-assistenten', 'Ask the My assistant')}</label>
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
          <p className="disclaimer">
            {t(
              'My-assistenten svarar med förskrivna svar och är ingen språkmodell. Inget du skriver sparas eller skickas.',
              'The My assistant replies with pre-written answers and is not a language model. Nothing you type is stored or sent.'
            )}
          </p>
        </div>
      </div>
    </>
  )
}

function Timeline({ title, items }) {
  const { t } = useSettings()
  const label = (s) => (typeof s === 'string' ? s : t(s))
  return (
    <div className="timeline">
      <h3>{title}</h3>
      <ol>
        {items.map((item, i) => (
          <li key={i}>
            {item.logo
              ? <img src={img(item.logo)} alt="" width="44" height="44" loading="lazy" />
              : <span className="tl-mono" aria-hidden="true">{item.initials}</span>}
            <div>
              <p className="tl-date">{t(item.date)}</p>
              <h4>{label(item.name)}</h4>
              <p>{t(item.role)}</p>
              {item.details && <p className="tl-details">{t(item.details)}</p>}
            </div>
          </li>
        ))}
      </ol>
    </div>
  )
}
