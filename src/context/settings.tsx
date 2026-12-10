import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import type { Bilingual, Lang, Text, Translate } from '../types.ts'

// Tema (ljust/mörkt), accentfärg och språk (sv/en), sparas i localStorage.
export type Theme = 'light' | 'dark'
export type ThemeChoice = Theme | 'system'
export type SendKey = 'enter' | 'mod'
export type Accent = { id: string; name: Bilingual; light: string; dark: string }

type Settings = {
  theme: Theme
  themeChoice: ThemeChoice
  lang: Lang
  setTheme: (v: ThemeChoice) => void
  accent: string
  setAccent: (v: string) => void
  setLang: (v: Lang) => void
  sendKey: SendKey
  setSendKey: (v: SendKey) => void
  xray: boolean
  setXray: (v: boolean | ((v: boolean) => boolean)) => void
  tour: boolean
  setTour: (v: boolean) => void
  toggleTheme: () => void
  toggleLang: () => void
  t: Translate
}

const SettingsContext = createContext<Settings | null>(null)

// Accentfärgerna som går att välja. Färgerna finns i src/styles/tokens.css ([data-accent]); hex här bara för färgpricken.
export const accents: Accent[] = [
  { id: 'moss', name: { sv: 'Mossgrön', en: 'Moss green' }, light: '#3f5e50', dark: '#a7c4b5' },
  { id: 'blue', name: { sv: 'Blå', en: 'Blue' }, light: '#1f5fae', dark: '#8fbcf5' },
  { id: 'purple', name: { sv: 'Lila', en: 'Purple' }, light: '#6b45a3', dark: '#c7a9ee' },
  { id: 'pink', name: { sv: 'Rosa', en: 'Pink' }, light: '#a8336f', dark: '#f2a3c9' },
  { id: 'red', name: { sv: 'Röd', en: 'Red' }, light: '#b02a22', dark: '#ff9d94' },
  { id: 'orange', name: { sv: 'Orange', en: 'Orange' }, light: '#a04a0c', dark: '#f4b27c' },
  { id: 'yellow', name: { sv: 'Gul', en: 'Yellow' }, light: '#7a5a00', dark: '#ecd06a' },
  { id: 'green', name: { sv: 'Grön', en: 'Green' }, light: '#2f6a32', dark: '#9fd39b' },
  { id: 'graphite', name: { sv: 'Grafit', en: 'Graphite' }, light: '#57575a', dark: '#b9b9bc' },
]

export function SettingsProvider({ children }: { children: ReactNode }) {
  // Temat: valet (light, dark eller system) och det tema som används just nu (#108)
  const [themeChoice, setTheme] = useState<ThemeChoice>(() => {
    const saved = localStorage.getItem('theme')
    return saved === 'light' || saved === 'dark' ? saved : 'system'
  })
  const darkQuery = '(prefers-color-scheme: dark)'
  const [systemDark, setSystemDark] = useState(() => matchMedia(darkQuery).matches)
  const theme: Theme = themeChoice === 'system' ? (systemDark ? 'dark' : 'light') : themeChoice
  const [accent, setAccent] = useState<string>(() => {
    const saved = document.documentElement.dataset.accent
    return saved && accents.some((a) => a.id === saved) ? saved : 'moss'
  })
  const [lang, setLang] = useState<Lang>(() => (localStorage.getItem('language') === 'en' ? 'en' : 'sv'))
  const [xray, setXray] = useState(false) // röntgenläge: visa sidans struktur
  const [tour, setTour] = useState(false) // guidad tur för nya besökare
  // Tangentbordsgenväg för att skicka: 'enter' eller 'mod' (Ctrl/⌘ + Enter)
  const [sendKey, setSendKey] = useState<SendKey>(() => (localStorage.getItem('sendKey') === 'mod' ? 'mod' : 'enter'))

  useEffect(() => { localStorage.setItem('sendKey', sendKey) }, [sendKey])

  // Följ enhetens inställning, även när den ändras medan sidan är öppen
  useEffect(() => {
    const mq = matchMedia(darkQuery)
    const onChange = () => setSystemDark(mq.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    // Webbläsarens verktygsfält i samma färg som sidan (--bg i tokens.css, #192), även när ett eget tema går emot enheten
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#161616' : '#ffffff')
  }, [theme])
  useEffect(() => { localStorage.setItem('theme', themeChoice) }, [themeChoice])

  useEffect(() => {
    document.documentElement.dataset.accent = accent
    localStorage.setItem('accent', accent)
  }, [accent])

  useEffect(() => {
    document.documentElement.lang = lang
    localStorage.setItem('language', lang)
  }, [lang])

  const value: Settings = {
    theme,
    themeChoice,
    lang,
    setTheme,
    accent,
    setAccent,
    setLang,
    sendKey,
    setSendKey,
    xray,
    setXray,
    tour,
    setTour,
    toggleTheme: () => setTheme(theme === 'light' ? 'dark' : 'light'),
    toggleLang: () => setLang((v) => (v === 'sv' ? 'en' : 'sv')),
    // t({ sv, en }) eller t('svensk', 'english'). En ensam sträng (t.ex. 'React') returneras som den är.
    t: (sv: Text, en?: string) => {
      if (sv && typeof sv === 'object') return sv[lang] ?? sv.sv
      return lang === 'sv' ? sv : (en ?? sv)
    },
  }

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>
}

export const useSettings = () => {
  const ctx = useContext(SettingsContext)
  if (!ctx) throw new Error('useSettings måste användas inom SettingsProvider')
  return ctx
}

// Sökväg till en bild i public/img, t.ex. img('Me/my.webp')
export const img = (path: string) => `${import.meta.env.BASE_URL}img/${path}`
