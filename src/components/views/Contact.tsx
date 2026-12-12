import { socials } from '../../data/profile.ts'
import { useSettings } from '../../context/settings.tsx'
import CvLink from '../ui/CvLink.tsx'

export default function Contact() {
  const { t } = useSettings()
  return (
    <ul>
      {socials.map((s) => (
        <li key={s.href}>
          <strong>{t(s.name, s.nameEn ?? s.name)}:</strong>{' '}
          <a href={s.href} target={s.href.startsWith('http') ? '_blank' : undefined} rel="noreferrer">
            {s.href.replace('mailto:', '').replace('https://www.', '').replace('https://', '').replace(/\/$/, '')}
          </a>
        </li>
      ))}
      <li className="no-print"><strong>CV:</strong> <CvLink /></li>
    </ul>
  )
}
