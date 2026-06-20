import React from 'react'
import ReactDOM from 'react-dom/client'
import '@/index.css'

// Standalone results page placeholder
ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <div className="min-h-screen bg-surface-900 text-white flex items-center justify-center">
      <p className="text-zinc-500">Open via the extension popup.</p>
    </div>
  </React.StrictMode>
)
