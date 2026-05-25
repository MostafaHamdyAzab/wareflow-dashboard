import 'vuetify/styles'
import '@mdi/font/css/materialdesignicons.css'
import { createVuetify } from 'vuetify'
import * as components from 'vuetify/components'
import * as directives from 'vuetify/directives'

const wareflowDark = {
  dark: true,
  colors: {
    background: '#0D1117',
    surface: '#161B22',
    'surface-variant': '#1E2530',
    primary: '#5C6BC0',
    'primary-darken-1': '#3949AB',
    secondary: '#00BCD4',
    'secondary-darken-1': '#0097A7',
    accent: '#7C4DFF',
    error: '#FF5252',
    info: '#2196F3',
    success: '#00E676',
    warning: '#FFD740',
    'on-background': '#E6EDF3',
    'on-surface': '#C9D1D9',
    'on-primary': '#FFFFFF',
    'sidebar-bg': '#0D1117',
    'card-border': '#30363D',
  },
}

const wareflowLight = {
  dark: false,
  colors: {
    background: '#F0F4F8',
    surface: '#FFFFFF',
    'surface-variant': '#F6F8FA',
    primary: '#5C6BC0',
    'primary-darken-1': '#3949AB',
    secondary: '#00BCD4',
    'secondary-darken-1': '#0097A7',
    accent: '#7C4DFF',
    error: '#F44336',
    info: '#2196F3',
    success: '#4CAF50',
    warning: '#FF9800',
    'on-background': '#1A202C',
    'on-surface': '#2D3748',
    'on-primary': '#FFFFFF',
    'sidebar-bg': '#1A1F2E',
    'card-border': '#E2E8F0',
  },
}

export default createVuetify({
  components,
  directives,
  theme: {
    defaultTheme: 'wareflowDark',
    themes: {
      wareflowDark,
      wareflowLight,
    },
  },
  locale: {
    locale: 'en',
    fallback: 'en',
    rtl: { ar: true },
  },
  defaults: {
    VBtn: { style: 'font-family: Inter, sans-serif; letter-spacing: 0.02em; text-transform: none; font-weight: 600;' },
    VCard: { elevation: 0 },
    VTextField: { variant: 'outlined', density: 'comfortable' },
    VSelect: { variant: 'outlined', density: 'comfortable' },
    VAutocomplete: { variant: 'outlined', density: 'comfortable' },
    VTextarea: { variant: 'outlined' },
    VChip: { size: 'small' },
    VDataTable: { density: 'comfortable' },
  },
})
