import React, { createContext, useContext, useState, useEffect } from 'react'
import { Language, getStoredLanguage, setStoredLanguage, t as translate } from '../i18n/index'

interface LanguageContextType {
  language: Language
  setLanguage: (lang: Language) => void
  t: (key: string) => string
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined)

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<Language>(getStoredLanguage())

  const setLanguage = (lang: Language) => {
    setLanguageState(lang)
    setStoredLanguage(lang)
    // Update document lang attribute for accessibility
    document.documentElement.lang = lang
  }

  const t = (key: string) => translate(key, language)

  // Set initial language on document
  useEffect(() => {
    document.documentElement.lang = language
  }, [])

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  )
}

export function useLanguage() {
  const context = useContext(LanguageContext)
  if (!context) {
    throw new Error('useLanguage must be used within LanguageProvider')
  }
  return context
}

