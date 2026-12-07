import { useSettings, img } from '../../context/settings.jsx'
import { useChat, answerText, tokens } from '../../context/chat.jsx'
import View from '../Views.jsx'
import Icon from '../Icon.jsx'
import { topicById, fallback } from '../../data/assistant.js'
import { agentById } from '../../data/agents.js'
import { fileSize } from '../../lib/format.js'
import { langTag } from '../../lib/dom.js'
import Bubble from './Bubble.jsx'
import Sources from './Sources.jsx'
import Actions from './Actions.jsx'

const dateFmt = (at, lang) => new Date(at).toLocaleString(langTag(lang), { hour: '2-digit', minute: '2-digit', day: 'numeric', month: 'short' })

export default function Message({ m, isLast, ref, onAsk }) {
  const { t, lang } = useSettings()
  const { prefs } = useChat()
  const data = m.topic ?? fallback
  const full = answerText(t, m)
  const shown = m.status === 'streaming' ? full.split(' ').slice(0, m.count).join(' ') : full
  const done = m.status === 'done'

  return (
    <article className="exchange" ref={ref} aria-label={m.question || t('Bifogad fil', 'Attached file')}>
      {prefs.meta && m.at && (
        <p className="msg-meta">
          <time dateTime={new Date(m.at).toISOString()}>{dateFmt(m.at, lang)}</time>
          {' · '}{tokens(m.question) + (done ? tokens(full) : 0)} tokens
        </p>
      )}
      <div className="msg-user">
        <h2 className="sr-only">{t('Du skrev', 'You wrote')}</h2>
        {m.files?.length > 0 && (
          <ul className="file-list" aria-label={t('Bifogade filer', 'Attached files')}>
            {m.files.map((f, i) => (
              <li key={i} className="file-chip">
                <Icon name="file" size={16} />
                <span className="file-name">{f.name}</span>
                <span className="file-size">{fileSize(f.size)}</span>
              </li>
            ))}
          </ul>
        )}
        {m.question && <Bubble text={m.question} />}
      </div>
      <div className="msg-bot">
        <div className="bot-body">
          <h2 className="sr-only">{t('Assistenten svarade', 'The assistant replied')}</h2>
          {m.status === 'thinking' ? (
            <p className="typing">
              <span className="dots" aria-hidden="true"><i /><i /><i /></span>
              <span className="sr-only">{t('Assistenten skriver…', 'The assistant is typing…')}</span>
            </p>
          ) : (
            <>
              <p className="answer">
                <span className="sr-only">{full}</span>
                <span aria-hidden="true">{shown}{m.status === 'streaming' && <span className="caret" />}</span>
              </p>
              {done && agentById[m.agent]?.lens[m.topic?.id] && (
                <p className="lens">
                  <Icon name={agentById[m.agent].icon} size={16} />
                  <span><strong>{t(agentById[m.agent].name)}:</strong> {t(agentById[m.agent].lens[m.topic.id])}</span>
                </p>
              )}
              {done && m.mode !== 'mini' && m.topic?.images && (
                <div className="mood-images">
                  {/* Stämningsbilder: AI-genererade miljöer utan information – dekorativa, därför alt="" */}
                  {/* srcset: rutnätet har en kolumn först under ca 321 px (då hela bredden minus marginal),
                      annars är bilderna ca 140–215 px breda. 185px är en avvägning: 600 px-versionen räcker
                      för skärmar med hög upplösning, men högre värde skulle få 3x-skärmar att alltid hämta 1200 px */}
                  {m.topic.images.map((src) => (
                    <img
                      key={src}
                      src={img(src)}
                      srcSet={`${img(src.replace('.webp', '-600.webp'))} 600w, ${img(src)} 1200w`}
                      sizes="(max-width: 321px) calc(100vw - 2rem), 185px"
                      alt="" width="1200" height="800" loading="lazy"
                    />
                  ))}
                  <p className="mood-note">{t('Illustrationer: AI-genererade', 'Illustrations: AI-generated')}</p>
                </div>
              )}
              {done && m.mode !== 'mini' && m.topic?.view && <View name={m.topic.view} data={m.match} />}
              {done && <Sources topicId={m.topic?.id} onAsk={onAsk} />}
              {done && <Actions text={full} isLast={isLast} />}
              {done && isLast && prefs.followUps && (
                <ul className="follow-ups" aria-label={t('Föreslagna följdfrågor', 'Suggested follow-up questions')}>
                  {data.followUps.map((id) => (
                    <li key={id}>
                      <button onClick={() => onAsk(id)}>
                        {t(topicById[id].question)}
                        <Icon name="arrowRight" size={15} />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </>
          )}
        </div>
      </div>
    </article>
  )
}
