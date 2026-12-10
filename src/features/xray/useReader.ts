import { useEffect, useRef, useState } from 'react'
import type { RefObject } from 'react'
import { linearize } from './reader.ts'
import type { ReaderItem } from './reader.ts'
import { langTag } from '../../lib/dom.ts'
import { reducedMotion } from '../../context/chat.tsx'
import type { Lang } from '../../types.ts'

type ReaderOptions = { lang: Lang; exclude: RefObject<HTMLElement | null>[]; paused: boolean }

// Läser upp sidan del för del, med markering av det som läses
export function useReader({ lang, exclude, paused }: ReaderOptions) {
  const [items, setItems] = useState<ReaderItem[]>([])
  const [index, setIndex] = useState(-1)
  const [playing, setPlaying] = useState(false)
  const [, redraw] = useState(0)
  const idxRef = useRef(-1)
  const playRef = useRef(false) // sätts direkt, så att en avbruten uppläsning inte går vidare
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const canSpeak = typeof window !== 'undefined' && 'speechSynthesis' in window

  const build = () => {
    const root = document.querySelector('.app')
    const list = root ? linearize(root, lang, exclude.map((r) => r.current)) : []
    setItems(list)
    return list
  }

  const stopSpeech = () => {
    clearTimeout(timer.current)
    if (canSpeak) window.speechSynthesis.cancel()
  }

  const go = (i: number, list: ReaderItem[], autoplay: boolean) => {
    if (i < 0 || i >= list.length) { playRef.current = false; setPlaying(false); return }
    idxRef.current = i
    setIndex(i)
    const item = list[i]
    if (item.el.isConnected) item.el.scrollIntoView({ block: 'nearest', behavior: reducedMotion() ? 'auto' : 'smooth' })
    stopSpeech()
    if (!autoplay) return
    const advance = () => { if (playRef.current && idxRef.current === i) go(i + 1, list, true) }
    if (canSpeak) {
      const u = new SpeechSynthesisUtterance(item.text)
      u.lang = langTag(lang)
      u.rate = 1.1
      u.onend = advance
      window.speechSynthesis.speak(u)
    } else {
      timer.current = setTimeout(advance, 1600)
    }
  }

  const toggle = () => {
    if (playRef.current) { playRef.current = false; setPlaying(false); stopSpeech(); return }
    const fresh = index < 0 || index >= items.length - 1
    const list = fresh ? build() : items
    playRef.current = true
    setPlaying(true)
    go(fresh ? 0 : index, list, true)
  }
  const step = (d: number) => {
    const list = items.length ? items : build()
    const i = Math.max(0, Math.min(list.length - 1, index + d))
    go(i, list, playRef.current)
  }

  // Pausa när panelen blir inert (mobilmenyn öppnas): rösten ska inte läsa sidan bakom menyn.
  // Platsen sparas, så Fortsätt går vidare därifrån när menyn har stängts.
  useEffect(() => {
    if (paused && playRef.current) { playRef.current = false; setPlaying(false); stopSpeech() }
  }, [paused]) // eslint-disable-line react-hooks/exhaustive-deps

  // Stoppa uppläsningen när röntgenläget stängs; rita om markeringen vid scroll
  useEffect(() => {
    const onScroll = () => redraw((n) => n + 1)
    window.addEventListener('scroll', onScroll, true)
    window.addEventListener('resize', onScroll)
    return () => {
      playRef.current = false
      clearTimeout(timer.current)
      if (canSpeak) window.speechSynthesis.cancel()
      window.removeEventListener('scroll', onScroll, true)
      window.removeEventListener('resize', onScroll)
    }
  }, [canSpeak])

  const current = index >= 0 ? items[index] : null
  let box: { top: number; left: number; width: number; height: number } | null = null
  if (current?.el.isConnected) {
    const r = current.el.getBoundingClientRect()
    if (r.width || r.height) box = { top: r.top, left: r.left, width: r.width, height: r.height }
  }

  return {
    index, total: items.length, current, box, playing, toggle,
    prev: () => step(-1), next: () => step(1),
  }
}
