import { useEffect, useRef } from 'react'

// Esc som stänger något – men inte när en modal dialog (eller annat i `ignore`)
// ligger ovanpå, för då är det den som ska stängas först.
// target/capture: var lyssnaren sitter. Standard är window i bubbelfasen.
// Den som stänger något markerar trycket med preventDefault, så att ett Esc bara stänger ett lager.
// last: för det understa lagret (röntgenläget). Väntar tills alla andra lyssnare har kört
// och stänger bara om ingen annan redan har tagit hand om trycket.
type EscapeOptions = { ignore?: string; target?: EventTarget; capture?: boolean; last?: boolean }

export function useEscape(
  onEscape: (e: KeyboardEvent) => void,
  active = true,
  { ignore = 'dialog[open]', target, capture = false, last = false }: EscapeOptions = {},
) {
  const latest = useRef(onEscape)
  useEffect(() => { latest.current = onEscape })

  useEffect(() => {
    if (!active) return
    const node = target ?? window
    const onKey = (ev: Event) => {
      const e = ev as KeyboardEvent
      if (e.key !== 'Escape' || e.defaultPrevented || document.querySelector(ignore)) return
      if (last) {
        setTimeout(() => { if (!e.defaultPrevented) latest.current(e) }, 0)
        return
      }
      e.preventDefault()
      latest.current(e)
    }
    node.addEventListener('keydown', onKey, capture)
    return () => node.removeEventListener('keydown', onKey, capture)
  }, [active, ignore, target, capture, last])
}
