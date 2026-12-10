import { Link } from 'react-router'
import { useSettings } from '../../context/settings.tsx'
import { useChat } from '../../context/chat.tsx'
import Icon from '../ui/Icon.tsx'
import Logo from '../ui/Logo.tsx'
import { focusHeading } from '../../lib/dom.ts'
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
      {/* För den som hellre skummar än chattar (#168) */}
      <p className="welcome-overview"><Link to="/oversikt" onClick={() => focusHeading(50)}>{t('Hellre en snabb översikt? Se allt om mig på en sida', 'Prefer a quick overview? See everything about me on one page')}</Link></p>
    </div>
  )
}

// Förslagen ligger mellan ingressen och skrivfältet på startsidan (#184)
export function Suggestions({ onAsk }: { onAsk: (id: string) => void }) {
  const { t } = useSettings()
  const { agent } = useChat()
  return (
    <div className="suggestions">
      <h2 className="sr-only">{t('Förslag', 'Suggestions')}</h2>
      <ul className="prompt-grid">
        {agentById[agent].starters.map((id) => (
          <li key={id}>
            <button className="card prompt-card" onClick={() => onAsk(id)}>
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
