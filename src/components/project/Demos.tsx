import { useId, useState } from 'react'
import { useSettings } from '../../context/settings.tsx'
import Icon from '../ui/Icon.tsx'
import type { Section } from '../../types.ts'

// Små återskapanden av det jag byggde i Ragnar (#172) – i portfolions eget utseende,
// utan Ragnars kod, design eller varumärke. Inget skickas någonstans.
export type DemoKind = NonNullable<Section['demos']>[number]

export default function Demo({ kind }: { kind?: DemoKind }) {
  if (kind === 'tokens') return <TokenDemo />
  if (kind === 'incognito') return <IncognitoDemo />
  if (kind === 'prompt') return <PromptDemo />
  return null
}

function Frame({ title, problem, children }: { title: string; problem: string; children: React.ReactNode }) {
  const id = useId()
  return (
    <div className="demo" role="group" aria-labelledby={id}>
      <h4 id={id}>{title}</h4>
      <p className="demo-problem">{problem}</p>
      <div className="demo-stage">{children}</div>
    </div>
  )
}

const LIMIT = 8000

// Samma kategorier som tokenbaren i Ragnar; siffrorna är påhittade
const COST = { msg: 800, img: 1200, doc: 1800, canvas: 1000 }
type Added = Record<keyof typeof COST, number>
const none: Added = { msg: 0, img: 0, doc: 0, canvas: 0 }

function TokenDemo() {
  const { t, lang } = useSettings()
  const fmt = (n: number) => n.toLocaleString(lang === 'en' ? 'en-GB' : 'sv-SE')
  const [added, setAdded] = useState<Added>(none)
  const parts = [
    { key: 'msg', name: t('Meddelanden', 'Messages'), n: added.msg * COST.msg },
    { key: 'img', name: t('Bilder', 'Images'), n: added.img * COST.img },
    { key: 'doc', name: t('Dokument', 'Documents'), n: added.doc * COST.doc },
    { key: 'pref', name: t('Preferenser', 'Preferences'), n: 400 },
    { key: 'canvas', name: t('Canvas', 'Canvas'), n: added.canvas * COST.canvas },
  ]
  const used = Math.min(parts.reduce((s, p) => s + p.n, 0), LIMIT)
  const pct = Math.round((used / LIMIT) * 100)
  const fits = (k: keyof Added) => used + COST[k] <= LIMIT
  const full = !fits('msg')
  const total = `${fmt(used)} ${t('av', 'of')} ${fmt(LIMIT)} tokens (${pct}${t(' %', '%')})`
  const add = (k: keyof Added) => fits(k) && setAdded({ ...added, [k]: added[k] + 1 })
  const actions: { k: keyof Added; label: string }[] = [
    { k: 'msg', label: t('Ställ en fråga', 'Ask a question') },
    { k: 'img', label: t('Lägg till en bild', 'Add an image') },
    { k: 'doc', label: t('Lägg till ett dokument', 'Add a document') },
    { k: 'canvas', label: t('Öppna i canvas', 'Open in canvas') },
  ]
  return (
    <Frame
      title={t('Tokenbar per kategori', 'Token bar by category')}
      problem={t(
        'Problemet: det syns inte hur mycket av kontextfönstret samtalet använder, eller vad som tar plats. Tokenbaren visar det i realtid, uppdelat på meddelanden, bilder, dokument, preferenser och canvas.',
        'The problem: you can’t see how much of the context window the conversation uses, or what takes up the space. The token bar shows it in real time, split into messages, images, documents, preferences and canvas.',
      )}
    >
      <div
        className="demo-track"
        role="meter"
        aria-label={t('Använt kontextfönster', 'Context window used')}
        aria-valuemin={0}
        aria-valuemax={LIMIT}
        aria-valuenow={used}
        aria-valuetext={total}
      >
        {parts.map((p) => p.n > 0 && <span key={p.key} className={`demo-seg is-${p.key}`} style={{ width: `${(p.n / LIMIT) * 100}%` }} />)}
      </div>
      <ul className="demo-legend">
        {parts.map((p) => (
          <li key={p.key}><span className={`demo-dot is-${p.key}`} aria-hidden="true" />{p.name}: {fmt(p.n)}</li>
        ))}
      </ul>
      <p className="demo-total" role="status">
        {total}
        {full && <> {t('Kontextfönstret är nästan fullt – börja om för att fråga igen.', 'The context window is almost full – start over to ask again.')}</>}
      </p>
      <div className="demo-actions">
        {/* aria-disabled i stället för disabled: fokus stannar kvar på knappen */}
        {actions.map((a) => (
          <button key={a.k} type="button" className="btn" aria-disabled={!fits(a.k)} onClick={() => add(a.k)}>{a.label}</button>
        ))}
        <button type="button" className="btn" aria-disabled={used === 400} onClick={() => setAdded(none)}>
          {t('Börja om', 'Start over')}
        </button>
      </div>
    </Frame>
  )
}

function IncognitoDemo() {
  const { t } = useSettings()
  const [after, setAfter] = useState(true)
  const [on, setOn] = useState(false)
  const name = after ? t('Inkognito chatt', 'Incognito chat') : t('Temporär chatt', 'Temporary chat')
  const group = useId()
  return (
    <Frame
      title={t('Inkognito chatt – före och efter', 'Incognito chat – before and after')}
      problem={t(
        'Problemet: ”Temporär chatt” sa inte vad som händer med samtalet. Ett nytt namn och en kort förklaring ska göra läget tryggare.',
        'The problem: “Temporary chat” didn’t say what happens to the conversation. A new name and a short explanation are meant to make the mode feel safer.',
      )}
    >
      <fieldset className="demo-switch">
        <legend className="sr-only">{t('Visa version', 'Show version')}</legend>
        {[false, true].map((v) => (
          <label key={String(v)}>
            <input type="radio" name={group} checked={after === v} onChange={() => setAfter(v)} />
            {v ? t('Efter', 'After') : t('Före', 'Before')}
          </label>
        ))}
      </fieldset>
      <button type="button" className="btn" aria-pressed={on} onClick={() => setOn(!on)}>
        {/* Samma ikoner som i Ragnar: hatt med glasögon efter, venetiansk mask före */}
        <Icon name={after ? 'incognito' : 'temporary'} size={16} />
        {name}
      </button>
      {on && after && (
        <div className="demo-box">
          <strong>{t('Inkognito chatt är på', 'Incognito chat is on')}</strong>
          <p>{t('Här förklarar en kort text vad som händer med samtalet, till exempel att det inte sparas i historiken.', 'Here a short text explains what happens to the conversation, for example that it isn’t saved in your history.')}</p>
        </div>
      )}
      {on && !after && <p className="demo-quiet">{t('Läget är på – men inget förklarar vad det innebär.', 'The mode is on – but nothing explains what it means.')}</p>}
    </Frame>
  )
}

// Färdiga kedjor att utgå från: två steg där steg 2 bygger på svaret från steg 1
const EXAMPLES = [
  {
    name: { sv: 'Mejl', en: 'Email' },
    steps: [
      { sv: 'Sammanfatta texten i tre punkter.', en: 'Summarise the text in three points.' },
      { sv: 'Skriv om punkterna till ett kort mejl till en kollega.', en: 'Rewrite the points as a short email to a colleague.' },
    ],
  },
  {
    name: { sv: 'Klarspråk', en: 'Plain language' },
    steps: [
      { sv: 'Hitta svåra ord och långa meningar i texten.', en: 'Find difficult words and long sentences in the text.' },
      { sv: 'Skriv om texten i klarspråk och byt ut de svåra orden.', en: 'Rewrite the text in plain language and replace the difficult words.' },
    ],
  },
  {
    name: { sv: 'Möte', en: 'Meeting' },
    steps: [
      { sv: 'Lista besluten i mötesanteckningarna och vem som ansvarar för vad.', en: 'List the decisions in the meeting notes and who is responsible for what.' },
      { sv: 'Gör en att göra-lista med ansvarig och datum för varje beslut.', en: 'Make a to-do list with an owner and a date for each decision.' },
    ],
  },
  {
    name: { sv: 'Rubriker', en: 'Headings' },
    steps: [
      { sv: 'Lista rubrikerna i dokumentet och vad varje avsnitt handlar om.', en: 'List the headings in the document and what each section is about.' },
      { sv: 'Föreslå tydligare rubriker som beskriver innehållet.', en: 'Suggest clearer headings that describe the content.' },
    ],
  },
]

function PromptDemo() {
  const { t } = useSettings()
  const [example, setExample] = useState(0)
  // null = orört: då visas exemplet, på det språk som är valt
  const [first, setFirst] = useState<string | null>(null)
  const [second, setSecond] = useState<string | null>(null)
  const [shown, setShown] = useState(false)
  const [missing, setMissing] = useState(false)
  const id = useId()
  const steps = [first ?? t(EXAMPLES[example].steps[0]), second ?? t(EXAMPLES[example].steps[1])]
  const choose = (i: number) => { setExample(i); setFirst(null); setSecond(null); setShown(false); setMissing(false) }
  const untouched = first === null && second === null
  return (
    <Frame
      title={t('Promptbyggare för promptkedjor', 'Prompt builder for prompt chains')}
      problem={t(
        'Problemet: en lång prompt som gör allt på en gång är svår att skriva och felsöka. I en promptkedja gör varje steg en sak och bygger på svaret från steget före.',
        'The problem: one long prompt that does everything at once is hard to write and debug. In a prompt chain each step does one thing and builds on the answer from the step before.',
      )}
    >
      <div className="demo-examples" role="group" aria-labelledby={`${id}-ex`}>
        <span id={`${id}-ex`}>{t('Exempel:', 'Examples:')}</span>
        {EXAMPLES.map((e, i) => (
          <button key={i} type="button" className="btn" aria-pressed={untouched && example === i} onClick={() => choose(i)}>{t(e.name)}</button>
        ))}
      </div>
      <form className="demo-form" onSubmit={(e) => { e.preventDefault(); const empty = !steps[0].trim() || !steps[1].trim(); setMissing(empty); setShown(!empty) }}>
        <label htmlFor={`${id}-1`}>{t('Steg 1', 'Step 1')}</label>
        <textarea id={`${id}-1`} rows={2} value={steps[0]} onChange={(e) => { setFirst(e.target.value); setShown(false) }} />
        <label htmlFor={`${id}-2`}>{t('Steg 2 – använder svaret från steg 1', 'Step 2 – uses the answer from step 1')}</label>
        <textarea id={`${id}-2`} rows={2} value={steps[1]} onChange={(e) => { setSecond(e.target.value); setShown(false) }} />
        <div className="demo-actions">
          <button type="submit" className="btn">{t('Visa kedjan', 'Show the chain')}</button>
        </div>
      </form>
      <div role="status">
        {missing && <p className="demo-error">{t('Skriv något i båda stegen.', 'Write something in both steps.')}</p>}
        {shown && (
          <ol className="demo-chain" aria-label={t('Promptkedjan', 'The prompt chain')}>
            <li>{steps[0]}</li>
            <li>{t('Svaret från steg 1 + ', 'The answer from step 1 + ')}{steps[1]}</li>
          </ol>
        )}
      </div>
    </Frame>
  )
}
