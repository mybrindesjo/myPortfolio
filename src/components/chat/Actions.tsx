import { useEffect, useState } from 'react'
import { useSettings } from '../../context/settings.tsx'
import { useChat } from '../../context/chat.tsx'
import Icon from '../ui/Icon.tsx'
import { copyText, langTag } from '../../lib/dom.ts'
import { useAnnouncement } from '../../hooks/useAnnouncement.ts'

// Kopiera, läs upp, tumme upp/ner och generera om
export default function Actions({ text, isLast }: { text: string; isLast: boolean }) {
  const { t, lang } = useSettings()
  const { regenerate } = useChat()
  // Statusraden visar bara meddelandet från den senaste handlingen (#164)
  const { message, show, pending, isMounted } = useAnnouncement<'copied' | 'failed' | 'thanks'>()
  const [speaking, setSpeaking] = useState(false)
  const [rating, setRating] = useState<'up' | 'down' | null>(null)
  const canSpeak = typeof window !== 'undefined' && 'speechSynthesis' in window

  useEffect(() => () => { if (canSpeak) window.speechSynthesis.cancel() }, [canSpeak])
  const copy = async () => {
    const done = await copyText(text)
    if (!isMounted()) return
    // Felet står kvar tills nästa klick, så att man hinner läsa instruktionen
    show(done ? 'copied' : 'failed', done ? 4000 : 0)
  }

  // Tacket visas en gång när man ger betyg, inte när man tar bort det
  const rate = (value: 'up' | 'down') => {
    const next = rating === value ? null : value
    setRating(next)
    if (next) show('thanks', 4000)
    else if (pending() === 'thanks') show('')
  }

  const speak = () => {
    const synth = window.speechSynthesis
    if (speaking) { synth.cancel(); setSpeaking(false); return }
    synth.cancel()
    const u = new SpeechSynthesisUtterance(text)
    u.lang = langTag(lang)
    u.onend = u.onerror = () => setSpeaking(false)
    synth.speak(u)
    setSpeaking(true)
  }

  const copied = message === 'copied'
  const texts = {
    copied: t('Svaret är kopierat', 'Answer copied'),
    failed: t('Det gick inte att kopiera. Markera texten och kopiera själv.', 'Couldn’t copy. Select the text and copy it yourself.'),
    thanks: t('Tack för feedbacken!', 'Thanks for the feedback!'),
  }
  const status = message ? texts[message] : ''

  return (
    <div className="actions-row">
      <ActionButton label={copied ? t('Kopierat', 'Copied') : t('Kopiera', 'Copy')} onClick={copy} icon={copied ? 'check' : 'copy'} />
      {canSpeak && (
        <ActionButton label={speaking ? t('Sluta läsa upp', 'Stop reading') : t('Läs upp', 'Read aloud')} onClick={speak} pressed={speaking} icon={speaking ? 'stop' : 'speaker'} />
      )}
      <ActionButton label={t('Bra svar', 'Good answer')} onClick={() => rate('up')} pressed={rating === 'up'} icon="thumb" />
      <ActionButton label={t('Dåligt svar', 'Bad answer')} onClick={() => rate('down')} pressed={rating === 'down'} icon="thumbDown" />
      {isLast && <ActionButton label={t('Generera om', 'Regenerate')} onClick={regenerate} icon="retry" />}
      <span className="action-status" role="status">{status}</span>
    </div>
  )
}

type ButtonProps = { label: string; onClick: () => void; pressed?: boolean; icon: string }

function ActionButton({ label, onClick, pressed, icon }: ButtonProps) {
  return (
    <button className="icon-action" onClick={onClick} aria-pressed={pressed} data-tip={label}>
      <Icon name={icon} size={16} />
      <span className="sr-only">{label}</span>
    </button>
  )
}
