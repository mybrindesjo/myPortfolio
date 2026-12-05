import { useState } from 'react'
import { Link } from 'react-router'
import { img, useSettings } from '../settings.jsx'
import Reveal from '../components/Reveal.jsx'
import ProjectCard from '../components/ProjectCard.jsx'
import AskMe from '../components/AskMe.jsx'
import {
  profile, stats, principles, featured, socials, work, education, story, skillGroups, marquee,
} from '../data/profile.js'
import { projects } from '../data/projects.js'

export default function Home() {
  const { t } = useSettings()
  // WCAG 2.2.2: rörlig dekoration ska gå att pausa
  const [paused, setPaused] = useState(false)
  const label = (s) => (typeof s === 'string' ? s : t(s))

  return (
    <div className={`home${paused ? ' is-paused' : ''}`}>
      {/* ---------- Hero ---------- */}
      <section className="hero" aria-labelledby="hero-title">
        <div className="hero-grain" aria-hidden="true" />
        <div className="container hero-grid">
          <div className="hero-text">
            <p className="status">
              <span className="dot" aria-hidden="true" />
              {t(profile.now)}
            </p>
            <h1 id="hero-title">
              <span className="hero-prompt" aria-hidden="true">
                <span className="hero-prompt-q">{t('Vem är du?', 'Who are you?')}</span>
              </span>
              <span className="hero-hi">{t('Hej, jag heter', "Hi, I'm")}</span>
              My Brindesjö<span className="accent">.</span>
            </h1>
            <p className="hero-role">{t(profile.role)}</p>
            <p className="hero-tagline">
              {t('Jag gillar när saker blir enkla –', 'I like it when things get simple –')}{' '}
              <em>{t('för alla.', 'for everyone.')}</em>
            </p>
            <p className="hero-intro">{t(profile.intro)}</p>
            <div className="actions">
              <Link className="btn btn-lime" to="/" state={{ section: 'case', at: Date.now() }}>
                {t('Se mitt arbete', 'See my work')} <span aria-hidden="true">↓</span>
              </Link>
              <Link className="btn btn-outline-light" to="/" state={{ section: 'kontakt', at: Date.now() }}>
                {t('Kontakta mig', 'Get in touch')}
              </Link>
            </div>
          </div>

          <div className="hero-visual">
            <div className="arch">
              <img
                src={img('Me/profilePicture.webp')}
                alt={t('Illustrerat porträtt av My', 'Illustrated portrait of My')}
                width="440" height="440"
              />
            </div>
            <SpinBadge text={t('Tillgängligt först · Sedan enkelt · Sedan effektivt · ', 'Accessible first · Then simple · Then efficient · ')} />
            <span className="sticker sticker-a" aria-hidden="true">WCAG ✓</span>
            <span className="sticker sticker-b" aria-hidden="true">UX × AI</span>
          </div>
        </div>

        <div className="container">
          <ul className="stats">
            {stats.map((s, i) => (
              <li key={i}>
                <strong>{s.value}</strong>
                <span>{t(s.label)}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ---------- Rullande band ---------- */}
      <div className="marquee">
        <div className="marquee-track" aria-hidden="true">
          {[0, 1].map((k) => (
            <ul key={k}>
              {marquee.map((m) => <li key={label(m)}>{label(m)}</li>)}
            </ul>
          ))}
        </div>
        <button className="motion-btn" onClick={() => setPaused((v) => !v)} aria-pressed={paused}>
          {paused ? t('Starta animationer', 'Play animations') : t('Pausa animationer', 'Pause animations')}
        </button>
      </div>

      {/* ---------- Chattassistent ---------- */}
      <AskMe paused={paused} />

      {/* ---------- Prioriteringar ---------- */}
      <section className="section container principles" aria-labelledby="principles-title">
        <Reveal className="section-head">
          <p className="eyebrow">{t('Så arbetar jag', 'How I work')}</p>
          <h2 id="principles-title">
            {t('Mina prioriteringar är', 'My priorities are')} <em>{t('tydliga', 'clear')}</em>.
          </h2>
        </Reveal>
        <ol className="principle-list">
          {principles.map((p, i) => (
            <Reveal as="li" key={i} delay={i * 90}>
              <span className="principle-num" aria-hidden="true">0{i + 1}</span>
              <h3>{t(p.title)}</h3>
              <p>{t(p.text)}</p>
            </Reveal>
          ))}
        </ol>
      </section>

      {/* ---------- Utvalt case ---------- */}
      <section id="case" className="section featured" aria-labelledby="case-title">
        <div className="container">
          <Reveal className="featured-head">
            <p className="eyebrow">{t(featured.eyebrow)}</p>
            <h2 id="case-title">{t(featured.title)}</h2>
            <p className="featured-sub">{t(featured.subtitle)}</p>
            <ol className="steps">
              {featured.steps.map((s, i) => (
                <li key={i}><span aria-hidden="true">{i + 1}</span>{t(s)}</li>
              ))}
            </ol>
          </Reveal>

          <div className="featured-grid">
            <Reveal className="mock" delay={80} aria-hidden="true">
              <ChatMock />
            </Reveal>
            <Reveal className="featured-points" delay={160}>
              <h3>{t('Det här gjorde jag', 'What I did')}</h3>
              <ul>
                {featured.points.map((p, i) => <li key={i}>{t(p)}</li>)}
              </ul>
              <ul className="chips chips-dark" aria-label={t('Tekniker', 'Technologies')}>
                {featured.tags.map((tag) => <li key={label(tag)}>{label(tag)}</li>)}
              </ul>
            </Reveal>
          </div>

          <Reveal as="figure" className="quote">
            <blockquote>
              <p>”{t(featured.quote.text)}”</p>
            </blockquote>
            <figcaption>— {t(featured.quote.by)}</figcaption>
          </Reveal>
        </div>
      </section>

      {/* ---------- Projekt ---------- */}
      <section id="projekt" className="section container" aria-labelledby="projects-title">
        <Reveal className="section-head split-head">
          <div>
            <p className="eyebrow">{t('Fler arbeten', 'More work')}</p>
            <h2 id="projects-title">{t('Projekt', 'Projects')}</h2>
          </div>
          <p className="muted">
            {t('Från skiss och moodboard till prototyp och kod.', 'From sketch and mood board to prototype and code.')}
          </p>
        </Reveal>
        <div className="project-grid">
          {projects.map((p, i) => (
            <Reveal key={p.slug} delay={(i % 2) * 90}>
              <ProjectCard project={p} index={i} />
            </Reveal>
          ))}
        </div>
      </section>

      {/* ---------- Från stall till skärm ---------- */}
      <section id="om-mig" className="section story" aria-labelledby="story-title">
        <div className="container story-grid">
          <Reveal className="story-photo">
            <img src={img('Me/my.webp')} alt={t('My tillsammans med en häst i en hage', 'My with a horse in a paddock')} loading="lazy" />
            <span className="photo-tag">{t('Stall → skärm', 'Stable → screen')}</span>
          </Reveal>
          <Reveal className="story-text" delay={100}>
            <p className="eyebrow">{t('Om mig', 'About me')}</p>
            <h2 id="story-title">{t(story.title)}</h2>
            {story.paragraphs.map((p, i) => <p key={i}>{t(p)}</p>)}
            <ul className="traits">
              {story.traits.map((tr, i) => <li key={i}>{t(tr)}</li>)}
            </ul>
          </Reveal>
        </div>
        <div className="container extras">
          {story.extras.map((e, i) => (
            <Reveal as="article" key={i} className="extra" delay={i * 80}>
              <h3>{t(e.title)}</h3>
              <p>{t(e.text)}</p>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ---------- Erfarenhet ---------- */}
      <section id="erfarenhet" className="section container" aria-labelledby="exp-title">
        <Reveal className="section-head">
          <p className="eyebrow">{t('Bakgrund', 'Background')}</p>
          <h2 id="exp-title">{t('Erfarenhet', 'Experience')}</h2>
        </Reveal>
        <div className="timeline-grid">
          <Timeline title={t('Arbetsliv', 'Work')} items={work} />
          <Timeline title={t('Utbildning', 'Education')} items={education} />
        </div>
      </section>

      {/* ---------- Kompetenser ---------- */}
      <section id="kompetenser" className="section container" aria-labelledby="skills-title">
        <Reveal className="section-head">
          <p className="eyebrow">{t('Verktygslådan', 'Toolbox')}</p>
          <h2 id="skills-title">{t('Kompetenser', 'Skills')}</h2>
        </Reveal>
        <div className="bento">
          {skillGroups.map((g, i) => (
            <Reveal key={i} className={`bento-card bento-${i}`} delay={i * 60}>
              <h3>{t(g.title)}</h3>
              <ul className="chips">
                {g.items.map((s) => <li key={label(s)}>{label(s)}</li>)}
              </ul>
            </Reveal>
          ))}
          <Reveal className="bento-card bento-lang" delay={300}>
            <h3>{t('Språk', 'Languages')}</h3>
            <p><strong>{t('Svenska', 'Swedish')}</strong> {t('modersmål', 'native')}</p>
            <p><strong>{t('Engelska', 'English')}</strong> {t('goda kunskaper', 'proficient')}</p>
          </Reveal>
        </div>
      </section>

      {/* ---------- Kontakt ---------- */}
      <section id="kontakt" className="contact" aria-labelledby="contact-title">
        <div className="container">
          <Reveal>
            <p className="eyebrow">{t('Kontakt', 'Contact')}</p>
            <h2 id="contact-title">
              {t('Ska vi göra något', "Let's make something")}{' '}
              <em>{t('enkelt', 'simple')}</em> {t('tillsammans?', 'together?')}
            </h2>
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
          </Reveal>
        </div>
      </section>
    </div>
  )
}

function Timeline({ title, items }) {
  const { t } = useSettings()
  const label = (s) => (typeof s === 'string' ? s : t(s))
  return (
    <Reveal className="timeline">
      <h3>{title}</h3>
      <ol>
        {items.map((item, i) => (
          <li key={i}>
            {item.logo
              ? <img src={img(item.logo)} alt="" width="48" height="48" loading="lazy" />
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
    </Reveal>
  )
}

// Roterande rund text runt en stjärna (dekoration, texten finns även i sidan)
function SpinBadge({ text }) {
  return (
    <div className="spin-badge" aria-hidden="true">
      <svg viewBox="0 0 200 200">
        <defs>
          <path id="circle-path" d="M100,100 m-78,0 a78,78 0 1,1 156,0 a78,78 0 1,1 -156,0" />
        </defs>
        <text>
          <textPath href="#circle-path" textLength="485">{text}</textPath>
        </text>
      </svg>
      <span className="spin-core">✦</span>
    </div>
  )
}

// Illustrativ skiss av ett AI-chattgränssnitt (ingen riktig skärmdump)
function ChatMock() {
  return (
    <div className="chat">
      <div className="chat-top">
        <span className="chat-dots"><i /><i /><i /></span>
        <span className="chat-title">AI-assistent</span>
        <span className="chat-pill">Inkognito</span>
      </div>
      <div className="chat-body">
        <div className="bubble bubble-user">Sammanfatta rådgivningsbrevet i tre punkter</div>
        <div className="bubble bubble-ai">
          <span className="line w90" /><span className="line w70" /><span className="line w80" />
        </div>
        <div className="diff">
          <span className="diff-del">− Ni ska åtgärda bristerna.</span>
          <span className="diff-add">+ Så här kan du åtgärda bristerna:</span>
        </div>
      </div>
      <div className="chat-bottom">
        <div className="tokenbar"><span /></div>
        <span className="chat-input">Skriv en fråga…</span>
        <span className="chat-send">↑</span>
      </div>
    </div>
  )
}
