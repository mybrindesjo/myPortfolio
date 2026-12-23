import { HashRouter, Routes, Route } from 'react-router'
import { SettingsProvider } from './context/settings.tsx'
import { ChatProvider } from './context/chat.tsx'
import Layout from './components/layout/Layout.tsx'
import Home from './pages/Home.tsx'
import NotFound from './pages/NotFound.tsx'
import Agents from './pages/Agents.tsx'
import Overview from './pages/Overview.tsx'
import { Besoksstatistik } from './lib/statistik.ts'

// HashRouter (#/projekt/stalltid) fungerar på GitHub Pages utan serverinställningar.
// Projekt öppnas i en canvas bredvid chatten (se Layout.tsx).
export default function App() {
  return (
    <SettingsProvider>
      <ChatProvider>
      <HashRouter>
        <Besoksstatistik />
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="projekt/:slug" element={<Home />} />
            <Route path="agenter" element={<Agents />} />
            <Route path="oversikt" element={<Overview />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </HashRouter>
      </ChatProvider>
    </SettingsProvider>
  )
}
