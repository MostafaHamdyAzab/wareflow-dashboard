import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useLangStore = defineStore('wareflow-lang', () => {
  const locale = ref('en')

  function setLocale(newLocale) {
    locale.value = newLocale
  }

  return { locale, setLocale }
}, { persist: true })
