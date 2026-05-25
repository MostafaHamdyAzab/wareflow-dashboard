<template>
  <div class="otp-page">
    <!-- Success overlay -->
    <div v-if="success" class="success-overlay animate-fade-up">
      <div class="success-circle animate-pulse-glow">
        <v-icon size="64" color="white">mdi-check-bold</v-icon>
      </div>
      <h3 class="success-title mt-6">Verified!</h3>
      <p class="success-sub">Redirecting to dashboard…</p>
    </div>

    <template v-else>
      <div class="otp-icon-wrap animate-pulse-glow mb-5">
        <v-icon size="32" color="white">mdi-shield-check</v-icon>
      </div>

      <h2 class="auth-title mb-2">Check your inbox</h2>
      <p class="auth-subtitle mb-1">We sent a 6-digit code to</p>
      <p class="pending-email mb-7">{{ authStore.pendingEmail || 'your email' }}</p>

      <v-alert v-if="error" type="error" class="mb-5" rounded="lg" density="compact" closable @click:close="error=''">
        {{ error }}
      </v-alert>

      <!-- OTP inputs -->
      <div class="otp-inputs mb-6">
        <input
          v-for="(digit, idx) in digits"
          :key="idx"
          :id="`otp-${idx}`"
          v-model="digits[idx]"
          class="otp-input"
          :class="{ filled: digits[idx] }"
          type="text"
          inputmode="numeric"
          maxlength="1"
          autocomplete="one-time-code"
          @input="onInput(idx, $event)"
          @keydown="onKeydown(idx, $event)"
          @paste="onPaste($event)"
        />
      </div>

      <!-- Countdown -->
      <div class="countdown-wrap mb-6">
        <template v-if="countdown > 0">
          <p class="countdown-text">
            <v-icon size="16" class="mr-1">mdi-clock-outline</v-icon>
            Resend in <strong>{{ countdown }}s</strong>
          </p>
        </template>
        <template v-else>
          <v-btn variant="text" size="small" color="primary" :loading="resending" @click="handleResend" id="otp-resend">
            <v-icon start size="16">mdi-refresh</v-icon>
            Resend Code
          </v-btn>
        </template>
      </div>

      <v-btn
        id="otp-verify"
        block
        size="large"
        rounded="lg"
        :disabled="digits.some(d => !d) || authStore.loading"
        :loading="authStore.loading"
        class="otp-btn mb-5"
        @click="handleVerify"
      >
        <v-icon start>mdi-shield-check</v-icon>
        Verify OTP
      </v-btn>

      <p class="text-center" style="color:rgba(255,255,255,0.4);font-size:0.85rem">
        Wrong account?
        <router-link to="/auth/login" class="auth-link">Back to login</router-link>
      </p>
    </template>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { useToast } from 'vue-toast-notification'
import { useAuthStore } from '@/stores/auth'

const authStore = useAuthStore()
const router = useRouter()
const toast = useToast()

const digits = ref(['', '', '', '', '', ''])
const error = ref('')
const success = ref(false)
const resending = ref(false)
const countdown = ref(60)

let timer = null

onMounted(() => {
  document.getElementById('otp-0')?.focus()
  startCountdown()
})
onUnmounted(() => clearInterval(timer))

function startCountdown() {
  clearInterval(timer)
  countdown.value = 60
  timer = setInterval(() => {
    if (countdown.value > 0) countdown.value--
    else clearInterval(timer)
  }, 1000)
}

function onInput(idx, e) {
  const val = e.target.value.replace(/\D/g, '')
  digits.value[idx] = val.slice(-1)
  if (val && idx < 5) {
    document.getElementById(`otp-${idx + 1}`)?.focus()
  }
  if (digits.value.every(d => d)) handleVerify()
}

function onKeydown(idx, e) {
  if (e.key === 'Backspace' && !digits.value[idx] && idx > 0) {
    document.getElementById(`otp-${idx - 1}`)?.focus()
  }
}

function onPaste(e) {
  e.preventDefault()
  const text = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6)
  text.split('').forEach((c, i) => { if (i < 6) digits.value[i] = c })
  if (text.length === 6) {
    document.getElementById(`otp-5`)?.focus()
    handleVerify()
  }
}

async function handleVerify() {
  const code = digits.value.join('')
  if (code.length < 6) return
  error.value = ''
  try {
    await authStore.verifyOtp(code)
    success.value = true
    setTimeout(() => router.push('/dashboard'), 1500)
  } catch (e) {
    error.value = e.message
    digits.value = ['', '', '', '', '', '']
    document.getElementById('otp-0')?.focus()
  }
}

async function handleResend() {
  resending.value = true
  try {
    const otp = await authStore.resendOtp()
    toast.info(`New OTP: ${otp}`, { duration: 10000 })
    startCountdown()
    digits.value = ['', '', '', '', '', '']
    document.getElementById('otp-0')?.focus()
  } finally {
    resending.value = false
  }
}
</script>

<style scoped>
.otp-page { width: 100%; position: relative; min-height: 420px; }

.otp-icon-wrap {
  width: 70px; height: 70px;
  border-radius: 20px;
  background: linear-gradient(135deg, #5C6BC0, #7C4DFF);
  display: flex; align-items: center; justify-content: center;
}

.auth-title { font-size: 1.9rem; font-weight: 800; color: white; letter-spacing: -0.5px; }
.auth-subtitle { color: rgba(255,255,255,0.45); font-size: 0.9rem; }
.pending-email { font-weight: 700; color: #5C6BC0; font-size: 0.95rem; }

.otp-inputs { display: flex; gap: 10px; justify-content: center; }

.countdown-text { color: rgba(255,255,255,0.45); font-size: 0.9rem; text-align: center; }

.otp-btn {
  background: linear-gradient(135deg, #5C6BC0, #7C4DFF) !important;
  color: white !important;
  height: 52px !important;
  font-size: 1rem !important;
  box-shadow: 0 8px 24px rgba(92,107,192,0.4) !important;
}
.otp-btn:disabled { opacity: 0.5 !important; }
.auth-link { color: #5C6BC0; font-weight: 600; text-decoration: none; }

/* Success overlay */
.success-overlay {
  display: flex; flex-direction: column; align-items: center; justify-content: center;
  padding: 60px 20px;
  text-align: center;
}
.success-circle {
  width: 120px; height: 120px;
  border-radius: 50%;
  background: linear-gradient(135deg, #00E676, #00BCD4);
  display: flex; align-items: center; justify-content: center;
}
.success-title { font-size: 2rem; font-weight: 800; color: white; }
.success-sub { color: rgba(255,255,255,0.5); }
</style>
