import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import { img, useSettings } from '../settings.jsx'
import { useChat } from '../chat.jsx'
import { projects } from '../data/projects.js'
import { topics } from '../data/assistant.js'

export default function Sidebar({ open, onClose, onCollapse }) {
  const { t } = useSettings()
  const { messages, archive, ask, newChat, openChat, deleteChat, busy } = useChat()
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const [query, setQuery] = useState('')

  const q = query.trim().toLowerCase()
  const match = (text) => !q || text.toLowerCase().includes(q)
  const currentTitle = messages[0]?.question
  const chats = archive.filter((c) => match(c.title))
  const found = topics.filter((tp) => tp.id !== 'about-bot' && match(t(tp.question)))
  const foundProjects = projects.filter((p) => match(p.name))
  const showCurrent = currentTitle && match(currentTitle)
  const nothing = q && !showCurrent && !chats.length && !found.length && !foundProjects.length

  // Chatten visas även när ett projekt är öppet i canvasen
  const goHome = () => { if (pathname !== '/' && !pathname.startsWith('/projekt/')) navigate('/') }
  const focusInput = () => setTimeout(() => document.getElementById('ask-input')?.focus({ preventScroll: true }), 50)
  const done = () => { onClose(); focusInput() }

  const startNew = () => { newChat(); setQuery(''); if (pathname !== '/') navigate('/'); done() }
  const askTopic = (tp) => { goHome(); ask(t(tp.question), tp); done() }
  const open_ = (id) => { openChat(id); goHome(); done() }

  return (
    <aside id="sidebar" className={`sidebar${open ? ' is-open' : ''}`} aria-label={t('Sidopanel', 'Sidebar')}>
      <div className="sidebar-top">
        <button className="brand" onClick={startNew}>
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

      <button className="new-chat" onClick={startNew}>
        <EditIcon /> {t('Ny chatt', 'New chat')}
      </button>

      <div className="side-search">
        <label htmlFor="side-search" className="sr-only">{t('Sök i chattar', 'Search chats')}</label>
        <SearchIcon />
        <input
          id="side-search"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t('Sök i chattar', 'Search chats')}
          autoComplete="off"
        />
      </div>
      {nothing && <p className="side-empty" role="status">{t('Inga träffar', 'No results')}</p>}

      {(showCurrent || chats.length > 0) && (
        <nav aria-label={t('Chattar', 'Chats')}>
          <p className="sidebar-label">{t('Chattar', 'Chats')}</p>
          <ul className="side-list">
            {showCurrent && (
              <li>
                <button aria-current="true" onClick={() => { goHome(); done() }}>
                  <span className="label">{currentTitle}</span>
                </button>
              </li>
            )}
            {chats.map((c) => (
              <li key={c.id} className="chat-item">
                <button onClick={() => open_(c.id)} disabled={busy}>
                  <span className="label">{c.title}</span>
                </button>
                <button className="chat-delete" onClick={() => { deleteChat(c.id); document.getElementById('side-search')?.focus() }}>
                  <span className="sr-only">{t('Ta bort chatten', 'Delete chat')} {c.title}</span>
                  <span aria-hidden="true">✕</span>
                </button>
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
          <p className="profile-role">UX/UI · Frontend · WCAG</p>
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
const EditIcon = () => (
  <svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 20h9" /><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
  </svg>
)
const SearchIcon = () => (
  <svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" />
  </svg>
)
