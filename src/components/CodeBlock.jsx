import { useState } from 'react'
import { useSettings } from '../context/settings.jsx'
import { copyText } from '../lib/dom.js'
import Icon from './Icon.jsx'

// Kodexempel med knapp för att kopiera koden
export default function CodeBlock({ lang, code }) {
  const { t } = useSettings()
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    if (!(await copyText(code))) return // urklipp ej tillgängligt
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }
  return (
    <div className="code-block">
      <div className="code-head">
        <span>{lang}</span>
        <button onClick={copy}>
          <Icon name={copied ? 'check' : 'copy'} size={14} />
          {copied ? t('Kopierat', 'Copied') : t('Kopiera kod', 'Copy code')}
        </button>
      </div>
      <pre tabIndex={0} aria-label={t('Kodexempel', 'Code example')}><code>{code}</code></pre>
    </div>
  )
}
