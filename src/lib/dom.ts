import type { Lang } from '../types.ts'

// Små hjälpfunktioner för DOM, fokus och webbläsarens API:er.
// Samlade här så att samma tillgänglighetsbeteende används överallt.

// Kör direkt, eller efter `delay` ms om en fördröjning anges
export const later = (fn: () => void, delay?: number | null) => (delay == null ? fn() : setTimeout(fn, delay))

// Fokus till skrivfältet. scroll: false (standard) = sidan rullar inte dit.
// Finns fältet inte än (t.ex. direkt efter ett sidbyte) försöker den igen en kort stund (#211)
export function focusComposer(delay?: number | null, { scroll = false } = {}) {
  const tryFocus = (tries: number) => {
    const input = document.getElementById('ask-input')
    if (input) input.focus(scroll ? undefined : { preventScroll: true })
    else if (tries > 0) setTimeout(() => tryFocus(tries - 1), 50)
  }
  later(() => tryFocus(10), delay)
}

// Fokus till sidans rubrik, så att skärmläsaren hör var man hamnat
export function focusHeading(delay?: number | null) {
  later(() => {
    const h = document.querySelector<HTMLElement>('main h1')
    if (h) { h.tabIndex = -1; h.focus() }
  }, delay)
}

// Samma brytpunkt som mobilläget i src/styles/responsive.css
// Flikraden visas bara i smala fönster som är tillräckligt höga (samma fråga som i src/styles/mobile.css, #96)
export const tabsQuery = '(max-width: 600px) and (min-height: 501px)'
export const hasTabs = () => typeof window !== 'undefined' && window.matchMedia(tabsQuery).matches

export const isMobile = () => typeof window !== 'undefined' && window.matchMedia('(max-width: 900px)').matches

// Kopiera text till urklipp. Ger false om urklipp inte är tillgängligt.
export async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    return false
  }
}

// Språkkod (BCP 47) för uppläsning och datum
export const langTag = (lang: Lang) => (lang === 'sv' ? 'sv-SE' : 'en-GB')
