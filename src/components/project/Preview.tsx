import { useId, useRef, useState, type ReactNode } from 'react'
import type { PreviewInfo } from '../../types.ts'
import { img, useSettings } from '../../context/settings.tsx'
import Icon from '../ui/Icon.tsx'

// Levande förhandsvisning av ett projekt: en publicerad sida eller en Figma-prototyp.
// Laddas först när besökaren klickar, så att inga externa sidor hämtas i onödan.
// På smala skärmar döljs den (CSS) och skärmdumparna visas i stället.
const figmaEmbed = (url: string) => `https://www.figma.com/embed?embed_host=share&url=${encodeURIComponent(url)}`

type Props = { preview: PreviewInfo; name: string; poster?: string; children?: ReactNode }

export default function Preview({ preview, name, poster, children }: Props) {
  const { t } = useSettings()
  const [on, setOn] = useState(false)
  const [mode, setMode] = useState(preview.mode ?? 'desktop')
  const frameRef = useRef<HTMLIFrameElement>(null)
  const startRef = useRef<HTMLButtonElement>(null)
  const wantFocus = useRef(false)
  const noteId = useId()

  const url = mode === 'mobile' && preview.mobileUrl ? preview.mobileUrl : preview.url
  const src = preview.type === 'figma' ? figmaEmbed(url) : url
  const host = preview.type === 'figma' ? 'Figma' : new URL(preview.url).host
  // Mobilläget finns för publicerade sidor och för prototyper som har en egen mobilversion
  const hasModes = preview.type === 'site' || Boolean(preview.mobileUrl)
  const title = `${t(`Förhandsvisning av ${name}`, `${name} preview`)}${mode === 'mobile' ? t(' (mobil)', ' (mobile)') : ''}`

  const start = () => {
    wantFocus.current = true
    setOn(true)
  }

  // Knappen försvinner – lägg fokus i förhandsvisningen först när den har laddats,
  // annars hamnar fokus i en tom ram och nästa Tabb hoppar förbi hela sidan
  const onLoad = () => {
    if (!wantFocus.current) return
    wantFocus.current = false
    frameRef.current?.focus()
  }

  // Stäng: ladda ur förhandsvisningen och ge fokus tillbaka till startknappen
  const stop = () => {
    setOn(false)
    requestAnimationFrame(() => startRef.current?.focus())
  }

  return (
    <div className="preview">
      <div className="preview-bar">
        {children}
        {on && (
          <button type="button" className="preview-close" onClick={stop}>
            <Icon name="close" size={16} /> {t('Stäng förhandsvisningen', 'Close preview')}
          </button>
        )}
        {on && hasModes && (
          <div className="preview-modes" role="group" aria-label={t('Visa som', 'View as')}>
            <button type="button" aria-pressed={mode === 'desktop'} onClick={() => setMode('desktop')}>
              <Icon name="monitor" size={16} /> {t('Dator', 'Desktop')}
            </button>
            <button type="button" aria-pressed={mode === 'mobile'} onClick={() => setMode('mobile')}>
              <Icon name="phone" size={16} /> {t('Mobil', 'Mobile')}
            </button>
          </div>
        )}
      </div>

      <div className="preview-stage">
      {on ? (
        <div className={`preview-frame is-${mode}`}>
          <iframe
            ref={frameRef}
            key={src}
            src={src}
            title={title}
            onLoad={onLoad}
            allow="fullscreen"
            referrerPolicy="no-referrer"
          />
        </div>
      ) : (
        <button type="button" className="preview-start" ref={startRef} onClick={start} aria-describedby={noteId}>
          {poster && <img src={img(poster)} alt="" loading="lazy" />}
          <span className="preview-cta"><Icon name="play" size={16} /> {t('Starta förhandsvisningen', 'Start the preview')}</span>
        </button>
      )}

      <p className="preview-note" id={noteId}>
        {on
          ? t(`Visas från ${host}. Fungerar inte tangentbordet? Använd länken ovan för att öppna i en ny flik.`, `Shown from ${host}. Keyboard not working? Use the link above to open it in a new tab.`)
          : t(`Förhandsvisningen hämtas från ${host} först när du klickar.`, `The preview only loads from ${host} when you click.`)}
      </p>
      </div>
    </div>
  )
}
