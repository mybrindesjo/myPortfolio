import Icon from './Icon.jsx'
import { img } from '../context/settings.jsx'

// Projektets bild i listor och i projektet: logotyp på projektets färg, eller en neutral
// ikon i sidans egna färger för projekt utan egen logotyp (#125)
export default function ProjectMark({ project, className, size = 20, lazy = false, alt = '' }) {
  if (!project.logo) {
    return (
      <span className={[className, 'is-icon'].filter(Boolean).join(' ')} aria-hidden="true">
        <Icon name={project.icon} size={size} />
      </span>
    )
  }
  return (
    <span className={className} style={{ background: project.color }} aria-hidden={alt ? undefined : 'true'}>
      <img src={img(project.logo)} alt={alt} loading={lazy ? 'lazy' : undefined} draggable={false} />
    </span>
  )
}
