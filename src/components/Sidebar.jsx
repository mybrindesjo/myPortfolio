import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import { img, useSettings } from '../settings.jsx'
import { useChat } from '../chat.jsx'
import { projects } from '../data/projects.js'
import { topics } from '../data/assistant.js'
import Icon from './Icon.jsx'
import { DuoDialogIcon } from './Logo.jsx'

// Grupp för ett datum: Idag, Igår, Senaste 7 dagarna, Äldre
const DAY = 86400000
function groupOf(at) {
  const start = new Date().setHours(0, 0, 0, 0)
  if (at >= start) return 'today'
  if (at >= start - DAY) return 'yesterday'
  if (at >= start - 7 * DAY) return 'week'
  return 'older'
}
const groupNames = {
  today: { sv: 'Idag', en: 'Today' },
  yesterday: { sv: 'Igår', en: 'Yesterday' },
  week: { sv: 'Senaste 7 dagarna', en: 'Previous 7 days' },
  older: { sv: 'Äldre', en: 'Older' },
}

export default function Sidebar({ open, onClose, onCollapse }) {
  const { t } = useSettings()
  const { messages, archive, ask, newChat, openChat, deleteChat, busy } = useChat()
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const [query, setQuery] = useState('')

  const q = query.trim().toLowerCase()
  const match = (text) => !q || text.toLowerCase().includes(q)

  // Aktuellt samtal först, sedan historiken – grupperat per datum
  const current = messages.length
    ? { id: 'current', title: messages[0].question || messages[0].files?.[0]?.name, at: messages[messages.length - 1].at }
    : null
  const chats = [current, ...archive].filter((c) => c && match(c.title))
  const groups = Object.keys(groupNames)
    .map((g) => ({ g, items: chats.filter((c) => groupOf(c.at) === g) }))
    .filter((x) => x.items.length)
  const found = topics.filter((tp) => tp.id !== 'about-bot' && match(t(tp.question)))
  const foundProjects = projects.filter((p) => match(p.name))
  const nothing = q && !chats.length && !found.length && !foundProjects.length

  // Chatten visas även när ett projekt är öppet i canvasen
  const goHome = () => { if (pathname !== '/' && !pathname.startsWith('/projekt/')) navigate('/') }
  const focusInput = () => setTimeout(() => document.getElementById('ask-input')?.focus({ preventScroll: true }), 50)
  const done = () => { onClose(); focusInput() }

  const startNew = () => { newChat(); setQuery(''); if (pathname !== '/') navigate('/'); done() }
  const askTopic = (tp) => { goHome(); ask(t(tp.question), tp); done() }
  const select = (c) => { if (c.id !== 'current') openChat(c.id); goHome(); done() }

  return (
    <aside id="sidebar" className={`sidebar${open ? ' is-open' : ''}`} aria-label={t('Sidopanel', 'Sidebar')}>
      <div className="sidebar-top">
        <button className="brand" onClick={startNew}>
          <span className="logo-duo">
            <DuoDialogIcon />
            <span>
              <strong>MY<i>/</i>AI</strong>{' '}
              <small>My Brindesjö</small>
            </span>
          </span>
          <span className="sr-only"> – {t('ny chatt', 'new chat')}</span>
        </button>
        <button className="icon-btn desktop-only" onClick={onCollapse} title={t('Dölj sidopanelen', 'Hide sidebar')}>
          <span className="sr-only">{t('Dölj sidopanelen', 'Hide sidebar')}</span>
          <Icon name="panel" />
        </button>
        <button className="icon-btn mobile-only" onClick={onClose}>
          <span className="sr-only">{t('Stäng meny', 'Close menu')}</span>
          <Icon name="close" />
        </button>
      </div>

      <button className="side-action" onClick={startNew}>
        <Icon name="edit" /> {t('Ny chatt', 'New chat')}
      </button>
      <Link to="/agenter" className="side-action" onClick={onClose} aria-current={pathname === '/agenter' ? 'page' : undefined}>
        <Icon name="users" /> {t('Agenter', 'Agents')}
      </Link>
      <div className="side-search">
        <label htmlFor="side-search" className="sr-only">{t('Sök i chattar', 'Search chats')}</label>
        <Icon name="search" size={17} />
        <input
          id="side-search"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t('Sök', 'Search')}
          autoComplete="off"
        />
      </div>

      <div className="sidebar-scroll">
        {nothing && <p className="side-empty" role="status">{t('Inga träffar', 'No results')}</p>}

        {groups.length > 0 && (
          <nav aria-label={t('Chatthistorik', 'Chat history')}>
            {groups.map(({ g, items }) => (
              <div key={g} role="group" aria-labelledby={`grp-${g}`}>
                <h2 id={`grp-${g}`} className="sidebar-label">{t(groupNames[g])}</h2>
                <ul className="side-list">
                  {items.map((c) => (
                    <li key={c.id} className="chat-item">
                      <button
                        onClick={() => select(c)}
                        aria-current={c.id === 'current' ? 'true' : undefined}
                        disabled={busy && c.id !== 'current'}
                      >
                        <span className="label">{c.title}</span>
                      </button>
                      {c.id !== 'current' && (
                        <button
                          className="chat-delete"
                          title={t('Ta bort', 'Delete')}
                          onClick={() => { deleteChat(c.id); document.getElementById('side-search')?.focus() }}
                        >
                          <span className="sr-only">{t('Ta bort chatten', 'Delete chat')} {c.title}</span>
                          <Icon name="trash" size={15} />
                        </button>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        )}

        {found.length > 0 && (
          <nav aria-labelledby="side-explore">
            <h2 id="side-explore" className="sidebar-label">{t('Utforska', 'Explore')}</h2>
            <ul className="side-list">
              {found.map((tp) => (
                <li key={tp.id}>
                  <button onClick={() => askTopic(tp)} disabled={busy}>
                    <Icon name={tp.icon} size={17} />
                    <span className="label">{t(tp.question)}</span>
                  </button>
                </li>
              ))}
            </ul>
          </nav>
        )}

        {foundProjects.length > 0 && (
          <nav aria-labelledby="side-projects">
            <h2 id="side-projects" className="sidebar-label">{t('Projekt', 'Projects')}</h2>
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
      </div>

      <Profile onClose={onClose} />
    </aside>
  )
}

// Profil längst ned, med inställningar (tema och språk)
function Profile({ onClose }) {
  const { t, theme, lang, setTheme, setLang, sendKey, setSendKey, setTour } = useSettings()
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)

  // Starta den guidade turen igen – på startsidan, där skrivfältet finns
  const startTour = () => {
    setOpen(false)
    // Fokus på profilknappen, så att den får tillbaka fokus när turen stängs
    ref.current?.querySelector('.profile-btn')?.focus()
    onClose()
    if (pathname !== '/' && !pathname.startsWith('/projekt/')) navigate('/')
    setTimeout(() => setTour(true), 50)
  }
  const ref = useRef(null)

  useEffect(() => {
    if (!open) return
    const onDown = (e) => { if (!ref.current?.contains(e.target)) setOpen(false) }
    const onKey = (e) => {
      if (e.key === 'Escape' && !document.querySelector('dialog[open]')) { e.stopPropagation(); setOpen(false); ref.current?.querySelector('.profile-btn')?.focus() }
    }
    document.addEventListener('pointerdown', onDown)
    document.addEventListener('keydown', onKey, true)
    return () => { document.removeEventListener('pointerdown', onDown); document.removeEventListener('keydown', onKey, true) }
  }, [open])

  return (
    <div className="sidebar-bottom" ref={ref}>
      {open && (
        <div id="settings" className="settings-pop">
          <fieldset>
            <legend>{t('Tema', 'Theme')}</legend>
            <Choice name="theme" value="light" current={theme} onChange={setTheme} icon="sun" label={t('Ljust', 'Light')} />
            <Choice name="theme" value="dark" current={theme} onChange={setTheme} icon="moon" label={t('Mörkt', 'Dark')} />
          </fieldset>
          <fieldset>
            <legend>{t('Språk', 'Language')}</legend>
            <Choice name="lang" value="sv" current={lang} onChange={setLang} icon="globe" label="Svenska" />
            <Choice name="lang" value="en" current={lang} onChange={setLang} icon="globe" label="English" />
          </fieldset>
          <fieldset>
            <legend>{t('Skicka meddelande med', 'Send message with')}</legend>
            <Choice name="send" value="enter" current={sendKey} onChange={setSendKey} icon="send" label="Enter" />
            <Choice name="send" value="mod" current={sendKey} onChange={setSendKey} icon="send" label={t('Ctrl/⌘ + Enter', 'Ctrl/⌘ + Enter')} />
          </fieldset>
          <button type="button" className="choice settings-tour" onClick={startTour}>
            <Icon name="help" size={16} />
            <span>{t('Visa introduktionen', 'Show introduction')}</span>
          </button>
        </div>
      )}
      <button className="profile-btn" aria-expanded={open} aria-controls="settings" onClick={() => setOpen((v) => !v)}>
        <img src={img('Me/profilePicture.webp')} alt="" width="32" height="32" />
        <span className="profile-text">
          <span className="profile-name">My Brindesjö</span>
          <span className="profile-role">UX/UI · Frontend · WCAG</span>
        </span>
        <Icon name="settings" size={17} />
        <span className="sr-only">– {t('inställningar', 'settings')}</span>
      </button>
    </div>
  )
}

function Choice({ name, value, current, onChange, icon, label }) {
  return (
    <label className="choice">
      <input type="radio" name={name} value={value} checked={current === value} onChange={() => onChange(value)} />
      <Icon name={icon} size={16} />
      <span>{label}</span>
      <Icon name="check" size={16} style={{ marginLeft: 'auto' }} />
    </label>
  )
}
