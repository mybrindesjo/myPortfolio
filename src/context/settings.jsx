import { createContext, useContext, useEffect, useState } from 'react'

// Tema (ljust/mörkt), accentfärg och språk (sv/en), sparas i localStorage.
const SettingsContext = createContext(null)

// Accentfärgerna som går att välja. Färgerna finns i styles.css ([data-accent]); hex här bara för färgpricken.
export const accents = [
  { id: 'moss', name: { sv: 'Mossgrön', en: 'Moss green' }, light: '#3f5e50', dark: '#a7c4b5' },
  { id: 'blue', name: { sv: 'Blå', en: 'Blue' }, light: '#2f5a85', dark: '#a9c4e0' },
  { id: 'plum', name: { sv: 'Plommon', en: 'Plum' }, light: '#6c3f68', dark: '#d4b3cf' },
  { id: 'terracotta', name: { sv: 'Terrakotta', en: 'Terracotta' }, light: '#97452a', dark: '#e6ad94' },
]

export function SettingsProvider({ children }) {
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme || 'light')
  const [accent, setAccent] = useState(() => {
    const saved = document.documentElement.dataset.accent
    return accents.some((a) => a.id === saved) ? saved : 'moss'
  })
  const [lang, setLang] = useState(() => localStorage.getItem('language') || 'sv')
  const [xray, setXray] = useState(false) // röntgenläge: visa sidans struktur
  const [tour, setTour] = useState(false) // guidad tur för nya besökare
  // Tangentbordsgenväg för att skicka: 'enter' eller 'mod' (Ctrl/⌘ + Enter)
  const [sendKey, setSendKey] = useState(() => localStorage.getItem('sendKey') || 'enter')

  useEffect(() => { localStorage.setItem('sendKey', sendKey) }, [sendKey])

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    localStorage.setItem('theme', theme)
  }, [theme])

  useEffect(() => {
    document.documentElement.dataset.accent = accent
    localStorage.setItem('accent', accent)
  }, [accent])

  useEffect(() => {
    document.documentElement.lang = lang
    localStorage.setItem('language', lang)
  }, [lang])

  const value = {
    theme,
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
    toggleTheme: () => setTheme((v) => (v === 'light' ? 'dark' : 'light')),
    toggleLang: () => setLang((v) => (v === 'sv' ? 'en' : 'sv')),
    // t({ sv, en }) eller t('svensk', 'english'). En ensam sträng (t.ex. 'React') returneras som den är.
    t: (sv, en) => {
      if (sv && typeof sv === 'object') return sv[lang] ?? sv.sv
      return lang === 'sv' ? sv : (en ?? sv)
    },
  }

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>
}

export const useSettings = () => useContext(SettingsContext)

// Sökväg till en bild i public/img, t.ex. img('Me/my.webp')
export const img = (path) => `${import.meta.env.BASE_URL}img/${path}`
