import { useState } from 'react'
import { img, useSettings } from '../../context/settings.tsx'
import Lightbox from './Lightbox.tsx'

// Bildgalleri. Klicka på en bild för att se den större (Esc/pilar för att bläddra).
export default function Gallery({ images, alt }: { images: string[]; alt: string }) {
  const { t } = useSettings()
  const [index, setIndex] = useState<number | null>(null)
  const label = (i: number) => `${alt} – ${t('bild', 'image')} ${i + 1}`

  return (
    <>
      <div className={`gallery count-${Math.min(images.length, 4)}`}>
        {images.map((src, i) => (
          <button key={src} className="gallery-item" onClick={() => setIndex(i)} aria-label={t(`Förstora: ${label(i)}`, `Enlarge: ${label(i)}`)}>
            <img src={img(src)} alt="" loading="lazy" />
          </button>
        ))}
      </div>
      <Lightbox images={images.map((src, i) => ({ src, alt: label(i) }))} index={index} onIndex={setIndex} />
    </>
  )
}
