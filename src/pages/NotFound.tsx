import { Link } from 'react-router'
import { useSettings } from '../context/settings.tsx'

export default function NotFound() {
  const { t } = useSettings()
  return (
    <section className="container not-found">
      <p className="eyebrow">404</p>
      <h1>{t('Sidan finns inte', 'Page not found')}</h1>
      <p className="lead">{t('Den här sidan har galopperat iväg.', 'This page has galloped away.')}</p>
      <Link className="btn btn-primary" to="/" draggable={false}>{t('Till startsidan', 'Back to start')}</Link>
    </section>
  )
}
