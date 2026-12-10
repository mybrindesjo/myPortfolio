import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router'
import { useSettings } from '../../context/settings.tsx'
import { useChat } from '../../context/chat.tsx'
import { focusComposer, focusHeading, hasTabs, isMobile } from '../../lib/dom.ts'

// Guidad tur i tre steg för nya besökare: skrivfältet, agenterna och röntgenläget.
// "Visa och vägled": en modal dialog bredvid det den beskriver. Resten av sidan dimmas
// och är inaktiv medan turen visas – det steget handlar om syns upplyst genom ett hål
// i dimningen. Visas första besöket och kan startas igen från inställningarna eller
// kommandopaletten. Esc, "Hoppa över" eller "Klar" stänger.

// Synlig på skärmen (sidopanelen ligger utanför bild på mobil och är hopfälld ibland)
const visible = (el: Element) => {
  const r = el.getBoundingClientRect()
  return r.width > 0 && r.height > 0 && r.right > 0 && r.left < window.innerWidth
    && getComputedStyle(el).visibility !== 'hidden'
}

// Turens mål märks med data-tour="…" i stället för att hittas via CSS-klasser
const tourTarget = (name: string) => `[data-tour="${name}"]`

// Var agenterna nås just nu: i flikraden, i sidopanelen, via knappen som visar den eller via menyn
const agentsTarget = () => {
  if (hasTabs()) return tourTarget('agents-tab')
  if (isMobile()) return tourTarget('menu')
  if (document.querySelector(tourTarget('expand'))) return tourTarget('expand')
  return tourTarget('agents')
}

export default function Tour({ collapsed }: { collapsed: boolean }) {
  const { t, tour, setTour } = useSettings()
  const { messages } = useChat()
  const { pathname, search } = useLocation()
  const [step, setStep] = useState(0)
  const ref = useRef<HTMLDialogElement>(null)
  const spot = useRef<HTMLDivElement>(null)
  const placed = useRef(false) // första placeringen sker direkt, sedan glider rutan mellan stegen
  const returnTo = useRef<HTMLElement | null>(null)
  const id = useId()

  const where = hasTabs() ? 'tabs' : isMobile() ? 'menu' : collapsed ? 'collapsed' : 'sidebar'
  const steps = [
    {
      target: () => tourTarget('composer'),
      title: t('Ställ en fråga till mig', 'Ask me a question'),
      body: t(
        'Jag heter My Brindesjö. Skriv din fråga eller välj ett av förslagen. Du kan också klistra in en jobbannons, så jämför jag den med min erfarenhet.',
        'I’m My Brindesjö. Type your question or pick one of the suggestions. You can also paste a job ad and I’ll compare it with my experience.',
      ),
    },
    {
      target: agentsTarget,
      title: t('Byt perspektiv med agenter', 'Switch perspective with agents'),
      body: `${t(
        'Rekryteraren, Designern och Utvecklaren svarar på samma frågor, men med olika fokus.',
        'The recruiter, the designer and the developer answer the same questions, each with a different focus.',
      )} ${{
        sidebar: t('Du hittar dem under Agenter i sidopanelen.', 'You’ll find them under Agents in the sidebar.'),
        collapsed: t('Visa sidopanelen med den här knappen och välj Agenter.', 'Show the sidebar with this button and choose Agents.'),
        menu: t('Öppna menyn med den här knappen och välj Agenter.', 'Open the menu with this button and choose Agents.'),
        tabs: t('Du hittar dem under Agenter i flikraden längst ner.', 'You’ll find them under Agents in the tab bar at the bottom.'),
      }[where]}`,
    },
    {
      target: () => tourTarget('xray'),
      title: t('Se hur sidan är byggd', 'See how the page is built'),
      body: t(
        'Röntgenläget visar landmärken, rubriker och tabbordning ovanpå sidan. Där kan du också simulera nedsatt syn, testa med bara tangentbord och höra sidan läsas upp som en skärmläsare gör.',
        'X-ray mode shows landmarks, headings and tab order on top of the page. You can also simulate impaired vision, try keyboard-only navigation and hear the page read the way a screen reader does.',
      ),
    },
  ]
  const last = step === steps.length - 1

  // Första besöket: visa turen på startsidan, men inte när någon kommer via en delad fråga.
  // Har besökaren redan hunnit flytta fokus (tabba eller skriva) tar turen det inte ifrån henne.
  useEffect(() => {
    if (localStorage.getItem('tour') || pathname !== '/' || search.includes('q=') || messages.length) return
    const timer = setTimeout(() => {
      if (document.activeElement === document.body) setTour(true)
    }, 400)
    return () => clearTimeout(timer)
  }, [pathname, search, messages.length, setTour])

  // Öppna dialogen, placera rutan vid det steget handlar om och lys upp det
  useLayoutEffect(() => {
    const box = ref.current
    if (!tour || !box) return
    if (!box.open) {
      returnTo.current = document.activeElement as HTMLElement | null // dit fokus går tillbaka när turen stängs
      localStorage.setItem('tour', 'done')
      box.showModal()
    }
    const clear = () => document.querySelectorAll('[data-tour-target]').forEach((n) => n.removeAttribute('data-tour-target'))
    // instant: direkt utan övergång – första gången och vid scroll eller ändrad fönsterstorlek
    const place = (instant = false) => {
      const sp = spot.current
      const still = instant || !placed.current
      for (const n of [box, sp]) if (n && still) n.style.transition = 'none'
      clear()
      const el = document.querySelector(steps[step].target())
      const target = el && visible(el) ? el : null
      const m = 12
      const vw = window.innerWidth
      const vh = window.innerHeight
      const w = box.offsetWidth
      const h = box.offsetHeight
      let top = (vh - h) / 2
      let left = (vw - w) / 2
      if (target) {
        target.setAttribute('data-tour-target', '')
        const r = target.getBoundingClientRect()
        top = r.bottom + m + h <= vh - m ? r.bottom + m : r.top - m - h
        left = Math.min(Math.max(m, r.left + r.width / 2 - w / 2), vw - w - m)
      }
      // Alltid helt inom skärmen, även vid stor zoom (rutan rullar själv om den är för hög)
      top = Math.max(m, Math.min(top, vh - h - m))
      box.style.top = `${Math.round(top)}px`
      box.style.left = `${Math.round(Math.max(m, left))}px`
      // Hålet i dimningen: en ruta runt målet med samma rundade hörn som målet, och en stor
      // skugga som dimmar resten av skärmen (#145)
      if (sp) {
        const pad = 8
        const [x, y, wd, ht, rad] = target
          ? (() => {
              const t = target.getBoundingClientRect()
              const cs = getComputedStyle(target).borderTopLeftRadius
              const own = cs.endsWith('%') ? (parseFloat(cs) / 100) * t.width : parseFloat(cs) || 0
              const wd = t.width + pad * 2
              const ht = t.height + pad * 2
              // Hörnet växer med luften runt målet, men aldrig mer än en halv sida (helt rund)
              return [t.left - pad, t.top - pad, wd, ht, own > 0 ? Math.min(own + pad, wd / 2, ht / 2) : 0]
            })()
          : [vw / 2, vh / 2, 0, 0, 0]
        const px = (n: number) => `${Math.round(n)}px`
        Object.assign(sp.style, { left: px(x), top: px(y), width: px(wd), height: px(ht), borderRadius: px(rad) })
      }
      if (still) {
        void box.offsetWidth // läs layouten så att den nya platsen gäller innan övergången slås på igen
        for (const n of [box, sp]) if (n) n.style.transition = ''
      }
      placed.current = true
    }
    const now = () => place(true)
    place()
    window.addEventListener('resize', now)
    window.addEventListener('scroll', now, true)
    return () => {
      window.removeEventListener('resize', now)
      window.removeEventListener('scroll', now, true)
      clear()
    }
  })

  // Nytt steg: flytta fokus till rutan, så att skärmläsaren läser rubrik och text
  useEffect(() => {
    if (tour) ref.current?.focus({ preventScroll: true })
  }, [tour, step])

  const close = () => {
    setTour(false)
    setStep(0)
    placed.current = false
    setTimeout(() => {
      const back = returnTo.current
      if (back?.isConnected && back !== document.body && visible(back)) back.focus()
      else if (!isMobile()) focusComposer()
      else focusHeading()
    }, 0)
  }

  if (!tour) return null
  const s = steps[step]
  return (
    <>
      {/* Dimningen ligger under dialogen; målet syns upplyst genom hålet */}
      <div ref={spot} className="tour-spot" aria-hidden="true" />
      <dialog
        ref={ref}
        className="tour"
        aria-labelledby={`${id}-step ${id}-title`}
        aria-describedby={`${id}-body`}
        tabIndex={-1}
        onCancel={(e) => { e.preventDefault(); close() }}
      >
        <div key={step} className="tour-content">
          <p id={`${id}-step`} className="tour-step">{t(`Steg ${step + 1} av ${steps.length}`, `Step ${step + 1} of ${steps.length}`)}</p>
          <h2 id={`${id}-title`} className="tour-title">{s.title}</h2>
          <p id={`${id}-body`} className="tour-body">{s.body}</p>
        </div>
        <div className="tour-actions">
          {!last && <button type="button" className="tour-skip" onClick={close}>{t('Hoppa över', 'Skip')}</button>}
          <span className="tour-spacer" />
          {step > 0 && <button type="button" className="tour-btn" onClick={() => setStep(step - 1)}>{t('Tillbaka', 'Back')}</button>}
          <button type="button" className="tour-btn is-primary" onClick={last ? close : () => setStep(step + 1)}>
            {last ? t('Klar', 'Done') : t('Nästa', 'Next')}
          </button>
        </div>
      </dialog>
    </>
  )
}
