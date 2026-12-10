import { useEffect, useId, useRef, useState , type KeyboardEvent } from 'react'
import { useNavigate } from 'react-router'
import { useSettings, accents } from '../../context/settings.tsx'
import { useChat } from '../../context/chat.tsx'
import { topics } from '../../data/assistant.ts'
import { projects } from '../../data/projects.ts'
import { agents } from '../../data/agents.ts'
import Icon from '../../components/ui/Icon.tsx'
import { focusComposer, focusHeading, isMobile } from '../../lib/dom.ts'
import { useGoHome } from '../../hooks/useGoHome.ts'

// Kommandopalett (⌘K / Ctrl+K): sök bland frågor, projekt, agenter och inställningar.
// Combobox-mönstret enligt ARIA APG: fokus stannar i sökfältet, pilarna flyttar
// det aktiva alternativet (aria-activedescendant), Enter kör, Esc stänger.
// <dialog> med showModal() gör resten av sidan inaktiv och fångar fokus.
// Ett kommando i paletten. focus: vart fokus går efteråt
type Focus = 'input' | 'heading' | 'return' | 'none'
type Command = {
  id: string
  group: string
  icon: string
  label: string
  keywords?: string
  hint?: string
  disabled?: boolean
  desktopOnly?: boolean
  focus: Focus
  run: () => void | Promise<void>
}
type Props = { open: boolean; onClose: () => void; sidebar: { collapsed: boolean; toggle: () => void } }

export default function CommandPalette({ open, onClose, sidebar }: Props) {
  const { t, theme, themeChoice, setTheme, accent, setAccent, lang, toggleTheme, toggleLang, xray, setXray, sendKey, setSendKey, setTour } = useSettings()
  const { ask, busy, newChat, agent, setAgent } = useChat()
  const navigate = useNavigate()
  const goHome = useGoHome()
  const dialogRef = useRef<HTMLDialogElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const returnTo = useRef<HTMLElement | null>(null)
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const id = useId()

  const onOff = (on: boolean) => (on ? t('på', 'on') : t('av', 'off'))

  // Alla kommandon. focus: 'input' = skrivfältet efteråt, annars tillbaka dit fokus var
  const commands: Command[] = [
    ...topics.map((tp) => ({
      id: `topic-${tp.id}`, group: 'topics', icon: tp.icon, label: t(tp.question),
      keywords: tp.keywords.join(' '), disabled: busy, focus: 'input' as const,
      hint: busy ? t('Vänta tills svaret är klart', 'Wait for the answer to finish') : '',
      run: () => { goHome(); ask(t(tp.question), tp) },
    })),
    ...projects.map((p) => ({
      id: `project-${p.slug}`, group: 'projects', icon: 'folder', label: t(p.name),
      keywords: t('projekt', 'project'), focus: 'none' as const,
      run: () => navigate(`/projekt/${p.slug}`),
    })),
    ...agents.map((a) => ({
      id: `agent-${a.id}`, group: 'agents', icon: a.icon,
      label: `${t('Agent', 'Agent')}: ${t(a.name)}`,
      hint: agent === a.id ? t('Aktiv – startar en ny chatt', 'Active – starts a new chat') : t('Startar en ny chatt', 'Starts a new chat'),
      keywords: `${t('agent', 'agent')} ${t(a.desc)}`, focus: 'input' as const,
      run: () => { newChat(); setAgent(a.id); navigate('/') },
    })),
    { id: 'page-new', group: 'pages', icon: 'edit', label: t('Ny chatt', 'New chat'), keywords: 'ny chatt new chat', focus: 'input' as const, run: () => { newChat(); navigate('/') } },
    { id: 'page-overview', group: 'pages', icon: 'file', label: t('Visa översikten', 'Show overview'), keywords: 'översikt overview cv rekryterare recruiter sammanfattning summary', focus: 'heading' as const, run: () => navigate('/oversikt') },
    { id: 'page-agents', group: 'pages', icon: 'users', label: t('Visa alla agenter', 'Show all agents'), keywords: 'agenter agents', focus: 'heading' as const, run: () => navigate('/agenter') },
    // Turen öppnas först när paletten har stängt och lämnat tillbaka fokus
    { id: 'page-tour', group: 'pages', icon: 'help', label: t('Visa introduktionen', 'Show introduction'), keywords: 'tur guide introduktion intro tour hjälp help', focus: 'none' as const, run: () => { goHome(); setTimeout(() => setTour(true), 60) } },
    { id: 'page-sidebar', group: 'pages', icon: 'panel', label: sidebar.collapsed ? t('Visa sidopanelen', 'Show sidebar') : t('Dölj sidopanelen', 'Hide sidebar'), keywords: 'sidopanel sidebar meny menu', focus: 'none' as const, run: sidebar.toggle, desktopOnly: true },
    { id: 'set-theme', group: 'settings', icon: theme === 'light' ? 'moon' : 'sun', label: theme === 'light' ? t('Byt till mörkt tema', 'Switch to dark theme') : t('Byt till ljust tema', 'Switch to light theme'), keywords: 'tema theme mörkt ljust dark light', focus: 'return' as const, run: toggleTheme },
    // Följ enhetens tema (#108); syns bara när ett eget tema är valt
    ...(themeChoice === 'system' ? [] : [{ id: 'set-theme-system', group: 'settings', icon: 'monitor', label: t('Följ systemets tema', 'Follow system theme'), keywords: 'tema theme system enhet device automatiskt automatic', focus: 'return' as const, run: () => setTheme('system') }]),
    ...accents.map((a) => ({
      id: `accent-${a.id}`, group: 'settings', icon: 'palette',
      label: `${t('Accentfärg', 'Accent colour')}: ${t(a.name)}`,
      hint: accent === a.id ? t('Används nu', 'In use') : undefined,
      keywords: 'accent färg colour color tema theme', focus: 'return' as const, run: () => setAccent(a.id),
    })),
    { id: 'set-lang', group: 'settings', icon: 'globe', label: lang === 'sv' ? 'Switch to English' : 'Byt till svenska', keywords: 'språk language svenska english', focus: 'return' as const, run: toggleLang },
    { id: 'set-xray', group: 'settings', icon: 'scan', label: `${t('Röntgenläge', 'X-ray mode')}: ${onOff(xray)}`, hint: xray ? t('Stäng av', 'Turn off') : t('Slå på', 'Turn on'), keywords: 'röntgen xray x-ray struktur structure', focus: 'return' as const, run: () => setXray(!xray) },
    { id: 'set-send', group: 'settings', icon: 'send', label: `${t('Skicka meddelande med', 'Send message with')}: ${sendKey === 'enter' ? 'Enter' : 'Ctrl/⌘ + Enter'}`, hint: `${t('Byt till', 'Switch to')} ${sendKey === 'enter' ? 'Ctrl/⌘ + Enter' : 'Enter'}`, keywords: 'skicka send enter kortkommando shortcut', focus: 'return' as const, run: () => setSendKey(sendKey === 'enter' ? 'mod' : 'enter') },
  ]

  const groupNames: Record<string, string> = {
    topics: t('Frågor', 'Questions'),
    projects: t('Projekt', 'Projects'),
    agents: t('Agenter', 'Agents'),
    pages: t('Navigering', 'Navigation'),
    settings: t('Inställningar', 'Settings'),
  }

  const mobile = isMobile()
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean)
  // Träff i namnet går före träff bara i nyckelorden; grupperna sorteras efter sin bästa träff
  const score = (c: Command) => (words.every((w) => c.label.toLowerCase().includes(w)) ? 0 : 1)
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
      returnTo.current = document.activeElement as HTMLElement | null
      setQuery('')
      setActive(0)
      d.showModal()
      inputRef.current?.focus()
    } else if (!open && d.open) {
      // Stängd utifrån (⌘K igen): lämna tillbaka fokus om det låg i paletten
      const inside = d.contains(document.activeElement) || document.activeElement === document.body
      d.close()
      // Töm redan nu, så att fältet är tomt när paletten öppnas nästa gång
      setQuery('')
      setActive(0)
      if (inside && returnTo.current?.isConnected) returnTo.current.focus()
    }
  }, [open])

  // Håll det aktiva alternativet synligt i listan
  useEffect(() => {
    if (!open || !current) return
    document.getElementById(`${id}-${current.id}`)?.scrollIntoView({ block: 'nearest' })
  }, [open, current, id])

  const close = (focus: Focus = 'return') => {
    onClose()
    if (focus === 'input') focusComposer(50)
    else if (focus === 'heading') focusHeading(50) // ny sida: skärmläsaren hör var man hamnat
    else if (focus === 'return') setTimeout(() => returnTo.current?.isConnected && returnTo.current.focus(), 0)
  }

  const run = (c?: Command) => {
    if (!c || c.disabled) return
    c.run()
    close(c.focus)
  }

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (!results.length || e.nativeEvent.isComposing) return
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
      <h2 id={`${id}-title`} className="sr-only">{t('Sök och kommandon', 'Search and commands')}</h2>
      <div className="palette-search">
        <Icon name="search" size={18} />
        <input
          ref={inputRef}
          type="text"
          role="combobox"
          aria-label={t('Sök efter frågor, projekt, agenter och inställningar', 'Search questions, projects, agents and settings')}
          // Bara expanderad när dialogen är öppen; den stängda dialogen ligger kvar i DOM:en,
          // och ett kvarglömt aria-expanded="true" fick Esc att aldrig stänga röntgenläget (#88)
          aria-expanded={open && results.length > 0}
          aria-controls={`${id}-list`}
          aria-autocomplete="list"
          aria-activedescendant={current ? `${id}-${current.id}` : undefined}
          placeholder={t('Sök bland frågor, projekt och inställningar…', 'Search questions, projects and settings…')}
          value={query}
          onChange={(e) => { setQuery(e.target.value); setActive(0) }}
          onKeyDown={onKeyDown}
          autoComplete="off"
          spellCheck="false"
        />
        <button type="button" className="icon-btn palette-close" onClick={() => close('return')} data-tip={t('Stäng', 'Close')}>
          <span className="sr-only">{t('Stäng', 'Close')}</span>
          <Icon name="close" size={16} />
        </button>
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
        {results.length
          ? <span className="sr-only">{results.length === 1 ? t('1 träff', '1 result') : t(`${results.length} träffar`, `${results.length} results`)}</span>
          : t('Inga träffar', 'No results')}
      </p>
      <p className="palette-help" aria-hidden="true">
        <span><kbd>↑</kbd><kbd>↓</kbd> {t('bläddra', 'move')}</span>
        <span><kbd>Enter</kbd> {t('välj', 'select')}</span>
        <span><kbd>Esc</kbd> {t('stäng', 'close')}</span>
      </p>
    </dialog>
  )
}
