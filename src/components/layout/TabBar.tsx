import { useEffect, useState } from 'react'
import { NavLink, useNavigate } from 'react-router'
import { useSettings } from '../../context/settings.tsx'
import { useChat } from '../../context/chat.tsx'
import { topicById } from '../../data/assistant.ts'
import Icon from '../ui/Icon.tsx'
import SettingsSheet from './SettingsSheet.tsx'
import { tabsQuery } from '../../lib/dom.ts'

// Flikrad längst ner på mobil, där tummen når den. Visas bara i smala, höga fönster (src/styles/mobile.css, #96).
export default function TabBar() {
  const { t } = useSettings()
  const { ask } = useChat()
  const navigate = useNavigate()
  const [settings, setSettings] = useState(false)

  // Flikraden finns bara i smala, höga fönster – försvinner den stängs bladet
  useEffect(() => {
    const mq = matchMedia(tabsQuery)
    const onChange = () => { if (!mq.matches) setSettings(false) }
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  // Projekt har ingen egen sida – fliken ställer frågan "Visa dina projekt" i chatten
  const showProjects = () => {
    const tp = topicById.projects
    navigate('/')
    ask(t(tp.question), tp)
  }

  return (
    <>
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
        <button type="button" className="tab tab-settings" onClick={() => setSettings(true)} aria-haspopup="dialog">
          <Icon name="settings" size={20} /><span>{t('Inställningar', 'Settings')}</span>
        </button>
      </nav>
      {/* Bladet står utanför navigeringen; det är ett eget modalt fönster */}
      <SettingsSheet open={settings} onClose={() => setSettings(false)} />
    </>
  )
}
