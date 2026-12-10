import { useLocation, useNavigate } from 'react-router'

// Gå till chatten. Ett öppet projekt får ligga kvar, eftersom chatten
// visas bredvid projektet i canvasen.
export function useGoHome() {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  return () => { if (pathname !== '/' && !pathname.startsWith('/projekt/')) navigate('/') }
}
