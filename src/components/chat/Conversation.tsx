import { useEffect, useRef, useState } from 'react'
import { useSettings } from '../../context/settings.tsx'
import { useChat, answerText } from '../../context/chat.tsx'
import Icon from '../ui/Icon.tsx'
import Message from './Message.tsx'

export default function Conversation({ onAsk }: { onAsk: (id: string) => void }) {
  const { t } = useSettings()
  const { messages } = useChat()
  const last = messages[messages.length - 1]
  const lastRef = useRef<HTMLDivElement>(null)
  const [atBottom, setAtBottom] = useState(true)

  // Ny fråga: scrolla så att frågan hamnar överst
  useEffect(() => {
    lastRef.current?.scrollIntoView({ block: 'start', behavior: 'smooth' })
  }, [messages.length])

  // Visa "till senaste"-knappen när man har scrollat upp
  useEffect(() => {
    const onScroll = () => {
      const fromBottom = document.documentElement.scrollHeight - window.scrollY - window.innerHeight
      setAtBottom(fromBottom < 240)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => { window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll) }
  }, [messages])

  // Skärmläsare får hela svaret en gång, inte ord för ord
  const announce = last && last.status !== 'thinking' ? answerText(t, last) : ''

  return (
    <div className="conversation">
      <h1 className="sr-only">{t('Samtal med My Brindesjö', 'Conversation with My Brindesjö')}</h1>
      <div className="sr-only" aria-live="polite">{announce}</div>
      {messages.map((m) => (
        <Message key={m.id} m={m} isLast={m === last} ref={m === last ? lastRef : null} onAsk={onAsk} />
      ))}
      {!atBottom && (
        <button
          className="to-bottom"
          data-tip={t('Till senaste meddelandet', 'Jump to latest message')}
          onClick={() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'smooth' })}
        >
          <span className="sr-only">{t('Till senaste meddelandet', 'Jump to latest message')}</span>
          <Icon name="arrowDown" size={17} />
        </button>
      )}
    </div>
  )
}
