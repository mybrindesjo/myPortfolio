import { Link } from 'react-router'
import type { EvidenceTarget } from '../../types.ts'
import { useChat } from '../../context/chat.tsx'
import { topicById } from '../../data/assistant.ts'
import { projects } from '../../data/projects.ts'
import { useSettings } from '../../context/settings.tsx'

// Länk till bevis: ett ämne i chatten eller ett projekt i canvasen
export default function EvidenceLink({ link }: { link: EvidenceTarget }) {
  const { t } = useSettings()
  const { ask, busy } = useChat()
  if (link.project) {
    const p = projects.find((x) => x.slug === link.project)
    if (!p) return null
    return <Link to={`/projekt/${p.slug}`} className="evidence-link">{t(p.name)}</Link>
  }
  const tp = link.topic ? topicById[link.topic] : undefined
  if (!tp) return null
  return (
    <button className="evidence-link" onClick={() => ask(t(tp.question), tp)} disabled={busy}>
      {t(tp.question)}
    </button>
  )
}
