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
    <>
      <div className="table-wrap skill-list" tabIndex={0} role="region" aria-label={t('Kompetenser', 'Skills')}>
        <table>
          <thead>
            <tr>
              <th scope="col">{t('Kompetens', 'Skill')}</th>
              <th scope="col">{t('Används i', 'Used in')}</th>
            </tr>
          </thead>
          {skillGroups.map((g, gi) => (
            <tbody key={g.title.sv}>
              <tr className="skill-group"><th scope="rowgroup" colSpan={2}>{t(g.title)}</th></tr>
              {g.rows.map((r, i) => (
                <tr key={i} data-row={`${gi}-${i}`}>
                  <th scope="row">{r.skills.map((s) => t(s)).join(', ')}</th>
                  <td>{r.proof.map((slug) => <Fragment key={slug}>{proof(slug, `${gi}-${i}`)}</Fragment>)}</td>
                </tr>
              ))}
            </tbody>
          ))}
        </table>
      </div>
      <p><strong>{t('Fler kompetenser i mitt CV', 'More skills from my CV')}:</strong> {otherSkills.map((s) => t(s)).join(', ')}</p>
      <p><strong>{t('Språk', 'Languages')}:</strong> {t(languages)}</p>
    </>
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
