import { Link, useParams } from 'react-router'
import { img, useSettings } from '../settings.jsx'
import { projects } from '../data/projects.js'
import Gallery from '../components/Gallery.jsx'
import NotFound from './NotFound.jsx'

// Ett projekt, presenterat som assistentens svar på "Berätta om …"
export default function Project() {
  const { slug } = useParams()
  const { t } = useSettings()
  const index = projects.findIndex((p) => p.slug === slug)
  if (index === -1) return <NotFound />

  const project = projects[index]
  const next = projects[(index + 1) % projects.length]
  const label = (s) => (typeof s === 'string' ? s : t(s))

  return (
    <article className="page">
      <Link className="back-link" to="/">← {t('Tillbaka till chatten', 'Back to the chat')}</Link>

      <div className="msg-user">{t('Berätta om', 'Tell me about')} {project.name}</div>

      <div className="msg-bot">
        <span className="avatar" aria-hidden="true" />
        <div className="bot-body">
          <header className="case-head">
            <div className="case-cover" style={{ background: project.color }}>
              <img src={img(project.logo)} alt={`${project.name} logo`} />
            </div>
            <div>
              <p className="overline">{t(project.type)}</p>
              <h1>{project.name}</h1>
            </div>
          </header>
          <p className="answer">{t(project.intro)}</p>
          <ul className="tags">
            {project.tools.map((s) => <li key={label(s)}>{label(s)}</li>)}
          </ul>

          {project.sections.map((s, i) => (
            <section key={i} className="case-section">
              <h2><span className="case-step" aria-hidden="true">{i + 1}</span>{t(s.title)}</h2>
              {s.text.map((p, j) => <p key={j}>{t(p)}</p>)}
              {s.links && (
                <div className="link-row">
                  {s.links.map((l) => (
                    <a key={l.href} className="pill-link" href={l.href} target="_blank" rel="noreferrer">
                      {t(l.label)} <span aria-hidden="true">↗</span>
                    </a>
                  ))}
                </div>
              )}
              <Gallery images={s.images} alt={`${project.name}: ${t(s.title)}`} />
            </section>
          ))}

          <nav className="next-project" aria-label={t('Nästa projekt', 'Next project')}>
            <Link to={`/projekt/${next.slug}`} className="card project-item">
              <span className="project-thumb" style={{ background: next.color }} aria-hidden="true">
                <img src={img(next.logo)} alt="" />
              </span>
              <span className="project-info">
                <span className="muted small">{t('Nästa projekt', 'Next project')}</span>
                <span className="card-title">{next.name}</span>
              </span>
              <span className="go" aria-hidden="true">→</span>
            </Link>
          </nav>
        </div>
      </div>
    </article>
  )
}
