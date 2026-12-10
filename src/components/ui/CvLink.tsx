import { useSettings } from '../../context/settings.tsx'
import { cv } from '../../data/cv.ts'
import Icon from './Icon.tsx'

// Länk till CV:t som PDF på sidans språk (#169). Filtyp och storlek står i länktexten,
// så att besökaren vet vad som laddas ner. Filerna byggs med npm run cv.
export default function CvLink({ className, icon = false, onClick }: { className?: string; icon?: boolean; onClick?: () => void }) {
  const { t, lang } = useSettings()
  const file = cv[lang]
  return (
    <a className={className} href={`${import.meta.env.BASE_URL}${file.href}`} download onClick={onClick}>
      {icon && <Icon name="download" />}
      {/* Ett element för texten, så att den inte delas upp i flexraden i sidopanelen */}
      <span>{t('Ladda ner CV', 'Download CV')} ({t(`PDF, ${file.kb} kB`, `PDF, ${file.kb} KB`)})</span>
    </a>
  )
}
