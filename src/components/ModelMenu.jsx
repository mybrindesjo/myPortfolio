import { useEffect, useRef, useState } from 'react'
import { useSettings } from '../settings.jsx'
import { useChat, models } from '../chat.jsx'
import Icon from './Icon.jsx'

// Modellväljare i toppfältet. Radioknappar i en utfällbar meny.
export default function ModelMenu() {
  const { t } = useSettings()
  const { mode, setMode } = useChat()
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  const current = models.find((m) => m.id === mode)

  // Stäng vid klick utanför eller Esc
  useEffect(() => {
    if (!open) return
    const onDown = (e) => { if (!ref.current?.contains(e.target)) setOpen(false) }
    const onKey = (e) => {
      if (e.key === 'Escape') { setOpen(false); ref.current?.querySelector('.model-btn')?.focus() }
    }
    document.addEventListener('pointerdown', onDown)
    document.addEventListener('keydown', onKey)
    return () => { document.removeEventListener('pointerdown', onDown); document.removeEventListener('keydown', onKey) }
  }, [open])

  return (
    <div className="model-menu" ref={ref}>
      <button className="model-btn" aria-expanded={open} aria-controls="model-list" onClick={() => setOpen((v) => !v)}>
        <span className="sr-only">{t('Välj modell, vald:', 'Choose model, selected:')} </span>
        My-assistenten <span className="model-tag">{current.name}</span>
        <Icon name="chevron" size={15} />
      </button>
      {open && (
        <fieldset id="model-list" className="model-list">
          <legend className="sr-only">{t('Modell', 'Model')}</legend>
          {models.map((m) => (
            <label key={m.id} className={`model-option${m.disabled ? ' is-disabled' : ''}`}>
              <input
                type="radio"
                name="model"
                value={m.id}
                checked={mode === m.id}
                disabled={m.disabled}
                onChange={() => { setMode(m.id); setOpen(false); ref.current?.querySelector('.model-btn')?.focus() }}
              />
              <span>
                <span className="model-name">{m.name}{m.disabled && <span className="soon">{t('Snart', 'Soon')}</span>}</span>
                <span className="model-desc">{t(m.desc)}</span>
              </span>
              <span className="model-check"><Icon name="check" size={16} /></span>
            </label>
          ))}
        </fieldset>
      )}
    </div>
  )
}
