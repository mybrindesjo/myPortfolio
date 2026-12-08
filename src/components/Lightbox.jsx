import { useEffect, useRef } from 'react'
import { img, useSettings } from '../context/settings.jsx'

// Förstorad bild i en modal dialog, med pilar mellan bilderna (#144). Används av projektgalleriet
// och av bilderna under svaren. images: [{ src, alt }]; index: vald bild eller null (stängd).
// Dialogen ger fokus tillbaka till knappen som öppnade den när den stängs.
export default function Lightbox({ images, index, onIndex }) {
  const { t } = useSettings()
  const dialogRef = useRef(null)

  useEffect(() => {
    const d = dialogRef.current
    if (!d) return
    if (index !== null && !d.open) {
      d.showModal()
      // Fokus på Stäng: ett Esc stänger direkt, i stället för att först stänga en tooltip
      d.querySelector('.lightbox-close')?.focus()
    }
    if (index === null && d.open) d.close()
  }, [index])

  const step = (dir) => onIndex((index + dir + images.length) % images.length)
  const close = () => onIndex(null)
  const current = index !== null ? images[index] : null

  return (
    <dialog
      ref={dialogRef}
      className="lightbox"
      aria-label={current && (current.alt || t(`Bild ${index + 1} av ${images.length}`, `Image ${index + 1} of ${images.length}`))}
      // Esc hanteras här, direkt, i stället för via close-händelsen: den kommer asynkront och kunde
      // stänga en bild som hunnit öppnas igen (snabbt Esc + Enter). Dialogen stängs sedan av effekten
      onCancel={(e) => { e.preventDefault(); close() }}
      onClick={(e) => e.target === e.currentTarget && close()}
      onKeyDown={(e) => {
        // Alt+← är webbläsarens Bakåt – bara rena piltryck bläddrar
        if (images.length < 2 || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return
        if (e.key === 'ArrowRight') step(1)
        if (e.key === 'ArrowLeft') step(-1)
      }}
    >
      {current && (
        <figure>
          <img src={img(current.src)} alt={current.alt ?? ''} />
          <figcaption>
            {images.length > 1 && (
              <button className="pill-btn" onClick={() => step(-1)} aria-label={t('Föregående', 'Previous')} data-tip={t('Föregående', 'Previous')}>←</button>
            )}
            <span aria-hidden="true">{index + 1} / {images.length}</span>
            {/* Läses upp när man bläddrar (WCAG 4.1.3) */}
            <span className="sr-only" aria-live="polite">
              {t(`Bild ${index + 1} av ${images.length}`, `Image ${index + 1} of ${images.length}`)}{current.alt ? `: ${current.alt}` : ''}
            </span>
            {images.length > 1 && (
              <button className="pill-btn" onClick={() => step(1)} aria-label={t('Nästa', 'Next')} data-tip={t('Nästa', 'Next')}>→</button>
            )}
            <button className="pill-btn lightbox-close" onClick={close}>{t('Stäng', 'Close')}</button>
          </figcaption>
        </figure>
      )}
    </dialog>
  )
}
