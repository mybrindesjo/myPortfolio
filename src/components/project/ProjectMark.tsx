import Icon from '../ui/Icon.tsx'
import { img } from '../../context/settings.tsx'
import type { Project } from '../../types.ts'

// Projektets bild i listor och i projektet: logotyp på projektets färg, eller en neutral
// ikon i sidans egna färger för projekt utan egen logotyp (#125)
type Props = { project: Project; className?: string; size?: number; lazy?: boolean; alt?: string }

export default function ProjectMark({ project, className, size = 20, lazy = false, alt = '' }: Props) {
  if (!project.logo) {
    return (
      <span className={[className, 'is-icon'].filter(Boolean).join(' ')} aria-hidden="true">
        <Icon name={project.icon ?? 'folder'} size={size} />
      </span>
    )
  }
  return (
    <span className={className} style={{ background: project.color }} aria-hidden={alt ? undefined : 'true'}>
      <img src={img(project.logo)} alt={alt} loading={lazy ? 'lazy' : undefined} draggable={false} />
    </span>
  )
}
