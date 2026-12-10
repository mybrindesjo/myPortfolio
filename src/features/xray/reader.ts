// En förenklad skärmläsare: gör om sidan till den linjära ordning som en
// skärmläsare läser den i – namn, roll och tillstånd för varje del.
// Bygger på samma regler som webbläsarens tillgänglighetsträd, men förenklat.

import type { Lang } from '../../types.ts'

export const LANDMARK: Record<string, string> = { HEADER: 'banner', NAV: 'navigation', MAIN: 'main', ASIDE: 'complementary', FOOTER: 'contentinfo', FORM: 'form', SECTION: 'region' }
const SKIP = new Set(['SCRIPT', 'STYLE', 'TEMPLATE', 'NOSCRIPT', 'svg', 'SVG'])
const MAX_ITEMS = 500

type WordKey = 'banner' | 'navigation' | 'main' | 'complementary' | 'contentinfo' | 'form' | 'region' | 'landmark'
  | 'link' | 'button' | 'textbox' | 'checkbox' | 'radio' | 'switch' | 'combobox' | 'image' | 'meter' | 'menuitem'
  | 'pressed' | 'expanded' | 'collapsed' | 'checked' | 'unchecked' | 'on' | 'off' | 'dimmed' | 'current' | 'unlabeled'
type Words = Record<WordKey, string> & { heading: (n: string | number) => string; list: (n: number) => string }

// Ordet för en roll, om det finns (t.ex. 'link' → 'länk')
const word = (w: Words, role: string): string | undefined => {
  const v = (w as unknown as Record<string, unknown>)[role]
  return typeof v === 'string' ? v : undefined
}

// En del av sidan i läsordning: elementet, vilken sorts del det är och texten som läses upp
export type ReaderItem = { el: Element; kind: string; text: string }

const words: Record<Lang, Words> = {
  sv: {
    banner: 'banner', navigation: 'navigering', main: 'huvudinnehåll', complementary: 'kompletterande', contentinfo: 'sidfot', form: 'formulär', region: 'region',
    landmark: 'landmärke', heading: (n: string | number) => `rubrik nivå ${n}`, link: 'länk', button: 'knapp', textbox: 'redigeringsfält',
    checkbox: 'kryssruta', radio: 'alternativknapp', switch: 'växel', combobox: 'popupknapp', image: 'bild', meter: 'mätare',
    list: (n: number) => `lista, ${n} objekt`, menuitem: 'menyobjekt',
    pressed: 'nedtryckt', expanded: 'utfälld', collapsed: 'hopfälld', checked: 'markerad', unchecked: 'ej markerad',
    on: 'på', off: 'av', dimmed: 'nedtonad', current: 'aktuell', unlabeled: 'utan namn',
  },
  en: {
    banner: 'banner', navigation: 'navigation', main: 'main', complementary: 'complementary', contentinfo: 'content info', form: 'form', region: 'region',
    landmark: 'landmark', heading: (n: string | number) => `heading level ${n}`, link: 'link', button: 'button', textbox: 'edit text',
    checkbox: 'checkbox', radio: 'radio button', switch: 'switch', combobox: 'pop-up button', image: 'image', meter: 'meter',
    list: (n: number) => `list, ${n} ${n === 1 ? 'item' : 'items'}`, menuitem: 'menu item',
    pressed: 'pressed', expanded: 'expanded', collapsed: 'collapsed', checked: 'checked', unchecked: 'not checked',
    on: 'on', off: 'off', dimmed: 'dimmed', current: 'current', unlabeled: 'unlabelled',
  },
}

// Fraselement – löpande text. Barn i en flexrad räknas som block av webbläsaren.
// Förenkling: vyn läser fraselement på samma flexrad som en del, ungefär som VoiceOver.
// NVDA:s läsläge kan dela upp dem. Kolumner och grid bryter alltid texten.
const PHRASING = new Set(['A', 'ABBR', 'B', 'BDI', 'BDO', 'CITE', 'CODE', 'DATA', 'DFN', 'EM', 'I', 'KBD', 'LABEL', 'MARK', 'Q', 'S', 'SAMP', 'SMALL', 'SPAN', 'STRONG', 'SUB', 'SUP', 'TIME', 'U', 'VAR'])

// Bryter elementet texten i en ny del?
function breaksText(node: Element, parent: Element) {
  if (node.tagName === 'BR') return true
  const display = getComputedStyle(node).display
  if (display.startsWith('inline') || display === 'contents') return false
  if (!PHRASING.has(node.tagName)) return true
  const p = getComputedStyle(parent)
  return !(/^(inline-)?flex$/.test(p.display) && p.flexDirection === 'row')
}

const isVisible = (el: Element) => (el.checkVisibility ? el.checkVisibility({ visibilityProperty: true }) : (el as HTMLElement).offsetParent !== null || el.tagName === 'BODY')
const clean = (s: string) => s.replace(/\s+/g, ' ').replace(/\s+([,.:;!?)])/g, '$1').trim()

// Text som en skärmläsare hör – visuellt dold text räknas, aria-hidden gör det inte
function textOf(el: Element): string {
  let out = ''
  for (const node of el.childNodes) {
    if (node.nodeType === Node.TEXT_NODE) out += node.nodeValue
    else if (node instanceof Element) {
      if (SKIP.has(node.tagName) || node.getAttribute('aria-hidden') === 'true' || !isVisible(node)) continue
      out += node.tagName === 'IMG' ? (node.getAttribute('alt') ?? '') : ` ${textOf(node)} `
    }
  }
  return clean(out)
}

function nameOf(el: Element) {
  const label = el.getAttribute('aria-label')
  if (label) return clean(label)
  const ids = el.getAttribute('aria-labelledby')
  if (ids) return clean(ids.split(' ').map((id: string) => { const n = document.getElementById(id); return n ? textOf(n) : '' }).join(' '))
  if (el.tagName === 'IMG') return clean(el.getAttribute('alt') ?? '')
  if (['INPUT', 'TEXTAREA', 'SELECT'].includes(el.tagName)) {
    const l = (el as HTMLInputElement).labels?.[0]
    if (l) return textOf(l)
    return clean(el.getAttribute('placeholder') ?? el.getAttribute('title') ?? '')
  }
  return textOf(el) || clean(el.getAttribute('title') ?? '')
}

// Vilken roll har elementet? null = ingen egen uppläsning, läs innehållet
function roleOf(el: Element): string | null {
  const explicit = el.getAttribute('role')
  if (explicit) return explicit
  const tag = el.tagName
  if (/^H[1-6]$/.test(tag)) return 'heading'
  if (tag === 'A' && el.hasAttribute('href')) return 'link'
  if (tag === 'BUTTON' || tag === 'SUMMARY') return 'button'
  if (tag === 'TEXTAREA') return 'textbox'
  if (tag === 'SELECT') return 'combobox'
  if (tag === 'IMG') return el.getAttribute('alt') === '' ? 'presentation' : 'image'
  if (tag === 'INPUT') {
    const type = (el as HTMLInputElement).type
    if (type === 'checkbox') return 'checkbox'
    if (type === 'radio') return 'radio'
    if (['button', 'submit', 'reset'].includes(type)) return 'button'
    if (type === 'hidden' || type === 'file') return 'presentation'
    return 'textbox'
  }
  if (tag === 'UL' || tag === 'OL') return 'list'
  if (LANDMARK[tag]) {
    if ((tag === 'HEADER' || tag === 'FOOTER') && el.closest('article, aside, main, nav, section')) return null
    if ((tag === 'FORM' || tag === 'SECTION') && !el.getAttribute('aria-label') && !el.getAttribute('aria-labelledby')) return null
    return LANDMARK[tag]
  }
  return null
}

const LEAF = new Set(['heading', 'link', 'button', 'textbox', 'checkbox', 'radio', 'switch', 'combobox', 'image', 'meter', 'menuitem', 'menuitemradio', 'menuitemcheckbox', 'tab'])
const LANDMARK_ROLES = new Set(['banner', 'navigation', 'main', 'complementary', 'contentinfo', 'form', 'region', 'search'])

function stateOf(el: Element, role: string, w: Words) {
  const s: string[] = []
  const pressed = el.getAttribute('aria-pressed')
  if (pressed === 'true') s.push(w.pressed)
  const expanded = el.getAttribute('aria-expanded')
  if (expanded) s.push(expanded === 'true' ? w.expanded : w.collapsed)
  if (role === 'checkbox' || role === 'radio' || role === 'menuitemradio' || role === 'menuitemcheckbox') {
    const on = el.tagName === 'INPUT' ? (el as HTMLInputElement).checked : el.getAttribute('aria-checked') === 'true'
    s.push(on ? w.checked : w.unchecked)
  }
  if (role === 'switch') s.push(el.getAttribute('aria-checked') === 'true' ? w.on : w.off)
  if (role === 'meter') s.push(el.getAttribute('aria-valuetext') ?? el.getAttribute('aria-valuenow') ?? '')
  if (el.getAttribute('aria-current')) s.push(w.current)
  if ((el as HTMLButtonElement).disabled || el.getAttribute('aria-disabled') === 'true') s.push(w.dimmed)
  return s.filter(Boolean)
}

function describe(el: Element, role: string, w: Words) {
  const name = nameOf(el)
  const roleText = role === 'heading'
    ? w.heading(el.getAttribute('aria-level') ?? el.tagName.slice(1))
    : role.startsWith('menuitem') ? w.menuitem : word(w, role)
  return [name || w.unlabeled, roleText, ...stateOf(el, role, w)].join(', ')
}

// Gå igenom sidan i läsordning. exclude: element som inte ska läsas (röntgenpanelen)
export function linearize(root: Element, lang: Lang, exclude: (Element | null | undefined)[] = []) {
  const w = words[lang] ?? words.sv
  const items: ReaderItem[] = []
  let buf: string[] = []
  let bufEl: Element | null = null

  const flush = () => {
    const text = clean(buf.join(' '))
    if (text && bufEl) items.push({ el: bufEl, kind: 'text', text })
    buf = []
    bufEl = null
  }

  const walk = (parent: Element) => {
    for (const node of parent.childNodes) {
      if (items.length >= MAX_ITEMS) return
      if (node.nodeType === Node.TEXT_NODE) {
        if (node.nodeValue?.trim()) { buf.push(node.nodeValue); bufEl ??= parent }
        continue
      }
      if (!(node instanceof Element)) continue
      if (SKIP.has(node.tagName) || exclude.some((x) => x?.contains(node))) continue
      if (node.getAttribute('aria-hidden') === 'true' || (node as HTMLElement).hidden || !isVisible(node)) continue

      const role = roleOf(node)
      if (role === 'presentation' || role === 'none') continue
      if (role && LEAF.has(role)) {
        flush()
        items.push({ el: node, kind: role, text: describe(node, role, w) })
      } else if (role && LANDMARK_ROLES.has(role)) {
        flush()
        const label = node.getAttribute('aria-label') || (node.getAttribute('aria-labelledby') ? nameOf(node) : '')
        items.push({ el: node, kind: 'landmark', text: [label, word(w, role) ?? role, w.landmark].filter(Boolean).join(', ') })
        walk(node)
        flush()
      } else if (role === 'list') {
        flush()
        const count = [...node.children].filter((c) => c.tagName === 'LI' && isVisible(c)).length
        items.push({ el: node, kind: 'list', text: [node.getAttribute('aria-label'), w.list(count)].filter(Boolean).join(', ') })
        walk(node)
        flush()
      } else {
        const breaks = breaksText(node, parent)
        if (breaks) flush()
        walk(node)
        if (breaks) flush()
      }
    }
  }

  walk(root)
  flush()
  return items
}
