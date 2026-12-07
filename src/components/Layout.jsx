import { useEffect, useState } from 'react'
import { Outlet, useLocation, useMatch } from 'react-router'
import Sidebar from './Sidebar.jsx'
import Icon from './Icon.jsx'
import XRay from './XRay.jsx'
import CommandPalette from './CommandPalette.jsx'
import Tour from './Tour.jsx'
import ProjectPanel from './ProjectPanel.jsx'
import TabBar from './TabBar.jsx'
import { useSettings } from '../context/settings.jsx'
import { useChat } from '../context/chat.jsx'
import { topicById } from '../data/assistant.js'
import { copyText, focusComposer } from '../lib/dom.js'
import { useEscape } from '../hooks/useEscape.js'

// Mac använder ⌘, övriga Ctrl. På Mac är Ctrl+K "radera till radslut" i textfält.
const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent)

// Samma brytpunkt som i styles.css, där sidopanelen blir en meny som läggs över sidan
const narrowQuery = '(max-width: 900px)'
function useNarrow() {
  const [narrow, setNarrow] = useState(() => matchMedia(narrowQuery).matches)
  useEffect(() => {
    const mq = matchMedia(narrowQuery)
    const onChange = () => setNarrow(mq.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])
  return narrow
}

// Appskal: sidopanel + samtal + canvas för projekt
export default function Layout() {
  const { t, xray, setXray } = useSettings()
  const projectMatch = useMatch('/projekt/:slug')
  const { messages } = useChat()
  const [toast, setToast] = useState('')
  const [open, setOpen] = useState(false) // mobilmeny
  // Fliken Inställningar öppnar menyn med inställningarna framme; fokus går då tillbaka till fliken
  const [withSettings, setWithSettings] = useState(false)
  const openMenu = (settings = false) => { setWithSettings(settings); setOpen(true) }
  const narrow = useNarrow()
  // Öppen mobilmeny fungerar som ett modalt fönster: sidan bakom blir inert,
  // så att varken Tabb eller skärmläsare når det som ligger under menyn
  const modal = open && narrow
  const [palette, setPalette] = useState(false) // kommandopalett
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem('sidebar') === 'collapsed')

  useEffect(() => { localStorage.setItem('sidebar', collapsed ? 'collapsed' : 'open') }, [collapsed])

  // ⌘K / Ctrl+K öppnar och stänger kommandopaletten, var fokus än är
  useEffect(() => {
    const onKey = (e) => {
      const mod = isMac ? e.metaKey && !e.ctrlKey : e.ctrlKey && !e.metaKey
      if (mod && !e.altKey && !e.shiftKey && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        if (e.repeat) return
        setPalette((v) => !v)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  // Mobilmenyn stängs när sidan byts (t.ex. från kommandopaletten) och när fönstret blir brett,
  // så att den inte ligger kvar öppen och tar fokus nästa gång fönstret blir smalt
  const { pathname } = useLocation()
  const [seen, setSeen] = useState({ pathname, narrow })
  if (seen.pathname !== pathname || seen.narrow !== narrow) {
    setSeen({ pathname, narrow })
    if (seen.pathname !== pathname || !narrow) setOpen(false)
  }

  // Fokus in i menyn när den öppnas (knappen som öppnade den blir inert).
  // Med inställningarna framme flyttar ProfileMenu fokus till första valet i stället.
  useEffect(() => {
    if (modal && !withSettings) document.querySelector('#sidebar .mobile-only')?.focus()
  }, [modal, withSettings])

  // Stäng menyn och lämna fokus på knappen som öppnade den
  const closeMenu = () => {
    setOpen(false)
    const opener = withSettings ? '.tabbar .tab-settings' : '.menu-toggle'
    setTimeout(() => document.querySelector(opener)?.focus(), 0)
  }

  // Stäng mobilmenyn med Esc
  useEscape(closeMenu, open)

  // Dela: kopiera en länk som startar samma fråga (#/?q=ämne)
  const share = async () => {
    const topicId = messages.find((m) => topicById[m.topic?.id])?.topic.id
    const url = `${location.origin}${location.pathname}#/${topicId ? `?q=${topicId}` : ''}`
    setToast(await copyText(url) ? t('Länken är kopierad', 'Link copied') : url)
    setTimeout(() => setToast(''), 2500)
  }

  // Chattens namn – samma som i sidopanelens lista
  const chatTitle = messages[0]?.question || messages[0]?.files?.[0]?.name
    || t('Ny chatt', 'New chat')

  const collapse = () => { setCollapsed(true); setTimeout(() => document.querySelector('.expand-toggle')?.focus(), 0) }
  const expand = () => { setCollapsed(false); setTimeout(() => document.querySelector('.sidebar .desktop-only')?.focus(), 0) }

  return (
    <div className={`app${open ? ' menu-open' : ''}${collapsed ? ' is-collapsed' : ''}${projectMatch ? ' has-canvas' : ''}`}>
      <a className="skip-link" href="#main" inert={modal} onClick={(e) => { e.preventDefault(); focusComposer(null, { scroll: true }) }}>
        {t('Hoppa till skrivfältet', 'Skip to message field')}
      </a>

      <Sidebar open={open} settings={open && withSettings} onClose={() => setOpen(false)} onDismiss={closeMenu} onCollapse={collapse} />
      <div className="backdrop" aria-hidden="true" onClick={closeMenu} />

      <div className="app-main" inert={modal}>
        <header className="topbar">
          <button className="icon-btn menu-toggle" data-tour="menu" aria-expanded={open} aria-controls="sidebar" onClick={() => openMenu()}>
            <span className="sr-only">{t('Öppna meny', 'Open menu')}</span>
            <Icon name="panel" />
          </button>
          {collapsed && (
            <button className="icon-btn expand-toggle" data-tour="expand" onClick={expand} title={t('Visa sidopanelen', 'Show sidebar')}>
              <span className="sr-only">{t('Visa sidopanelen', 'Show sidebar')}</span>
              <Icon name="panel" />
            </button>
          )}
          <p className="chat-title" title={chatTitle}>{chatTitle}</p>
          <button
            className="icon-btn palette-btn"
            onClick={() => setPalette(true)}
            aria-keyshortcuts={isMac ? 'Meta+K' : 'Control+K'}
            title={`${t('Sök och kommandon', 'Search and commands')} (${isMac ? '⌘ + K' : 'Ctrl + K'})`}
          >
            <span className="sr-only">{t('Sök och kommandon', 'Search and commands')}</span>
            <Icon name="search" />
          </button>
          <button className="share-btn xray-btn" data-tour="xray" aria-pressed={xray} onClick={() => setXray(!xray)} title={t('Visa hur sidan är byggd', 'Show how the page is built')}>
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
        <TabBar onSettings={() => openMenu(true)} settingsOpen={open && withSettings} />
      </div>

      {/* Projektpanelen täcker hela bredden på mobil, även menyknappen, så menyn kan inte ligga över den */}
      {projectMatch && <ProjectPanel slug={projectMatch.params.slug} />}
      {xray && <XRay />}
      <Tour collapsed={collapsed} />
      <CommandPalette
        open={palette}
        onClose={() => setPalette(false)}
        sidebar={{ collapsed, toggle: collapsed ? expand : collapse }}
      />
      <div className={`toast${toast ? ' is-visible' : ''}`} role="status">{toast}</div>
    </div>
  )
}
