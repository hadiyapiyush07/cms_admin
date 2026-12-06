import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { setupAxiosFastCache } from './utils/axiosCache'
import App from './App.jsx'
import { BrowserRouter } from 'react-router-dom'

setupAxiosFastCache()

window.addEventListener('vite:preloadError', () => {
  const lastReload = Number(sessionStorage.getItem('vite_chunk_reload_ts') || 0);
  if (Date.now() - lastReload > 15000) {
    sessionStorage.setItem('vite_chunk_reload_ts', String(Date.now()));
    window.location.reload();
  }
});

createRoot(document.getElementById('root')).render(
  <StrictMode>   
     <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
)
