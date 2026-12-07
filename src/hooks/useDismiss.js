import { useEffect, useRef } from 'react'
import { useEscape } from './useEscape.js'

// Stäng en meny eller panel vid klick utanför `ref` och vid Esc.
// onClose får 'outside' eller 'escape' – vid Esc brukar fokus flyttas tillbaka till knappen.
// capture: lyssna på Esc i capture-fasen och stoppa händelsen, så att inget
// annat (t.ex. mobilmenyn) stängs av samma tryck.
export function useDismiss(ref, open, onClose, { capture = false } = {}) {
  const latest = useRef(onClose)
  useEffect(() => { latest.current = onClose })

  useEffect(() => {
    if (!open) return
    const onDown = (e) => { if (!ref.current?.contains(e.target)) latest.current('outside') }
    document.addEventListener('pointerdown', onDown)
    return () => document.removeEventListener('pointerdown', onDown)
  }, [open, ref])

  useEscape((e) => {
    if (capture) e.stopPropagation()
    latest.current('escape')
  }, open, { target: document, capture })
}
