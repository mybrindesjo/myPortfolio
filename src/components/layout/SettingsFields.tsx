import type { CSSProperties } from 'react'
import { useSettings, accents } from '../../context/settings.tsx'
import Icon from '../ui/Icon.tsx'
import Choice from '../ui/Choice.tsx'

// Inställningarnas innehåll – används både i profilmenyn (desktop) och i inställningspanelen (mobil)
export default function SettingsFields({ onTour }: { onTour?: () => void }) {
  const { t, theme, themeChoice, accent, lang, setTheme, setAccent, setLang, sendKey, setSendKey } = useSettings()
  return (
    <>
      <fieldset>
        <legend>{t('Tema', 'Theme')}</legend>
        <Choice name="theme" value="light" current={themeChoice} onChange={setTheme} icon="sun" label={t('Ljust', 'Light')} />
        <Choice name="theme" value="dark" current={themeChoice} onChange={setTheme} icon="moon" label={t('Mörkt', 'Dark')} />
        <Choice name="theme" value="system" current={themeChoice} onChange={setTheme} icon="monitor" label={t('System', 'System')} />
      </fieldset>
      <fieldset>
        <legend>{t('Accentfärg', 'Accent colour')}</legend>
        {/* Färgprickar som i macOS. Namnet läses upp för varje knapp, och den valda färgens namn syns under pricken. */}
        <div className="accent-row">
          {accents.map((a) => (
            <label key={a.id} className="accent-opt" data-tip={t(a.name)}>
              <input type="radio" name="accent" value={a.id} checked={accent === a.id} onChange={() => setAccent(a.id)} aria-label={t(a.name)} />
              <span className="accent-dot" style={{ background: a[theme], '--dot': a[theme] } as CSSProperties} aria-hidden="true" />
              {accent === a.id && <span className="accent-name tip-label" aria-hidden="true">{t(a.name)}</span>}
            </label>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend>{t('Språk', 'Language')}</legend>
        <Choice name="lang" value="sv" current={lang} onChange={setLang} icon="globe" label="Svenska" />
        <Choice name="lang" value="en" current={lang} onChange={setLang} icon="globe" label="English" />
      </fieldset>
      <fieldset>
        <legend>{t('Skicka meddelande med', 'Send message with')}</legend>
        <Choice name="send" value="enter" current={sendKey} onChange={setSendKey} icon="send" label="Enter" />
        <Choice name="send" value="mod" current={sendKey} onChange={setSendKey} icon="send" label={t('Ctrl/⌘ + Enter', 'Ctrl/⌘ + Enter')} />
      </fieldset>
      <button type="button" className="choice settings-tour" onClick={onTour}>
        <Icon name="help" size={16} />
        <span>{t('Visa introduktionen', 'Show introduction')}</span>
      </button>
    </>
  )
}
