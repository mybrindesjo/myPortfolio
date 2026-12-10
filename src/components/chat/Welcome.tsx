import { useSettings } from '../../context/settings.tsx'
import { useChat } from '../../context/chat.tsx'
import Icon from '../ui/Icon.tsx'
import Logo from '../ui/Logo.tsx'
import { topicById, blurbs } from '../../data/assistant.ts'
import { agentById } from '../../data/agents.ts'
import { beta } from '../../data/site.ts'

export default function Welcome({ onAsk }: { onAsk: (id: string) => void }) {
  const { t } = useSettings()
  const { agent } = useChat()
  const a = agentById[agent]
  return (
    <div className="welcome">
      {/* Samma logga på desktop och mobil (#99) */}
      <span className="welcome-logo" aria-hidden="true"><Logo size={44} /></span>
      {agent !== 'general' && <p className="welcome-agent">{t('Agent:', 'Agent:')} {t(a.name)}</p>}
      <h1>{t('Vad vill du veta om mig?', 'What would you like to know about me?')}</h1>
      {/* På mobil visas den korta varianten (src/styles/mobile.css). display: none döljer den andra även för skärmläsare. */}
      <p className="welcome-intro">
        <span className={a.short ? 'intro-long' : undefined}>{t(a.intro)}</span>
        {a.short && <span className="intro-short">{t(a.short)}</span>}
      </p>
      {beta && <p className="beta-note">{t('Portfolion är i beta – jag bygger fortfarande på den.', 'This portfolio is in beta – I’m still working on it.')}</p>}
      <h2 className="sr-only">{t('Förslag', 'Suggestions')}</h2>
      <ul className="prompt-grid">
        {a.starters.map((id) => (
          <li key={id}>
            {/* På mobil ligger förslagen i en rad som scrollar i sidled: visa hela chippet när det får fokus */}
            <button className="card prompt-card" onClick={() => onAsk(id)} onFocus={(e) => e.currentTarget.scrollIntoView({ inline: 'nearest', block: 'nearest' })}>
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
