import { useEffect, useRef, useState } from 'react'
import { useSettings } from '../../context/settings.jsx'
import { useChat } from '../../context/chat.jsx'
import Icon from '../Icon.jsx'
import { copyText, langTag } from '../../lib/dom.js'

// Kopiera, läs upp, tumme upp/ner och generera om
export default function Actions({ text, isLast }) {
  const { t, lang } = useSettings()
  const { regenerate } = useChat()
  const [copyStatus, setCopyStatus] = useState('') // '', 'copied' eller 'failed'
  const timer = useRef(null)
  const [speaking, setSpeaking] = useState(false)
  const [rating, setRating] = useState(null)
  const canSpeak = typeof window !== 'undefined' && 'speechSynthesis' in window

  useEffect(() => () => { if (canSpeak) window.speechSynthesis.cancel() }, [canSpeak])
  const mounted = useRef(true)
  useEffect(() => () => { mounted.current = false; clearTimeout(timer.current) }, [])

  const copy = async () => {
    const done = await copyText(text)
    if (!mounted.current) return
    // Töm först så att ett nytt klick annonseras igen av skärmläsare (#162)
    clearTimeout(timer.current)
    setCopyStatus('')
    timer.current = setTimeout(() => {
      setCopyStatus(done ? 'copied' : 'failed')
      // Felet står kvar tills nästa klick, så att man hinner läsa instruktionen
      if (done) timer.current = setTimeout(() => setCopyStatus(''), 4000)
    }, 50)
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

  const copied = copyStatus === 'copied'
  const status = copied ? t('Svaret är kopierat', 'Answer copied')
    : copyStatus === 'failed' ? t('Det gick inte att kopiera. Markera texten och kopiera själv.', 'Couldn’t copy. Select the text and copy it yourself.')
    : rating ? t('Tack för feedbacken!', 'Thanks for the feedback!')
    : ''

  return (
    <div className="actions-row">
      <ActionButton label={copied ? t('Kopierat', 'Copied') : t('Kopiera', 'Copy')} onClick={copy} icon={copied ? 'check' : 'copy'} />
      {canSpeak && (
        <ActionButton label={speaking ? t('Sluta läsa upp', 'Stop reading') : t('Läs upp', 'Read aloud')} onClick={speak} pressed={speaking} icon={speaking ? 'stop' : 'speaker'} />
      )}
      <ActionButton label={t('Bra svar', 'Good answer')} onClick={() => setRating(rating === 'up' ? null : 'up')} pressed={rating === 'up'} icon="thumb" />
      <ActionButton label={t('Dåligt svar', 'Bad answer')} onClick={() => setRating(rating === 'down' ? null : 'down')} pressed={rating === 'down'} icon="thumbDown" />
      {isLast && <ActionButton label={t('Generera om', 'Regenerate')} onClick={regenerate} icon="retry" />}
      <span className="action-status" role="status">{status}</span>
    </div>
  )
}

function ActionButton({ label, onClick, pressed, icon }) {
  return (
    <button className="icon-action" onClick={onClick} aria-pressed={pressed} data-tip={label}>
      <Icon name={icon} size={16} />
      <span className="sr-only">{label}</span>
    </button>
  )
}
