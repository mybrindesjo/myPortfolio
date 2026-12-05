import { useSettings } from '../settings.jsx'
import { socials } from '../data/profile.js'

export default function Footer() {
  const { t } = useSettings()
  return (
    <footer className="site-footer">
      <div className="container footer-inner">
        <p>© {new Date().getFullYear()} My Brindesjö</p>
        <ul className="footer-links">
          {socials.map((s) => (
            <li key={s.href}>
              <a href={s.href} target={s.href.startsWith('http') ? '_blank' : undefined} rel="noreferrer">
                {t(s.name, s.nameEn ?? s.name)}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </footer>
  )
}
