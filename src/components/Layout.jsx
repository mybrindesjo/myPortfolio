import { useEffect, useState } from 'react'
import { Outlet, useMatch } from 'react-router'
import Sidebar, { PanelIcon } from './Sidebar.jsx'
import ModelMenu from './ModelMenu.jsx'
import ProjectPanel from '../pages/Project.jsx'
import { useSettings } from '../settings.jsx'
import { useChat } from '../chat.jsx'

// Appskal i stil med ett AI-gränssnitt: sidopanel + samtal + canvas
export default function Layout() {
  const { t, lang, theme, toggleLang, toggleTheme } = useSettings()
  const projectMatch = useMatch('/projekt/:slug')
  const { messages } = useChat()
  const [toast, setToast] = useState('')

  // Dela: kopiera en länk som startar samma fråga (#/?q=ämne)
  const share = async () => {
    const topicId = messages.find((m) => m.topic)?.topic.id
    const url = `${location.origin}${location.pathname}#/${topicId ? `?q=${topicId}` : ''}`
    try {
      await navigator.clipboard.writeText(url)
      setToast(t('Länken är kopierad', 'Link copied'))
    } catch {
      setToast(url)
    }
    setTimeout(() => setToast(''), 2500)
  }
  const [open, setOpen] = useState(false) // mobilmeny
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem('sidebar') === 'collapsed')

  useEffect(() => { localStorage.setItem('sidebar', collapsed ? 'collapsed' : 'open') }, [collapsed])

  // Stäng mobilmenyn med Esc
  useEffect(() => {
    if (!open) return
    const onKey = (e) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  const collapse = () => { setCollapsed(true); setTimeout(() => document.querySelector('.expand-toggle')?.focus(), 0) }
  const expand = () => { setCollapsed(false); setTimeout(() => document.querySelector('.sidebar .desktop-only')?.focus(), 0) }

  return (
    <div className={`app${open ? ' menu-open' : ''}${collapsed ? ' is-collapsed' : ''}${projectMatch ? ' has-canvas' : ''}`}>
      <a className="skip-link" href="#main" onClick={(e) => { e.preventDefault(); document.getElementById('main')?.focus() }}>
        {t('Hoppa till innehållet', 'Skip to content')}
      </a>

      <Sidebar open={open} onClose={() => setOpen(false)} onCollapse={collapse} />
      <div className="backdrop" aria-hidden="true" onClick={() => setOpen(false)} />

      <div className="app-main">
        <header className="topbar">
          <button className="icon-btn ghost menu-toggle" aria-expanded={open} aria-controls="sidebar" onClick={() => setOpen(true)}>
            <span className="sr-only">{t('Öppna meny', 'Open menu')}</span>
            <PanelIcon />
          </button>
          {collapsed && (
            <button className="icon-btn ghost expand-toggle" onClick={expand}>
              <span className="sr-only">{t('Visa sidopanelen', 'Show sidebar')}</span>
              <PanelIcon />
            </button>
          )}
          <ModelMenu />
          <div className="toggles">
            <button className="share-btn" onClick={share}>
              <ShareIcon /> <span className="share-label">{t('Dela', 'Share')}</span>
            </button>
            <button className="icon-btn ghost text" onClick={toggleLang} aria-label={t('Byt till engelska', 'Switch to Swedish')}>
              <span aria-hidden="true">{lang === 'sv' ? 'EN' : 'SV'}</span>
            </button>
            <button
              className="icon-btn ghost"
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

      {projectMatch && <ProjectPanel slug={projectMatch.params.slug} />}
      <div className={`toast${toast ? ' is-visible' : ''}`} role="status">{toast}</div>
    </div>
  )
}

const ShareIcon = () => (
  <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 3v13M7 8l5-5 5 5M5 14v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5" />
  </svg>
)
const MoonIcon = () => (
  <svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
    <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z" />
  </svg>
)
const SunIcon = () => (
  <svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
  </svg>
)
