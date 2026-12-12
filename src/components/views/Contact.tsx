import { socials } from '../../data/profile.ts'
import { useSettings } from '../../context/settings.tsx'
import CvLink from '../ui/CvLink.tsx'

// Kontaktuppgifterna som tabell, med samma mönster som övriga tabeller (Table.tsx).
export default function Contact() {
  const { t } = useSettings()
  return (
    <div className="table-wrap" tabIndex={0} role="region" aria-label={t('Kontaktuppgifter', 'Contact details')}>
      <table>
        <thead>
          <tr>
            <th scope="col">{t('Kanal', 'Channel')}</th>
            <th scope="col">{t('Adress', 'Address')}</th>
          </tr>
        </thead>
        <tbody>
          {socials.map((s) => (
            <tr key={s.href}>
              <th scope="row">{t(s.name, s.nameEn ?? s.name)}</th>
              <td>
                <a href={s.href} target={s.href.startsWith('http') ? '_blank' : undefined} rel="noreferrer">
                  {s.href.replace('mailto:', '').replace('https://www.', '').replace('https://', '').replace(/\/$/, '')}
                </a>
              </td>
            </tr>
          ))}
          <tr className="no-print">
            <th scope="row">CV</th>
            <td><CvLink /></td>
          </tr>
        </tbody>
      </table>
    </div>
  )
}
