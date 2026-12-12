import { useEffect, useRef, useState, type ReactNode } from 'react'
import type { Bilingual, Project, Topic } from '../../types.ts'
import { Link, useLocation, useNavigate } from 'react-router'
import { img, useSettings } from '../../context/settings.tsx'
import { useChat } from '../../context/chat.tsx'
import { projects } from '../../data/projects.ts'
import { topics } from '../../data/assistant.ts'
import Icon from '../ui/Icon.tsx'
import ProjectMark from '../project/ProjectMark.tsx'
import CvLink from '../ui/CvLink.tsx'
import SettingsFields from './SettingsFields.tsx'
import { focusComposer, focusHeading, tabsQuery } from '../../lib/dom.ts'
import { useDismiss } from '../../hooks/useDismiss.ts'
import { useGoHome } from '../../hooks/useGoHome.ts'

// Ett samtal i listan: det aktuella eller ett från historiken
type ChatItem = { id: string; title: string; at: number }

// Grupp för ett datum: Idag, Igår, Senaste 7 dagarna, Äldre
const DAY = 86400000
type Group = 'today' | 'yesterday' | 'week' | 'older'
function groupOf(at: number): Group {
  const start = new Date().setHours(0, 0, 0, 0)
  if (at >= start) return 'today'
  if (at >= start - DAY) return 'yesterday'
  if (at >= start - 7 * DAY) return 'week'
  return 'older'
}
const groupNames: Record<Group, Bilingual> = {
  today: { sv: 'Idag', en: 'Today' },
  yesterday: { sv: 'Igår', en: 'Yesterday' },
  week: { sv: 'Senaste 7 dagarna', en: 'Previous 7 days' },
  older: { sv: 'Äldre', en: 'Older' },
}

// onClose: stäng mobilmenyn (t.ex. när en länk väljs). onDismiss: stäng och lämna fokus på menyknappen.
type Props = { open: boolean; onClose: () => void; onDismiss: () => void; onCollapse: () => void }

export default function Sidebar({ open, onClose, onDismiss, onCollapse }: Props) {
  const { t } = useSettings()
  const { messages, archive, ask, newChat, openChat, deleteChat, busy } = useChat()
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const goHome = useGoHome()
  const [query, setQuery] = useState('')

  const q = query.trim().toLowerCase()
  const match = (text: string) => !q || text.toLowerCase().includes(q)

  // Aktuellt samtal först, sedan historiken – grupperat per datum
  const current = messages.length
    ? { id: 'current', title: messages[0].question || messages[0].files?.[0]?.name || '…', at: messages[messages.length - 1].at }
    : null
  const chats = [current, ...archive].filter((c): c is ChatItem => c !== null && match(c.title))
  const groups = (Object.keys(groupNames) as Group[])
    .map((g) => ({ g, items: chats.filter((c) => groupOf(c.at) === g) }))
    .filter((x) => x.items.length)
  // Utforska och Projekt går att fälla ihop; valet sparas. En sökning visar alltid träffarna (#184)
  const [exploreOpen, setExploreOpen] = useStoredOpen('sidebar-explore')
  const [projectsOpen, setProjectsOpen] = useStoredOpen('sidebar-projects')
  // Tidigare projekt (#170) är hopfällt tills besökaren fäller ut det
  const [earlierOpen, setEarlierOpen] = useStoredOpen('sidebar-earlier', false)
  const found = topics.filter((tp) => tp.id !== 'about-bot' && match(t(tp.question)))
  const foundProjects = projects.filter((p) => match(t(p.name)))
  const nothing = q && !chats.length && !found.length && !foundProjects.length

  const done = () => { onClose(); focusComposer(50) }

  const startNew = () => { newChat(); setQuery(''); if (pathname !== '/') navigate('/'); done() }
  const askTopic = (tp: Topic) => { goHome(); ask(t(tp.question), tp); done() }
  const select = (c: ChatItem) => { if (c.id !== 'current') openChat(c.id); goHome(); done() }

  return (
    <aside id="sidebar" className={`sidebar${open ? ' is-open' : ''}`} aria-label={t('Sidopanel', 'Sidebar')}>
      <div className="sidebar-top">
        {/* Namnet leder till startsidan (länk, eftersom det är navigering); fokus till skrivfältet som efter Ny chatt */}
        <Link to="/" className="sidebar-brand uppercase" onClick={startNew} draggable={false}>
          <span>{t('My AI-assistent', 'My’s AI assistant')}</span>
        </Link>
        <button className="icon-btn desktop-only" onClick={onCollapse} data-tip={t('Dölj sidopanelen', 'Hide sidebar')}>
          <span className="sr-only">{t('Dölj sidopanelen', 'Hide sidebar')}</span>
          <Icon name="panel" />
        </button>
        <button className="icon-btn mobile-only" onClick={onDismiss} data-tip={t('Stäng meny', 'Close menu')}>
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
      {/* Allt på en sida, utan chatten (#168) */}
      <Link to="/oversikt" className="side-action" onClick={() => { onClose(); focusHeading(50) }} draggable={false} aria-current={pathname === '/oversikt' ? 'page' : undefined}>
        <Icon name="file" /> {t('Översikt', 'Overview')}
      </Link>
      <div className="side-search">
        <label htmlFor="side-search" className="sr-only">{t('Sök i chattar', 'Search chats')}</label>
        <Icon name="search" size={17} />
        <input
          id="side-search"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t('Sök i chattar', 'Search chats')}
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
                          data-tip={t('Ta bort chatten', 'Delete chat')}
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
            <SectionToggle id="side-explore" open={exploreOpen || !!q} onToggle={() => setExploreOpen(!exploreOpen)} disabled={!!q}>
              {t('Utforska', 'Explore')}
            </SectionToggle>
            <ul className="side-list" id="side-explore-list" hidden={!exploreOpen && !q}>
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

        <ProjectSection id="side-projects" label={t('Projekt', 'Projects')} items={foundProjects.filter((p) => !p.earlier)}
          open={projectsOpen} onToggle={() => setProjectsOpen(!projectsOpen)} q={q} onClose={onClose} />
        <ProjectSection id="side-earlier" label={t('Tidigare projekt', 'Earlier projects')} items={foundProjects.filter((p) => p.earlier)}
          open={earlierOpen} onToggle={() => setEarlierOpen(!earlierOpen)} q={q} onClose={onClose} />
      </div>

      {/* CV som PDF i samband med profilen (#169), eget block så att det syns även på mobil där
          profilen är dold. En nedladdning byter inte sida: stäng menyn och lämna fokus på menyknappen */}
      <div className="sidebar-cv">
        <CvLink className="side-action" icon onClick={onDismiss} />
      </div>
      <ProfileMenu onClose={onClose} />
    </aside>
  )
}

// Profil längst ned, med inställningar (tema och språk)
function ProfileMenu({ onClose }: { onClose: () => void }) {
  const { t, setTour } = useSettings()
  const goHome = useGoHome()
  const [open, setOpen] = useState(false)

  // Starta den guidade turen igen – på startsidan, där skrivfältet finns
  const startTour = () => {
    setOpen(false)
    // Fokus på profilknappen, så att den får tillbaka fokus när turen stängs
    ref.current?.querySelector<HTMLElement>('.profile-btn')?.focus()
    onClose()
    goHome()
    setTimeout(() => setTour(true), 50)
  }
  const ref = useRef<HTMLDivElement>(null)

  // Stäng vid klick utanför eller Esc. Esc fångas först (capture) så att inte mobilmenyn stängs samtidigt.
  useDismiss(ref, open, (how) => {
    setOpen(false)
    if (how === 'escape') ref.current?.querySelector<HTMLElement>('.profile-btn')?.focus()
  }, { capture: true, blur: true })

  // Får fönstret flikraden (t.ex. när mobilen vrids upprätt) döljs profilen i menyn:
  // stäng då inställningarna och flytta fokus till fliken Inställningar, eller till menyns
  // stängknapp om menyn är öppen (sidan bakom är då inert) (#96)
  useEffect(() => {
    const mq = matchMedia(tabsQuery)
    const onChange = () => {
      if (!mq.matches) return
      // Fokus i profilen, eller redan tappat till body när profilen doldes
      const el = document.activeElement
      const hadFocus = ref.current?.contains(el) || !el || el === document.body
      setOpen(false)
      if (!hadFocus) return
      setTimeout(() => {
        const tab = document.querySelector<HTMLElement>('.tab-settings')
        tab?.focus()
        if (document.activeElement !== tab) document.querySelector<HTMLElement>('#sidebar .mobile-only')?.focus()
      }, 0)
    }
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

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
          <SettingsFields onTour={startTour} />
        </div>
      )}
    </div>
  )
}

// Öppet eller hopfällt avsnitt i sidopanelen, sparat i localStorage
function useStoredOpen(key: string, initial = true) {
  const [open, setOpen] = useState(() => {
    const stored = localStorage.getItem(key)
    return stored ? stored === 'open' : initial
  })
  useEffect(() => { localStorage.setItem(key, open ? 'open' : 'closed') }, [key, open])
  return [open, setOpen] as const
}

// Ett hopfällbart avsnitt med projektlänkar. Under en sökning visas alla träffar
function ProjectSection({ id, label, items, open, onToggle, q, onClose }: { id: string; label: string; items: Project[]; open: boolean; onToggle: () => void; q: string; onClose: () => void }) {
  const { t } = useSettings()
  const { pathname } = useLocation()
  if (!items.length) return null
  // På en projektsida är dess avsnitt alltid utfällt, så att den aktuella sidan syns; rubriken är då bara text
  const fixed = !!q || items.some((p) => pathname === `/projekt/${p.slug}`)
  return (
    <nav aria-labelledby={id}>
      <SectionToggle id={id} open={open || fixed} onToggle={onToggle} disabled={fixed}>{label}</SectionToggle>
      <ul className="side-list" id={`${id}-list`} hidden={!open && !fixed}>
        {items.map((p) => (
          <li key={p.slug}>
            <Link to={`/projekt/${p.slug}`} onClick={onClose} draggable={false} aria-current={pathname === `/projekt/${p.slug}` ? 'page' : undefined}>
              <ProjectMark project={p} className="side-thumb" size={14} />
              <span className="label">{t(p.name)}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}

// Rubrik som fäller ihop eller fäller ut listan under sig. Knappen ligger i rubriken,
// så att avsnittet fortfarande går att hitta via rubriker och landmärken (#184)
function SectionToggle({ id, open, onToggle, disabled, children }: { id: string; open: boolean; onToggle: () => void; disabled: boolean; children: ReactNode }) {
  // Under en sökning visas alla träffar: då är rubriken bara text, utan en knapp som inte gör något
  if (disabled) return <h2 id={id} className="sidebar-label">{children}</h2>
  return (
    <h2 id={id} className="sidebar-label">
      <button type="button" className="section-toggle" aria-expanded={open} aria-controls={`${id}-list`} onClick={onToggle}>
        {children}
        <Icon name="chevron" size={14} />
      </button>
    </h2>
  )
}
