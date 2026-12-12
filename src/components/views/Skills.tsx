import { Fragment } from 'react'
import { Link, useLocation } from 'react-router'
import CodeBlock from '../ui/CodeBlock.tsx'
import { skillGroups, otherSkills, languages } from '../../data/profile.ts'
import { projects } from '../../data/projects.ts'
import { useSettings } from '../../context/settings.tsx'

// Kompetenserna med länkar till var de har använts (#171). Används i chattsvaret och översikten
export function SkillList() {
  const { t } = useSettings()
  // Från översikten stängs projektet tillbaka dit (#168), med fokus på länken i samma rad
  const overview = useLocation().pathname === '/oversikt'
  const proof = (slug: string, row: string) => {
    if (slug === 'portfolio') {
      return (
        <a href="https://github.com/mybrindesjo/myPortfolio" target="_blank" rel="noreferrer">
          {t('den här sidans kod', 'this site’s code')}
          <span className="sr-only"> {t('(öppnas i ny flik)', '(opens in a new tab)')}</span>
        </a>
      )
    }
    const p = projects.find((x) => x.slug === slug)
    return p && <Link to={`/projekt/${p.slug}`} state={overview ? { from: '/oversikt', in: `[data-row="${row}"]` } : undefined}>{t(p.name)}</Link>
  }
  return (
    <ul className="skill-list">
      {skillGroups.map((g, gi) => (
        <li key={g.title.sv}>
          <strong>{t(g.title)}</strong>
          <ul>
            {g.rows.map((r, i) => (
              <li key={i} data-row={`${gi}-${i}`}>
                {r.skills.map((s) => t(s)).join(', ')}{t(' – används i ', ' – used in ')}
                {r.proof.map((slug, j) => <Fragment key={slug}>{j > 0 && ', '}{proof(slug, `${gi}-${i}`)}</Fragment>)}
              </li>
            ))}
          </ul>
        </li>
      ))}
      <li><strong>{t('Fler kompetenser i mitt CV', 'More skills from my CV')}:</strong> {otherSkills.map((s) => t(s)).join(', ')}</li>
      <li><strong>{t('Språk', 'Languages')}:</strong> {t(languages)}</li>
    </ul>
  )
}

export default function Skills() {
  const { t } = useSettings()
  return (
    <>
    <SkillList />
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
