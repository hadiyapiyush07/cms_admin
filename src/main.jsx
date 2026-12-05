import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { setupAxiosFastCache } from './utils/axiosCache'
import App from './App.jsx'
import { BrowserRouter } from 'react-router-dom'

setupAxiosFastCache()

createRoot(document.getElementById('root')).render(
  <StrictMode>   
     <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
)
