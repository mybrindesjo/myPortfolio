import { Link, useParams } from 'react-router'
import { img, useSettings } from '../settings.jsx'
import { projects } from '../data/projects.js'
import Reveal from '../components/Reveal.jsx'
import Gallery from '../components/Gallery.jsx'
import NotFound from './NotFound.jsx'
import { UserMsg } from '../components/Turn.jsx'

export default function Project() {
  const { slug } = useParams()
  const { t } = useSettings()
  const index = projects.findIndex((p) => p.slug === slug)
  if (index === -1) return <NotFound />

  const project = projects[index]
  const next = projects[(index + 1) % projects.length]

  return (
    <article className="case">
      <div className="case-ask container">
        <UserMsg>{t('Berätta om', 'Tell me about')} {project.name}</UserMsg>
      </div>
      <header className="case-hero container">
        <Link className="back-link" to="/" state={{ section: 'projekt', at: Date.now() }}>
          ← {t('Alla projekt', 'All projects')}
        </Link>
        <div className="case-hero-grid">
          <div>
            <p className="eyebrow">{t(project.type)}</p>
            <h1>{project.name}</h1>
            <p className="lead">{t(project.intro)}</p>
            <ul className="chips">
              {project.tools.map((s) => {
                const label = typeof s === 'string' ? s : t(s)
                return <li key={label}>{label}</li>
              })}
            </ul>
          </div>
          <div className="case-cover" style={{ background: project.color }}>
            <img src={img(project.logo)} alt={`${project.name} logo`} />
          </div>
        </div>
      </header>

      {project.sections.map((s, i) => (
        <section key={i} className="case-section container">
          <Reveal className="case-text">
            <span className="case-step" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
            <h2>{t(s.title)}</h2>
            {s.text.map((p, j) => <p key={j}>{t(p)}</p>)}
            {s.links && (
              <div className="actions">
                {s.links.map((l) => (
                  <a key={l.href} className="btn btn-ghost" href={l.href} target="_blank" rel="noreferrer">
                    {t(l.label)} ↗
                  </a>
                ))}
              </div>
            )}
          </Reveal>
          <Reveal delay={100}>
            <Gallery images={s.images} alt={`${project.name}: ${t(s.title)}`} />
          </Reveal>
        </section>
      ))}

      <nav className="container next-project" aria-label={t('Nästa projekt', 'Next project')}>
        <Link to={`/projekt/${next.slug}`}>
          <span className="eyebrow">{t('Nästa projekt', 'Next project')}</span>
          <span className="next-name">{next.name} →</span>
        </Link>
      </nav>
    </article>
  )
}
