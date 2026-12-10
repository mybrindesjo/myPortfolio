import CodeBlock from '../ui/CodeBlock.tsx'
import { skillGroups } from '../../data/profile.ts'
import { useSettings } from '../../context/settings.tsx'

export default function Skills() {
  const { t } = useSettings()
  return (
    <>
    <ul>
      {skillGroups.map((g, i) => (
        <li key={i}><strong>{t(g.title)}:</strong> {g.items.map((s) => t(s)).join(', ')}</li>
      ))}
      <li><strong>{t('Språk', 'Languages')}:</strong> {t('svenska (modersmål), engelska (goda kunskaper)', 'Swedish (native), English (proficient)')}</li>
    </ul>
    <h3>{t('Exempel: en tillgänglig ikonknapp', 'Example: an accessible icon button')}</h3>
    <p>{t('Ikonen döljs för skärmläsare och knappen får i stället ett tydligt namn och ett läge:', 'The icon is hidden from screen readers, and the button gets a clear name and state instead:')}</p>
    <CodeBlock lang="jsx" code={t(codeSv, codeEn)} />
    </>
  )
}

const codeSv = `<button aria-pressed={listening} onClick={toggleMic}>
  <MicIcon aria-hidden="true" />
  <span className="sr-only">Röstinmatning</span>
</button>`
const codeEn = codeSv.replace('Röstinmatning', 'Voice input')
