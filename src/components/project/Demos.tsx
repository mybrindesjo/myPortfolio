import { useId, useState } from 'react'
import { useSettings } from '../../context/settings.tsx'
import Icon from '../ui/Icon.tsx'
import type { Bilingual, Section } from '../../types.ts'

// Små återskapanden av det jag byggde i Ragnar (#172) – i portfolions eget utseende,
// utan Ragnars kod, design eller varumärke. Detaljerna (kategorier, kontextfönster,
// inkognitorutan och promptbyggarens exempel) kommer från examensarbetet. Inget skickas någonstans.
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

// Kontextfönstret i Ragnar är 90 000 tokens. Kategorierna är Ragnars; antalet tokens per sak är påhittat.
const LIMIT = 90000
const PREFS = 1500
const COST = { msg: 3000, img: 6000, doc: 15000, canvas: 9000 }
const QUESTION = 500 // av en fråga: resten är svaret
type Added = Record<keyof typeof COST, number>
const none: Added = { msg: 0, img: 0, doc: 0, canvas: 0 }

function TokenDemo() {
  const { t, lang } = useSettings()
  const fmt = (n: number) => n.toLocaleString(lang === 'en' ? 'en-GB' : 'sv-SE')
  const [added, setAdded] = useState<Added>(none)
  const parts = [
    { key: 'pref', name: t('Preferenser', 'Preferences'), n: PREFS },
    { key: 'doc', name: t('Dokument', 'Documents'), n: added.doc * COST.doc },
    { key: 'img', name: t('Bilder', 'Images'), n: added.img * COST.img },
    { key: 'msg', name: t('Meddelanden', 'Messages'), n: added.msg * QUESTION },
    { key: 'ans', name: t('Svar', 'Answers'), n: added.msg * (COST.msg - QUESTION) },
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
        'Problemet: det syns inte hur mycket av kontextfönstret samtalet använder, eller vad som tar plats. Då blir chatten en svart låda – det är oklart varför AI:n plötsligt glömmer tidigare delar av samtalet. Tokenbaren visar det i realtid, per kategori.',
        'The problem: you can’t see how much of the context window the conversation uses, or what takes up the space. The chat becomes a black box – it’s unclear why the AI suddenly forgets earlier parts of the conversation. The token bar shows it in real time, by category.',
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
        <button type="button" className="btn" aria-disabled={used === PREFS} onClick={() => setAdded(none)}>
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
        'Problemet: ”Temporär” beskriver en teknisk egenskap – att chatten inte sparas – men säger inget om varför man ska använda läget. ”Inkognito” handlar om integritet, och en ruta förklarar vad läget innebär i praktiken.',
        'The problem: “Temporary” describes a technical property – that the chat isn’t saved – but says nothing about why you would use the mode. “Incognito” is about privacy, and a box explains what the mode means in practice.',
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
          <p>{t(
            'Här kan du dela känslig information. Använd läget när dina texter innehåller många personuppgifter eller känsliga personuppgifter. Chatten sparas inte.',
            'Here you can share sensitive information. Use this mode when your texts contain a lot of personal data or sensitive personal data. The chat isn’t saved.',
          )}</p>
        </div>
      )}
      {on && !after && <p className="demo-quiet">{t('Läget är på – men inget förklarar vad det innebär.', 'The mode is on – but nothing explains what it means.')}</p>}
    </Frame>
  )
}

// Färdiga kedjor att utgå från: en text och steg där varje steg bygger på svaret från steget före.
// Svaren är förinspelade – det finns ingen AI bakom demon. Ärendet är exemplet från examensarbetet.
type Example = { name: Bilingual; text: Bilingual; steps: Bilingual[]; answers: Bilingual[] }
const EXAMPLES: Example[] = [
  {
    name: { sv: 'Ärende', en: 'Case' },
    text: {
      sv: 'Ett ärende om stöd för ekologisk omställning, med ansökan, tidigare beslut och bilagor.',
      en: 'A case about support for conversion to organic farming, with the application, earlier decisions and attachments.',
    },
    steps: [
      { sv: 'Inledning: Du är expert på jordbrukslagstiftning och ska hjälpa handläggare att sammanfatta ärenden tydligt och korrekt.', en: 'Introduction: You are an expert in agricultural legislation and will help case officers summarise cases clearly and correctly.' },
      { sv: 'Ärendebeskrivning: Sammanfatta de viktigaste punkterna i ärendet.', en: 'Case description: Summarise the most important points in the case.' },
    ],
    answers: [
      { sv: 'Jag är redo att hjälpa till med tydliga sammanfattningar enligt riktlinjerna.', en: 'I’m ready to help with clear summaries according to the guidelines.' },
      {
        sv: 'De viktigaste punkterna:\n1. Ansökan om ekologisk omställning för 45 hektar.\n2. Beviljade stöd 2019–2022.\n3. Dokumentation saknas för skifte 4B.',
        en: 'The most important points:\n1. Application for organic conversion of 45 hectares.\n2. Support granted 2019–2022.\n3. Documentation missing for field 4B.',
      },
    ],
  },
  {
    name: { sv: 'Mejl', en: 'Email' },
    text: {
      sv: 'Projektgruppen har testat det nya formuläret med tio användare. De flesta hittade rätt, men två missade knappen Skicka. Vi flyttar knappen och testar igen i maj.',
      en: 'The project team tested the new form with ten users. Most of them managed fine, but two missed the Send button. We are moving the button and testing again in May.',
    },
    steps: [
      { sv: 'Sammanfatta texten i tre punkter.', en: 'Summarise the text in three points.' },
      { sv: 'Skriv om punkterna till ett kort mejl till en kollega.', en: 'Rewrite the points as a short email to a colleague.' },
    ],
    answers: [
      {
        sv: '• Formuläret testades med tio användare.\n• Två missade knappen Skicka.\n• Knappen flyttas och ett nytt test görs i maj.',
        en: '• The form was tested with ten users.\n• Two missed the Send button.\n• The button is being moved and a new test is planned for May.',
      },
      {
        sv: 'Hej! Vi har testat det nya formuläret med tio användare. Två missade knappen Skicka, så vi flyttar den och testar igen i maj. Hör av dig om du har frågor!',
        en: 'Hi! We tested the new form with ten users. Two missed the Send button, so we are moving it and testing again in May. Let me know if you have any questions!',
      },
    ],
  },
  {
    name: { sv: 'Klarspråk', en: 'Plain language' },
    text: {
      sv: 'Ansökan ska inkomma senast den 1 maj. Vid utebliven komplettering kan ärendet komma att avskrivas.',
      en: 'The application must be received no later than 1 May. In the event of failure to submit supplementary information, the case may be dismissed.',
    },
    steps: [
      { sv: 'Hitta svåra ord och krångliga meningar i texten.', en: 'Find difficult words and complicated sentences in the text.' },
      { sv: 'Skriv om texten i klarspråk och byt ut de svåra orden.', en: 'Rewrite the text in plain language and replace the difficult words.' },
    ],
    answers: [
      {
        sv: 'Svåra ord: inkomma, utebliven komplettering, komma att avskrivas.\nKrånglig mening: den andra – den säger inte vem som ska göra vad.',
        en: 'Difficult words: no later than, failure to submit supplementary information, dismissed.\nComplicated sentence: the second – it doesn’t say who should do what.',
      },
      {
        sv: 'Skicka in ansökan senast den 1 maj. Om du inte skickar in det som saknas kan vi avsluta ärendet.',
        en: 'Send in your application by 1 May. If you don’t send us what is missing, we may close your case.',
      },
    ],
  },
  {
    name: { sv: 'Möte', en: 'Meeting' },
    text: {
      sv: 'Kim tar fram ett förslag på ny startsida till nästa möte. Vi beslutade att testa förslaget med fem användare. Alex bokar testerna.',
      en: 'Kim is preparing a proposal for a new start page for the next meeting. We decided to test the proposal with five users. Alex is booking the tests.',
    },
    steps: [
      { sv: 'Lista besluten i mötesanteckningarna och vem som ansvarar för vad.', en: 'List the decisions in the meeting notes and who is responsible for what.' },
      { sv: 'Gör en att göra-lista med ansvarig och datum för varje beslut.', en: 'Make a to-do list with an owner and a date for each decision.' },
    ],
    answers: [
      {
        sv: '• Ny startsida – Kim tar fram ett förslag till nästa möte.\n• Tester med fem användare – Alex bokar.',
        en: '• New start page – Kim prepares a proposal for the next meeting.\n• Tests with five users – Alex books them.',
      },
      {
        sv: '1. Förslag på ny startsida – Kim – till nästa möte\n2. Boka tester med fem användare – Alex – datum saknas, fråga Alex',
        en: '1. Proposal for a new start page – Kim – by the next meeting\n2. Book tests with five users – Alex – no date yet, ask Alex',
      },
    ],
  },
  {
    name: { sv: 'Rubriker', en: 'Headings' },
    text: {
      sv: 'Ett dokument med tre avsnitt. Under Inledning står varför projektet finns. Under Övrigt står budget och tidsplan. Under Bilaga 1 står resultaten från användartesterna.',
      en: 'A document with three sections. Introduction explains why the project exists. Other covers the budget and timeline. Appendix 1 contains the results from the user tests.',
    },
    steps: [
      { sv: 'Lista rubrikerna i dokumentet och vad varje avsnitt handlar om.', en: 'List the headings in the document and what each section is about.' },
      { sv: 'Föreslå tydligare rubriker som beskriver innehållet.', en: 'Suggest clearer headings that describe the content.' },
    ],
    answers: [
      {
        sv: '• Inledning – varför projektet finns.\n• Övrigt – budget och tidsplan.\n• Bilaga 1 – resultat från användartester.',
        en: '• Introduction – why the project exists.\n• Other – budget and timeline.\n• Appendix 1 – results from user tests.',
      },
      {
        sv: '• Varför vi gör projektet\n• Budget och tidsplan\n• Resultat från användartesterna',
        en: '• Why we are doing the project\n• Budget and timeline\n• Results from the user tests',
      },
    ],
  },
]

const MAX_STEPS = 4

function PromptDemo() {
  const { t } = useSettings()
  const [example, setExample] = useState(0)
  // null = orört exempel: då visas exemplets steg på det språk som är valt
  const [custom, setCustom] = useState<string[] | null>(null)
  const [ran, setRan] = useState(false)
  const [missing, setMissing] = useState(false)
  const id = useId()
  const ex = EXAMPLES[example]
  const steps = custom ?? ex.steps.map((s) => t(s))
  const untouched = custom === null
  const reset = () => { setRan(false); setMissing(false) }
  const choose = (i: number) => { setExample(i); setCustom(null); reset() }
  const edit = (i: number, value: string) => { setCustom(steps.map((s, j) => (j === i ? value : s))); setRan(false) }
  const addStep = () => { setCustom([...steps, '']); reset() }
  const removeStep = (i: number) => { setCustom(steps.filter((_, j) => j !== i)); reset() }
  const run = (e: React.FormEvent) => {
    e.preventDefault()
    const empty = steps.some((s) => !s.trim())
    setMissing(empty)
    setRan(!empty)
  }
  const label = (i: number) => i === 0
    ? t('Steg 1', 'Step 1')
    : t(`Steg ${i + 1} – använder svaret från steg ${i}`, `Step ${i + 1} – uses the answer from step ${i}`)
  return (
    <Frame
      title={t('Promptbyggare för promptkedjor', 'Prompt builder for prompt chains')}
      problem={t(
        'Problemet: en lång prompt som gör allt på en gång är svår att skriva och felsöka. I en promptkedja gör varje steg en sak och bygger på svaret från steget före, och svaren visas direkt för varje steg.',
        'The problem: one long prompt that does everything at once is hard to write and debug. In a prompt chain each step does one thing and builds on the answer from the step before, and the answers are shown right away for each step.',
      )}
    >
      <div className="demo-examples" role="group" aria-labelledby={`${id}-ex`}>
        <span id={`${id}-ex`}>{t('Exempel:', 'Examples:')}</span>
        {EXAMPLES.map((e, i) => (
          <button key={i} type="button" className="btn" aria-pressed={untouched && example === i} onClick={() => choose(i)}>{t(e.name)}</button>
        ))}
      </div>
      <figure className="demo-text">
        <figcaption>{t('Texten kedjan arbetar med', 'The text the chain works on')}</figcaption>
        <p>{t(ex.text)}</p>
      </figure>
      <form className="demo-form" onSubmit={run}>
        {steps.map((step, i) => (
          <div key={i} className="demo-step">
            <label htmlFor={`${id}-${i}`}>{label(i)}</label>
            <textarea id={`${id}-${i}`} rows={2} value={step} onChange={(e) => edit(i, e.target.value)} />
            {i >= 2 && (
              <button type="button" className="btn" onClick={() => removeStep(i)}>
                {t(`Ta bort steg ${i + 1}`, `Remove step ${i + 1}`)}
              </button>
            )}
          </div>
        ))}
        <div className="demo-actions">
          {steps.length < MAX_STEPS && <button type="button" className="btn" onClick={addStep}>{t('Lägg till steg', 'Add step')}</button>}
          <button type="submit" className="btn">{t('Generera kedja', 'Generate chain')}</button>
        </div>
      </form>
      {/* Kort status för skärmläsare; själva resultatet läses i vanlig ordning */}
      <p role="status" className={missing ? 'demo-error' : 'sr-only'}>
        {missing
          ? t('Skriv något i alla steg.', 'Write something in every step.')
          : ran ? t('Kedjan är genererad. Svaren står nedanför.', 'The chain has been generated. The answers are below.') : ''}
      </p>
      {ran && (
        <ol className="demo-chain" aria-label={t('Promptkedjan', 'The prompt chain')}>
          {steps.map((step, i) => (
            <li key={i}>
              <p className="demo-prompt">
                <span>{t('Prompt', 'Prompt')}</span>
                {i > 0 && t(`Svaret från steg ${i} + `, `The answer from step ${i} + `)}{step}
              </p>
              <p className="demo-answer">
                <span>{untouched ? t('Svar (förinspelat)', 'Answer (pre-recorded)') : t('Svar', 'Answer')}</span>
                {untouched
                  ? t(ex.answers[i])
                  : t('Här skulle AI:n svara på din prompt. Demon har bara förinspelade svar till exemplen.', 'This is where the AI would answer your prompt. The demo only has pre-recorded answers for the examples.')}
              </p>
            </li>
          ))}
        </ol>
      )}
    </Frame>
  )
}
