import { story } from '../../data/profile.ts'
import { useSettings } from '../../context/settings.tsx'

export default function Story() {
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
