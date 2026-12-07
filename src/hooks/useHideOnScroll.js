import { useEffect, useState } from 'react'
import { flushSync } from 'react-dom'

// Sant när man scrollar nedåt, falskt när man scrollar uppåt eller är högst upp (#115).
// Används för att låta toppraden och flikraden glida undan på mobil.
// Små rörelser och studsen förbi sidans slut i Safari ignoreras.
export function useHideOnScroll(disabled = false, { top = 80, step = 8 } = {}) {
  const [hidden, setHidden] = useState(false)

  useEffect(() => {
    let last = window.scrollY
    const onScroll = () => {
      const y = window.scrollY
      const end = document.documentElement.scrollHeight - window.innerHeight
      if (y <= top) { setHidden(false); last = y; return }
      if (y > end) return
      const delta = y - last
      if (Math.abs(delta) < step) return
      setHidden(delta > 0)
      last = y
    }
    // Fokus in i en dold rad: visa den direkt, innan webbläsaren rullar fram den, så att sidan inte hoppar
    const onFocus = (e) => {
      if (e.target.closest?.('.topbar, .tabbar')) flushSync(() => setHidden(false))
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    document.addEventListener('focusin', onFocus)
    return () => {
      window.removeEventListener('scroll', onScroll)
      document.removeEventListener('focusin', onFocus)
    }
  }, [top, step])

  return hidden && !disabled
}
