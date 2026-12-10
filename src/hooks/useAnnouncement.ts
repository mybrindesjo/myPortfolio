import { useCallback, useEffect, useRef, useState } from 'react'

// Ett kort statusmeddelande för skärmläsare (role="status"), t.ex. "Kopierat".
// show() tömmer först och sätter meddelandet efter 50 ms, så att samma text annonseras
// igen vid ett nytt klick (#162). Med ms döljs det efter så lång tid, annars står det
// kvar tills nästa meddelande. Används av svarsknapparna och matchningen.
export function useAnnouncement<T extends string>() {
  const [message, setMessage] = useState<T | ''>('')
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const last = useRef<T | ''>('') // senast begärda meddelandet, även medan det väntar
  const mounted = useRef(true)
  useEffect(() => {
    mounted.current = true
    return () => { mounted.current = false; clearTimeout(timer.current) }
  }, [])

  const show = useCallback((next: T | '', ms = 0) => {
    last.current = next
    clearTimeout(timer.current)
    setMessage('')
    timer.current = setTimeout(() => {
      setMessage(next)
      if (ms) timer.current = setTimeout(() => { last.current = ''; setMessage('') }, ms)
    }, 50)
  }, [])

  return {
    message,
    show,
    // Senast begärda meddelandet och om komponenten finns kvar (efter t.ex. en await)
    pending: () => last.current,
    isMounted: () => mounted.current,
  }
}
