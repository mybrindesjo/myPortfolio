import { useLayoutEffect, useRef } from 'react'
import { useSettings } from '../../context/settings.tsx'
import { useChat } from '../../context/chat.tsx'
import Icon from '../ui/Icon.tsx'
import Logo from '../ui/Logo.tsx'
import { topicById, blurbs } from '../../data/assistant.ts'
import { agentById } from '../../data/agents.ts'

export default function Welcome() {
  const { t } = useSettings()
  const { agent } = useChat()
  const a = agentById[agent]
  return (
    <div className="welcome">
      {/* Samma logga på desktop och mobil (#99) */}
      <span className="welcome-logo" aria-hidden="true"><Logo size={40} /></span>
      {agent !== 'general' && <p className="welcome-agent">{t('Agent:', 'Agent:')} {t(a.name)}</p>}
      <h1>{t('Hej! Vad vill du veta om mig?', 'Hi! What would you like to know about me?')}</h1>
      {/* På mobil visas den korta varianten (src/styles/mobile.css). display: none döljer den andra även för skärmläsare. */}
      <p className="welcome-intro">
        <span className={a.short ? 'intro-long' : undefined}>{t(a.intro)}</span>
        {a.short && <span className="intro-short">{t(a.short)}</span>}
      </p>
    </div>
  )
}

// Förslagen ligger under skrivfältet på desktop och ovanför det på mobil (#184).
// Home.tsx väljer plats, så att tabbordningen följer den visuella ordningen.
// Vid bytet (fönsterbredd eller zoom) monteras listan om; fokus flyttas då med till samma förslag.
let focusedIndex: number | null = null

export function Suggestions({ onAsk }: { onAsk: (id: string) => void }) {
  const { t } = useSettings()
  const { agent } = useChat()
  const listRef = useRef<HTMLUListElement>(null)

  useLayoutEffect(() => {
    const lost = !document.activeElement || document.activeElement === document.body
    if (focusedIndex !== null && lost) listRef.current?.querySelectorAll('button')[focusedIndex]?.focus({ preventScroll: true })
  }, [])

  return (
    <div className="suggestions">
      <h2 className="sr-only">{t('Förslag', 'Suggestions')}</h2>
      <ul className="prompt-grid" ref={listRef}>
        {agentById[agent].starters.map((id, i) => (
          <li key={id}>
            <button
              className="card prompt-card"
              onClick={() => { focusedIndex = null; onAsk(id) }}
              onFocus={() => { focusedIndex = i }}
              // Fokus till något annat: glöm förslaget. Utan mottagare (listan tas bort) sparas det
              onBlur={(e) => { if (e.relatedTarget) focusedIndex = null }}
            >
              <Icon name={topicById[id].icon} />
              <span className="prompt-title">{t(topicById[id].question)}</span>
              <span className="prompt-blurb">{t(blurbs[id])}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}
