import { useEffect, useRef, useState } from 'react'
import { img, useSettings } from '../context/settings.jsx'

// Bildgalleri. Klicka på en bild för att se den större (Esc/pilar för att bläddra).
export default function Gallery({ images, alt }) {
  const { t } = useSettings()
  const [index, setIndex] = useState(null)
  const dialogRef = useRef(null)

  useEffect(() => {
    const d = dialogRef.current
    if (!d) return
    if (index !== null && !d.open) d.showModal()
    if (index === null && d.open) d.close()
  }, [index])

  const step = (dir) => setIndex((i) => (i + dir + images.length) % images.length)

  return (
    <>
      <div className={`gallery count-${Math.min(images.length, 4)}`}>
        {images.map((src, i) => (
          <button key={src} className="gallery-item" onClick={() => setIndex(i)}>
            <img src={img(src)} alt={`${alt} – ${t('bild', 'image')} ${i + 1}`} loading="lazy" />
          </button>
        ))}
      </div>

      <dialog
        ref={dialogRef}
        className="lightbox"
        onClose={() => setIndex(null)}
        onClick={(e) => e.target === e.currentTarget && setIndex(null)}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') step(1)
          if (e.key === 'ArrowLeft') step(-1)
        }}
      >
        {index !== null && (
          <figure>
            <img src={img(images[index])} alt={`${alt} – ${t('bild', 'image')} ${index + 1}`} />
            <figcaption>
              {images.length > 1 && (
                <button className="pill-btn" onClick={() => step(-1)} aria-label={t('Föregående', 'Previous')} data-tip={t('Föregående', 'Previous')}>←</button>
              )}
              <span>{index + 1} / {images.length}</span>
              {images.length > 1 && (
                <button className="pill-btn" onClick={() => step(1)} aria-label={t('Nästa', 'Next')} data-tip={t('Nästa', 'Next')}>→</button>
              )}
              <button className="pill-btn" onClick={() => setIndex(null)}>{t('Stäng', 'Close')}</button>
            </figcaption>
          </figure>
        )}
      </dialog>
    </>
  )
}
