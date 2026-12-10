import { Link } from 'react-router'
import { useSettings } from '../../context/settings.tsx'
import { useChat } from '../../context/chat.tsx'
import Icon from '../ui/Icon.tsx'
import { sources, topicSources } from '../../data/sources.ts'

// Källor: visar vad svaret bygger på, så att det går att granska
export default function Sources({ topicId, onAsk }: { topicId?: string; onAsk: (id: string) => void }) {
  const { t } = useSettings()
  const { busy } = useChat()
  const ids = topicId ? topicSources[topicId] : undefined
  if (!ids?.length) return null

  return (
    <div className="sources">
      <span className="sources-title" aria-hidden="true">{t('Källor:', 'Sources:')}</span>
      <ol aria-label={t('Källor till svaret', 'Sources for the answer')}>
        {ids.map((id) => {
          const src = sources[id]
          const content = (
            <>
              {/* Hela namnet i en sr-only-text, så att inget extra blanksteg hamnar före kommat */}
              <span aria-hidden="true">{t(src.label)}</span>
              <span className="sr-only">{t(src.label)}, {t(src.detail)}</span>
            </>
          )
          const to = src.to
          let el
          if (to && 'href' in to) {
            el = (
              <a className="source" href={to.href} target="_blank" rel="noreferrer" title={t(src.detail)}>
                {content}
                <Icon name="external" size={13} />
                <span className="sr-only"> {t('(öppnas i ny flik)', '(opens in a new tab)')}</span>
              </a>
            )
          } else if (to && 'project' in to) {
            el = <Link className="source" to={`/projekt/${to.project}`} title={t(src.detail)} draggable={false}>{content}</Link>
          } else if (to && 'topic' in to && to.topic !== topicId) {
            const topic = to.topic
            el = <button className="source" onClick={() => onAsk(topic)} disabled={busy} title={t(src.detail)}>{content}</button>
          } else {
            el = <span className="source is-static" title={t(src.detail)}>{content}</span>
          }
          return <li key={id}>{el}</li>
        })}
      </ol>
    </div>
  )
}
