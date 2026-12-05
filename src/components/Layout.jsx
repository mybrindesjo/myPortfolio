import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router'
import Header from './Header.jsx'
import Footer from './Footer.jsx'
import { useSettings } from '../settings.jsx'

export default function Layout() {
  const { pathname, state } = useLocation()
  const { t } = useSettings()

  // Ny sida: scrolla till toppen, eller till sektionen som länken pekar på
  useEffect(() => {
    const id = state?.section
    if (id) {
      requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' }))
    } else {
      window.scrollTo(0, 0)
    }
  }, [pathname, state])

  return (
    <>
      <a className="skip-link" href="#main" onClick={(e) => { e.preventDefault(); document.getElementById('main')?.focus() }}>
        {t('Hoppa till innehållet', 'Skip to content')}
      </a>
      <Header />
      <main id="main" tabIndex={-1}>
        <Outlet />
      </main>
      <Footer />
    </>
  )
}
