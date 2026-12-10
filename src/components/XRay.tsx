import { useEffect, useRef, useState } from 'react'
import type { RefObject } from 'react'
import { useSettings } from '../context/settings.tsx'
import Icon from './Icon.tsx'
import { LANDMARK, linearize } from '../lib/reader.ts'
import type { ReaderItem } from '../lib/reader.ts'
import { langTag } from '../lib/dom.ts'
import { useEscape } from '../hooks/useEscape.ts'
import { reducedMotion } from '../context/chat.tsx'
import type { Lang, Translate } from '../types.ts'

type Layer = 'landmark' | 'heading' | 'focus' | 'image'
type Box = { top: number; left: number; width: number; height: number; hidden: boolean }
type Mark = Box & { type: Layer; label: string }
type Counts = { landmarks: number; headings: number; focus: number; images: number }
type Sim = { id: string; label: { sv: string; en: string }; matrix?: string }

// Röntgenläge: visar sidans tillgänglighetsstruktur ovanpå gränssnittet –
// landmärken, rubriker, tabbordning och alt-texter, som en skärmläsare uppfattar dem.

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'

const nameOf = (el: Element) => {
  const label = el.getAttribute('aria-label')
  if (label) return label
  const ids = el.getAttribute('aria-labelledby')
  if (ids) return ids.split(' ').map((id) => document.getElementById(id)?.textContent?.trim()).join(' ')
  return ''
}
const short = (s: string, n = 34) => (s.length > n ? `${s.slice(0, n)}…` : s)
const visible = (el: HTMLElement) => (el.checkVisibility ? el.checkVisibility({ visibilityProperty: true }) : el.offsetParent !== null)

// Läs av sidan och räkna ut var markeringarna ska ritas
function scan(root: Element, t: Translate) {
  const marks: Mark[] = []
  const counts: Counts = { landmarks: 0, headings: 0, focus: 0, images: 0 }
  const box = (el: Element): Box => {
    let r = el.getBoundingClientRect()
    // Visuellt dolda element (t.ex. rubriker bara för skärmläsare): rita vid föräldern
    let hidden = false
    if (r.width <= 1 && r.height <= 1 && el.parentElement) { r = el.parentElement.getBoundingClientRect(); hidden = true }
    return { top: r.top, left: r.left, width: r.width, height: r.height, hidden }
  }
  const onScreen = (b: Box) => b.width > 0 && b.top < innerHeight && b.top + b.height > 0

  root.querySelectorAll<HTMLElement>('header, nav, main, aside, footer, form, section').forEach((el) => {
    const tag = el.tagName
    const name = nameOf(el)
    // header/footer räknas bara som landmärke på toppnivå, form/section bara med namn
    if ((tag === 'HEADER' || tag === 'FOOTER') && el.closest('article, aside, main, nav, section')) return
    if ((tag === 'FORM' || tag === 'SECTION') && !name) return
    if (!visible(el)) return
    counts.landmarks++
    const b = box(el)
    if (onScreen(b)) marks.push({ type: 'landmark', ...b, label: name ? `${LANDMARK[tag]} · ${short(name, 24)}` : LANDMARK[tag] })
  })

  root.querySelectorAll<HTMLElement>('h1, h2, h3, h4, h5, h6').forEach((el) => {
    if (!visible(el)) return
    counts.headings++
    const b = box(el)
    const hint = b.hidden ? ` (${t('dold', 'hidden')})` : ''
    if (onScreen(b)) marks.push({ type: 'heading', ...b, label: `${el.tagName}${hint} · ${short((el.textContent ?? '').trim())}` })
  })

  let n = 0
  root.querySelectorAll<HTMLElement>(FOCUSABLE).forEach((el) => {
    if (!visible(el)) return
    // I en radiogrupp går bara det valda alternativet att tabba till
    if (el instanceof HTMLInputElement && el.type === 'radio' && !el.checked) return
    n++
    counts.focus++
    const b = box(el)
    if (onScreen(b)) marks.push({ type: 'focus', ...b, label: String(n) })
  })

  root.querySelectorAll('img').forEach((el) => {
    if (!visible(el)) return
    counts.images++
    const b = box(el)
    const alt = el.getAttribute('alt')
    if (onScreen(b) && b.width > 24) marks.push({ type: 'image', ...b, label: alt ? `alt: ${short(alt, 28)}` : t('dekorativ', 'decorative') })
  })

  return { marks, counts }
}

// Synsimuleringar. Färgseende enligt Machado m.fl. (2009), full svårighetsgrad.
const SIMS: Sim[] = [
  { id: 'none', label: { sv: 'Ingen', en: 'None' } },
  { id: 'deut', label: { sv: 'Rödgrön färgblindhet (deuteranopi)', en: 'Red–green colour blindness (deuteranopia)' }, matrix: '0.367 0.861 -0.228 0 0  0.280 0.673 0.047 0 0  -0.012 0.043 0.969 0 0  0 0 0 1 0' },
  { id: 'prot', label: { sv: 'Rödblindhet (protanopi)', en: 'Red blindness (protanopia)' }, matrix: '0.152 1.053 -0.205 0 0  0.115 0.786 0.099 0 0  -0.004 -0.048 1.052 0 0  0 0 0 1 0' },
  { id: 'trit', label: { sv: 'Blågul färgblindhet (tritanopi)', en: 'Blue–yellow colour blindness (tritanopia)' }, matrix: '1.256 -0.077 -0.179 0 0  -0.078 0.931 0.148 0 0  0.005 0.691 0.304 0 0  0 0 0 1 0' },
  { id: 'gray', label: { sv: 'Inget färgseende (akromatopsi)', en: 'No colour vision (achromatopsia)' } },
  { id: 'blur', label: { sv: 'Suddig syn', en: 'Blurred vision' } },
  { id: 'contrast', label: { sv: 'Låg kontrast (t.ex. starr eller solljus)', en: 'Low contrast (e.g. cataracts or sunlight)' } },
]

// inert: när mobilmenyn är öppen ligger panelen bakom menyn och ska inte gå att nå
export default function XRay({ inert }: { inert: boolean }) {
  const { t, lang, setXray } = useSettings()
  const [layers, setLayers] = useState<Record<Layer, boolean>>({ landmark: true, heading: true, focus: true, image: false })
  const [sim, setSim] = useState('none')
  const [keyboardOnly, setKeyboardOnly] = useState(false)
  const [minimized, setMinimized] = useState(false)
  const [state, setState] = useState<{ marks: Mark[]; counts: Counts | null }>({ marks: [], counts: null })
  const layerRef = useRef<HTMLDivElement>(null)
  const panelRef = useRef<HTMLElement>(null)
  const tRef = useRef(t)
  useEffect(() => { tRef.current = t })

  useEffect(() => {
    let raf = 0
    const measure = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        const root = document.querySelector('.app')
        if (root) setState(scan(root, tRef.current))
      })
    }
    measure()
    // Mät om när sidan ändras – men inte när röntgenlagret självt ritas om
    const mo = new MutationObserver((list) => {
      if (list.some((m) => !layerRef.current?.contains(m.target) && !panelRef.current?.contains(m.target))) measure()
    })
    mo.observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['class', 'hidden', 'aria-expanded', 'style'] })
    window.addEventListener('scroll', measure, true)
    window.addEventListener('resize', measure)
    return () => {
      cancelAnimationFrame(raf)
      mo.disconnect()
      window.removeEventListener('scroll', measure, true)
      window.removeEventListener('resize', measure)
    }
  }, [])

  // Simuleringen läggs på <html>, som React inte rör
  useEffect(() => {
    const root = document.documentElement
    if (sim === 'none') delete root.dataset.sim
    else root.dataset.sim = sim
    return () => { delete root.dataset.sim }
  }, [sim])

  useEffect(() => {
    const root = document.documentElement
    if (keyboardOnly) root.dataset.keyboardOnly = ''
    else delete root.dataset.keyboardOnly
    return () => { delete root.dataset.keyboardOnly }
  }, [keyboardOnly])

  const reader = useReader({ lang, exclude: [layerRef, panelRef], paused: inert })

  // Stäng; låg fokus i panelen (som försvinner) eller ingenstans, går det till Röntgen-knappen
  const close = () => {
    const a = document.activeElement
    const lost = !a || a === document.body || panelRef.current?.contains(a)
    setXray(false)
    if (lost) setTimeout(() => document.querySelector<HTMLElement>('.xray-btn')?.focus(), 0)
  }
  // Esc stänger röntgenläget sist: först stängs öppna menyer, dialoger och projektpanelen, ett lager per tryck
  useEscape(close, true, { last: true })

  const legend: { id: Layer; label: string; count?: number }[] = [
    { id: 'landmark', label: t('Landmärken', 'Landmarks'), count: state.counts?.landmarks },
    { id: 'heading', label: t('Rubriker', 'Headings'), count: state.counts?.headings },
    { id: 'focus', label: t('Tabbordning', 'Tab order'), count: state.counts?.focus },
    { id: 'image', label: t('Bilder och alt-text', 'Images and alt text'), count: state.counts?.images },
  ]

  return (
    <>
      <div className="xray" ref={layerRef} aria-hidden="true">
        {state.marks.filter((m) => layers[m.type]).map((m, i) => (
          <div
            key={i}
            className={`xr xr-${m.type}${m.hidden ? ' is-hidden' : ''}`}
            style={{ top: m.top, left: m.left, width: m.width, height: m.height }}
          >
            <span>{m.label}</span>
          </div>
        ))}
        {reader.box && (
          <div className="xr xr-reader" style={reader.box}>
            <span>{reader.index + 1}</span>
          </div>
        )}
      </div>

      <svg className="sim-filters" aria-hidden="true" focusable="false">
        {SIMS.filter((x) => x.matrix).map((x) => (
          <filter key={x.id} id={`sim-${x.id}`} colorInterpolationFilters="linearRGB">
            <feColorMatrix type="matrix" values={x.matrix} />
          </filter>
        ))}
      </svg>

      <section className="xray-panel" ref={panelRef} aria-labelledby="xray-title" inert={inert}>
        <div className="xray-head">
          <h2 id="xray-title"><Icon name="scan" size={17} /> {t('Röntgenläge', 'X-ray mode')}</h2>
          <button className="icon-btn xray-min" onClick={() => setMinimized((v) => !v)} aria-expanded={!minimized} aria-controls="xray-body" data-tip={minimized ? t('Visa panelen', 'Show panel') : t('Fäll ihop panelen', 'Collapse panel')}>
            <span className="sr-only">{minimized ? t('Visa panelen', 'Show panel') : t('Fäll ihop panelen', 'Collapse panel')}</span>
            <Icon name="chevron" size={16} />
          </button>
          <button className="icon-btn" onClick={close} data-tip={t('Stäng röntgenläget', 'Close X-ray mode')}>
            <span className="sr-only">{t('Stäng röntgenläget', 'Close X-ray mode')}</span>
            <Icon name="close" size={16} />
          </button>
        </div>
        <div id="xray-body" hidden={minimized}>
        <p>{t('Så här uppfattar en skärmläsare eller tangentbordsanvändare sidan.', 'This is how a screen reader or keyboard user perceives the page.')}</p>
        <fieldset>
          <legend className="xray-legend">{t('Visa lager', 'Show layers')}</legend>
          {legend.map((l) => (
            <label key={l.id} className="xray-layer">
              <input type="checkbox" checked={layers[l.id]} onChange={() => setLayers((v) => ({ ...v, [l.id]: !v[l.id] }))} />
              <i className={`xr-key xr-key-${l.id}`} aria-hidden="true" />
              <span>{l.label}</span>
              <span className="xray-count">{l.count ?? '–'}</span>
            </label>
          ))}
        </fieldset>

        <fieldset>
          <legend className="xray-legend">{t('Simulera', 'Simulate')}</legend>
          <label className="xray-field">
            <span><Icon name="eye" size={15} /> {t('Syn', 'Vision')}</span>
            <select value={sim} onChange={(e) => setSim(e.target.value)}>
              {SIMS.map((x) => <option key={x.id} value={x.id}>{t(x.label)}</option>)}
            </select>
          </label>
          <label className="xray-layer">
            <input type="checkbox" checked={keyboardOnly} onChange={() => setKeyboardOnly((v) => !v)} />
            <span>{t('Bara tangentbord', 'Keyboard only')}</span>
          </label>
          {keyboardOnly && (
            <p className="xray-note">{t('Musen fungerar nu bara i den här panelen. Använd Tabb, Enter och pilarna.', 'The mouse now only works in this panel. Use Tab, Enter and the arrow keys.')}</p>
          )}
        </fieldset>

        <fieldset>
          <legend className="xray-legend">{t('Skärmläsare', 'Screen reader')}</legend>
          <div className="reader-controls">
            <button className="icon-btn" onClick={reader.prev} disabled={reader.index <= 0} data-tip={t('Föregående', 'Previous')}>
              <span className="sr-only">{t('Föregående', 'Previous')}</span>
              <Icon name="skipBack" size={15} />
            </button>
            <button className="btn-secondary reader-play" onClick={reader.toggle} aria-pressed={reader.playing}>
              <Icon name={reader.playing ? 'pause' : 'play'} size={15} />
              {reader.playing ? t('Pausa', 'Pause') : reader.index >= 0 ? t('Fortsätt', 'Resume') : t('Läs upp sidan', 'Read the page')}
            </button>
            <button className="icon-btn" onClick={reader.next} disabled={reader.index >= reader.total - 1 && reader.total > 0} data-tip={t('Nästa', 'Next')}>
              <span className="sr-only">{t('Nästa', 'Next')}</span>
              <Icon name="skipForward" size={15} />
            </button>
          </div>
          <p className="reader-now">
            {reader.current
              ? <><span className="reader-pos">{reader.index + 1}/{reader.total}</span> {reader.current.text}</>
              : t('Hör sidan i den ordning en skärmläsare läser den – namn, roll och tillstånd.', 'Hear the page in the order a screen reader reads it – name, role and state.')}
          </p>
        </fieldset>
        </div>
      </section>
    </>
  )
}

// Läser upp sidan del för del, med markering av det som läses
type ReaderOptions = { lang: Lang; exclude: RefObject<HTMLElement | null>[]; paused: boolean }

function useReader({ lang, exclude, paused }: ReaderOptions) {
  const [items, setItems] = useState<ReaderItem[]>([])
  const [index, setIndex] = useState(-1)
  const [playing, setPlaying] = useState(false)
  const [, redraw] = useState(0)
  const idxRef = useRef(-1)
  const playRef = useRef(false) // sätts direkt, så att en avbruten uppläsning inte går vidare
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const canSpeak = typeof window !== 'undefined' && 'speechSynthesis' in window

  const build = () => {
    const root = document.querySelector('.app')
    const list = root ? linearize(root, lang, exclude.map((r) => r.current)) : []
    setItems(list)
    return list
  }

  const stopSpeech = () => {
    clearTimeout(timer.current)
    if (canSpeak) window.speechSynthesis.cancel()
  }

  const go = (i: number, list: ReaderItem[], autoplay: boolean) => {
    if (i < 0 || i >= list.length) { playRef.current = false; setPlaying(false); return }
    idxRef.current = i
    setIndex(i)
    const item = list[i]
    if (item.el.isConnected) item.el.scrollIntoView({ block: 'nearest', behavior: reducedMotion() ? 'auto' : 'smooth' })
    stopSpeech()
    if (!autoplay) return
    const advance = () => { if (playRef.current && idxRef.current === i) go(i + 1, list, true) }
    if (canSpeak) {
      const u = new SpeechSynthesisUtterance(item.text)
      u.lang = langTag(lang)
      u.rate = 1.1
      u.onend = advance
      window.speechSynthesis.speak(u)
    } else {
      timer.current = setTimeout(advance, 1600)
    }
  }

  const toggle = () => {
    if (playRef.current) { playRef.current = false; setPlaying(false); stopSpeech(); return }
    const fresh = index < 0 || index >= items.length - 1
    const list = fresh ? build() : items
    playRef.current = true
    setPlaying(true)
    go(fresh ? 0 : index, list, true)
  }
  const step = (d: number) => {
    const list = items.length ? items : build()
    const i = Math.max(0, Math.min(list.length - 1, index + d))
    go(i, list, playRef.current)
  }

  // Pausa när panelen blir inert (mobilmenyn öppnas): rösten ska inte läsa sidan bakom menyn.
  // Platsen sparas, så Fortsätt går vidare därifrån när menyn har stängts.
  useEffect(() => {
    if (paused && playRef.current) { playRef.current = false; setPlaying(false); stopSpeech() }
  }, [paused]) // eslint-disable-line react-hooks/exhaustive-deps

  // Stoppa uppläsningen när röntgenläget stängs; rita om markeringen vid scroll
  useEffect(() => {
    const onScroll = () => redraw((n) => n + 1)
    window.addEventListener('scroll', onScroll, true)
    window.addEventListener('resize', onScroll)
    return () => {
      playRef.current = false
      clearTimeout(timer.current)
      if (canSpeak) window.speechSynthesis.cancel()
      window.removeEventListener('scroll', onScroll, true)
      window.removeEventListener('resize', onScroll)
    }
  }, [canSpeak])

  const current = index >= 0 ? items[index] : null
  let box: { top: number; left: number; width: number; height: number } | null = null
  if (current?.el.isConnected) {
    const r = current.el.getBoundingClientRect()
    if (r.width || r.height) box = { top: r.top, left: r.left, width: r.width, height: r.height }
  }

  return {
    index, total: items.length, current, box, playing, toggle,
    prev: () => step(-1), next: () => step(1),
  }
}
