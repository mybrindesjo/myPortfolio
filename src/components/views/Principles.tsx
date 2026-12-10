import { principles } from '../../data/profile.ts'
import { useSettings } from '../../context/settings.tsx'

export default function Principles() {
  const { t } = useSettings()
  return (
    <ol>
      {principles.map((p, i) => (
        <li key={i}><strong>{t(p.title)}.</strong> {t(p.text)}</li>
      ))}
    </ol>
  )
}
