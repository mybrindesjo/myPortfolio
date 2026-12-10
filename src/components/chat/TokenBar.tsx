import { useSettings } from '../../context/settings.tsx'
import { useChat, CONTEXT_LIMIT } from '../../context/chat.tsx'

// Tokenbar: hur stor del av "kontextfönstret" samtalet använder – meddelanden och svar
export default function TokenBar() {
  const { t } = useSettings()
  const { used, full, restarted } = useChat()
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
      {/* Status och siffror på samma rad: statusen till vänster, siffrorna till höger (#189) */}
      <div className="token-legend">
        <p id="token-status" role="status">
          {/* Omstarten sägs först, så att den inte trängs undan om den nya chatten genast blir nästan full */}
          {full
            ? t('Chatten är full. Nästa fråga startar en ny chatt. Den här finns kvar i chatthistoriken.', 'This chat is full. Your next question starts a new chat. This one stays in your chat history.')
            : restarted
              ? t('Chatten var full, så frågan startade en ny chatt. Den förra finns kvar i chatthistoriken.', 'The chat was full, so your question started a new chat. The previous one stays in your chat history.')
              : warn
                ? t('Chatten är snart full. När den är full startar nästa fråga en ny chatt.', 'This chat is almost full. Once it’s full, your next question will start a new chat.')
                : ''}
        </p>
        <span className="token-total" aria-hidden="true">{fmt(shown)} / {fmt(CONTEXT_LIMIT)} tokens ({pct} %)</span>
      </div>
    </div>
  )
}
