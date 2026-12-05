import { useEffect, useRef, useState } from 'react'
import { useSettings } from '../settings.jsx'

export const reducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

// Användarens fråga som chattbubbla
export function UserMsg({ children }) {
  const { t } = useSettings()
  return (
    <div className="msg-user">
      <span className="sr-only">{t('Fråga:', 'Question:')} </span>
      {children}
    </div>
  )
}

// Assistentens svar med avatar
export function BotMsg({ children, typing = false }) {
  return (
    <div className="msg-bot">
      <span className="bot-avatar" aria-hidden="true">✦</span>
      <div className="bot-body">
        <p className="bot-name" aria-hidden="true">My-assistenten</p>
        {typing && <Typing />}
        <div className="bot-content">{children}</div>
      </div>
    </div>
  )
}

export function Typing() {
  const { t } = useSettings()
  return (
    <div className="typing">
      <span className="sr-only">{t('Assistenten skriver', 'The assistant is typing')}</span>
      <i aria-hidden="true" /><i aria-hidden="true" /><i aria-hidden="true" />
    </div>
  )
}

// En fråga + ett svar. Svaret "skrivs" fram när det scrollas in i bild.
// Innehållet finns alltid i DOM:en (för skärmläsare och sökmotorer).
export default function Turn({ id, question, children, instant = false, className = '' }) {
  const ref = useRef(null)
  const [state, setState] = useState(instant ? 'done' : 'idle')

  useEffect(() => {
    if (state !== 'idle') return
    const el = ref.current
    if (!el || reducedMotion() || !('IntersectionObserver' in window)) return setState('done')
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return
        io.disconnect()
        setState('thinking')
      },
      { rootMargin: '0px 0px -15% 0px' }
    )
    io.observe(el)
    return () => io.disconnect()
  }, [state])

  // Kort "skriver…" innan svaret visas
  useEffect(() => {
    if (state !== 'thinking') return
    const timer = setTimeout(() => setState('done'), 550)
    return () => clearTimeout(timer)
  }, [state])

  return (
    <section id={id} ref={ref} className={`turn is-${state} ${className}`} aria-label={question}>
      <UserMsg>{question}</UserMsg>
      <div className="turn-bot">
        <span className="bot-avatar" aria-hidden="true">✦</span>
        <div className="bot-body">
          <p className="bot-name" aria-hidden="true">My-assistenten</p>
          {state === 'thinking' && <div className="typing" aria-hidden="true"><i /><i /><i /></div>}
          <div className="bot-content">{children}</div>
        </div>
      </div>
    </section>
  )
}
