import { useSettings } from '../../context/settings.tsx'
import { useChat, CONTEXT_LIMIT } from '../../context/chat.tsx'
import { focusComposer } from '../../lib/dom.ts'
import Icon from '../ui/Icon.tsx'

// Tokenbar: hur stor del av "kontextfönstret" samtalet använder – meddelanden och svar
export default function TokenBar() {
  const { t } = useSettings()
  const { used, full, restarted, newChat } = useChat()
  const shown = Math.min(used, CONTEXT_LIMIT)
  const pct = Math.round((shown / CONTEXT_LIMIT) * 100)
  const warn = used >= CONTEXT_LIMIT * 0.8
  const fmt = (n: number) => n.toLocaleString('sv-SE')

  return (
    <div className={`tokenbar${warn ? ' is-warn' : ''}`}>
      <div
        className="token-track"
        role="meter"
        aria-label={t('Använt kontextfönster', 'Context window used')}
        aria-valuemin={0}
        aria-valuemax={CONTEXT_LIMIT}
        aria-valuenow={shown}
        aria-valuetext={`${fmt(shown)} / ${fmt(CONTEXT_LIMIT)} tokens (${pct} %)`}
      >
        <span className="token-seg" style={{ width: `${pct}%` }} />
      </div>
      <div className="token-legend" aria-hidden="true">
        <span className="token-total">{fmt(shown)} / {fmt(CONTEXT_LIMIT)} tokens ({pct} %)</span>
      </div>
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
          <button type="button" className="btn-secondary" onClick={() => { newChat(); focusComposer() }}>
            <Icon name="edit" size={16} /> {t('Starta ny chatt', 'Start new chat')}
          </button>
        )}
      </div>
    </div>
  )
}
