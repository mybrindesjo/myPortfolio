import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

// En gemensam tooltip för ikonknappar (#93). Knappen får data-tip="…" med samma text som
// sitt tillgängliga namn. Tooltipen visas vid hover med mus och vid tangentbordsfokus,
// döljs med Esc, går att hovra över (WCAG 1.4.13) och är dold för skärmläsare – namnet
// finns redan i knappen. En knapp vars synliga text (.tip-label) syns visar bara sin
// kompletterande förklaring (data-tip-extra), eller ingen tooltip alls.
const GAP = 6
const MARGIN = 8
const HOVER_DELAY = 150
const LEAVE_DELAY = 120
// Har en tooltip nyss visats visas nästa direkt, när man drar musen längs en rad knappar
const WARM_MS = 600

type Via = 'hover' | 'focus'
type Tip = { el: HTMLElement; via: Via; host: Element }
type TimerName = 'show' | 'hide'

const tipTarget = (node: EventTarget | null) =>
  node instanceof Element ? node.closest<HTMLElement>('[data-tip]') : null
const hasVisibleLabel = (el: HTMLElement) =>
  [...el.querySelectorAll<HTMLElement>('.tip-label')].some((l) => l.offsetWidth > 1)
const tipText = (el: HTMLElement) => (hasVisibleLabel(el) ? el.dataset.tipExtra : el.dataset.tip)
const usable = (el: HTMLElement | null): el is HTMLElement =>
  !!el?.isConnected && !(el as HTMLButtonElement).disabled && !!tipText(el)
const closestTooltip = (node: EventTarget | null) =>
  node instanceof Element ? node.closest<HTMLElement>('.tooltip') : null

export default function Tooltip() {
  // { el, via: 'hover' | 'focus', host }. Texten läses från knappen vid varje rendering,
  // så att den följer med när knappen byter namn (t.ex. Skicka → Stoppa)
  const [tip, setTip] = useState<Tip | null>(null)
  const [, rerender] = useState(0)
  const ref = useRef<HTMLDivElement>(null)
  const shown = useRef(false)
  const timers = useRef<Partial<Record<TimerName, ReturnType<typeof setTimeout> | undefined>>>({})
  const dismissed = useRef<Element | null>(null) // knappen vars tooltip stängdes med Esc, tills fokus flyttas
  const lastShown = useRef(0) // när en tooltip senast syntes

  useEffect(() => {
    const clear = (name: TimerName) => { clearTimeout(timers.current[name]); timers.current[name] = undefined }
    const show = (el: HTMLElement, via: Via) => {
      clear('show'); clear('hide')
      if (!usable(el)) { setTip(null); return }
      // I en öppen modal dialog är allt utanför den inert – lägg tooltipen i dialogen
      const host = el.closest('dialog[open]') ?? document.body
      setTip({ el, via, host })
    }
    const hide = () => { clear('show'); clear('hide'); setTip(null) }
    // När pekaren lämnar: tillbaka till fokus-tooltipen om knappen fortfarande har tangentbordsfokus
    const restore = () => {
      const el = document.activeElement
      if (el instanceof HTMLElement && el.matches('[data-tip]:focus-visible') && el !== dismissed.current) show(el, 'focus')
      else setTip(null)
    }
    const hideSoon = () => { clear('show'); clear('hide'); timers.current.hide = setTimeout(restore, LEAVE_DELAY) }

    const onOver = (e: PointerEvent) => {
      // Tooltipen själv: stanna kvar så att den går att hovra över
      if (closestTooltip(e.target)) { clear('hide'); return }
      const el = tipTarget(e.target)
      if (!el || e.pointerType !== 'mouse') return
      clear('hide')
      clear('show')
      const warm = shown.current || Date.now() - lastShown.current < WARM_MS
      timers.current.show = setTimeout(() => show(el, 'hover'), warm ? 0 : HOVER_DELAY)
    }
    const onOut = (e: PointerEvent) => {
      const from = closestTooltip(e.target) || tipTarget(e.target)
      if (!from) return
      const to = e.relatedTarget
      if (to instanceof Node && (from.contains(to) || closestTooltip(to))) return
      clear('show')
      if (from.matches(':focus-visible')) return // fokus håller kvar tooltipen
      hideSoon()
    }
    const onFocusIn = (e: FocusEvent) => {
      dismissed.current = null
      const el = tipTarget(e.target)
      if (el && e.target instanceof Element && e.target.matches(':focus-visible')) show(el, 'focus')
      else hide()
    }
    // Esc stänger bara tooltipen när en syns – panelen eller dialogen bakom ligger kvar
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || !shown.current) return
      e.preventDefault()
      e.stopPropagation()
      dismissed.current = document.activeElement
      hide()
    }

    document.addEventListener('pointerover', onOver)
    document.addEventListener('pointerout', onOut)
    document.addEventListener('focusin', onFocusIn)
    document.addEventListener('focusout', hideSoon)
    document.addEventListener('pointerdown', hide, true)
    document.addEventListener('keydown', onKey, true)
    window.addEventListener('scroll', hide, { passive: true, capture: true })
    window.addEventListener('resize', hide)
    return () => {
      clear('show'); clear('hide')
      document.removeEventListener('pointerover', onOver)
      document.removeEventListener('pointerout', onOut)
      document.removeEventListener('focusin', onFocusIn)
      document.removeEventListener('focusout', hideSoon)
      document.removeEventListener('pointerdown', hide, true)
      document.removeEventListener('keydown', onKey, true)
      window.removeEventListener('scroll', hide, { capture: true })
      window.removeEventListener('resize', hide)
    }
  }, [])

  // Följ knappen medan tooltipen syns: nytt namn ritas om, inaktiverad eller borttagen knapp döljer den
  useEffect(() => {
    shown.current = !!tip
    if (!tip) return
    const check = () => (usable(tip.el) ? rerender((n) => n + 1) : setTip(null))
    const observer = new MutationObserver(check)
    observer.observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['data-tip', 'data-tip-extra', 'disabled'] })
    return () => { observer.disconnect(); lastShown.current = Date.now() }
  }, [tip])

  // Under knappen, eller ovanför om det inte får plats; alltid inom fönstret.
  // Före målning, så att texten aldrig syns på den förra knappens plats
  useLayoutEffect(() => {
    const box = ref.current
    if (!tip || !box) return
    // Popover: hamnar i webbläsarens översta lager, ovanför öppna dialogrutor. Öppnas före
    // mätningen, eftersom en stängd popover inte har någon storlek
    if (box.showPopover && !box.matches(':popover-open')) box.showPopover()
    const r = tip.el.getBoundingClientRect()
    const w = box.offsetWidth
    const h = box.offsetHeight
    const below = r.bottom + GAP + h <= window.innerHeight - MARGIN
    const top = below ? r.bottom + GAP : Math.max(MARGIN, r.top - GAP - h)
    const left = Math.min(Math.max(MARGIN, r.left + r.width / 2 - w / 2), window.innerWidth - MARGIN - w)
    box.style.top = `${top}px`
    box.style.left = `${left}px`
    box.style.visibility = 'visible'
  })

  if (!tip || !tip.el.isConnected) return null
  return createPortal(
    <div ref={ref} className={`tooltip is-${tip.via}`} popover="manual" aria-hidden="true" style={{ visibility: 'hidden' }}>
      {tipText(tip.el)}
    </div>,
    tip.host,
  )
}
