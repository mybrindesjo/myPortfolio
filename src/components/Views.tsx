import { useEffect, useRef, useState, type ReactNode } from 'react'
import type { EvidenceTarget, MatchResult } from '../types.ts'
import { Link } from 'react-router'
import Icon from './Icon.tsx'
import ProjectMark from './ProjectMark.tsx'
import { useChat } from '../context/chat.tsx'
import { topicById } from '../data/assistant.ts'
import { matchSummary, sampleAd, seniorNote, type ContactInfo } from '../data/match.ts'
import { copyText } from '../lib/dom.ts'
import { useSettings } from '../context/settings.tsx'
import {
  profile, stats, principles, featured, socials, work, education, story, skillGroups,
} from '../data/profile.ts'
import { projects } from '../data/projects.ts'
import Table from './Table.tsx'
import CodeBlock from './CodeBlock.tsx'

// Innehåll under assistentens svar, formaterat som ett klassiskt AI-svar:
// rubriker, listor, tabeller, citat och "bilagor".
export default function View({ name, data }: { name: string; data?: MatchResult }) {
  const V = views[name]
  return V ? <div className="view prose"><V data={data} /></div> : null
}

function ProfileView() {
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
        {stats.map((s, i) => <li key={i}><strong>{t(s.value)}</strong> – {t(s.label)}</li>)}
      </ul>
    </>
  )
}

function Case() {
  const { t } = useSettings()
  return (
    <>
      <h3>{t(featured.title)}</h3>
      <p><strong>{t('Process:', 'Process:')}</strong></p>
      <ol>
        {featured.steps.map((s, i) => <li key={i}>{t(s)}</li>)}
      </ol>
      <p><strong>{t('Det här gjorde jag:', 'What I did:')}</strong></p>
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
      <p>
        <strong>{t('Tekniker:', 'Tech:')}</strong>{' '}
        {featured.tags.map((tag, i) => (
          <span key={t(tag)}>{i > 0 && ' '}<code>{t(tag)}</code></span>
        ))}
      </p>
      <blockquote>
        <p>”{t(featured.quote.text)}”</p>
        <footer>— {t(featured.quote.by)}</footer>
      </blockquote>
      {/* Hela caset finns som två projekt (#125) */}
      <div className="link-row">
        <Link to="/projekt/ai-for-alla" className="pill-link">{t('Läs om mitt examensarbete', 'Read about my degree project')}</Link>
        <Link to="/projekt/ai-labbet" className="pill-link">{t('Läs om mitt arbete på AI-labbet', 'Read about my work at the AI lab')}</Link>
      </div>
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
          <Link to={`/projekt/${p.slug}`} className="attachment" draggable={false}>
            <ProjectMark project={p} className="attachment-thumb" size={22} lazy />
            <span className="attachment-info">
              <span className="attachment-name">{t(p.name)}</span>
              <span className="attachment-meta">{t(p.type)}</span>
              {p.context && <span className="attachment-meta attachment-context">{t(p.context)}</span>}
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

function Skills() {
  const { t } = useSettings()
  return (
    <>
    <ul>
      {skillGroups.map((g, i) => (
        <li key={i}><strong>{t(g.title)}:</strong> {g.items.map((s) => t(s)).join(', ')}</li>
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

function Story() {
  const { t } = useSettings()
  return (
    <>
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
function EvidenceLink({ link }: { link: EvidenceTarget }) {
  const { t } = useSettings()
  const { ask, busy } = useChat()
  if (link.project) {
    const p = projects.find((x) => x.slug === link.project)
    if (!p) return null
    return <Link to={`/projekt/${p.slug}`} className="evidence-link">{t(p.name)}</Link>
  }
  const tp = link.topic ? topicById[link.topic] : undefined
  if (!tp) return null
  return (
    <button className="evidence-link" onClick={() => ask(t(tp.question), tp)} disabled={busy}>
      {t(tp.question)}
    </button>
  )
}

// Resultat av en jobbannons: krav, status och bevis
const linkedin = socials.find((s) => s.name === 'LinkedIn')?.href ?? ''
const github = socials.find((s) => s.name === 'GitHub')?.href ?? ''
const contact: ContactInfo = {
  name: profile.name,
  role: profile.role,
  links: [
    { label: { sv: 'Mejl', en: 'Email' }, value: profile.email },
    { label: { sv: 'LinkedIn', en: 'LinkedIn' }, value: linkedin },
    { label: { sv: 'GitHub', en: 'GitHub' }, value: github },
  ],
}

function Match({ data }: { data?: MatchResult }) {
  const { t } = useSettings()
  const ref = useRef<HTMLDivElement>(null)
  const [status, setStatus] = useState('')
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const mounted = useRef(true)
  useEffect(() => () => { mounted.current = false; clearTimeout(timer.current) }, [])
  if (!data?.found.length) return null
  const rows = data.found.length + data.missing.length
  const ok = data.found.filter((c) => !c.partial).length

  const copy = async () => {
    const done = await copyText(matchSummary(data, t, contact))
    if (!mounted.current) return
    // Töm först så att ett nytt klick annonseras igen av skärmläsare
    clearTimeout(timer.current)
    setStatus('')
    timer.current = setTimeout(() => {
      setStatus(done ? 'copied' : 'failed')
      // Felet står kvar tills nästa klick, så att man hinner läsa instruktionen
      if (done) timer.current = setTimeout(() => setStatus(''), 4000)
    }, 50)
  }

  // Utskrift av bara den här matchningen, alltid i ljust tema (#4). Allt annat döljs med
  // @media print i styles.css; markeringen tas bort när utskriftsdialogen stängs.
  // Reserv om afterprint uteblir: när print-mediet slutar gälla
  const print = () => {
    const root = document.documentElement
    const theme = root.dataset.theme
    const media = window.matchMedia('print')
    const onMedia = (e: MediaQueryListEvent) => { if (!e.matches) restore() }
    const restore = () => {
      window.removeEventListener('afterprint', restore)
      media.removeEventListener('change', onMedia)
      ref.current?.removeAttribute('data-print')
      root.classList.remove('print-match')
      root.dataset.theme = theme
    }
    ref.current?.setAttribute('data-print', '')
    root.classList.add('print-match')
    root.dataset.theme = 'light'
    window.addEventListener('afterprint', restore)
    media.addEventListener('change', onMedia)
    window.print()
  }

  return (
    <div className="match" ref={ref}>
      <div className="print-only match-head">
        <p className="match-title">{t('Matchning mot jobbannons', 'Match against a job ad')}</p>
        <p>{profile.name} – {t(profile.role)}</p>
      </div>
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
                <td className="muted">{t('Nämns inte i mitt CV.', 'Not mentioned in my CV.')}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {data.senior && (
        <p className="tip">
          <Icon name="info" size={16} />
          <span>{t(seniorNote)}</span>
        </p>
      )}
      <p className="no-print">
        {t('Låter det intressant?', 'Sounds interesting?')}{' '}
        <a href={`mailto:${profile.email}`}>{t('Mejla mig', 'Email me')}</a>
        {t(' – jag berättar gärna mer.', ' – I’m happy to tell you more.')}
      </p>
      <ul className="print-only match-contact">
        {contact.links.map(({ label, value }) => <li key={value}><strong>{t(label)}:</strong> {value}</li>)}
      </ul>
      <div className="match-actions no-print">
        <button type="button" className="btn-secondary" onClick={copy}>
          <Icon name={status === 'copied' ? 'check' : 'copy'} size={16} /> {t('Kopiera sammanfattning', 'Copy summary')}
        </button>
        <button type="button" className="btn-secondary" onClick={print}>
          <Icon name="print" size={16} /> {t('Skriv ut eller spara som PDF', 'Print or save as PDF')}
        </button>
        <span className="action-status" role="status">{status === 'copied' && t('Sammanfattningen är kopierad', 'Summary copied')}
          {status === 'failed' && t('Det gick inte att kopiera. Markera texten och kopiera själv.', 'Couldn’t copy. Select the text and copy it yourself.')}</span>
      </div>
    </div>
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

const views: Record<string, (props: { data?: MatchResult }) => ReactNode> = {
  match: Match,
  matchIntro: MatchIntro,
  xray: XRayIntro,
  profile: ProfileView,
  case: Case,
  principles: Principles,
  projects: Projects,
  experience: Experience,
  skills: Skills,
  story: Story,
  contact: Contact,
}
