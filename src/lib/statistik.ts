import { useEffect } from 'react'
import { useLocation } from 'react-router'

// Besöksstatistik med GoatCounter (#222): inga kakor, inga personuppgifter, ingen kakbanner.
// Statistiken syns bara i Mys egen GoatCounter-panel – ingenting visas på sidan.
// Räknas bara i prod-bygget på den publicerade domänen, så att localhost, förhandsvisning,
// tester och Lighthouse aldrig skickar något.
const GOATCOUNTER_KOD = 'mybrindesjo'
const PUBLICERAD_DOMAN = 'mybrindesjo.se'

type GoatCounter = {
  no_onload?: boolean
  count?: (vars: { path: string; title?: string }) => void
}

declare global {
  interface Window {
    goatcounter?: GoatCounter
  }
}

const aktiv =
  import.meta.env.PROD &&
  typeof window !== 'undefined' &&
  window.location.hostname === PUBLICERAD_DOMAN

let laddat: Promise<void> | null = null

function laddaSkript(): Promise<void> {
  if (laddat) return laddat
  // Räkna själva i stället för vid sidladdning: sidan använder HashRouter, och
  // GoatCounter ser annars inte delen efter # (t.ex. #/projekt/stalltid).
  window.goatcounter = { no_onload: true }
  laddat = new Promise((resolve) => {
    const s = document.createElement('script')
    s.async = true
    s.src = 'https://gc.zgo.at/count.js'
    s.dataset.goatcounter = `https://${GOATCOUNTER_KOD}.goatcounter.com/count`
    s.onload = () => resolve()
    document.head.appendChild(s)
  })
  return laddat
}

/** Räknar ett besök per sidbyte. Renderar ingenting. */
export function Besoksstatistik() {
  const { pathname } = useLocation()

  useEffect(() => {
    if (!aktiv) return
    laddaSkript().then(() => window.goatcounter?.count?.({ path: pathname }))
  }, [pathname])

  return null
}
