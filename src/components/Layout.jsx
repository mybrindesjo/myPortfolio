import { useEffect, useState } from 'react'
import { Outlet, useMatch } from 'react-router'
import Sidebar from './Sidebar.jsx'
import Icon from './Icon.jsx'
import XRay from './XRay.jsx'
import ProjectPanel from '../pages/Project.jsx'
import { useSettings } from '../settings.jsx'
import { useChat } from '../chat.jsx'
import { topicById } from '../data/assistant.js'

// Appskal: sidopanel + samtal + canvas för projekt
export default function Layout() {
  const { t, xray, setXray } = useSettings()
  const projectMatch = useMatch('/projekt/:slug')
  const { messages, incognito } = useChat()
  const [toast, setToast] = useState('')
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

  // Dela: kopiera en länk som startar samma fråga (#/?q=ämne)
  const share = async () => {
    const topicId = messages.find((m) => topicById[m.topic?.id])?.topic.id
    const url = `${location.origin}${location.pathname}#/${topicId ? `?q=${topicId}` : ''}`
    try {
      await navigator.clipboard.writeText(url)
      setToast(t('Länken är kopierad', 'Link copied'))
    } catch {
      setToast(url)
    }
    setTimeout(() => setToast(''), 2500)
  }

  // Chattens namn – samma som i sidopanelens lista
  const chatTitle = messages[0]?.question || messages[0]?.files?.[0]?.name
    || (incognito ? t('Inkognito chatt', 'Incognito chat') : t('Ny chatt', 'New chat'))

  const collapse = () => { setCollapsed(true); setTimeout(() => document.querySelector('.expand-toggle')?.focus(), 0) }
  const expand = () => { setCollapsed(false); setTimeout(() => document.querySelector('.sidebar .desktop-only')?.focus(), 0) }

  return (
    <div className={`app${open ? ' menu-open' : ''}${collapsed ? ' is-collapsed' : ''}${projectMatch ? ' has-canvas' : ''}`}>
      <a className="skip-link" href="#main" onClick={(e) => { e.preventDefault(); document.getElementById('ask-input')?.focus() }}>
        {t('Hoppa till skrivfältet', 'Skip to message field')}
      </a>

      <Sidebar open={open} onClose={() => setOpen(false)} onCollapse={collapse} />
      <div className="backdrop" aria-hidden="true" onClick={() => setOpen(false)} />

      <div className="app-main">
        <header className="topbar">
          <button className="icon-btn menu-toggle" aria-expanded={open} aria-controls="sidebar" onClick={() => setOpen(true)}>
            <span className="sr-only">{t('Öppna meny', 'Open menu')}</span>
            <Icon name="panel" />
          </button>
          {collapsed && (
            <button className="icon-btn expand-toggle" onClick={expand} title={t('Visa sidopanelen', 'Show sidebar')}>
              <span className="sr-only">{t('Visa sidopanelen', 'Show sidebar')}</span>
              <Icon name="panel" />
            </button>
          )}
          <p className="chat-title" title={chatTitle}>{chatTitle}</p>
          <button className="share-btn xray-btn" aria-pressed={xray} onClick={() => setXray(!xray)} title={t('Visa hur sidan är byggd', 'Show how the page is built')}>
            <Icon name="scan" size={16} /> <span className="share-label">{t('Röntgen', 'X-ray')}</span>
          </button>
          {messages.length > 0 && (
            <button className="share-btn" onClick={share}>
              <Icon name="share" size={16} /> <span className="share-label">{t('Dela', 'Share')}</span>
            </button>
          )}
        </header>

        <main id="main" tabIndex={-1}>
          <Outlet />
        </main>
      </div>

      {projectMatch && <ProjectPanel slug={projectMatch.params.slug} />}
      {xray && <XRay />}
      <div className={`toast${toast ? ' is-visible' : ''}`} role="status">{toast}</div>
    </div>
  )
}
