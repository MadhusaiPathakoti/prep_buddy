import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { reloadOnceForChunkError } from './lib/chunkReload'

// Vite fires this when a lazily loaded page (or its CSS) cannot be fetched, usually a tab left open across a deploy.
// Reload once to pick up the new files; if that already happened, let the error reach the ErrorBoundary's screen.
window.addEventListener('vite:preloadError', (event) => {
  if (reloadOnceForChunkError()) event.preventDefault()
})

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
