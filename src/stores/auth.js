import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import api from '@/services/axios'

export const useAuthStore = defineStore(
  'wareflow-auth',
  () => {
    // ── State ────────────────────────────────────────────────────────────────
    const user = ref(null)
    const token = ref(null)
    const otpPending = ref(false)
    const pendingEmail = ref('')
    const pendingOtp = ref('')   // demo only: store generated OTP
    const loading = ref(false)
    const error = ref(null)

    // ── Getters ──────────────────────────────────────────────────────────────
    const isLoggedIn = computed(() => !!token.value && !!user.value)
    const userInitials = computed(() => {
      if (!user.value?.name) return 'U'
      return user.value.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
    })

    // ── Actions ──────────────────────────────────────────────────────────────
    function generateOtp() {
      return Math.floor(100000 + Math.random() * 900000).toString()
    }

    async function login(email, password) {
      loading.value = true
      error.value = null
      try {
        const users = [
  {
    id: 1,
    name: "Ahmed Ali",
    email: "azab@dc.com",
    password:"123",
    role: "admin",
    active: true,
    createdAt: "2026-05-19T10:00:00Z",
  },
  {
    id: 2,
    name: "Sara Mohamed",
    email: "sara@example.com",
    role: "user",
    active: false,
    createdAt: "2026-05-18T14:30:00Z",
  },
  {
    id: 3,
    name: "Omar Hassan",
    email: "omar@example.com",
    role: "manager",
    active: true,
    createdAt: "2026-05-17T09:15:00Z",
  },
];
localStorage.setItem("wf-users", JSON.stringify(users));
        // DEMO: simulate API call
        await new Promise(r => setTimeout(r, 800))
        const stored = JSON.parse(localStorage.getItem('wf-users') || '[]')
        const found = stored.find(u => u.email === email && u.password === password)
        if (!found) throw new Error('Invalid email or password.')

        pendingEmail.value = email
        const otp = generateOtp()
        pendingOtp.value = otp
        otpPending.value = true
        console.info(`[WareFlow OTP] Your OTP is: ${otp}`)
        return { success: true, otp }
      } catch (e) {
        error.value = e.message
        throw e
      } finally {
        loading.value = false
      }
    }

    async function register(payload) {
      loading.value = true
      error.value = null
      try {
        await new Promise(r => setTimeout(r, 1000))
        const stored = JSON.parse(localStorage.getItem('wf-users') || '[]')
        if (stored.find(u => u.email === payload.email)) {
          throw new Error('An account with this email already exists.')
        }
        const newUser = {
          id: Date.now().toString(),
          name: payload.name,
          email: payload.email,
          phone: payload.phone,
          role: 'Admin',
          avatar: null,
          createdAt: new Date().toISOString(),
          password: payload.password,
        }
        stored.push(newUser)
        localStorage.setItem('wf-users', JSON.stringify(stored))

        pendingEmail.value = payload.email
        const otp = generateOtp()
        pendingOtp.value = otp
        otpPending.value = true
        console.info(`[WareFlow OTP] Your OTP is: ${otp}`)
        return { success: true, otp }
      } catch (e) {
        error.value = e.message
        throw e
      } finally {
        loading.value = false
      }
    }

    async function verifyOtp(enteredOtp) {
      loading.value = true
      error.value = null
      try {
        await new Promise(r => setTimeout(r, 600))
        if (enteredOtp !== pendingOtp.value) {
          throw new Error('Incorrect OTP. Please try again.')
        }
        const stored = JSON.parse(localStorage.getItem('wf-users') || '[]')
        const found = stored.find(u => u.email === pendingEmail.value)
        if (!found) throw new Error('User not found.')

        const { password: _, ...safeUser } = found
        user.value = safeUser
        token.value = `wf-token-${Date.now()}`
        otpPending.value = false
        pendingOtp.value = ''
        return true
      } catch (e) {
        error.value = e.message
        throw e
      } finally {
        loading.value = false
      }
    }

    async function resendOtp() {
      const otp = generateOtp()
      pendingOtp.value = otp
      console.info(`[WareFlow OTP] Resent OTP: ${otp}`)
      return otp
    }

    function logout() {
      user.value = null
      token.value = null
      otpPending.value = false
      pendingEmail.value = ''
      pendingOtp.value = ''
    }

    function updateProfile(updates) {
      if (user.value) {
        user.value = { ...user.value, ...updates }
        // Sync back to wf-users
        const stored = JSON.parse(localStorage.getItem('wf-users') || '[]')
        const idx = stored.findIndex(u => u.id === user.value.id)
        if (idx !== -1) {
          stored[idx] = { ...stored[idx], ...updates }
          localStorage.setItem('wf-users', JSON.stringify(stored))
        }
      }
    }

    return {
      user, token, otpPending, pendingEmail, loading, error,
      isLoggedIn, userInitials,
      login, register, verifyOtp, resendOtp, logout, updateProfile,
    }
  },
  { persist: true },
)
