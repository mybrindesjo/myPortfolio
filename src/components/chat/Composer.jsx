import { useEffect, useRef, useState } from 'react'
import { useSettings } from '../../settings.jsx'
import { useChat, preferences } from '../../chat.jsx'
import Icon from '../Icon.jsx'
import { agentById } from '../../data/agents.js'
import { fileSize } from '../../lib/format.js'
import PrefsPanel from './PrefsPanel.jsx'
import TokenBar from './TokenBar.jsx'

const MAX_FILES = 5

export default function Composer({ inputRef }) {
  const { t, lang, sendKey } = useSettings()
  const { ask, stop, busy, prefs, agent, setAgent } = useChat()
  const [prefsOpen, setPrefsOpen] = useState(false)
  const prefsRef = useRef(null)
  const activePrefs = preferences.filter((p) => prefs[p.id])
  const [value, setValue] = useState('')
  const [files, setFiles] = useState([])
  const [note, setNote] = useState('')
  const [listening, setListening] = useState(false)
  const recRef = useRef(null)
  const fileRef = useRef(null)
  const Recognition = typeof window !== 'undefined' && (window.SpeechRecognition || window.webkitSpeechRecognition)
  const canSend = !busy && (value.trim() || files.length)

  // Väx med texten, max ~6 rader
  useEffect(() => {
    const el = inputRef.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = `${Math.min(el.scrollHeight, 200)}px`
  }, [value, inputRef])

  useEffect(() => () => recRef.current?.abort(), [])

  // Stäng preferenspanelen vid klick utanför eller Esc
  useEffect(() => {
    if (!prefsOpen) return
    const onDown = (e) => { if (!prefsRef.current?.contains(e.target)) setPrefsOpen(false) }
    const onKey = (e) => {
      if (e.key === 'Escape' && !document.querySelector('dialog[open]')) { setPrefsOpen(false); prefsRef.current?.querySelector('.prefs-btn')?.focus() }
    }
    document.addEventListener('pointerdown', onDown)
    document.addEventListener('keydown', onKey)
    return () => { document.removeEventListener('pointerdown', onDown); document.removeEventListener('keydown', onKey) }
  }, [prefsOpen])

  const send = () => {
    if (!canSend) return
    recRef.current?.stop()
    ask(value, undefined, files.map(({ name, size }) => ({ name, size })))
    setValue('')
    setFiles([])
    setNote('')
  }

  // Bara namn och storlek används – filens innehåll läses aldrig
  const addFiles = (list) => {
    const next = [...files, ...Array.from(list)].slice(0, MAX_FILES)
    setFiles(next)
    setNote(next.length === MAX_FILES
      ? t(`Max ${MAX_FILES} filer`, `Max ${MAX_FILES} files`)
      : t(`${next.length} fil(er) bifogade`, `${next.length} file(s) attached`))
    inputRef.current?.focus()
  }
  const removeFile = (i) => {
    setFiles((f) => f.filter((_, j) => j !== i))
    setNote(t('Filen är borttagen', 'File removed'))
    inputRef.current?.focus()
  }

  // Röstinmatning med webbläsarens taligenkänning
  const toggleMic = () => {
    if (listening) { recRef.current?.stop(); return }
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
    <div className="composer-wrap">
      <form
        aria-label={t('Skriv meddelande', 'Write a message')}
        className={`composer${listening ? ' is-listening' : ''}`}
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
                <button type="button" className="file-remove" onClick={() => removeFile(i)} title={t('Ta bort', 'Remove')}>
                  <span className="sr-only">{t('Ta bort', 'Remove')} {f.name}</span>
                  <Icon name="close" size={14} />
                </button>
              </li>
            ))}
          </ul>
        )}
        <label htmlFor="ask-input" className="sr-only">{t('Skriv ett meddelande till My-assistenten', 'Write a message to the My assistant')}</label>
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
          placeholder={listening ? t('Lyssnar…', 'Listening…') : t('Fråga vad som helst om My', 'Ask anything about My')}
          aria-describedby="composer-hint"
          maxLength={8000}
        />
        <div className="composer-bar">
          <input
            ref={fileRef}
            type="file"
            multiple
            hidden
            onChange={(e) => { if (e.target.files.length) addFiles(e.target.files); e.target.value = '' }}
          />
          <button
            type="button"
            className="icon-action"
            onClick={() => fileRef.current?.click()}
            disabled={files.length >= MAX_FILES}
            title={t('Bifoga fil', 'Attach file')}
          >
            <Icon name="clip" />
            <span className="sr-only">{t('Bifoga fil', 'Attach file')}</span>
          </button>
          <div className="prefs" ref={prefsRef}>
            <button
              type="button"
              className="prefs-btn"
              aria-expanded={prefsOpen}
              aria-controls="prefs-panel"
              onClick={() => setPrefsOpen((v) => !v)}
            >
              <Icon name="sliders" size={16} />
              <span className="prefs-label">{t('Preferenser', 'Preferences')}</span>
              {activePrefs.length > 0 && (
                <span className="prefs-count">
                  {activePrefs.length}<span className="sr-only"> {t('aktiva', 'active')}</span>
                </span>
              )}
            </button>
            {prefsOpen && <PrefsPanel />}
          </div>
          {agent !== 'general' && (
            <span className="agent-chip">
              <Icon name={agentById[agent].icon} size={14} />
              {t(agentById[agent].name)}
              <button type="button" onClick={() => { setAgent('general'); inputRef.current?.focus() }} title={t('Byt till generell', 'Switch to general')}>
                <span className="sr-only">{t('Sluta använda agenten', 'Stop using the agent')} {t(agentById[agent].name)}</span>
                <Icon name="close" size={12} />
              </button>
            </span>
          )}
          <span className="sr-only" role="status">{note}</span>
          <span className="spacer" />
          {Recognition && (
            <button type="button" className="icon-action" onClick={toggleMic} aria-pressed={listening} title={t('Röstinmatning', 'Voice input')}>
              <Icon name="mic" />
              <span className="sr-only">{listening ? t('Sluta lyssna', 'Stop listening') : t('Röstinmatning', 'Voice input')}</span>
            </button>
          )}
          {busy ? (
            <button type="button" className="send is-stop" onClick={stop} title={t('Stoppa', 'Stop')}>
              <span className="sr-only">{t('Stoppa svaret', 'Stop the answer')}</span>
              <span className="stop-icon" aria-hidden="true" />
            </button>
          ) : (
            <button type="submit" className="send" disabled={!canSend} title={t('Skicka', 'Send')}>
              <span className="sr-only">{t('Skicka', 'Send')}</span>
              <Icon name="arrowUp" size={18} />
            </button>
          )}
        </div>
      </form>
      <TokenBar />
      <p className="disclaimer" id="composer-hint">
        <span className="kbd-hint">
          {sendKey === 'enter'
            ? <><kbd>Enter</kbd> {t('skickar', 'sends')} · <kbd>Shift</kbd> + <kbd>Enter</kbd> {t('ny rad', 'new line')}</>
            : <><kbd>Ctrl/⌘</kbd> + <kbd>Enter</kbd> {t('skickar', 'sends')} · <kbd>Enter</kbd> {t('ny rad', 'new line')}</>}
          {' · '}
        </span>
        {t('Förskrivna svar – inget du skriver eller bifogar sparas.', 'Pre-written answers – nothing you type or attach is stored.')}
      </p>
    </div>
  )
}
