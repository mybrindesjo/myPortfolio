import { useEffect, useRef } from 'react'
import { Link, useNavigate } from 'react-router'
import { img, useSettings } from '../settings.jsx'
import { projects } from '../data/projects.js'
import Gallery from '../components/Gallery.jsx'
import Icon from '../components/Icon.jsx'

// Projektet öppnas i en "canvas" bredvid chatten, som i många AI-verktyg
export default function ProjectPanel({ slug }) {
  const { t } = useSettings()
  const navigate = useNavigate()
  const headingRef = useRef(null)
  const bodyRef = useRef(null)
  const index = projects.findIndex((p) => p.slug === slug)
  const project = projects[index]

  const close = () => {
    navigate('/')
    setTimeout(() => document.getElementById('ask-input')?.focus({ preventScroll: true }), 0)
  }

  // Nytt projekt: flytta fokus till rubriken och scrolla upp
  useEffect(() => {
    bodyRef.current?.scrollTo(0, 0)
    headingRef.current?.focus({ preventScroll: true })
  }, [slug])

  // Esc stänger panelen (om ingen bild är förstorad)
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape' && !document.querySelector('dialog[open]')) close()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const label = (s) => (typeof s === 'string' ? s : t(s))

  return (
    <aside className="canvas" aria-labelledby="canvas-title">
      <header className="canvas-bar">
        <span className="canvas-kind">{t('Projekt', 'Project')}</span>
        <button className="icon-btn ghost" onClick={close}>
          <span className="sr-only">{t('Stäng projektet', 'Close project')}</span>
          <Icon name="close" />
        </button>
      </header>

      <div className="canvas-body" ref={bodyRef}>
        {!project ? (
          <>
            <h2 id="canvas-title" ref={headingRef} tabIndex={-1}>{t('Projektet finns inte', 'Project not found')}</h2>
            <p className="muted">{t('Det här projektet har galopperat iväg.', 'This project has galloped away.')}</p>
          </>
        ) : (
          <>
            <div className="case-head">
              <div className="case-cover" style={{ background: project.color }}>
                <img src={img(project.logo)} alt={`${project.name} logo`} />
              </div>
              <div>
                <p className="overline">{t(project.type)}</p>
                <h2 id="canvas-title" ref={headingRef} tabIndex={-1}>{project.name}</h2>
              </div>
            </div>
            <p className="answer">{t(project.intro)}</p>
            <ul className="tags">
              {project.tools.map((s) => <li key={label(s)}>{label(s)}</li>)}
            </ul>

            {project.sections.map((s, i) => (
              <section key={i} className="case-section">
                <h3><span className="case-step" aria-hidden="true">{i + 1}</span>{t(s.title)}</h3>
                {s.text.map((p, j) => <p key={j}>{t(p)}</p>)}
                {s.links && (
                  <div className="link-row">
                    {s.links.map((l) => (
                      <a key={l.href} className="pill-link" href={l.href} target="_blank" rel="noreferrer">
                        {t(l.label)} <Icon name="external" size={14} />
                      </a>
                    ))}
                  </div>
                )}
                <Gallery images={s.images} alt={`${project.name}: ${t(s.title)}`} />
              </section>
            ))}

            <ProjectNav index={index} />
          </>
        )}
      </div>
    </aside>
  )
}

function ProjectNav({ index }) {
  const { t } = useSettings()
  const next = projects[(index + 1) % projects.length]
  return (
    <nav className="next-project" aria-label={t('Nästa projekt', 'Next project')}>
      <Link to={`/projekt/${next.slug}`} className="card project-item">
        <span className="project-thumb" style={{ background: next.color }} aria-hidden="true">
          <img src={img(next.logo)} alt="" />
        </span>
        <span className="project-info">
          <span className="muted small">{t('Nästa projekt', 'Next project')}</span>
          <span className="card-title">{next.name}</span>
        </span>
        <span className="go" aria-hidden="true"><Icon name="arrowRight" size={16} /></span>
      </Link>
    </nav>
  )
}
