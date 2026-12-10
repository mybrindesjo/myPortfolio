import { useNavigate } from 'react-router'
import { useSettings } from '../context/settings.tsx'
import { useChat } from '../context/chat.tsx'
import { agents } from '../data/agents.ts'
import Icon from '../components/ui/Icon.tsx'
import { focusComposer } from '../lib/dom.ts'

// Agentvy: välj vilket perspektiv assistenten ska svara utifrån.
// Rollen och styrkorna visas innan samtalet börjar, så att förväntningarna blir rätt.
export default function Agents() {
  const { t } = useSettings()
  const { agent, setAgent, newChat } = useChat()
  const navigate = useNavigate()

  const use = (id: string) => {
    newChat()
    setAgent(id)
    navigate('/')
    focusComposer(50, { scroll: true })
  }

  return (
    <div className="page">
      <h1>{t('Agenter', 'Agents')}</h1>
      <p className="page-intro">
        {t(
          'Samma kunskap om mig, olika perspektiv. Välj en agent för att starta ett nytt samtal – varje agent lyfter fram det som är mest relevant för dig.',
          'The same knowledge about me, different perspectives. Choose an agent to start a new conversation – each one highlights what matters most to you.'
        )}
      </p>
      <ul className="agent-list">
        {agents.map((a) => {
          const active = agent === a.id
          return (
            <li key={a.id} className={`agent-card${active ? ' is-active' : ''}`}>
              <span className="agent-icon" aria-hidden="true"><Icon name={a.icon} /></span>
              <div className="agent-body">
                <h2 id={`agent-${a.id}`}>
                  {t(a.name)}
                  {active && <span className="agent-status">{t('Aktiv', 'Active')}</span>}
                </h2>
                <p>{t(a.desc)}</p>
                <ul className="tags" aria-label={t('Fokus', 'Focus')}>
                  {a.tags.map((tag) => <li key={t(tag)}>{t(tag)}</li>)}
                </ul>
              </div>
              <button
                className="btn-secondary"
                onClick={() => use(a.id)}
                aria-describedby={`agent-${a.id}`}
              >
                {active ? t('Nytt samtal', 'New chat') : t('Använd', 'Use')}
              </button>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
