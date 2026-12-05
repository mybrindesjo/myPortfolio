import { Link } from 'react-router'
import { img, useSettings } from '../settings.jsx'
import {
  profile, stats, principles, featured, socials, work, education, story, skillGroups,
} from '../data/profile.js'
import { projects } from '../data/projects.js'

// Rikt innehåll som visas under assistentens textsvar
export default function View({ name }) {
  const V = views[name]
  return V ? <div className="view"><V /></div> : null
}

const useLabel = () => {
  const { t } = useSettings()
  return (s) => (typeof s === 'string' ? s : t(s))
}

function Profile() {
  const { t } = useSettings()
  return (
    <>
      <div className="card profile-card">
        <img src={img('Me/profilePicture.webp')} alt={t('Illustrerat porträtt av My', 'Illustrated portrait of My')} width="88" height="88" />
        <div>
          <p className="card-title">My Brindesjö</p>
          <p className="muted">{t(profile.role)}</p>
          <p className="status"><span className="dot" aria-hidden="true" />{t(profile.now)}</p>
        </div>
      </div>
      <ul className="stat-row">
        {stats.map((s, i) => (
          <li key={i} className="card">
            <strong>{s.value}</strong>
            <span>{t(s.label)}</span>
          </li>
        ))}
      </ul>
    </>
  )
}

function Case() {
  const { t } = useSettings()
  const label = useLabel()
  return (
    <article className="card case-view">
      <p className="overline">{t(featured.eyebrow)}</p>
      <h3 className="view-title">{t(featured.title)}</h3>
      <ol className="steps">
        {featured.steps.map((s, i) => (
          <li key={i}><span aria-hidden="true">{i + 1}</span>{t(s)}</li>
        ))}
      </ol>
      <ul className="check-list">
        {featured.points.map((p, i) => <li key={i}>{t(p)}</li>)}
      </ul>
      <ul className="tags" aria-label={t('Tekniker', 'Technologies')}>
        {featured.tags.map((tag) => <li key={label(tag)}>{label(tag)}</li>)}
      </ul>
      <figure className="quote">
        <blockquote><p>”{t(featured.quote.text)}”</p></blockquote>
        <figcaption>{t(featured.quote.by)}</figcaption>
      </figure>
    </article>
  )
}

function Principles() {
  const { t } = useSettings()
  return (
    <ol className="principles">
      {principles.map((p, i) => (
        <li key={i} className="card">
          <span className="num" aria-hidden="true">{i + 1}</span>
          <h3>{t(p.title)}</h3>
          <p>{t(p.text)}</p>
        </li>
      ))}
    </ol>
  )
}

function Projects() {
  const { t } = useSettings()
  return (
    <ul className="project-list">
      {projects.map((p) => (
        <li key={p.slug}>
          <Link to={`/projekt/${p.slug}`} className="card project-item">
            <span className="project-thumb" style={{ background: p.color }} aria-hidden="true">
              <img src={img(p.logo)} alt="" loading="lazy" />
            </span>
            <span className="project-info">
              <span className="card-title">{p.name}</span>
              <span className="muted small">{t(p.type)}</span>
              <span className="project-summary">{t(p.summary)}</span>
            </span>
            <span className="go" aria-hidden="true">→</span>
          </Link>
        </li>
      ))}
    </ul>
  )
}

function Experience() {
  const { t } = useSettings()
  return (
    <div className="exp-grid">
      <Timeline title={t('Arbetsliv', 'Work')} items={work} />
      <Timeline title={t('Utbildning', 'Education')} items={education} />
    </div>
  )
}

function Timeline({ title, items }) {
  const { t } = useSettings()
  const label = useLabel()
  return (
    <div className="card timeline">
      <h3 className="overline">{title}</h3>
      <ol>
        {items.map((item, i) => (
          <li key={i}>
            {item.logo
              ? <img src={img(item.logo)} alt="" width="36" height="36" loading="lazy" />
              : <span className="mono" aria-hidden="true">{item.initials}</span>}
            <div>
              <p className="tl-name">{label(item.name)}</p>
              <p className="muted">{t(item.role)}</p>
              <p className="small muted">{t(item.date)}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  )
}

function Skills() {
  const { t } = useSettings()
  const label = useLabel()
  return (
    <div className="card skills">
      {skillGroups.map((g, i) => (
        <div key={i} className="skill-row">
          <h3 className="overline">{t(g.title)}</h3>
          <ul className="tags">
            {g.items.map((s) => <li key={label(s)}>{label(s)}</li>)}
          </ul>
        </div>
      ))}
      <div className="skill-row">
        <h3 className="overline">{t('Språk', 'Languages')}</h3>
        <ul className="tags">
          <li>{t('Svenska – modersmål', 'Swedish – native')}</li>
          <li>{t('Engelska – goda kunskaper', 'English – proficient')}</li>
        </ul>
      </div>
    </div>
  )
}

function Story() {
  const { t } = useSettings()
  return (
    <div className="card story">
      <img src={img('Me/my.webp')} alt={t('My tillsammans med en häst i en hage', 'My with a horse in a paddock')} loading="lazy" />
      <div>
        <h3 className="view-title">{t(story.title)}</h3>
        <ul className="tags">
          {story.traits.map((tr, i) => <li key={i}>{t(tr)}</li>)}
        </ul>
        <ul className="plain-list">
          {story.extras.map((e, i) => (
            <li key={i}><strong>{t(e.title)}.</strong> {t(e.text)}</li>
          ))}
        </ul>
      </div>
    </div>
  )
}

function Contact() {
  const { t } = useSettings()
  return (
    <div className="contact-links">
      {socials.map((s) => (
        <a key={s.href} className="card contact-link" href={s.href} target={s.href.startsWith('http') ? '_blank' : undefined} rel="noreferrer">
          <span className="card-title">{t(s.name, s.nameEn ?? s.name)}</span>
          <span className="muted small">
            {s.href.replace('mailto:', '').replace('https://www.', '').replace('https://', '').replace(/\/$/, '')}
          </span>
          <span className="go" aria-hidden="true">↗</span>
        </a>
      ))}
    </div>
  )
}

const views = {
  profile: Profile,
  case: Case,
  principles: Principles,
  projects: Projects,
  experience: Experience,
  skills: Skills,
  story: Story,
  contact: Contact,
}
