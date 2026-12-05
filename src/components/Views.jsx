import { useState } from 'react'
import { Link } from 'react-router'
import Icon from './Icon.jsx'
import { img, useSettings } from '../settings.jsx'
import {
  profile, stats, principles, featured, socials, work, education, story, skillGroups,
} from '../data/profile.js'
import { projects } from '../data/projects.js'

// Innehåll under assistentens svar, formaterat som ett klassiskt AI-svar:
// rubriker, listor, tabeller, citat och "bilagor".
export default function View({ name }) {
  const V = views[name]
  return V ? <div className="view prose"><V /></div> : null
}

const useLabel = () => {
  const { t } = useSettings()
  return (s) => (typeof s === 'string' ? s : t(s))
}

function Profile() {
  const { t } = useSettings()
  return (
    <>
      <h3>{t('Snabbfakta', 'Quick facts')}</h3>
      <ul>
        <li><strong>{t('Roll:', 'Role:')}</strong> {t(profile.role)}</li>
        <li><strong>{t('Specialisering:', 'Specialisation:')}</strong> {t('Digital tillgänglighet (WCAG) och UX för AI', 'Digital accessibility (WCAG) and UX for AI')}</li>
        <li><strong>{t('Just nu:', 'Right now:')}</strong> {t('Jordbruksverkets AI-labb, Jönköping (hybrid)', 'Swedish Board of Agriculture AI lab, Jönköping (hybrid)')}</li>
        <li><strong>{t('Utbildning:', 'Education:')}</strong> {t('YH-examen UX/UI-designer med frontendkompetens, Chas Academy', 'Higher vocational degree, UX/UI designer with frontend skills, Chas Academy')}</li>
      </ul>
      <h3>{t('I siffror', 'In numbers')}</h3>
      <ul>
        {stats.map((s, i) => <li key={i}><strong>{s.value}</strong> – {t(s.label)}</li>)}
      </ul>
    </>
  )
}

function Case() {
  const { t } = useSettings()
  const label = useLabel()
  return (
    <>
      <h3>{t(featured.title)}</h3>
      <p><strong>{t('Process:', 'Process:')}</strong></p>
      <ol>
        {featured.steps.map((s, i) => <li key={i}>{t(s)}</li>)}
      </ol>
      <p><strong>{t('Det här gjorde hon:', 'What she did:')}</strong></p>
      <ul>
        {featured.points.map((p, i) => <li key={i}>{t(p)}</li>)}
      </ul>
      <h3>{t('Lärdomar från examensarbetet', 'Lessons from the degree project')}</h3>
      <blockquote>
        <p>{t(featured.question)}</p>
        <footer>— {t('Frågeställning, examensarbetet ”AI för alla”, Chas Academy 2026', 'Research question, degree project “AI for everyone”, Chas Academy 2026')}</footer>
      </blockquote>
      <ol>
        {featured.insights.map((x, i) => <li key={i}><strong>{t(x.title)}.</strong> {t(x.text)}</li>)}
      </ol>
      <p className="tip">
        <Icon name="info" size={16} />
        <span>{t('Prova själv: tokenbaren, inkognitochatten och preferenserna i skrivfältet här är inspirerade av Ragnar.', 'Try it yourself: the token bar, incognito chat and preferences in the message field here are inspired by Ragnar.')}</span>
      </p>
      <p>
        <strong>{t('Tekniker:', 'Tech:')}</strong>{' '}
        {featured.tags.map((tag, i) => (
          <span key={label(tag)}>{i > 0 && ' '}<code>{label(tag)}</code></span>
        ))}
      </p>
      <blockquote>
        <p>”{t(featured.quote.text)}”</p>
        <footer>— {t(featured.quote.by)}</footer>
      </blockquote>
    </>
  )
}

function Principles() {
  const { t } = useSettings()
  return (
    <ol>
      {principles.map((p, i) => (
        <li key={i}><strong>{t(p.title)}.</strong> {t(p.text)}</li>
      ))}
    </ol>
  )
}

// Projekten som "bilagor" som öppnas i canvasen
function Projects() {
  const { t } = useSettings()
  return (
    <ul className="attachments">
      {projects.map((p) => (
        <li key={p.slug}>
          <Link to={`/projekt/${p.slug}`} className="attachment">
            <span className="attachment-thumb" style={{ background: p.color }} aria-hidden="true">
              <img src={img(p.logo)} alt="" loading="lazy" />
            </span>
            <span className="attachment-info">
              <span className="attachment-name">{p.name}</span>
              <span className="attachment-meta">{t(p.type)}</span>
            </span>
            <span className="attachment-open" aria-hidden="true"><Icon name="arrowRight" size={16} /></span>
          </Link>
        </li>
      ))}
    </ul>
  )
}

function Experience() {
  const { t } = useSettings()
  return (
    <>
      <h3>{t('Arbetsliv', 'Work')}</h3>
      <Table items={work} />
      <h3>{t('Utbildning', 'Education')}</h3>
      <Table items={education} />
    </>
  )
}

function Table({ items }) {
  const { t } = useSettings()
  const label = useLabel()
  return (
    <div className="table-wrap" tabIndex={0} role="region" aria-label={t('Tabell', 'Table')}>
      <table>
        <thead>
          <tr>
            <th scope="col">{t('Period', 'Period')}</th>
            <th scope="col">{t('Organisation', 'Organisation')}</th>
            <th scope="col">{t('Roll', 'Role')}</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item, i) => (
            <tr key={i}>
              <td className="nowrap">{t(item.date)}</td>
              <td>{label(item.name)}</td>
              <td>{t(item.role)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function Skills() {
  const { t } = useSettings()
  const label = useLabel()
  return (
    <>
    <ul>
      {skillGroups.map((g, i) => (
        <li key={i}><strong>{t(g.title)}:</strong> {g.items.map(label).join(', ')}</li>
      ))}
      <li><strong>{t('Språk', 'Languages')}:</strong> {t('svenska (modersmål), engelska (goda kunskaper)', 'Swedish (native), English (proficient)')}</li>
    </ul>
    <h3>{t('Exempel: en tillgänglig ikonknapp', 'Example: an accessible icon button')}</h3>
    <p>{t('Ikonen döljs för skärmläsare och knappen får i stället ett tydligt namn och ett läge:', 'The icon is hidden from screen readers, and the button gets a clear name and state instead:')}</p>
    <CodeBlock lang="jsx" code={t(codeSv, codeEn)} />
    </>
  )
}

const codeSv = `<button aria-pressed={listening} onClick={toggleMic}>
  <MicIcon aria-hidden="true" />
  <span className="sr-only">Röstinmatning</span>
</button>`
const codeEn = codeSv.replace('Röstinmatning', 'Voice input')

function CodeBlock({ lang, code }) {
  const { t } = useSettings()
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch { /* urklipp ej tillgängligt */ }
  }
  return (
    <div className="code-block">
      <div className="code-head">
        <span>{lang}</span>
        <button onClick={copy}>
          <Icon name={copied ? 'check' : 'copy'} size={14} />
          {copied ? t('Kopierat', 'Copied') : t('Kopiera kod', 'Copy code')}
        </button>
      </div>
      <pre tabIndex={0} aria-label={t('Kodexempel', 'Code example')}><code>{code}</code></pre>
    </div>
  )
}

function Story() {
  const { t } = useSettings()
  return (
    <>
      <figure className="inline-figure">
        <img src={img('Me/my.webp')} alt={t('My tillsammans med en häst i en hage', 'My with a horse in a paddock')} loading="lazy" />
      </figure>
      <h3>{t('Det hon tar med sig', 'What she brings')}</h3>
      <ul>
        {story.traits.map((tr, i) => <li key={i}>{t(tr)}</li>)}
      </ul>
      <h3>{t('Utanför jobbet', 'Outside work')}</h3>
      <ul>
        {story.extras.map((e, i) => <li key={i}><strong>{t(e.title)}:</strong> {t(e.text)}</li>)}
      </ul>
    </>
  )
}

function Contact() {
  const { t } = useSettings()
  return (
    <ul>
      {socials.map((s) => (
        <li key={s.href}>
          <strong>{t(s.name, s.nameEn ?? s.name)}:</strong>{' '}
          <a href={s.href} target={s.href.startsWith('http') ? '_blank' : undefined} rel="noreferrer">
            {s.href.replace('mailto:', '').replace('https://www.', '').replace('https://', '').replace(/\/$/, '')}
          </a>
        </li>
      ))}
    </ul>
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
