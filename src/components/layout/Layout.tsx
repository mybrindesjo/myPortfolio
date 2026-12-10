import { useEffect, useState } from 'react'
import { Outlet, useLocation, useMatch } from 'react-router'
import Sidebar from './Sidebar.tsx'
import Icon from '../ui/Icon.tsx'
import XRay from '../../features/xray/XRay.tsx'
import CommandPalette from '../../features/command-palette/CommandPalette.tsx'
import Tour from '../../features/tour/Tour.tsx'
import ProjectPanel from '../project/ProjectPanel.tsx'
import TabBar from './TabBar.tsx'
import Tooltip from '../ui/Tooltip.tsx'
import { useSettings } from '../../context/settings.tsx'
import { useChat } from '../../context/chat.tsx'
import { topicById } from '../../data/assistant.ts'
import { copyText, focusComposer, focusHeading } from '../../lib/dom.ts'
import { useEscape } from '../../hooks/useEscape.ts'
import { useHideOnScroll } from '../../hooks/useHideOnScroll.ts'

// Mac använder ⌘, övriga Ctrl. På Mac är Ctrl+K "radera till radslut" i textfält.
const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent)

// Samma brytpunkt som i src/styles/responsive.css, där sidopanelen blir en meny som läggs över sidan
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
  const { t, xray, setXray, tour } = useSettings()
  const projectMatch = useMatch('/projekt/:slug')
  const { messages } = useChat()
  const [toast, setToast] = useState('')
  const [open, setOpen] = useState(false) // mobilmeny
  const narrow = useNarrow()
  // Öppen mobilmeny fungerar som ett modalt fönster: sidan bakom blir inert,
  // så att varken Tabb eller skärmläsare når det som ligger under menyn
  const modal = open && narrow
  const [palette, setPalette] = useState(false) // kommandopalett
  // Raderna döljs vid scroll nedåt, aldrig när menyn, paletten eller den guidade turen är öppen (#115)
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem('sidebar') === 'collapsed')

  useEffect(() => { localStorage.setItem('sidebar', collapsed ? 'collapsed' : 'open') }, [collapsed])

  // ⌘K / Ctrl+K öppnar och stänger kommandopaletten, var fokus än är
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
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

  // Fokus in i menyn när den öppnas (knappen som öppnade den blir inert)
  useEffect(() => {
    if (modal) document.querySelector<HTMLElement>('#sidebar .mobile-only')?.focus()
  }, [modal])

  // Stäng menyn och lämna fokus på knappen som öppnade den
  const closeMenu = () => {
    setOpen(false)
    setTimeout(() => document.querySelector<HTMLElement>('.menu-toggle')?.focus(), 0)
  }

  // Stäng mobilmenyn med Esc
  useEscape(closeMenu, open)

  // Dela: kopiera en länk som startar samma fråga (#/?q=ämne)
  const share = async () => {
    const topicId = messages.find((m) => m.topic?.id && topicById[m.topic.id])?.topic?.id
    const url = `${location.origin}${location.pathname}#/${topicId ? `?q=${topicId}` : ''}`
    setToast(await copyText(url) ? t('Länken är kopierad', 'Link copied') : url)
    setTimeout(() => setToast(''), 2500)
  }

  // Toppradens titel följer sidan (#109): "Agenter" på sidan Agenter, annars chattens namn
  // (samma som i sidopanelens lista). Dela och klassen has-messages gäller bara där chatten visas.
  const agentsPage = pathname === '/agenter'
  const overviewPage = pathname === '/oversikt' // Översikt för rekryterare (#168)
  const notFound = !agentsPage && !overviewPage && pathname !== '/' && !projectMatch
  const pageTitle = agentsPage ? t('Agenter', 'Agents') : overviewPage ? t('Översikt', 'Overview')
    : notFound ? t('Sidan finns inte', 'Page not found') : null
  const chatShown = messages.length > 0 && !pageTitle
  // Startsidan är en enda skärm med toppraden och flikraden: dölj dem aldrig där, annars blir
  // det tomma band upptill och nedtill (#132)
  const startPage = pathname === '/' && messages.length === 0
  useHideOnScroll(open || palette || tour || startPage)
  const question = messages[0]?.question || messages[0]?.files?.[0]?.name
  const chatTitle = pageTitle || question || t('Ny chatt', 'New chat')

  // Fliktiteln följer också sidan och samtalet
  useEffect(() => {
    const short = (s: string) => (s.length > 50 ? `${s.slice(0, 50)}…` : s)
    document.title = pageTitle ? `${pageTitle} – My Brindesjö`
      : question ? `${short(question)} – My Brindesjö`
        : t('My Brindesjö – UX/UI-designer & frontendutvecklare', 'My Brindesjö – UX/UI designer & frontend developer')
  }, [pageTitle, question, t])

  const collapse = () => { setCollapsed(true); setTimeout(() => document.querySelector<HTMLElement>('.expand-toggle')?.focus(), 0) }
  const expand = () => { setCollapsed(false); setTimeout(() => document.querySelector<HTMLElement>('.sidebar .desktop-only')?.focus(), 0) }

  return (
    <div className={`app${open ? ' menu-open' : ''}${collapsed ? ' is-collapsed' : ''}${projectMatch ? ' has-canvas' : ''}${chatShown ? ' has-messages' : ''}${overviewPage ? ' is-overview' : ''}`}>
      {/* Sidor utan skrivfält (Agenter, Översikt, 404) hoppar till rubriken i stället (#168) */}
      <a className="skip-link" href="#main" inert={modal} onClick={(e) => { e.preventDefault(); if (pageTitle) focusHeading(); else focusComposer(null, { scroll: true }) }}>
        {pageTitle ? t('Hoppa till innehållet', 'Skip to content') : t('Hoppa till skrivfältet', 'Skip to message field')}
      </a>

      <Sidebar open={open} onClose={() => setOpen(false)} onDismiss={closeMenu} onCollapse={collapse} />
      <div className="backdrop" aria-hidden="true" onClick={closeMenu} />

      <div className="app-main" inert={modal}>
        <header className="topbar">
          <button className="icon-btn menu-toggle" data-tour="menu" aria-expanded={open} aria-controls="sidebar" onClick={() => setOpen(true)} data-tip={t('Öppna meny', 'Open menu')}>
            <span className="sr-only">{t('Öppna meny', 'Open menu')}</span>
            <Icon name="panel" />
          </button>
          {collapsed && (
            <button className="icon-btn expand-toggle" data-tour="expand" onClick={expand} data-tip={t('Visa sidopanelen', 'Show sidebar')}>
              <span className="sr-only">{t('Visa sidopanelen', 'Show sidebar')}</span>
              <Icon name="panel" />
            </button>
          )}
          <p className="chat-title" title={chatTitle}>{chatTitle}</p>
          <button
            className="icon-btn palette-btn"
            onClick={() => setPalette(true)}
            aria-keyshortcuts={isMac ? 'Meta+K' : 'Control+K'}
            data-tip={`${t('Sök och kommandon', 'Search and commands')} (${isMac ? '⌘ + K' : 'Ctrl + K'})`}
          >
            <span className="sr-only">{t('Sök och kommandon', 'Search and commands')}</span>
            <Icon name="search" />
          </button>
          <button className="btn share-btn xray-btn" data-tour="xray" aria-pressed={xray} onClick={() => setXray(!xray)} aria-describedby="xray-desc" data-tip={t('Röntgen – visa hur sidan är byggd', 'X-ray – show how the page is built')} data-tip-extra={t('Visa hur sidan är byggd', 'Show how the page is built')}>
            <Icon name="scan" size={16} /> <span className="share-label tip-label">{t('Röntgen', 'X-ray')}</span>
            <span id="xray-desc" hidden>{t('Visa hur sidan är byggd', 'Show how the page is built')}</span>
          </button>
          {chatShown && (
            <button className="btn share-btn" onClick={share} data-tip={t('Dela', 'Share')}>
              <Icon name="share" size={16} /> <span className="share-label tip-label">{t('Dela', 'Share')}</span>
            </button>
          )}
        </header>

        <main id="main" tabIndex={-1}>
          <Outlet />
        </main>
        <TabBar />
      </div>

      {/* Projektpanelen täcker hela bredden på mobil, även menyknappen, så menyn kan inte ligga över den */}
      {projectMatch?.params.slug && <ProjectPanel slug={projectMatch.params.slug} />}
      {xray && <XRay inert={modal} />}
      <Tour collapsed={collapsed} />
      <Tooltip />
      <CommandPalette
        open={palette}
        onClose={() => setPalette(false)}
        sidebar={{ collapsed, toggle: collapsed ? expand : collapse }}
      />
      <div className={`toast${toast ? ' is-visible' : ''}`} role="status">{toast}</div>
    </div>
  )
}
