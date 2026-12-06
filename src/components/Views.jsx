import { useState } from 'react'
import { Link } from 'react-router'
import Icon from './Icon.jsx'
import { useChat } from '../chat.jsx'
import { topicById } from '../data/assistant.js'
import { sampleAd } from '../data/match.js'
import { img, useSettings } from '../settings.jsx'
import {
  profile, stats, principles, featured, socials, work, education, story, skillGroups,
} from '../data/profile.js'
import { projects } from '../data/projects.js'

// Innehåll under assistentens svar, formaterat som ett klassiskt AI-svar:
// rubriker, listor, tabeller, citat och "bilagor".
export default function View({ name, data }) {
  const V = views[name]
  return V ? <div className="view prose"><V data={data} /></div> : null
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
        <span>{t('Prova själv: tokenbaren och preferenserna i skrivfältet här är inspirerade av Ragnar.', 'Try it yourself: the token bar and the preferences in the message field here are inspired by Ragnar.')}</span>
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
      <Table items={work} label={t('Arbetsliv', 'Work')} />
      <h3>{t('Utbildning', 'Education')}</h3>
      <Table items={education} label={t('Utbildning', 'Education')} />
    </>
  )
}

function Table({ items, label: name }) {
  const { t } = useSettings()
  const label = useLabel()
  return (
    <div className="table-wrap" tabIndex={0} role="region" aria-label={name}>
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
      <h3>{t('Från stallet till skärmen', 'From the stables to the screen')}</h3>
      {/* role="list": WebKit tar bort listrollen när list-style är none */}
      <ul className="lessons" role="list">
        {story.lessons.map((l, i) => (
          <li key={i}>
            <h4>{t(l.title)}</h4>
            <p><strong>{t('Med hästarna:', 'With the horses:')}</strong> {t(l.stable)}</p>
            <p><strong>{t('I UX-arbetet:', 'In UX work:')}</strong> {t(l.ux)}</p>
          </li>
        ))}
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

// Länk till bevis: ett ämne i chatten eller ett projekt i canvasen
function EvidenceLink({ link }) {
  const { t } = useSettings()
  const { ask, busy } = useChat()
  if (link.project) {
    const p = projects.find((x) => x.slug === link.project)
    return <Link to={`/projekt/${p.slug}`} className="evidence-link">{p.name}</Link>
  }
  const tp = topicById[link.topic]
  return (
    <button className="evidence-link" onClick={() => ask(t(tp.question), tp)} disabled={busy}>
      {t(tp.question)}
    </button>
  )
}

// Resultat av en jobbannons: krav, status och bevis
function Match({ data }) {
  const { t } = useSettings()
  if (!data?.found.length) return null
  const rows = data.found.length + data.missing.length
  const ok = data.found.filter((c) => !c.partial).length
  return (
    <>
      <div className="match-score">
        <p><strong>{ok} {t('av', 'of')} {rows}</strong> {t('kompetenser matchar helt', 'skills fully match')}</p>
        <div className="match-bar" aria-hidden="true">
          <span className="bar-ok" style={{ width: `${(ok / rows) * 100}%` }} />
          <span className="bar-partial" style={{ width: `${((data.found.length - ok) / rows) * 100}%` }} />
        </div>
      </div>
      <div className="table-wrap" tabIndex={0} role="region" aria-label={t('Matchning mot annonsen', 'Match against the job ad')}>
        <table>
          <thead>
            <tr>
              <th scope="col">{t('Kompetens', 'Skill')}</th>
              <th scope="col">{t('Status', 'Status')}</th>
              <th scope="col">{t('Bevis', 'Evidence')}</th>
            </tr>
          </thead>
          <tbody>
            {data.found.map((c) => (
              <tr key={c.id}>
                <th scope="row">{t(c.label)}</th>
                <td className="nowrap">
                  {c.partial
                    ? <span className="badge is-partial"><Icon name="minus" size={14} />{t('Delvis', 'Partly')}</span>
                    : <span className="badge is-ok"><Icon name="check" size={14} />{t('Matchar', 'Match')}</span>}
                </td>
                <td>{t(c.evidence)} <EvidenceLink link={c.link} /></td>
              </tr>
            ))}
            {data.missing.map((g) => (
              <tr key={g}>
                <th scope="row">{g}</th>
                <td className="nowrap"><span className="badge is-gap"><Icon name="close" size={14} />{t('Saknas', 'Missing')}</span></td>
                <td className="muted">{t('Nämns inte i Mys CV.', 'Not mentioned in My’s CV.')}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {data.senior && (
        <p className="tip">
          <Icon name="info" size={16} />
          <span>{t('Annonsen verkar efterfråga flera års erfarenhet. My tog examen 2026 och har arbetat som UX/UI-designer och frontendutvecklare sedan november 2025.', 'The ad seems to ask for several years of experience. My graduated in 2026 and has worked as a UX/UI designer and frontend developer since November 2025.')}</span>
        </p>
      )}
      <p>
        {t('Låter det intressant?', 'Sounds interesting?')}{' '}
        <a href="mailto:my.brindesjo@gmail.com">{t('Mejla My', 'Email My')}</a>
        {t(' – hon berättar gärna mer.', ' – she’s happy to tell you more.')}
      </p>
    </>
  )
}

function MatchIntro() {
  const { t } = useSettings()
  const { ask, busy } = useChat()
  return (
    <button className="btn-secondary" onClick={() => ask(t(sampleAd))} disabled={busy}>
      <Icon name="match" size={16} /> {t('Prova med en exempelannons', 'Try with a sample job ad')}
    </button>
  )
}

function XRayIntro() {
  const { t, xray, setXray } = useSettings()
  return (
    <button className="btn-secondary" aria-pressed={xray} onClick={() => setXray(!xray)}>
      <Icon name="scan" size={16} /> {xray ? t('Stäng av röntgenläget', 'Turn off X-ray mode') : t('Slå på röntgenläget', 'Turn on X-ray mode')}
    </button>
  )
}

const views = {
  match: Match,
  matchIntro: MatchIntro,
  xray: XRayIntro,
  profile: Profile,
  case: Case,
  principles: Principles,
  projects: Projects,
  experience: Experience,
  skills: Skills,
  story: Story,
  contact: Contact,
}
