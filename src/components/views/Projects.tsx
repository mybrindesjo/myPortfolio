import { Link, useLocation } from 'react-router'
import Icon from '../ui/Icon.tsx'
import ProjectMark from '../project/ProjectMark.tsx'
import { projects } from '../../data/projects.ts'
import { useSettings } from '../../context/settings.tsx'
import type { Project } from '../../types.ts'

// Projekten som "bilagor" som öppnas i canvasen. De tidiga skolprojekten ligger hopfällda
// under Tidigare projekt, så att det starkaste arbetet syns först (#170)
export default function Projects() {
  const { t } = useSettings()
  // Från översikten stängs projektet tillbaka dit (#168)
  const state = useLocation().pathname === '/oversikt' ? { from: '/oversikt', in: '.attachments' } : undefined
  const list = (items: Project[]) => (
    <ul className="attachments">
      {items.map((p) => (
        <li key={p.slug}>
          <Link to={`/projekt/${p.slug}`} state={state} className="card attachment" draggable={false}>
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
  return (
    <>
      {list(projects.filter((p) => !p.earlier))}
      <details className="earlier">
        <summary>{t('Tidigare projekt', 'Earlier projects')}<Icon name="chevron" size={14} /></summary>
        {list(projects.filter((p) => p.earlier))}
      </details>
    </>
  )
}
