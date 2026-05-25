import { createI18n } from 'vue-i18n'
import en from '@/locales/en.json'
import ar from '@/locales/ar.json'

// Retrieve saved language from localStorage (handled manually before pinia is ready)
const savedLang = localStorage.getItem('wareflow-lang')
const locale = savedLang ? JSON.parse(savedLang).locale : 'en'

export default createI18n({
  legacy: false,
  locale,
  fallbackLocale: 'en',
  messages: {
    en,
    ar,
  },
})
