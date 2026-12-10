import Icon from '../../components/ui/Icon.tsx'
import { useSettings } from '../../context/settings.tsx'

export default function XRayIntro() {
  const { t, xray, setXray } = useSettings()
  return (
    <button className="btn-secondary" aria-pressed={xray} onClick={() => setXray(!xray)}>
      <Icon name="scan" size={16} /> {xray ? t('Stäng av röntgenläget', 'Turn off X-ray mode') : t('Slå på röntgenläget', 'Turn on X-ray mode')}
    </button>
  )
}
