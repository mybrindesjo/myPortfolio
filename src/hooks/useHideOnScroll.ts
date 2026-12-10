import { useEffect, useRef } from 'react'

// Låter toppraden och flikraden glida undan när man scrollar nedåt och komma tillbaka
// uppåt eller högst upp på sidan (#115). Små rörelser och studsen förbi sidans slut i
// Safari ignoreras.
// Läget sätts som data-bars="hidden" på <html> direkt, utan React-tillstånd: annars
// renderas hela layouten om mitt i scrollningen, vilket kan få den att hacka (#132).
export function useHideOnScroll(disabled = false, { top = 80, step = 8 } = {}) {
  const off = useRef(disabled)

  useEffect(() => {
    const root = document.documentElement
    const set = (hidden: boolean) => {
      if (hidden && !off.current) root.dataset.bars = 'hidden'
      else delete root.dataset.bars
    }
    let last = window.scrollY
    const onScroll = () => {
      const y = window.scrollY
      // Hårlinjen under toppraden syns bara när sidan är scrollad (#184).
      // Skrivs bara när läget ändras, så att stilen inte räknas om vid varje scrollhändelse
      const scrolled = y > 0
      if (scrolled !== ('scrolled' in root.dataset)) {
        if (scrolled) root.dataset.scrolled = ''
        else delete root.dataset.scrolled
      }
      const end = root.scrollHeight - window.innerHeight
      if (y <= top) { set(false); last = y; return }
      if (y > end) return
      const delta = y - last
      if (Math.abs(delta) < step) return
      set(delta > 0)
      last = y
    }
    // Fokus in i en dold rad: visa den direkt, innan webbläsaren rullar fram den, så att sidan inte hoppar
    const onFocus = (e: FocusEvent) => {
      if ((e.target as Element | null)?.closest?.('.topbar, .tabbar')) set(false)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    document.addEventListener('focusin', onFocus)
    return () => {
      window.removeEventListener('scroll', onScroll)
      document.removeEventListener('focusin', onFocus)
      delete root.dataset.bars
      delete root.dataset.scrolled
    }
  }, [top, step])

  // Meny, palett eller tur öppen: raderna syns alltid
  useEffect(() => {
    off.current = disabled
    if (disabled) delete document.documentElement.dataset.bars
  }, [disabled])
}
