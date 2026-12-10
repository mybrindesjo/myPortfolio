import { useEffect, useRef, useState, type RefObject } from 'react'
import { useSettings } from '../../context/settings.tsx'
import { useChat } from '../../context/chat.tsx'
import Icon from '../ui/Icon.tsx'
import { agentById } from '../../data/agents.ts'
import { fileSize } from '../../lib/format.ts'
import TokenBar from './TokenBar.tsx'

const MAX_FILES = 5

export default function Composer({ inputRef }: { inputRef: RefObject<HTMLTextAreaElement | null> }) {
  const { t, lang, sendKey } = useSettings()
  const { ask, stop, busy, full, agent, setAgent } = useChat()
  const [value, setValue] = useState('')
  const [files, setFiles] = useState<File[]>([])
  const [note, setNote] = useState('')
  const [listening, setListening] = useState(false)
  const recRef = useRef<SpeechRecognitionLike | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)
  const Recognition = typeof window !== 'undefined' ? (window.SpeechRecognition ?? window.webkitSpeechRecognition) : undefined
  // En full chatt går också att skicka i: frågan startar då en ny chatt (#189)
  const canSend = !busy && (value.trim() || files.length)

  // Väx med texten, max ~6 rader
  useEffect(() => {
    const el = inputRef.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = `${Math.min(el.scrollHeight, 200)}px`
  }, [value, inputRef])

  useEffect(() => () => recRef.current?.abort(), [])

  // Skrivfältets höjd som --composer-h, så att scroll-padding håller fokus ovanför det
  // även när det växer med text eller bifogade filer (WCAG 2.4.11, #95)
  const wrapRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = wrapRef.current
    if (!el || typeof ResizeObserver === 'undefined') return
    const root = document.documentElement
    const ro = new ResizeObserver(() => root.style.setProperty('--composer-h', `${Math.ceil(el.offsetHeight)}px`))
    ro.observe(el)
    // Utan skrivfält (t.ex. Agenter) behövs ingen plats för det
    return () => { ro.disconnect(); root.style.setProperty('--composer-h', '0px') }
  }, [])

  const send = () => {
    if (!canSend) return
    recRef.current?.stop()
    ask(value, undefined, files.map(({ name, size }) => ({ name, size })))
    setValue('')
    setFiles([])
    setNote('')
  }

  // Bara namn och storlek används – filens innehåll läses aldrig
  const addFiles = (list: FileList) => {
    const next = [...files, ...Array.from(list)].slice(0, MAX_FILES)
    setFiles(next)
    setNote(next.length === MAX_FILES
      ? t(`Max ${MAX_FILES} filer – ta bort en fil för att bifoga en annan`, `Max ${MAX_FILES} files – remove one to attach another`)
      : t(`${next.length} fil(er) bifogade`, `${next.length} file(s) attached`))
    inputRef.current?.focus()
  }
  const removeFile = (i: number) => {
    const name = files[i]?.name
    setFiles((f) => f.filter((_, j) => j !== i))
    setNote(t(`${name} är borttagen`, `${name} removed`))
    inputRef.current?.focus()
  }

  // Röstinmatning med webbläsarens taligenkänning
  const toggleMic = () => {
    if (listening) { recRef.current?.stop(); return }
    if (!Recognition) return
    const rec = new Recognition()
    rec.lang = lang === 'sv' ? 'sv-SE' : 'en-US'
    rec.interimResults = true
    rec.onresult = (e) => setValue(Array.from(e.results).map((r) => r[0].transcript).join(''))
    rec.onend = () => { setListening(false); inputRef.current?.focus() }
    rec.onerror = () => setListening(false)
    recRef.current = rec
    rec.start()
    setListening(true)
  }

  return (
    <div className="composer-wrap" ref={wrapRef}>
      <form
        aria-label={t('Skriv meddelande', 'Write a message')}
        className={`composer${listening ? ' is-listening' : ''}`}
        data-tour="composer"
        onSubmit={(e) => { e.preventDefault(); send() }}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => { e.preventDefault(); if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files) }}
      >
        {files.length > 0 && (
          <ul className="file-list" aria-label={t('Bifogade filer', 'Attached files')}>
            {files.map((f, i) => (
              <li key={`${f.name}-${i}`} className="file-chip">
                <Icon name="file" size={16} />
                <span className="file-name">{f.name}</span>
                <span className="file-size">{fileSize(f.size)}</span>
                <button type="button" className="file-remove" onClick={() => removeFile(i)} data-tip={t('Ta bort', 'Remove')}>
                  <span className="sr-only">{t('Ta bort', 'Remove')} {f.name}</span>
                  <Icon name="close" size={14} />
                </button>
              </li>
            ))}
          </ul>
        )}
        {/* Agenten på en egen rad ovanför, så att textfältet behåller sin bredd (#123) */}
        {agent !== 'general' && (
          <div className="agent-row">
            <span className="agent-chip">
              <Icon name={agentById[agent].icon} size={14} />
              {t(agentById[agent].name)}
              <button type="button" onClick={() => { setAgent('general'); inputRef.current?.focus() }} data-tip={t('Sluta använda agenten', 'Stop using the agent')}>
                <span className="sr-only">{t('Sluta använda agenten', 'Stop using the agent')} {t(agentById[agent].name)}</span>
                <Icon name="close" size={12} />
              </button>
            </span>
          </div>
        )}
        {/* + bifogar en fil direkt (#118). Står före textfältet i koden så att Tabb följer den visuella ordningen */}
        <button
          type="button"
          className="icon-action plus-btn"
          onClick={() => fileRef.current?.click()}
          disabled={files.length >= MAX_FILES}
          data-tip={t('Bifoga fil', 'Attach file')}
        >
          <Icon name="plus" />
          <span className="sr-only">{t('Bifoga fil', 'Attach file')}</span>
        </button>
        <label htmlFor="ask-input" className="sr-only">{t('Fråga mig vad som helst – meddelande till My Brindesjö', 'Ask me anything – message to My Brindesjö')}</label>
        <textarea
          id="ask-input"
          ref={inputRef}
          rows={1}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key !== 'Enter' || e.nativeEvent.isComposing) return
            const mod = e.ctrlKey || e.metaKey
            if (sendKey === 'enter' ? !e.shiftKey : mod) { e.preventDefault(); send() }
          }}
          placeholder={full ? t('Ställ en fråga för att starta en ny chatt', 'Ask a question to start a new chat') : listening ? t('Lyssnar…', 'Listening…') : t('Fråga mig vad som helst', 'Ask me anything')}
          aria-describedby="token-status composer-hint"
          maxLength={8000}
        />
        <div className="composer-bar">
          <input
            ref={fileRef}
            type="file"
            multiple
            hidden
            onChange={(e) => { if (e.target.files?.length) addFiles(e.target.files); e.target.value = '' }}
          />
          <span className="sr-only" role="status">{note}</span>
          <span className="spacer" />
          {Recognition && (
            <button type="button" className="icon-action" onClick={toggleMic} aria-pressed={listening} data-tip={listening ? t('Sluta lyssna', 'Stop listening') : t('Röstinmatning (webbläsarens taligenkänning)', 'Voice input (the browser’s speech recognition)')}>
              <Icon name="mic" />
              <span className="sr-only">{listening ? t('Sluta lyssna', 'Stop listening') : t('Röstinmatning', 'Voice input')}</span>
            </button>
          )}
          {busy ? (
            <button type="button" className="send is-stop" onClick={stop} data-tip={t('Stoppa svaret', 'Stop the answer')}>
              <span className="sr-only">{t('Stoppa svaret', 'Stop the answer')}</span>
              <span className="stop-icon" aria-hidden="true" />
            </button>
          ) : (
            <button
              type="submit"
              className="send"
              disabled={!canSend}
              aria-keyshortcuts={sendKey === 'enter' ? 'Enter' : 'Control+Enter Meta+Enter'}
              data-tip={`${t('Skicka', 'Send')} (${sendKey === 'enter' ? 'Enter' : 'Ctrl/⌘ + Enter'})`}
            >
              <span className="sr-only">{t('Skicka', 'Send')}</span>
              <Icon name="arrowUp" size={18} />
            </button>
          )}
        </div>
      </form>
      {/* Tangenttipset för skärmläsare: skicka-tangenten går att ställa in, så Enter kan ge en ny rad (#184) */}
      <span id="composer-hint" className="sr-only">
        {sendKey === 'enter'
          ? t('Enter skickar, Shift + Enter ger ny rad.', 'Enter sends, Shift + Enter adds a new line.')
          : t('Ctrl eller ⌘ + Enter skickar, Enter ger ny rad.', 'Ctrl or ⌘ + Enter sends, Enter adds a new line.')}
      </span>
      <TokenBar />
    </div>
  )
}
