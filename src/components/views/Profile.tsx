import { profile, stats, funFacts, saidAbout } from '../../data/profile.ts'
import { useSettings } from '../../context/settings.tsx'

export default function ProfileView() {
  const { t } = useSettings()
  return (
    <>
      <h3>{t('Snabbfakta', 'Quick facts')}</h3>
      <ul>
        <li><strong>{t('Roll:', 'Role:')}</strong> {t(profile.role)}</li>
        <li><strong>{t('Specialisering:', 'Specialisation:')}</strong> {t('Digital tillgänglighet (WCAG) och UX för AI', 'Digital accessibility (WCAG) and UX for AI')}</li>
        <li><strong>{t('Just nu:', 'Right now:')}</strong> {t('Jordbruksverkets AI-labb, Jönköping (hybrid)', 'Swedish Board of Agriculture AI lab, Jönköping (hybrid)')}</li>
        <li><strong>{t('Utbildning:', 'Education:')}</strong> {t('YH-examen UX/UI-designer med frontendkompetens, Chas Academy', 'Higher vocational degree, UX/UI designer with frontend skills, Chas Academy')}</li>
      </ul>
      <h3>{t('I siffror', 'In numbers')}</h3>
      <ul>
        {stats.map((s, i) => <li key={i}><strong>{t(s.value)}</strong> – {t(s.label)}</li>)}
      </ul>
      <h3>{t('Sagt om mig', 'Said about me')}</h3>
      {/* Ett samlat citat i flytande text, med svenska eller engelska citattecken (#221) */}
      <blockquote>
        <p>{t('”', '“')}{t(saidAbout)}”</p>
      </blockquote>
      <h3>{t('Fun fact', 'Fun fact')}</h3>
      <ul>
        {funFacts.map((f, i) => <li key={i}>{t(f)}</li>)}
      </ul>
    </>
  )
}
