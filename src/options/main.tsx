import React, { useEffect, useState } from 'react'
import ReactDOM from 'react-dom/client'
import { SettingsPage } from '@/pages/SettingsPage'
import { useLocale } from '@/hooks/useLocale'
import '@/index.css'

function OptionsApp() {
  const { locale, t, setLocale, ready } = useLocale()
  if (!ready) return <div className="min-h-screen bg-surface-900" />
  return (
    <div className="min-h-screen bg-surface-900">
      <SettingsPage onBack={() => window.close()} t={t} locale={locale} setLocale={setLocale} />
    </div>
  )
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <OptionsApp />
  </React.StrictMode>
)
