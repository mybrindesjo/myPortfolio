import { useSettings } from '../../context/settings.jsx'
import { useChat, preferences } from '../../context/chat.jsx'

// Preferenser direkt i skrivfältet – slå av och på utan att lämna chatten
export default function PrefsPanel() {
  const { t } = useSettings()
  const { prefs, togglePref } = useChat()
  return (
    <div id="prefs-panel" className="prefs-panel" role="group" aria-labelledby="prefs-title">
      <p id="prefs-title" className="prefs-title">{t('Preferenser', 'Preferences')}</p>
      <ul>
        {preferences.map((p) => (
          <li key={p.id}>
            <button
              type="button"
              role="switch"
              aria-checked={!!prefs[p.id]}
              aria-describedby={`pref-${p.id}`}
              className="pref"
              onClick={() => togglePref(p.id)}
            >
              <span className="pref-text">
                <span className="pref-name">{t(p.name)}</span>
                <span className="pref-desc" id={`pref-${p.id}`}>{t(p.desc)}</span>
              </span>
              <span className="switch" aria-hidden="true" />
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}
