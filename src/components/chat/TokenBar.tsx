import type { CSSProperties } from 'react'
import { useSettings } from '../../context/settings.tsx'
import { useChat, CONTEXT_LIMIT } from '../../context/chat.tsx'
import { focusComposer } from '../../lib/dom.ts'
import Icon from '../ui/Icon.tsx'

const fmt = (n: number) => n.toLocaleString('sv-SE')

function useTokens() {
  const { used } = useChat()
  const shown = Math.min(used, CONTEXT_LIMIT)
  return { shown, pct: Math.round((shown / CONTEXT_LIMIT) * 100), warn: used >= CONTEXT_LIMIT * 0.8 }
}

// Tokenmätaren: hur stor del av "kontextfönstret" samtalet använder, som en ring i skrivfältet (#184).
// Procenten syns bredvid ringen när chatten börjar bli full; skärmläsare får talen via meter-rollen.
export default function TokenBar() {
  const { t } = useSettings()
  const { shown, pct, warn } = useTokens()
  const total = `${fmt(shown)} / ${fmt(CONTEXT_LIMIT)} tokens (${pct} %)`

  return (
    <div className={`tokenbar${warn ? ' is-warn' : ''}`} style={{ '--pct': pct } as CSSProperties}>
      <div
        className="token-track"
        title={total}
        role="meter"
        aria-label={t('Använt kontextfönster', 'Context window used')}
        aria-valuemin={0}
        aria-valuemax={CONTEXT_LIMIT}
        aria-valuenow={shown}
        aria-valuetext={total}
      >
        <span className="token-seg" />
      </div>
      <span className="token-pct" aria-hidden="true">{pct} %</span>
      <div className="token-legend" aria-hidden="true">
        <span className="token-total">{total}</span>
      </div>
    </div>
  )
}

// Statusraden under fältets knappar: ligger sist i koden, så att Tabb följer ordningen man ser (#184).
// role=status finns från start, så att meddelandena läses upp när de dyker upp.
export function TokenNotice() {
  const { t } = useSettings()
  const { full, restarted, newChat } = useChat()
  const { warn } = useTokens()

  return (
    <div className="token-notice">
      <p id="token-status" role="status">
        {full
          ? t('Chatten är full. Starta en ny chatt för att fortsätta – den här finns kvar i chatthistoriken.', 'This chat is full. Start a new chat to continue – this one stays in your chat history.')
          : warn
            ? t('Chatten är snart full. När den är det behöver du starta en ny chatt.', 'This chat is almost full. When it is, you’ll need to start a new one.')
            : restarted
              ? t('Chatten var full, så frågan startade en ny chatt. Den förra finns kvar i chatthistoriken.', 'The chat was full, so your question started a new chat. The previous one stays in your chat history.')
              : ''}
      </p>
      {full && (
        <button type="button" className="btn" onClick={() => { newChat(); focusComposer() }}>
          <Icon name="edit" size={16} /> {t('Starta ny chatt', 'Start new chat')}
        </button>
      )}
    </div>
  )
}
