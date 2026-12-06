import { useEffect, useId, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { useSettings } from '../settings.jsx'
import { useChat, preferences } from '../chat.jsx'
import { topics } from '../data/assistant.js'
import { projects } from '../data/projects.js'
import { agents } from '../data/agents.js'
import Icon from './Icon.jsx'

// Kommandopalett (⌘K / Ctrl+K): sök bland frågor, projekt, agenter och inställningar.
// Combobox-mönstret enligt ARIA APG: fokus stannar i sökfältet, pilarna flyttar
// det aktiva alternativet (aria-activedescendant), Enter kör, Esc stänger.
// <dialog> med showModal() gör resten av sidan inaktiv och fångar fokus.
export default function CommandPalette({ open, onClose, sidebar }) {
  const { t, theme, lang, toggleTheme, toggleLang, xray, setXray, sendKey, setSendKey } = useSettings()
  const { ask, busy, newChat, agent, setAgent, prefs, togglePref } = useChat()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const dialogRef = useRef(null)
  const inputRef = useRef(null)
  const returnTo = useRef(null)
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const id = useId()

  const focusInput = () => setTimeout(() => document.getElementById('ask-input')?.focus({ preventScroll: true }), 50)
  const goHome = () => { if (pathname !== '/' && !pathname.startsWith('/projekt/')) navigate('/') }
  const onOff = (on) => (on ? t('på', 'on') : t('av', 'off'))

  // Alla kommandon. focus: 'input' = skrivfältet efteråt, annars tillbaka dit fokus var
  const commands = [
    ...topics.map((tp) => ({
      id: `topic-${tp.id}`, group: 'topics', icon: tp.icon, label: t(tp.question),
      keywords: tp.keywords.join(' '), disabled: busy, focus: 'input',
      run: () => { goHome(); ask(t(tp.question), tp) },
    })),
    ...projects.map((p) => ({
      id: `project-${p.slug}`, group: 'projects', icon: 'folder', label: p.name,
      keywords: t('projekt', 'project'), focus: 'none',
      run: () => navigate(`/projekt/${p.slug}`),
    })),
    ...agents.map((a) => ({
      id: `agent-${a.id}`, group: 'agents', icon: a.icon,
      label: `${t('Agent', 'Agent')}: ${t(a.name)}`,
      hint: agent === a.id ? t('Aktiv · ny chatt', 'Active · new chat') : t('Ny chatt', 'New chat'),
      keywords: `${t('agent', 'agent')} ${t(a.desc)}`, focus: 'input',
      run: () => { newChat(); setAgent(a.id); navigate('/') },
    })),
    { id: 'page-new', group: 'pages', icon: 'edit', label: t('Ny chatt', 'New chat'), keywords: 'ny chatt new chat', focus: 'input', run: () => { newChat(); navigate('/') } },
    { id: 'page-agents', group: 'pages', icon: 'users', label: t('Visa alla agenter', 'Show all agents'), keywords: 'agenter agents', focus: 'none', run: () => navigate('/agenter') },
    { id: 'page-sidebar', group: 'pages', icon: 'panel', label: sidebar.collapsed ? t('Visa sidopanelen', 'Show sidebar') : t('Dölj sidopanelen', 'Hide sidebar'), keywords: 'sidopanel sidebar meny menu', focus: 'none', run: sidebar.toggle, desktopOnly: true },
    { id: 'set-theme', group: 'settings', icon: theme === 'light' ? 'moon' : 'sun', label: theme === 'light' ? t('Byt till mörkt tema', 'Switch to dark theme') : t('Byt till ljust tema', 'Switch to light theme'), keywords: 'tema theme mörkt ljust dark light', focus: 'return', run: toggleTheme },
    { id: 'set-lang', group: 'settings', icon: 'globe', label: lang === 'sv' ? 'Switch to English' : 'Byt till svenska', keywords: 'språk language svenska english', focus: 'return', run: toggleLang },
    { id: 'set-xray', group: 'settings', icon: 'scan', label: `${t('Röntgenläge', 'X-ray mode')}: ${onOff(xray)}`, hint: xray ? t('Stäng av', 'Turn off') : t('Slå på', 'Turn on'), keywords: 'röntgen xray x-ray struktur structure', focus: 'return', run: () => setXray(!xray) },
    { id: 'set-send', group: 'settings', icon: 'send', label: `${t('Skicka med', 'Send with')} ${sendKey === 'enter' ? t('Ctrl/⌘ + Enter', 'Ctrl/⌘ + Enter') : 'Enter'}`, keywords: 'skicka send enter kortkommando shortcut', focus: 'return', run: () => setSendKey(sendKey === 'enter' ? 'mod' : 'enter') },
    ...preferences.map((p) => ({
      id: `pref-${p.id}`, group: 'settings', icon: 'sliders',
      label: `${t(p.name)}: ${onOff(prefs[p.id])}`, hint: prefs[p.id] ? t('Stäng av', 'Turn off') : t('Slå på', 'Turn on'),
      keywords: `${t('preferenser', 'preferences')} ${t(p.desc)}`, focus: 'return', run: () => togglePref(p.id),
    })),
  ]

  const groupNames = {
    topics: t('Frågor', 'Questions'),
    projects: t('Projekt', 'Projects'),
    agents: t('Agenter', 'Agents'),
    pages: t('Gå till', 'Go to'),
    settings: t('Inställningar', 'Settings'),
  }

  const mobile = typeof window !== 'undefined' && window.matchMedia('(max-width: 900px)').matches
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean)
  // Träff i namnet går före träff bara i nyckelorden; grupperna sorteras efter sin bästa träff
  const score = (c) => (words.every((w) => c.label.toLowerCase().includes(w)) ? 0 : 1)
  const matches = commands
    .filter((c) => !(c.desktopOnly && mobile))
    .filter((c) => words.every((w) => `${c.label} ${c.keywords ?? ''}`.toLowerCase().includes(w)))
    .map((c) => ({ ...c, score: score(c) }))
  const groups = Object.keys(groupNames)
    .map((g) => ({ g, items: matches.filter((c) => c.group === g).sort((a, b) => a.score - b.score) }))
    .filter((x) => x.items.length)
    .sort((a, b) => a.items[0].score - b.items[0].score)
  const results = groups.flatMap((x) => x.items) // samma ordning som på skärmen
  const current = results[Math.min(active, results.length - 1)]

  // Öppna och stäng den modala dialogen
  useEffect(() => {
    const d = dialogRef.current
    if (!d) return
    if (open && !d.open) {
      returnTo.current = document.activeElement
      setQuery('')
      setActive(0)
      d.showModal()
      inputRef.current?.focus()
    } else if (!open && d.open) {
      d.close()
    }
  }, [open])

  // Håll det aktiva alternativet synligt i listan
  useEffect(() => {
    if (!open || !current) return
    document.getElementById(`${id}-${current.id}`)?.scrollIntoView({ block: 'nearest' })
  }, [open, current, id])

  const close = (focus = 'return') => {
    onClose()
    if (focus === 'input') focusInput()
    else if (focus === 'return') setTimeout(() => returnTo.current?.isConnected && returnTo.current.focus(), 0)
  }

  const run = (c) => {
    if (!c || c.disabled) return
    c.run()
    close(c.focus)
  }

  const onKeyDown = (e) => {
    if (!results.length) return
    if (e.key === 'ArrowDown') { e.preventDefault(); setActive((i) => (Math.min(i, results.length - 1) + 1) % results.length) }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((i) => (Math.min(i, results.length - 1) - 1 + results.length) % results.length) }
    else if (e.key === 'Enter') { e.preventDefault(); run(current) }
  }

  return (
    <dialog
      ref={dialogRef}
      className="palette"
      aria-labelledby={`${id}-title`}
      onCancel={(e) => { e.preventDefault(); close('return') }}
      onClick={(e) => { if (e.target === dialogRef.current) close('return') }}
    >
      <h2 id={`${id}-title`} className="sr-only">{t('Kommandopalett', 'Command palette')}</h2>
      <div className="palette-search">
        <Icon name="search" size={18} />
        <input
          ref={inputRef}
          type="text"
          role="combobox"
          aria-label={t('Sök efter frågor, projekt, agenter och inställningar', 'Search questions, projects, agents and settings')}
          aria-expanded="true"
          aria-controls={`${id}-list`}
          aria-autocomplete="list"
          aria-activedescendant={current ? `${id}-${current.id}` : undefined}
          placeholder={t('Sök eller skriv ett kommando…', 'Search or type a command…')}
          value={query}
          onChange={(e) => { setQuery(e.target.value); setActive(0) }}
          onKeyDown={onKeyDown}
          autoComplete="off"
          spellCheck="false"
        />
        <kbd>Esc</kbd>
      </div>

      <div id={`${id}-list`} role="listbox" aria-label={t('Träffar', 'Results')} className="palette-list">
        {groups.map(({ g, items }) => (
          <div key={g} role="group" aria-labelledby={`${id}-g-${g}`}>
            <p id={`${id}-g-${g}`} className="palette-group" role="presentation">{groupNames[g]}</p>
            {items.map((c) => (
              <div
                key={c.id}
                id={`${id}-${c.id}`}
                role="option"
                aria-selected={c === current}
                aria-disabled={c.disabled || undefined}
                className="palette-option"
                onPointerMove={() => setActive(results.indexOf(c))}
                onClick={() => run(c)}
              >
                <Icon name={c.icon} size={17} />
                <span className="palette-label">{c.label}</span>
                {c.hint && <span className="palette-hint">{c.hint}</span>}
              </div>
            ))}
          </div>
        ))}
      </div>
      <p className="palette-empty" role="status">
        {results.length ? <span className="sr-only">{t(`${results.length} träffar`, `${results.length} results`)}</span> : t('Inga träffar', 'No results')}
      </p>
      <p className="palette-help" aria-hidden="true">
        <span><kbd>↑</kbd><kbd>↓</kbd> {t('välj', 'select')}</span>
        <span><kbd>Enter</kbd> {t('öppna', 'open')}</span>
        <span><kbd>Esc</kbd> {t('stäng', 'close')}</span>
      </p>
    </dialog>
  )
}
