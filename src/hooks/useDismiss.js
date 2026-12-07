import { useEffect, useRef } from 'react'
import { useEscape } from './useEscape.js'

// Stäng en meny eller panel vid klick utanför `ref` och vid Esc.
// onClose får 'outside', 'escape' eller 'blur' – vid Esc brukar fokus flyttas tillbaka till knappen.
// capture: lyssna på Esc i capture-fasen och stoppa händelsen, så att inget
// annat (t.ex. mobilmenyn) stängs av samma tryck.
// blur: stäng också när fokus lämnar `ref` med tangentbord, så att en öppen meny
// inte döljer det element som får fokus (WCAG 2.4.11).
export function useDismiss(ref, open, onClose, { capture = false, blur = false } = {}) {
  const latest = useRef(onClose)
  useEffect(() => { latest.current = onClose })

  useEffect(() => {
    if (!open) return
    const onDown = (e) => { if (!ref.current?.contains(e.target)) latest.current('outside') }
    document.addEventListener('pointerdown', onDown)
    return () => document.removeEventListener('pointerdown', onDown)
  }, [open, ref])

  useEffect(() => {
    const el = ref.current
    if (!open || !blur || !el) return
    // relatedTarget är null vid t.ex. klick på något som inte tar fokus – det sköts av pointerdown ovan
    const onOut = (e) => { if (e.relatedTarget && !el.contains(e.relatedTarget)) latest.current('blur') }
    el.addEventListener('focusout', onOut)
    return () => el.removeEventListener('focusout', onOut)
  }, [open, blur, ref])

  useEscape((e) => {
    if (capture) e.stopPropagation()
    latest.current('escape')
  }, open, { target: document, capture })
}
