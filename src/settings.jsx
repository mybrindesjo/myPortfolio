import { createContext, useContext, useEffect, useState } from 'react'

// Tema (ljust/mörkt) och språk (sv/en), sparas i localStorage.
const SettingsContext = createContext(null)

export function SettingsProvider({ children }) {
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme || 'light')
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
    document.documentElement.lang = lang
    localStorage.setItem('language', lang)
  }, [lang])

  const value = {
    theme,
    lang,
    setTheme,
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
