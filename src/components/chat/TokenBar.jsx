import { useSettings } from '../../context/settings.jsx'
import { useChat, answerText, preferences, tokens, CONTEXT_LIMIT } from '../../context/chat.jsx'

// Tokenbar: hur stor del av "kontextfönstret" samtalet använder – preferenser, meddelanden och svar
export default function TokenBar() {
  const { t } = useSettings()
  const { messages, prefs } = useChat()
  const parts = [
    { id: 'prefs', n: preferences.filter((p) => prefs[p.id]).reduce((n, p) => n + tokens(t(p.desc)), 0) },
    { id: 'msgs', n: messages.reduce((n, m) => n + tokens(m.question), 0) },
    { id: 'answers', n: messages.filter((m) => m.status === 'done').reduce((n, m) => n + tokens(answerText(t, m)), 0) },
  ]
  const total = parts.reduce((n, p) => n + p.n, 0)
  const pct = Math.min(100, Math.round((total / CONTEXT_LIMIT) * 100))
  const fmt = (n) => n.toLocaleString('sv-SE')

  return (
    <div className="tokenbar">
      <div
        className="token-track"
        role="meter"
        aria-label={t('Använt kontextfönster', 'Context window used')}
        aria-valuemin={0}
        aria-valuemax={CONTEXT_LIMIT}
        aria-valuenow={Math.min(total, CONTEXT_LIMIT)}
        aria-valuetext={`${fmt(total)} / ${fmt(CONTEXT_LIMIT)} tokens (${pct} %)`}
      >
        <span className="token-seg" style={{ width: `${Math.min(100, (total / CONTEXT_LIMIT) * 100)}%` }} />
      </div>
      <div className="token-legend" aria-hidden="true">
        <span className="token-total">{fmt(total)} / {fmt(CONTEXT_LIMIT)} tokens ({pct} %)</span>
      </div>
    </div>
  )
}
