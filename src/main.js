import { createApp } from 'vue'
import { createPinia } from 'pinia'
import piniaPluginPersistedstate from 'pinia-plugin-persistedstate'
import VueToast from 'vue-toast-notification'
import 'vue-toast-notification/dist/theme-sugar.css'
import i18n from './plugins/i18n.js'

import App from './App.vue'
import router from './router/index.js'
import vuetify from './plugins/vuetify.js'
import './assets/main.css'

const pinia = createPinia()
pinia.use(piniaPluginPersistedstate)

const app = createApp(App)

app.use(pinia)
app.use(router)
app.use(vuetify)
app.use(i18n)

// vue-toast-notification: install as an object with install fn if needed
if (typeof VueToast === 'function' || (VueToast && typeof VueToast.install === 'function')) {
  app.use(VueToast, { position: 'top-right', duration: 4000 })
} else {
  // Fallback: treat default export as the install function
  app.use({ install: (app) => VueToast.install?.(app, { position: 'top-right', duration: 4000 }) })
}

app.mount('#app')
