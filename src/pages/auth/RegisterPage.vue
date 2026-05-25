<template>
  <div class="register-page">
    <div class="auth-header mb-7">
      <h2 class="auth-title">Create Account</h2>
      <p class="auth-subtitle">Join WareFlow and manage your warehouse</p>
    </div>

    <v-alert v-if="error" type="error" class="mb-5" rounded="lg" density="compact" closable @click:close="error=''">
      {{ error }}
    </v-alert>

    <v-form ref="formRef" @submit.prevent="handleRegister">
      <div class="field-label">Full Name</div>
      <v-text-field
        v-model="form.name"
        id="reg-name"
        placeholder="John Smith"
        prepend-inner-icon="mdi-account-outline"
        :rules="[rules.required, rules.minLen(2)]"
        class="mb-4"
        bg-color="rgba(255,255,255,0.05)"
        rounded="lg"
      />

      <div class="field-label">Email Address</div>
      <v-text-field
        v-model="form.email"
        id="reg-email"
        type="email"
        placeholder="you@company.com"
        prepend-inner-icon="mdi-email-outline"
        :rules="[rules.required, rules.email]"
        class="mb-4"
        bg-color="rgba(255,255,255,0.05)"
        rounded="lg"
      />

      <div class="field-label">Phone Number</div>
      <v-text-field
        v-model="form.phone"
        id="reg-phone"
        placeholder="+1 555-000-0000"
        prepend-inner-icon="mdi-phone-outline"
        :rules="[rules.required]"
        class="mb-4"
        bg-color="rgba(255,255,255,0.05)"
        rounded="lg"
      />

      <v-row dense>
        <v-col cols="12" sm="6">
          <div class="field-label">Password</div>
          <v-text-field
            v-model="form.password"
            id="reg-password"
            :type="showPass ? 'text' : 'password'"
            placeholder="Min 8 chars"
            prepend-inner-icon="mdi-lock-outline"
            :append-inner-icon="showPass ? 'mdi-eye-off' : 'mdi-eye'"
            @click:append-inner="showPass = !showPass"
            :rules="[rules.required, rules.minLen(8)]"
            class="mb-4"
            bg-color="rgba(255,255,255,0.05)"
            rounded="lg"
          />
        </v-col>
        <v-col cols="12" sm="6">
          <div class="field-label">Confirm Password</div>
          <v-text-field
            v-model="form.confirm"
            id="reg-confirm"
            :type="showPass ? 'text' : 'password'"
            placeholder="Repeat password"
            prepend-inner-icon="mdi-lock-check-outline"
            :rules="[rules.required, rules.match]"
            class="mb-4"
            bg-color="rgba(255,255,255,0.05)"
            rounded="lg"
          />
        </v-col>
      </v-row>

      <!-- Password strength -->
      <div class="strength-bar mb-5">
        <div class="strength-track">
          <div class="strength-fill" :style="{ width: strengthPct + '%', background: strengthColor }"></div>
        </div>
        <span class="strength-label" :style="{ color: strengthColor }">{{ strengthLabel }}</span>
      </div>

      <v-btn
        id="register-submit"
        type="submit"
        block
        size="large"
        rounded="lg"
        :loading="authStore.loading"
        class="register-btn mb-5"
      >
        <v-icon start>mdi-account-plus</v-icon>
        Create Account
      </v-btn>
    </v-form>

    <p class="text-center" style="color: rgba(255,255,255,0.5); font-size:0.9rem">
      Already have an account?
      <router-link to="/auth/login" class="auth-link">Sign in</router-link>
    </p>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useToast } from 'vue-toast-notification'
import { useAuthStore } from '@/stores/auth'

const authStore = useAuthStore()
const router = useRouter()
const toast = useToast()

const formRef = ref(null)
const showPass = ref(false)
const error = ref('')

const form = ref({ name: '', email: '', phone: '', password: '', confirm: '' })

const rules = {
  required: v => !!v || 'Required',
  email: v => /.+@.+\..+/.test(v) || 'Invalid email',
  minLen: n => v => (v && v.length >= n) || `Min ${n} characters`,
  match: v => v === form.value.password || 'Passwords do not match',
}

// Password strength
const strengthPct = computed(() => {
  const p = form.value.password
  if (!p) return 0
  let score = 0
  if (p.length >= 8) score += 25
  if (p.length >= 12) score += 15
  if (/[A-Z]/.test(p)) score += 20
  if (/[0-9]/.test(p)) score += 20
  if (/[^A-Za-z0-9]/.test(p)) score += 20
  return Math.min(score, 100)
})
const strengthColor = computed(() => {
  const s = strengthPct.value
  if (s < 30) return '#FF5252'
  if (s < 60) return '#FFD740'
  if (s < 80) return '#00BCD4'
  return '#00E676'
})
const strengthLabel = computed(() => {
  const s = strengthPct.value
  if (!s) return ''
  if (s < 30) return 'Weak'
  if (s < 60) return 'Fair'
  if (s < 80) return 'Good'
  return 'Strong'
})

async function handleRegister() {
  const { valid } = await formRef.value.validate()
  if (!valid) return
  error.value = ''
  try {
    const result = await authStore.register(form.value)
    toast.info(`Account created! OTP: ${result.otp}`, { duration: 10000 })
    router.push({ name: 'OTP' })
  } catch (e) {
    error.value = e.message
  }
}
</script>

<style scoped>
.register-page { width: 100%; }
.auth-title { font-size: 2rem; font-weight: 800; color: white; letter-spacing: -0.5px; margin-bottom: 6px; }
.auth-subtitle { color: rgba(255,255,255,0.45); font-size: 0.95rem; }
.field-label { font-size: 0.82rem; font-weight: 600; color: rgba(255,255,255,0.55); text-transform: uppercase; letter-spacing: 0.06em; margin-bottom: 6px; }

.strength-bar { display: flex; align-items: center; gap: 10px; }
.strength-track { flex: 1; height: 4px; background: rgba(255,255,255,0.1); border-radius: 100px; overflow: hidden; }
.strength-fill { height: 100%; border-radius: 100px; transition: all 0.3s ease; }
.strength-label { font-size: 0.75rem; font-weight: 600; min-width: 44px; }

.register-btn {
  background: linear-gradient(135deg, #5C6BC0, #7C4DFF) !important;
  color: white !important;
  font-size: 1rem !important;
  height: 52px !important;
  box-shadow: 0 8px 24px rgba(92,107,192,0.4) !important;
}
.register-btn:hover { transform: translateY(-2px); box-shadow: 0 12px 32px rgba(92,107,192,0.6) !important; }
.auth-link { color: #5C6BC0; font-weight: 600; text-decoration: none; }
.auth-link:hover { color: #00BCD4; }
</style>
