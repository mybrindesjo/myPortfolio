import { useSettings } from '../../context/settings.jsx'
import { useChat } from '../../context/chat.jsx'
import Icon from '../Icon.jsx'
import { topicById, blurbs } from '../../data/assistant.js'
import { agentById } from '../../data/agents.js'

export default function Welcome({ onAsk }) {
  const { t } = useSettings()
  const { agent } = useChat()
  const a = agentById[agent]
  return (
    <div className="welcome">
      <span className="welcome-mark" aria-hidden="true"><Icon name="star" size={22} /></span>
      {agent !== 'general' && <p className="welcome-agent">{t('Agent:', 'Agent:')} {t(a.name)}</p>}
      <h1>{t('Vad vill du veta om mig?', 'What would you like to know about me?')}</h1>
      <p className="welcome-intro">{t(a.intro)}</p>
      <h2 className="sr-only">{t('Förslag', 'Suggestions')}</h2>
      <ul className="prompt-grid">
        {a.starters.map((id) => (
          <li key={id}>
            <button className="prompt-card" onClick={() => onAsk(id)}>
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
