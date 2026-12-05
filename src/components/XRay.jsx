import { useEffect, useRef, useState } from 'react'
import { useSettings } from '../settings.jsx'
import Icon from './Icon.jsx'

// Röntgenläge: visar sidans tillgänglighetsstruktur ovanpå gränssnittet –
// landmärken, rubriker, tabbordning och alt-texter, som en skärmläsare uppfattar dem.

const LANDMARKS = { HEADER: 'banner', NAV: 'navigation', MAIN: 'main', ASIDE: 'complementary', FOOTER: 'contentinfo', FORM: 'form', SECTION: 'region' }
const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'

const nameOf = (el) => {
  const label = el.getAttribute('aria-label')
  if (label) return label
  const ids = el.getAttribute('aria-labelledby')
  if (ids) return ids.split(' ').map((id) => document.getElementById(id)?.textContent.trim()).join(' ')
  return ''
}
const short = (s, n = 34) => (s.length > n ? `${s.slice(0, n)}…` : s)
const visible = (el) => (el.checkVisibility ? el.checkVisibility({ visibilityProperty: true }) : el.offsetParent !== null)

// Läs av sidan och räkna ut var markeringarna ska ritas
function scan(root, t) {
  const marks = []
  const counts = { landmarks: 0, headings: 0, focus: 0, images: 0 }
  const box = (el) => {
    let r = el.getBoundingClientRect()
    // Visuellt dolda element (t.ex. rubriker bara för skärmläsare): rita vid föräldern
    let hidden = false
    if (r.width <= 1 && r.height <= 1 && el.parentElement) { r = el.parentElement.getBoundingClientRect(); hidden = true }
    return { top: r.top, left: r.left, width: r.width, height: r.height, hidden }
  }
  const onScreen = (b) => b.width > 0 && b.top < innerHeight && b.top + b.height > 0

  root.querySelectorAll('header, nav, main, aside, footer, form, section').forEach((el) => {
    const tag = el.tagName
    const name = nameOf(el)
    // header/footer räknas bara som landmärke på toppnivå, form/section bara med namn
    if ((tag === 'HEADER' || tag === 'FOOTER') && el.closest('article, aside, main, nav, section')) return
    if ((tag === 'FORM' || tag === 'SECTION') && !name) return
    if (!visible(el)) return
    counts.landmarks++
    const b = box(el)
    if (onScreen(b)) marks.push({ type: 'landmark', ...b, label: name ? `${LANDMARKS[tag]} · ${short(name, 24)}` : LANDMARKS[tag] })
  })

  root.querySelectorAll('h1, h2, h3, h4, h5, h6').forEach((el) => {
    if (!visible(el)) return
    counts.headings++
    const b = box(el)
    const hint = b.hidden ? ` (${t('dold', 'hidden')})` : ''
    if (onScreen(b)) marks.push({ type: 'heading', ...b, label: `${el.tagName}${hint} · ${short(el.textContent.trim())}` })
  })

  let n = 0
  root.querySelectorAll(FOCUSABLE).forEach((el) => {
    if (!visible(el)) return
    // I en radiogrupp går bara det valda alternativet att tabba till
    if (el.type === 'radio' && !el.checked) return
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

export default function XRay() {
  const { t, setXray } = useSettings()
  const [layers, setLayers] = useState({ landmark: true, heading: true, focus: true, image: false })
  const [state, setState] = useState({ marks: [], counts: null })
  const layerRef = useRef(null)
  const panelRef = useRef(null)
  const tRef = useRef(t)
  tRef.current = t

  useEffect(() => {
    let raf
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

  // Esc stänger röntgenläget (om ingen meny eller dialog är öppen)
  useEffect(() => {
    const onKey = (e) => {
      if (e.key !== 'Escape' || document.querySelector('dialog[open], [aria-expanded="true"]')) return
      setXray(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [setXray])

  const legend = [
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
      </div>

      <section className="xray-panel" ref={panelRef} aria-labelledby="xray-title">
        <div className="xray-head">
          <h2 id="xray-title"><Icon name="scan" size={17} /> {t('Röntgenläge', 'X-ray mode')}</h2>
          <button className="icon-btn" onClick={() => setXray(false)} title={t('Stäng', 'Close')}>
            <span className="sr-only">{t('Stäng röntgenläget', 'Close X-ray mode')}</span>
            <Icon name="close" size={16} />
          </button>
        </div>
        <p>{t('Så här uppfattar en skärmläsare eller tangentbordsanvändare sidan.', 'This is how a screen reader or keyboard user perceives the page.')}</p>
        <fieldset>
          <legend className="sr-only">{t('Visa lager', 'Show layers')}</legend>
          {legend.map((l) => (
            <label key={l.id} className="xray-layer">
              <input type="checkbox" checked={layers[l.id]} onChange={() => setLayers((v) => ({ ...v, [l.id]: !v[l.id] }))} />
              <i className={`xr-key xr-key-${l.id}`} aria-hidden="true" />
              <span>{l.label}</span>
              <span className="xray-count">{l.count ?? '–'}</span>
            </label>
          ))}
        </fieldset>
      </section>
    </>
  )
}
