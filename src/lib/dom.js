// Små hjälpfunktioner för DOM, fokus och webbläsarens API:er.
// Samlade här så att samma tillgänglighetsbeteende används överallt.

// Kör direkt, eller efter `delay` ms om en fördröjning anges
const later = (fn, delay) => (delay == null ? fn() : setTimeout(fn, delay))

// Fokus till skrivfältet. scroll: false (standard) = sidan rullar inte dit.
export function focusComposer(delay, { scroll = false } = {}) {
  later(() => document.getElementById('ask-input')?.focus(scroll ? undefined : { preventScroll: true }), delay)
}

// Fokus till sidans rubrik, så att skärmläsaren hör var man hamnat
export function focusHeading(delay) {
  later(() => {
    const h = document.querySelector('main h1')
    if (h) { h.tabIndex = -1; h.focus() }
  }, delay)
}

// Samma brytpunkt som mobilläget i styles.css
// Flikraden visas bara i smala fönster som är tillräckligt höga (samma fråga som i styles.css, #96)
export const tabsQuery = '(max-width: 600px) and (min-height: 501px)'
export const hasTabs = () => typeof window !== 'undefined' && window.matchMedia(tabsQuery).matches

export const isMobile = () => typeof window !== 'undefined' && window.matchMedia('(max-width: 900px)').matches

// Kopiera text till urklipp. Ger false om urklipp inte är tillgängligt.
export async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    return false
  }
}

// Språkkod (BCP 47) för uppläsning och datum
export const langTag = (lang) => (lang === 'sv' ? 'sv-SE' : 'en-GB')
