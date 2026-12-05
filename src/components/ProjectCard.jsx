import { Link } from 'react-router'
import { img, useSettings } from '../settings.jsx'

export default function ProjectCard({ project }) {
  const { t } = useSettings()
  return (
    <Link to={`/projekt/${project.slug}`} className="project-card">
      <div className="project-cover" style={{ background: project.color }}>
        <img src={img(project.logo)} alt="" loading="lazy" />
      </div>
      <div className="project-body">
        <p className="eyebrow">{t(project.type)}</p>
        <h3>{project.name}</h3>
        <p>{t(project.summary)}</p>
        <span className="arrow-link" aria-hidden="true">{t('Läs mer', 'Read more')} →</span>
      </div>
    </Link>
  )
}
