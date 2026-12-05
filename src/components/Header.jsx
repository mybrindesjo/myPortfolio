import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { useSettings } from '../settings.jsx'

const sections = [
  { id: 'fraga', sv: 'Fråga My', en: 'Ask My' },
  { id: 'case', sv: 'Case', en: 'Case' },
  { id: 'projekt', sv: 'Projekt', en: 'Projects' },
  { id: 'om-mig', sv: 'Om mig', en: 'About' },
  { id: 'erfarenhet', sv: 'Erfarenhet', en: 'Experience' },
  { id: 'kontakt', sv: 'Kontakt', en: 'Contact' },
]

export default function Header() {
  const { t, lang, theme, toggleLang, toggleTheme } = useSettings()
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header className={`site-header${scrolled ? ' is-scrolled' : ''}`}>
      <div className="header-inner">
        <Link to="/" className="brand" onClick={() => setOpen(false)}>
          <span className="brand-mark" aria-hidden="true">my<i>.</i></span>
          <span className="brand-name">My Brindesjö</span>
        </Link>

        <button
          className="menu-btn"
          aria-expanded={open}
          aria-controls="site-nav"
          onClick={() => setOpen((v) => !v)}
        >
          <span className="sr-only">{t('Meny', 'Menu')}</span>
          <span className="menu-icon" aria-hidden="true" />
        </button>

        <nav id="site-nav" className={`site-nav${open ? ' is-open' : ''}`} aria-label={t('Huvudmeny', 'Main menu')}>
          <ul>
            {sections.map((s) => (
              <li key={s.id}>
                <Link to="/" state={{ section: s.id, at: Date.now() }} onClick={() => setOpen(false)}>
                  {t(s.sv, s.en)}
                </Link>
              </li>
            ))}
          </ul>
          <div className="toggles">
            <button className="pill-btn" onClick={toggleLang} aria-label={t('Byt till engelska', 'Switch to Swedish')}>
              <span aria-hidden="true">{lang === 'sv' ? 'EN' : 'SV'}</span>
            </button>
            <button
              className="pill-btn icon-btn"
              onClick={toggleTheme}
              aria-label={theme === 'light' ? t('Mörkt läge', 'Dark mode') : t('Ljust läge', 'Light mode')}
            >
              {theme === 'light' ? <MoonIcon /> : <SunIcon />}
            </button>
          </div>
        </nav>
      </div>
    </header>
  )
}

const MoonIcon = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
    <path fill="currentColor" d="M21 14.5A8.5 8.5 0 0 1 9.5 3a8.5 8.5 0 1 0 11.5 11.5Z" />
  </svg>
)
const SunIcon = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <circle cx="12" cy="12" r="4.5" fill="currentColor" stroke="none" />
    <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
  </svg>
)
