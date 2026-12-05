import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import { img, useSettings } from '../settings.jsx'
import { useChat } from '../chat.jsx'
import { projects } from '../data/projects.js'
import { topics } from '../data/assistant.js'

export default function Sidebar({ open, onClose, onCollapse }) {
  const { t } = useSettings()
  const { messages, ask, reset, busy } = useChat()
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const q = query.trim().toLowerCase()
  const match = (text) => !q || text.toLowerCase().includes(q)
  const history = messages.filter((m) => match(m.question))
  const found = topics.filter((tp) => tp.id !== 'about-bot' && match(t(tp.question)))
  const foundProjects = projects.filter((p) => match(p.name))
  const nothing = q && !history.length && !found.length && !foundProjects.length

  // Chatten visas även när ett projekt är öppet i canvasen
  const goHome = () => { if (pathname !== '/' && !pathname.startsWith('/projekt/')) navigate('/') }
  const focusInput = () => setTimeout(() => document.getElementById('ask-input')?.focus({ preventScroll: true }), 50)

  const newChat = () => { reset(); goHome(); onClose(); focusInput() }
  const askTopic = (tp) => { goHome(); ask(t(tp.question), tp); onClose(); focusInput() }
  const jumpTo = (id) => {
    goHome(); onClose()
    setTimeout(() => document.getElementById(`fraga-${id}`)?.scrollIntoView({ behavior: 'smooth' }), 60)
  }

  return (
    <aside id="sidebar" className={`sidebar${open ? ' is-open' : ''}`} aria-label={t('Sidopanel', 'Sidebar')}>
      <div className="sidebar-top">
        <button className="brand" onClick={newChat}>
          <span className="brand-mark" aria-hidden="true">my<i>.</i></span>
          <span className="brand-name">My Brindesjö</span>
        </button>
        <button className="icon-btn ghost desktop-only" onClick={onCollapse}>
          <span className="sr-only">{t('Dölj sidopanelen', 'Hide sidebar')}</span>
          <PanelIcon />
        </button>
        <button className="icon-btn ghost mobile-only" onClick={onClose}>
          <span className="sr-only">{t('Stäng meny', 'Close menu')}</span>
          <span aria-hidden="true">✕</span>
        </button>
      </div>

      <button className="new-chat" onClick={newChat}>
        <PlusIcon /> {t('Ny chatt', 'New chat')}
      </button>

      <div className="side-search">
        <label htmlFor="side-search" className="sr-only">{t('Sök', 'Search')}</label>
        <SearchIcon />
        <input
          id="side-search"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t('Sök', 'Search')}
          autoComplete="off"
        />
      </div>
      {nothing && <p className="side-empty" role="status">{t('Inga träffar', 'No results')}</p>}

      {history.length > 0 && (
        <nav aria-label={t('Historik', 'History')}>
          <p className="sidebar-label">{t('Den här chatten', 'This chat')}</p>
          <ul className="side-list">
            {history.map((m) => (
              <li key={m.id}>
                <button onClick={() => jumpTo(m.id)}><span className="label">{m.question}</span></button>
              </li>
            ))}
          </ul>
        </nav>
      )}

      {found.length > 0 && (
      <nav aria-label={t('Utforska', 'Explore')}>
        <p className="sidebar-label">{t('Utforska', 'Explore')}</p>
        <ul className="side-list">
          {found.map((tp) => (
            <li key={tp.id}>
              <button onClick={() => askTopic(tp)} disabled={busy}>
                <span className="side-icon" aria-hidden="true">{tp.icon}</span>
                <span className="label">{t(tp.question)}</span>
              </button>
            </li>
          ))}
        </ul>
      </nav>

      )}

      {foundProjects.length > 0 && (
      <nav aria-label={t('Projekt', 'Projects')}>
        <p className="sidebar-label">{t('Projekt', 'Projects')}</p>
        <ul className="side-list">
          {foundProjects.map((p) => (
            <li key={p.slug}>
              <Link to={`/projekt/${p.slug}`} onClick={onClose} aria-current={pathname === `/projekt/${p.slug}` ? 'page' : undefined}>
                <span className="side-thumb" style={{ background: p.color }} aria-hidden="true">
                  <img src={img(p.logo)} alt="" />
                </span>
                <span className="label">{p.name}</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      )}

      <div className="sidebar-bottom">
        <img src={img('Me/profilePicture.webp')} alt="" width="32" height="32" />
        <div>
          <p className="profile-name">My Brindesjö</p>
          <p className="profile-role">UX/UI · Frontend</p>
        </div>
      </div>
    </aside>
  )
}

export const PanelIcon = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8">
    <rect x="3" y="4" width="18" height="16" rx="3" /><path d="M9 4v16" />
  </svg>
)
const SearchIcon = () => (
  <svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" />
  </svg>
)
const PlusIcon = () => (
  <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <path d="M12 5v14M5 12h14" />
  </svg>
)
