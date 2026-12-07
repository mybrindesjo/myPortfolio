import { useSettings } from '../../context/settings.jsx'
import { useChat } from '../../context/chat.jsx'
import Icon from '../Icon.jsx'
import Logo from '../Logo.jsx'
import { topicById, blurbs } from '../../data/assistant.js'
import { agentById } from '../../data/agents.js'
import { beta } from '../../data/site.js'

export default function Welcome({ onAsk }) {
  const { t } = useSettings()
  const { agent } = useChat()
  const a = agentById[agent]
  return (
    <div className="welcome">
      <span className="welcome-mark" aria-hidden="true"><Icon name="star" size={22} /></span>
      <span className="welcome-logo" aria-hidden="true"><Logo size={44} /></span>
      {agent !== 'general' && <p className="welcome-agent">{t('Agent:', 'Agent:')} {t(a.name)}</p>}
      <h1>{t('Vad vill du veta om mig?', 'What would you like to know about me?')}</h1>
      {/* På mobil visas den korta varianten (styles.css). display: none döljer den andra även för skärmläsare. */}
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
            <button className="prompt-card" onClick={() => onAsk(id)} onFocus={(e) => e.currentTarget.scrollIntoView({ inline: 'nearest', block: 'nearest' })}>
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
