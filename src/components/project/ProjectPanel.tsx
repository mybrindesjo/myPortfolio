import { useEffect, useRef } from 'react'
import type { ProjectLink } from '../../types.ts'
import { Link, useLocation, useNavigate } from 'react-router'
import { useSettings } from '../../context/settings.tsx'
import { projects } from '../../data/projects.ts'
import Gallery from '../ui/Gallery.tsx'
import Palette from './Palette.tsx'
import Preview from './Preview.tsx'
import Icon from '../ui/Icon.tsx'
import ProjectMark from './ProjectMark.tsx'
import { focusComposer, later } from '../../lib/dom.ts'
import { useEscape } from '../../hooks/useEscape.ts'

// Projektet öppnas i en "canvas" bredvid chatten, som i många AI-verktyg
export default function ProjectPanel({ slug }: { slug: string }) {
  const { t } = useSettings()
  const navigate = useNavigate()
  // Öppnat från översikten: stäng tillbaka dit, med fokus på projektets länk (#168) i samma del
  // av sidan som länken som öppnade det (in), t.ex. projektkorten eller kompetenserna (#171)
  const { from, in: area = '' } = (useLocation().state as { from?: string; in?: string } | null) ?? {}
  const headingRef = useRef<HTMLHeadingElement>(null)
  const bodyRef = useRef<HTMLDivElement>(null)
  const index = projects.findIndex((p) => p.slug === slug)
  const project = projects[index]

  const close = () => {
    if (from) {
      navigate(from)
      // Ligger länken under Tidigare projekt fälls rutan ut först, så att fokus kan hamna där (#170).
      // Försök igen en kort stund tills översikten hunnit ritas upp
      const focusLink = (tries: number) => {
        const link = document.querySelector<HTMLElement>(`main ${area} a[href="#/projekt/${slug}"]`)
        if (!link) return tries > 0 && later(() => focusLink(tries - 1), 50)
        link.closest('details')?.setAttribute('open', '')
        link.focus()
      }
      later(() => focusLink(10), 50)
    } else {
      navigate('/')
      focusComposer(0)
    }
  }

  // Nytt projekt: flytta fokus till rubriken och scrolla upp
  useEffect(() => {
    bodyRef.current?.scrollTo(0, 0)
    headingRef.current?.focus({ preventScroll: true })
  }, [slug])

  // Esc stänger panelen (om ingen bild är förstorad)
  useEscape(close)

  return (
    <aside className="canvas" aria-labelledby="canvas-title">
      <header className="canvas-bar">
        <span className="canvas-kind">{t('Projekt', 'Project')}</span>
        <button className="icon-btn ghost" onClick={close} data-tip={t('Stäng projektet', 'Close project')}>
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
              <ProjectMark project={project} className="case-cover" size={30} />
              <div>
                <p className="overline">{t(project.type)}</p>
                <h2 id="canvas-title" ref={headingRef} tabIndex={-1}>{t(project.name)}</h2>
                {project.context && <p className="case-context">{t(project.context)}</p>}
              </div>
            </div>
            <p className="answer">{t(project.intro)}</p>
            <ul className="tags">
              {project.tools.map((s) => <li key={t(s)}>{t(s)}</li>)}
            </ul>

            {project.sections.map((s, i) => (
              <section key={i} className={s.preview ? `case-section has-preview is-${s.preview.type}` : 'case-section'}>
                {/* Har avsnittet en förhandsvisning blir dess rubrik rubriken, och länkarna hamnar bredvid den */}
                <h3><span className="case-step" aria-hidden="true">{i + 1}</span>{t(s.preview?.label ?? s.title)}</h3>
                {s.text.map((p, j) => <p key={j}>{t(p)}</p>)}
                {s.links && !s.preview && <LinkRow links={s.links} />}
                <Palette groups={s.palette} />
                {s.preview && (
                  <Preview preview={s.preview} name={t(project.name)} poster={s.images?.[0]}>
                    {s.links && <LinkRow links={s.links} />}
                  </Preview>
                )}
                {s.images && s.images.length > 0 && <Gallery images={s.images} alt={`${t(project.name)}: ${t(s.title)}`} />}
              </section>
            ))}

            <ProjectNav index={index} from={from} />
          </>
        )}
      </div>
    </aside>
  )
}

function LinkRow({ links }: { links: ProjectLink[] }) {
  const { t } = useSettings()
  return (
    <div className="link-row">
      {links.map((l) => (
        <a key={l.href} className="btn" href={l.href} target="_blank" rel="noreferrer">
          {t(l.label)} <Icon name="external" size={14} />
          <span className="sr-only"> {t('(öppnas i ny flik)', '(opens in a new tab)')}</span>
        </a>
      ))}
    </div>
  )
}

function ProjectNav({ index, from }: { index: number; from?: string }) {
  const { t } = useSettings()
  const next = projects[(index + 1) % projects.length]
  return (
    <nav className="next-project" aria-label={t('Nästa projekt', 'Next project')}>
      {/* draggable={false}: annars avbryter Chrome klicket om musen rör sig några pixlar */}
      <Link to={`/projekt/${next.slug}`} state={from ? { from, in: '.attachments' } : undefined} className="card project-item" draggable={false}>
        <ProjectMark project={next} className="project-thumb" size={24} />
        <span className="project-info">
          <span className="muted small">{t('Nästa projekt', 'Next project')}</span>
          <span className="card-title">{t(next.name)}</span>
        </span>
        <span className="go" aria-hidden="true"><Icon name="arrowRight" size={16} /></span>
      </Link>
    </nav>
  )
}
