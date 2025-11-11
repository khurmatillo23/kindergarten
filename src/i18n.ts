import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'

import en from './locales/en/common.json'
import uz from './locales/uz/common.json'
import ru from './locales/ru/common.json'

i18n
  .use(initReactI18next)
  .init({
    resources: {
      en: { common: en },
      uz: { common: uz },
      ru: { common: ru }
    },
    fallbackLng: 'en',
    lng: localStorage.getItem('lang') || 'en',
    ns: ['common'],
    defaultNS: 'common',
    interpolation: { escapeValue: false },
    react: {
      useSuspense: false // Disable suspense to prevent white screen
    }
  })

export default i18n


