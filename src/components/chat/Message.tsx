import { memo, useEffect, useState, type Ref } from 'react'
import type { Lang, Message as ChatMessage, Text, Translate } from '../../types.ts'
import { useSettings, img } from '../../context/settings.tsx'
import { answerText, tokens, useChat } from '../../context/chat.tsx'
import Lightbox from '../ui/Lightbox.tsx'
import View from '../views/index.tsx'
import Icon from '../ui/Icon.tsx'
import { topicById, fallback } from '../../data/assistant.ts'
import { agentById } from '../../data/agents.ts'
import { fileSize } from '../../lib/format.ts'
import { langTag } from '../../lib/dom.ts'
import Logo from '../ui/Logo.tsx'
import Bubble from './Bubble.tsx'
import Sources from './Sources.tsx'
import Actions from './Actions.tsx'

const dateFmt = (at: number, lang: Lang) => new Date(at).toLocaleString(langTag(lang), { hour: '2-digit', minute: '2-digit', day: 'numeric', month: 'short' })

// Märkningen under bilderna: AI-illustrationer och äkta foton hålls isär (#146)
function moodNote(t: Translate, ai: number, photos: number) {
  if (!photos) return t('Illustrationer: AI-genererade', 'Illustrations: AI-generated')
  if (!ai) return t('Foton: äkta', 'Photos: real')
  return t(
    `${ai > 1 ? 'Illustrationerna är AI-genererade' : 'Illustrationen är AI-genererad'}, ${photos > 1 ? 'fotona är äkta' : 'fotot är äkta'}`,
    `${ai > 1 ? 'The illustrations are AI-generated' : 'The illustration is AI-generated'}; ${photos > 1 ? 'the photos are real' : 'the photo is real'}`,
  )
}

// Skrivanimation: ett ord var 28:e ms. Räknaren bor här i meddelandet, så att bara det här
// svaret renderas om medan det skrivs ut – inte hela appen (#138)
const WORD_MS = 28

type Props = { m: ChatMessage; isLast: boolean; ref?: Ref<HTMLElement>; onAsk: (id: string) => void }

function Message({ m, isLast, ref, onAsk }: Props) {
  const { t, lang } = useSettings()
  const { finish } = useChat()
  const data = m.topic ?? fallback
  const full = answerText(t, m)
  const words = full.split(' ')
  const streaming = m.status === 'streaming'
  const [count, setCount] = useState(0)
  // Ny utskrift (även Generera igen): börja om från första ordet
  const [status, setStatus] = useState(m.status)
  if (status !== m.status) {
    setStatus(m.status)
    if (m.status === 'streaming') setCount(0)
  }
  useEffect(() => {
    if (!streaming) return
    const id = setInterval(() => setCount((c) => c + 1), WORD_MS)
    return () => clearInterval(id)
  }, [streaming])
  // Sista ordet visat: svaret är klart
  useEffect(() => {
    if (streaming && count >= words.length) finish(m.id)
  }, [streaming, count, words.length, finish, m.id])
  const shown = streaming ? words.slice(0, count).join(' ') : full
  // Bilder: en sträng är en AI-illustration, { src, alt } ett äkta foto (#146)
  const images: { src: string; alt?: Text }[] = (m.topic?.images ?? []).map((x) => (typeof x === 'string' ? { src: x } : x))
  const photos = images.filter((x) => x.alt).length
  const row = images.length > 1
  const [zoom, setZoom] = useState<number | null>(null) // förstorad bild (#144)
  const done = m.status === 'done'
  // Agentens tillägg till svaret för det här ämnet, om agenten har något
  const agent = agentById[m.agent]
  const lens = m.topic?.id ? agent?.lens[m.topic.id] : undefined

  return (
    <article className="exchange" ref={ref} aria-label={m.question || t('Bifogad fil', 'Attached file')}>
      {m.at && (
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
          <h2 className="sr-only">{t('My svarade', 'My Brindesjö replied')}</h2>
          {/* Avsändaren syns för seende; skärmläsare har rubriken ovanför (#184) */}
          <p className="bot-sender" aria-hidden="true"><Logo size={20} /> My</p>
          {m.status === 'thinking' ? (
            <p className="typing">
              <span className="thinking" aria-hidden="true">{t('Skriver…', 'Typing…')}</span>
              <span className="sr-only">{t('My skriver…', 'My Brindesjö is typing…')}</span>
            </p>
          ) : (
            <>
              <p className="answer">
                <span className="sr-only">{full}</span>
                <span aria-hidden="true">{shown}{m.status === 'streaming' && <span className="caret" />}</span>
              </p>
              {done && lens && (
                <p className="lens">
                  <Icon name={agent.icon} size={16} />
                  <span><strong>{t(agent.name)}:</strong> {t(lens)}</span>
                </p>
              )}
              {done && m.mode !== 'mini' && images.length > 0 && (
                <div className="mood">
                  {/* Stämningsbilder: AI-genererade miljöer utan information – dekorativa, därför alt="".
                      Äkta foton har alt-text (#146). Flera bilder ligger på en rad i samma storlek och går
                      att scrolla i sidled (#136). Varje bild är en knapp som förstorar den (#144); en knapp
                      som får fokus rullas fram helt, så raden går att bläddra i med Tab */}
                  <div
                    className={`mood-images${row ? ' is-row' : ''}`}
                    {...(row && { role: 'group', 'aria-label': t(photos ? 'Bilder' : 'Illustrationer', photos ? 'Images' : 'Illustrations') })}
                  >
                    {images.map(({ src, alt }, i) => (
                      <button
                        key={src}
                        type="button"
                        className="mood-open"
                        onClick={() => setZoom(i)}
                        onFocus={(e) => e.currentTarget.scrollIntoView({ inline: 'nearest', block: 'nearest' })}
                        aria-label={alt
                          ? t(`Förstora bild: ${t(alt)}`, `Enlarge image: ${t(alt)}`)
                          : t(row ? `Förstora bild ${i + 1} av ${images.length}` : 'Förstora bild', row ? `Enlarge image ${i + 1} of ${images.length}` : 'Enlarge image')}
                      >
                        <img
                          src={img(src)}
                          {...(!alt && {
                            srcSet: `${img(src.replace('.webp', '-600.webp'))} 600w, ${img(src)} 1200w`,
                            /* 600 px-versionen räcker även för skärmar med hög upplösning; ett högre värde skulle få
                               3x-skärmar att alltid hämta 1200 px. Smala skärmar med en ensam bild får full bredd */
                            sizes: row ? '200px' : '(max-width: 321px) calc(100vw - 2rem), 185px',
                          })}
                          alt="" width="1200" height="800" loading="lazy"
                        />
                      </button>
                    ))}
                  </div>
                  <p className="mood-note">{moodNote(t, images.length - photos, photos)}</p>
                  <Lightbox images={images.map(({ src, alt }) => ({ src, alt: alt ? t(alt) : undefined }))} index={zoom} onIndex={setZoom} />
                </div>
              )}
              {done && m.mode !== 'mini' && m.topic?.view && <View name={m.topic.view} data={m.match} />}
              {done && <Sources topicId={m.topic?.id} onAsk={onAsk} />}
              {done && <Actions text={full} isLast={isLast} />}
              {done && isLast && (
                <ul className="follow-ups" aria-label={t('Föreslagna följdfrågor', 'Suggested follow-up questions')}>
                  {(data.followUps ?? []).map((id) => (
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

// Memo: äldre meddelanden renderas inte om när något annat i chatten ändras (#138)
export default memo(Message)
