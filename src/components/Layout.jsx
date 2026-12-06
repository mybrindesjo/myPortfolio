import { useEffect, useState } from 'react'
import { Outlet, useMatch } from 'react-router'
import Sidebar from './Sidebar.jsx'
import Icon from './Icon.jsx'
import XRay from './XRay.jsx'
import CommandPalette from './CommandPalette.jsx'
import Tour from './Tour.jsx'
import ProjectPanel from '../pages/Project.jsx'
import { useSettings } from '../settings.jsx'
import { useChat } from '../chat.jsx'
import { topicById } from '../data/assistant.js'

// Mac använder ⌘, övriga Ctrl. På Mac är Ctrl+K "radera till radslut" i textfält.
const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent)

// Appskal: sidopanel + samtal + canvas för projekt
export default function Layout() {
  const { t, xray, setXray } = useSettings()
  const projectMatch = useMatch('/projekt/:slug')
  const { messages } = useChat()
  const [toast, setToast] = useState('')
  const [open, setOpen] = useState(false) // mobilmeny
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

  // Stäng mobilmenyn med Esc
  useEffect(() => {
    if (!open) return
    const onKey = (e) => e.key === 'Escape' && !document.querySelector('dialog[open]') && setOpen(false)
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
    || t('Ny chatt', 'New chat')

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
          <button
            className="icon-btn palette-btn"
            onClick={() => setPalette(true)}
            aria-keyshortcuts={isMac ? 'Meta+K' : 'Control+K'}
            title={`${t('Sök och kommandon', 'Search and commands')} (${isMac ? '⌘ + K' : 'Ctrl + K'})`}
          >
            <span className="sr-only">{t('Sök och kommandon', 'Search and commands')}</span>
            <Icon name="search" />
          </button>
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
