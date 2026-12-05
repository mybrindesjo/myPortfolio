import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router'
import { img, useSettings } from '../settings.jsx'
import { projects } from '../data/projects.js'
import { socials } from '../data/profile.js'

// Sektionerna på startsidan, listade som "konversationer"
export const chats = [
  { id: 'start', sv: 'Vem är My?', en: 'Who is My?' },
  { id: 'arbetssatt', sv: 'Hur arbetar du?', en: 'How do you work?' },
  { id: 'case', sv: 'AI för alla – Ragnar', en: 'AI for everyone – Ragnar' },
  { id: 'projekt', sv: 'Visa dina projekt', en: 'Show your projects' },
  { id: 'om-mig', sv: 'Från stall till skärm', en: 'From stable to screen' },
  { id: 'erfarenhet', sv: 'Erfarenhet & utbildning', en: 'Experience & education' },
  { id: 'kompetenser', sv: 'Kompetenser', en: 'Skills' },
  { id: 'kontakt', sv: 'Hur når jag dig?', en: 'How do I reach you?' },
]

export default function Sidebar({ open, onClose }) {
  const { t } = useSettings()
  const { pathname } = useLocation()
  const [active, setActive] = useState('start')

  // Markera den sektion som syns just nu
  useEffect(() => {
    if (pathname !== '/' || !('IntersectionObserver' in window)) return
    const els = chats.map((c) => document.getElementById(c.id)).filter(Boolean)
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: '-40% 0px -55% 0px' }
    )
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [pathname])

  return (
    <aside id="sidebar" className={`sidebar${open ? ' is-open' : ''}`} aria-label={t('Konversationer', 'Conversations')}>
      <div className="sidebar-top">
        <Link to="/" className="brand" onClick={onClose}>
          <span className="brand-mark" aria-hidden="true">my<i>.</i></span>
          <span className="brand-name">My Brindesjö</span>
        </Link>
        <button className="sidebar-close" onClick={onClose}>
          <span className="sr-only">{t('Stäng meny', 'Close menu')}</span>
          <span aria-hidden="true">✕</span>
        </button>
      </div>

      <Link className="new-chat" to="/" state={{ reset: Date.now() }}>
        <span aria-hidden="true">＋</span> {t('Ny chatt', 'New chat')}
      </Link>

      <nav aria-label={t('Startsidans delar', 'Sections of the start page')}>
        <p className="sidebar-label">{t('Idag', 'Today')}</p>
        <ul className="chat-list">
          {chats.map((c) => (
            <li key={c.id}>
              <Link
                to="/"
                state={{ section: c.id, at: Date.now() }}
                aria-current={pathname === '/' && active === c.id ? 'location' : undefined}
              >
                <ChatIcon /> {t(c.sv, c.en)}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <nav aria-label={t('Projekt', 'Projects')}>
        <p className="sidebar-label">{t('Tidigare projekt', 'Previous projects')}</p>
        <ul className="chat-list">
          {projects.map((p) => (
            <li key={p.slug}>
              <Link to={`/projekt/${p.slug}`} aria-current={pathname === `/projekt/${p.slug}` ? 'page' : undefined}>
                <span className="chat-logo" style={{ background: p.color }} aria-hidden="true">
                  <img src={img(p.logo)} alt="" />
                </span>
                {p.name}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <div className="sidebar-bottom">
        <ul className="sidebar-socials">
          {socials.map((s) => (
            <li key={s.href}>
              <a href={s.href} target={s.href.startsWith('http') ? '_blank' : undefined} rel="noreferrer">
                {t(s.name, s.nameEn ?? s.name)}
              </a>
            </li>
          ))}
        </ul>
        <div className="profile">
          <img src={img('Me/profilePicture.webp')} alt="" width="36" height="36" />
          <div>
            <p className="profile-name">My Brindesjö</p>
            <p className="profile-role">{t('UX/UI & frontend', 'UX/UI & frontend')}</p>
          </div>
        </div>
      </div>
    </aside>
  )
}

const ChatIcon = () => (
  <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round">
    <path d="M4 5h16v11H9l-5 4V5Z" />
  </svg>
)
