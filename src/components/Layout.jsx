import { useEffect, useState } from 'react'
import { Outlet, useLocation } from 'react-router'
import Sidebar from './Sidebar.jsx'
import { useSettings } from '../settings.jsx'

// Appskal som ett AI-chattgränssnitt: sidopanel med "konversationer" + huvudyta
export default function Layout() {
  const { pathname, state } = useLocation()
  const { t, lang, theme, toggleLang, toggleTheme } = useSettings()
  const [open, setOpen] = useState(false)

  // Ny sida: scrolla till toppen, eller till sektionen som länken pekar på
  useEffect(() => {
    setOpen(false)
    const id = state?.section
    if (id) {
      requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' }))
    } else {
      window.scrollTo(0, 0)
    }
  }, [pathname, state])

  // Stäng menyn med Esc
  useEffect(() => {
    if (!open) return
    const onKey = (e) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  return (
    <div className={`app${open ? ' menu-open' : ''}`}>
      <a className="skip-link" href="#main" onClick={(e) => { e.preventDefault(); document.getElementById('main')?.focus() }}>
        {t('Hoppa till innehållet', 'Skip to content')}
      </a>

      <Sidebar open={open} onClose={() => setOpen(false)} />
      <button className="backdrop" aria-hidden="true" tabIndex={-1} onClick={() => setOpen(false)} />

      <div className="app-main">
        <header className="topbar">
          <button className="menu-btn" aria-expanded={open} aria-controls="sidebar" onClick={() => setOpen((v) => !v)}>
            <span className="sr-only">{t('Konversationer', 'Conversations')}</span>
            <span className="menu-icon" aria-hidden="true" />
          </button>
          <p className="model">
            <span className="model-name">My-assistenten</span>
            <span className="model-tag">UX/UI · Frontend · WCAG</span>
          </p>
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
        </header>

        <main id="main" tabIndex={-1}>
          <Outlet />
        </main>
      </div>
    </div>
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
