import { Link } from 'react-router'
import { useSettings } from '../../context/settings.jsx'
import { useChat } from '../../context/chat.jsx'
import Icon from '../Icon.jsx'
import { sources, topicSources } from '../../data/sources.js'

// Källor: visar vad svaret bygger på, så att det går att granska
export default function Sources({ topicId, onAsk }) {
  const { t } = useSettings()
  const { busy } = useChat()
  const ids = topicSources[topicId]
  if (!ids?.length) return null

  return (
    <div className="sources">
      <span className="sources-title" aria-hidden="true">{t('Källor', 'Sources')}</span>
      <ol aria-label={t('Källor till svaret', 'Sources for the answer')}>
        {ids.map((id, i) => {
          const src = sources[id]
          const content = (
            <>
              <span className="source-num" aria-hidden="true">{i + 1}</span>
              {/* Hela namnet i en sr-only-text, så att inget extra blanksteg hamnar före kommat */}
              <span aria-hidden="true">{t(src.label)}</span>
              <span className="sr-only">{t(src.label)}, {t(src.detail)}</span>
            </>
          )
          const to = src.to ?? {}
          let el
          if (to.href) {
            el = (
              <a className="source" href={to.href} target="_blank" rel="noreferrer" title={t(src.detail)}>
                {content}
                <Icon name="external" size={13} />
                <span className="sr-only"> {t('(öppnas i ny flik)', '(opens in a new tab)')}</span>
              </a>
            )
          } else if (to.project) {
            el = <Link className="source" to={`/projekt/${to.project}`} title={t(src.detail)} draggable={false}>{content}</Link>
          } else if (to.topic && to.topic !== topicId) {
            el = <button className="source" onClick={() => onAsk(to.topic)} disabled={busy} title={t(src.detail)}>{content}</button>
          } else {
            el = <span className="source is-static" title={t(src.detail)}>{content}</span>
          }
          return <li key={id}>{el}</li>
        })}
      </ol>
    </div>
  )
}
