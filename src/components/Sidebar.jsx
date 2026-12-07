import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import { img, useSettings, accents } from '../context/settings.jsx'
import { useChat } from '../context/chat.jsx'
import { projects } from '../data/projects.js'
import { topics } from '../data/assistant.js'
import Icon from './Icon.jsx'
import Choice from './Choice.jsx'
import { focusComposer, focusHeading } from '../lib/dom.js'
import { useDismiss } from '../hooks/useDismiss.js'
import { useGoHome } from '../hooks/useGoHome.js'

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

// onClose: stäng mobilmenyn (t.ex. när en länk väljs). onDismiss: stäng och lämna fokus på menyknappen.
// settings: öppna inställningarna direkt (fliken Inställningar på mobil)
export default function Sidebar({ open, settings, onClose, onDismiss, onCollapse }) {
  const { t } = useSettings()
  const { messages, archive, ask, newChat, openChat, deleteChat, busy } = useChat()
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const goHome = useGoHome()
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

  const done = () => { onClose(); focusComposer(50) }

  const startNew = () => { newChat(); setQuery(''); if (pathname !== '/') navigate('/'); done() }
  const askTopic = (tp) => { goHome(); ask(t(tp.question), tp); done() }
  const select = (c) => { if (c.id !== 'current') openChat(c.id); goHome(); done() }

  return (
    <aside id="sidebar" className={`sidebar${open ? ' is-open' : ''}`} aria-label={t('Sidopanel', 'Sidebar')}>
      <div className="sidebar-top">
        <button className="icon-btn desktop-only" onClick={onCollapse} title={t('Dölj sidopanelen', 'Hide sidebar')}>
          <span className="sr-only">{t('Dölj sidopanelen', 'Hide sidebar')}</span>
          <Icon name="panel" />
        </button>
        <button className="icon-btn mobile-only" onClick={onDismiss}>
          <span className="sr-only">{t('Stäng meny', 'Close menu')}</span>
          <Icon name="close" />
        </button>
      </div>

      <button className="side-action" onClick={startNew}>
        <Icon name="edit" /> {t('Ny chatt', 'New chat')}
      </button>
      {/* Ny sida: fokus till rubriken, så att skärmläsaren hör var man hamnat (som i kommandopaletten) */}
      <Link to="/agenter" className="side-action" data-tour="agents" onClick={() => { onClose(); focusHeading(50) }} draggable={false} aria-current={pathname === '/agenter' ? 'page' : undefined}>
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
                  <Link to={`/projekt/${p.slug}`} onClick={onClose} draggable={false} aria-current={pathname === `/projekt/${p.slug}` ? 'page' : undefined}>
                    <span className="side-thumb" style={{ background: p.color }} aria-hidden="true">
                      <img src={img(p.logo)} alt="" draggable={false} />
                    </span>
                    <span className="label">{p.name}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        )}
      </div>

      <ProfileMenu onClose={onClose} request={settings} />
    </aside>
  )
}

// Profil längst ned, med inställningar (tema och språk)
function ProfileMenu({ onClose, request }) {
  const { t, theme, accent, lang, setTheme, setAccent, setLang, sendKey, setSendKey, setTour } = useSettings()
  const goHome = useGoHome()
  const [open, setOpen] = useState(false)

  // Starta den guidade turen igen – på startsidan, där skrivfältet finns
  const startTour = () => {
    setOpen(false)
    // Fokus på profilknappen, så att den får tillbaka fokus när turen stängs
    ref.current?.querySelector('.profile-btn')?.focus()
    onClose()
    goHome()
    setTimeout(() => setTour(true), 50)
  }
  const ref = useRef(null)

  // Öppnad från fliken Inställningar: visa menyn och flytta fokus till första valet
  const [handled, setHandled] = useState(false)
  if (request && !handled) { setHandled(true); setOpen(true) }
  if (!request && handled) setHandled(false)
  useEffect(() => {
    if (request) setTimeout(() => ref.current?.querySelector('#settings input:checked')?.focus(), 0)
  }, [request])

  // Stäng vid klick utanför eller Esc. Esc fångas först (capture) så att inte mobilmenyn stängs samtidigt.
  useDismiss(ref, open, (how) => {
    setOpen(false)
    if (how === 'escape') ref.current?.querySelector('.profile-btn')?.focus()
  }, { capture: true, blur: true })

  return (
    <div className="sidebar-bottom" ref={ref}>
      <button className="profile-btn" aria-expanded={open} aria-controls={open ? 'settings' : undefined} onClick={() => setOpen((v) => !v)}>
        <img src={img('Me/profilePicture.webp')} alt="" width="32" height="32" />
        <span className="profile-text">
          <span className="profile-name">My Brindesjö</span>
          <span className="profile-role">UX/UI · Frontend · WCAG</span>
        </span>
        <Icon name="settings" size={17} />
        <span className="sr-only">– {t('inställningar', 'settings')}</span>
      </button>
      {/* Menyn står efter knappen i koden, så att Tabb från knappen leder in i den. Den visas ändå ovanför (position: absolute). */}
      {open && (
        <div id="settings" className="settings-pop">
          <fieldset>
            <legend>{t('Tema', 'Theme')}</legend>
            <Choice name="theme" value="light" current={theme} onChange={setTheme} icon="sun" label={t('Ljust', 'Light')} />
            <Choice name="theme" value="dark" current={theme} onChange={setTheme} icon="moon" label={t('Mörkt', 'Dark')} />
          </fieldset>
          <fieldset>
            <legend>{t('Accentfärg', 'Accent colour')}</legend>
            {/* Färgprickar som i macOS. Namnet läses upp för varje knapp, och den valda färgens namn syns under pricken. */}
            <div className="accent-row">
              {accents.map((a) => (
                <label key={a.id} className="accent-opt" title={t(a.name)}>
                  <input type="radio" name="accent" value={a.id} checked={accent === a.id} onChange={() => setAccent(a.id)} aria-label={t(a.name)} />
                  <span className="accent-dot" style={{ background: a[theme], '--dot': a[theme] }} aria-hidden="true" />
                  {accent === a.id && <span className="accent-name" aria-hidden="true">{t(a.name)}</span>}
                </label>
              ))}
            </div>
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
    </div>
  )
}
