import { useState, useEffect } from 'react'
import { detectLocale, getT, type Locale, type Translations } from '@/i18n'
import { storage } from '@/storage'

const VALID_LOCALES = new Set(['en', 'tr', 'de', 'pt', 'ru', 'ar', 'fr', 'es'])

export function useLocale(): { locale: Locale; t: Translations; setLocale: (l: Locale) => void; ready: boolean } {
  const [locale, setLocaleState] = useState<Locale>('en')
  const [ready, setReady] = useState(false)

  useEffect(() => {
    storage.getSettings().then(settings => {
      const saved = settings?.locale as Locale | undefined
      if (saved && VALID_LOCALES.has(saved)) {
        setLocaleState(saved)
      } else {
        setLocaleState(detectLocale())
      }
      setReady(true)
    })
  }, [])

  function setLocale(l: Locale) {
    setLocaleState(l)
    storage.getSettings().then(settings => {
      storage.saveSettings({
        geminiApiKey: settings?.geminiApiKey ?? '',
        model: settings?.model ?? 'gemini-2.5-flash',
        locale: l,
      })
    })
  }

  return { locale, t: getT(locale), setLocale, ready }
}
