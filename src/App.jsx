import { HashRouter, Routes, Route } from 'react-router'
import { SettingsProvider } from './context/settings.jsx'
import { ChatProvider } from './context/chat.jsx'
import Layout from './components/Layout.jsx'
import Home from './pages/Home.jsx'
import NotFound from './pages/NotFound.jsx'
import Agents from './pages/Agents.jsx'

// HashRouter (#/projekt/stalltid) fungerar på GitHub Pages utan serverinställningar.
// Projekt öppnas i en canvas bredvid chatten (se Layout.jsx).
export default function App() {
  return (
    <SettingsProvider>
      <ChatProvider>
      <HashRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="projekt/:slug" element={<Home />} />
            <Route path="agenter" element={<Agents />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </HashRouter>
      </ChatProvider>
    </SettingsProvider>
  )
}
