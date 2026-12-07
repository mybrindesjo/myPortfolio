import { NavLink, useNavigate } from 'react-router'
import { useSettings } from '../context/settings.jsx'
import { useChat } from '../context/chat.jsx'
import { topicById } from '../data/assistant.js'
import Icon from './Icon.jsx'

// Flikrad längst ner på mobil, där tummen når den. Visas bara i smala fönster (styles.css).
// onSettings: öppnar menyn med inställningarna framme
export default function TabBar({ onSettings, settingsOpen }) {
  const { t } = useSettings()
  const { ask } = useChat()
  const navigate = useNavigate()

  // Projekt har ingen egen sida – fliken ställer frågan "Visa dina projekt" i chatten
  const showProjects = () => {
    const tp = topicById.projects
    navigate('/')
    ask(t(tp.question), tp)
  }

  return (
    <nav className="tabbar" aria-label={t('Snabbval', 'Quick links')}>
      <NavLink to="/" end className="tab" draggable={false}>
        <Icon name="chat" size={20} /><span>{t('Chatt', 'Chat')}</span>
      </NavLink>
      <button type="button" className="tab" onClick={showProjects}>
        <Icon name="folder" size={20} /><span>{t('Projekt', 'Projects')}</span>
      </button>
      <NavLink to="/agenter" className="tab" data-tour="agents-tab" draggable={false}>
        <Icon name="users" size={20} /><span>{t('Agenter', 'Agents')}</span>
      </NavLink>
      <button type="button" className="tab tab-settings" onClick={onSettings} aria-expanded={settingsOpen} aria-controls="sidebar">
        <Icon name="settings" size={20} /><span>{t('Inställningar', 'Settings')}</span>
      </button>
    </nav>
  )
}
