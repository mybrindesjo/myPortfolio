import Icon from '../../components/ui/Icon.tsx'
import { useChat } from '../../context/chat.tsx'
import { sampleAd } from './match.ts'
import { useSettings } from '../../context/settings.tsx'

export default function MatchIntro() {
  const { t } = useSettings()
  const { ask, busy } = useChat()
  return (
    <button className="btn-secondary" onClick={() => ask(t(sampleAd))} disabled={busy}>
      <Icon name="match" size={16} /> {t('Prova med en exempelannons', 'Try with a sample job ad')}
    </button>
  )
}
