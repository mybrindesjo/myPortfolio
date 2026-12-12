import { useSettings } from '../../context/settings.tsx'
import { cv } from '../../data/cv.ts'
import Icon from './Icon.tsx'

// Länk till CV:t som PDF på sidans språk (#169). Filerna byggs med npm run cv.
export default function CvLink({ className, icon = false, onClick }: { className?: string; icon?: boolean; onClick?: () => void }) {
  const { t, lang } = useSettings()
  return (
    <a className={className} href={`${import.meta.env.BASE_URL}${cv[lang]}`} download onClick={onClick}>
      {icon && <Icon name="download" />}
      {/* Ett element för texten, så att den inte delas upp i flexraden i sidopanelen */}
      <span>{t('Ladda ner CV', 'Download CV')}</span>
    </a>
  )
}
