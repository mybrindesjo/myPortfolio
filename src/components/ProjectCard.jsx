import { Link } from 'react-router'
import { img, useSettings } from '../settings.jsx'

export default function ProjectCard({ project, index = 0 }) {
  const { t } = useSettings()
  return (
    <Link to={`/projekt/${project.slug}`} className="project-card" style={{ '--card-color': project.color }}>
      <div className="project-cover">
        <span className="project-num" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
        <img src={img(project.logo)} alt="" loading="lazy" />
      </div>
      <div className="project-body">
        <p className="eyebrow">{t(project.type)}</p>
        <h3>{project.name}</h3>
        <p>{t(project.summary)}</p>
        <span className="arrow-link" aria-hidden="true">
          {t('Läs caset', 'Read the case')} <span className="arrow">→</span>
        </span>
      </div>
    </Link>
  )
}
