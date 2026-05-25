<template>
  <div class="login-page">
    <div class="auth-header mb-8">
      <h2 class="auth-title">Welcome back</h2>
      <p class="auth-subtitle">Sign in to your WareFlow account</p>
    </div>

    <v-alert v-if="error" type="error" class="mb-5" rounded="lg" density="compact" closable @click:close="error=''">
      {{ error }}
    </v-alert>

    <!-- Demo hint -->
    <v-alert type="info" variant="tonal" class="mb-5" rounded="lg" density="compact">
      <strong>Demo:</strong> Register an account first, then log in. OTP shows in console.
    </v-alert>

    <v-form ref="formRef" @submit.prevent="handleLogin">
      <div class="field-label">Email Address</div>
      <v-text-field
        v-model="form.email"
        id="login-email"
        type="email"
        placeholder="you@company.com"
        prepend-inner-icon="mdi-email-outline"
        :rules="[rules.required, rules.email]"
        class="mb-4"
        bg-color="rgba(255,255,255,0.05)"
        rounded="lg"
      />

      <div class="field-label">Password</div>
      <v-text-field
        v-model="form.password"
        id="login-password"
        :type="showPass ? 'text' : 'password'"
        placeholder="Enter your password"
        prepend-inner-icon="mdi-lock-outline"
        :append-inner-icon="showPass ? 'mdi-eye-off-outline' : 'mdi-eye-outline'"
        @click:append-inner="showPass = !showPass"
        :rules="[rules.required]"
        class="mb-2"
        bg-color="rgba(255,255,255,0.05)"
        rounded="lg"
      />

      <div class="d-flex justify-space-between align-center mb-6">
        <v-checkbox v-model="rememberMe" label="Remember me" density="compact" hide-details color="primary" />
        <a class="forgot-link" href="#">Forgot password?</a>
      </div>

      <v-btn
        id="login-submit"
        type="submit"
        block
        size="large"
        rounded="lg"
        :loading="authStore.loading"
        class="login-btn"
      >
        <v-icon start>mdi-login</v-icon>
        Sign In
      </v-btn>
    </v-form>

    <div class="divider-row my-6">
      <div class="divider-line"></div>
      <span class="divider-text">or</span>
      <div class="divider-line"></div>
    </div>

    <p class="text-center" style="color: rgba(255,255,255,0.5); font-size:0.9rem">
      Don't have an account?
      <router-link to="/auth/register" class="auth-link">Create one free</router-link>
    </p>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useToast } from 'vue-toast-notification'
import { useAuthStore } from '@/stores/auth'

const authStore = useAuthStore()
const router = useRouter()
const toast = useToast()

const formRef = ref(null)
const showPass = ref(false)
const rememberMe = ref(false)
const error = ref('')

const form = ref({ email: '', password: '' })

const rules = {
  required: v => !!v || 'This field is required',
  email: v => /.+@.+\..+/.test(v) || 'Invalid email address',
}

async function handleLogin() {
  const { valid } = await formRef.value.validate()
  if (!valid) return
  error.value = ''
  try {
    const result = await authStore.login(form.value.email, form.value.password)
    toast.info(`OTP sent! Demo code: ${result.otp}`, { duration: 10000 })
    router.push({ name: 'OTP' })
  } catch (e) {
    error.value = e.message
  }
}
</script>

<style scoped>
.login-page { width: 100%; }

.auth-header { }
.auth-title {
  font-size: 2rem;
  font-weight: 800;
  color: white;
  letter-spacing: -0.5px;
  margin-bottom: 6px;
}
.auth-subtitle { color: rgba(255,255,255,0.45); font-size: 0.95rem; }

.field-label {
  font-size: 0.82rem;
  font-weight: 600;
  color: rgba(255,255,255,0.55);
  text-transform: uppercase;
  letter-spacing: 0.06em;
  margin-bottom: 6px;
}

.login-btn {
  background: linear-gradient(135deg, #5C6BC0, #7C4DFF) !important;
  color: white !important;
  font-size: 1rem !important;
  height: 52px !important;
  box-shadow: 0 8px 24px rgba(92,107,192,0.4) !important;
  transition: all 0.2s ease !important;
}
.login-btn:hover { transform: translateY(-2px); box-shadow: 0 12px 32px rgba(92,107,192,0.6) !important; }

.forgot-link { color: #5C6BC0; font-size: 0.85rem; text-decoration: none; font-weight: 500; }
.forgot-link:hover { color: #7C4DFF; }

.auth-link { color: #5C6BC0; font-weight: 600; text-decoration: none; }
.auth-link:hover { color: #00BCD4; }

.divider-row { display: flex; align-items: center; gap: 12px; }
.divider-line { flex: 1; height: 1px; background: rgba(255,255,255,0.1); }
.divider-text { color: rgba(255,255,255,0.3); font-size: 0.85rem; }
</style>
