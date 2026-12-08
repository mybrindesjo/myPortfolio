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
    if (index !== null && !d.open) d.showModal()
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
      onClose={close}
      onClick={(e) => e.target === e.currentTarget && close()}
      onKeyDown={(e) => {
        if (images.length < 2) return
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
            <span>{index + 1} / {images.length}</span>
            {images.length > 1 && (
              <button className="pill-btn" onClick={() => step(1)} aria-label={t('Nästa', 'Next')} data-tip={t('Nästa', 'Next')}>→</button>
            )}
            <button className="pill-btn" onClick={close}>{t('Stäng', 'Close')}</button>
          </figcaption>
        </figure>
      )}
    </dialog>
  )
}
