import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
})

// ── Request interceptor ───────────────────────────────────────────────────────
api.interceptors.request.use(
  (config) => {
    // Pull token from localStorage (persisted by Pinia auth store)
    const raw = localStorage.getItem('wareflow-auth')
    if (raw) {
      try {
        const { token } = JSON.parse(raw)
        if (token) config.headers.Authorization = `Bearer ${token}`
      } catch {
        // ignore parse errors
      }
    }
    return config
  },
  (error) => Promise.reject(error),
)

// ── Response interceptor ──────────────────────────────────────────────────────
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status

    if (status === 401) {
      // Clear persisted auth and redirect to login
      localStorage.removeItem('wareflow-auth')
      window.location.href = '/auth/login'
    } else if (status === 403) {
      console.warn('[API] 403 Forbidden – insufficient permissions')
    } else if (status >= 500) {
      console.error('[API] Server error', error.response?.data)
    }

    return Promise.reject(error)
  },
)

export default api
