import { useState } from 'react'
import { useSettings } from '../../context/settings.tsx'

// Långa meddelanden (t.ex. en inklistrad annons) fälls ihop
export default function Bubble({ text }: { text: string }) {
  const { t } = useSettings()
  const [open, setOpen] = useState(false)
  const long = text.length > 320
  return (
    <div className="bubble">
      <p>{long && !open ? `${text.slice(0, 280).trim()}…` : text}</p>
      {long && (
        <button className="bubble-more" aria-expanded={open} onClick={() => setOpen(!open)}>
          {open ? t('Visa mindre', 'Show less') : t('Visa hela', 'Show all')}
        </button>
      )}
    </div>
  )
}
