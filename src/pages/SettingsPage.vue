<template>
  <div>
    <div class="mb-6">
      <h1 class="page-title">Settings</h1>
      <p class="page-subtitle">Manage your account and preferences</p>
    </div>

    <v-row>
      <!-- Left: tabs -->
      <v-col cols="12" sm="3">
        <v-card rounded="xl" class="pa-2">
          <v-list density="compact" nav>
            <v-list-item
              v-for="tab in tabs"
              :key="tab.value"
              :value="tab.value"
              :prepend-icon="tab.icon"
              :title="tab.label"
              :active="activeTab === tab.value"
              active-class="nav-item-active"
              rounded="lg"
              @click="activeTab = tab.value"
              :id="`settings-tab-${tab.value}`"
            />
          </v-list>
        </v-card>
      </v-col>

      <!-- Right: content -->
      <v-col cols="12" sm="9">
        <!-- Profile -->
        <v-card v-if="activeTab === 'profile'" rounded="xl" class="pa-6" id="profile-settings">
          <h3 class="settings-section-title mb-5">Profile Information</h3>
          <div class="d-flex align-center gap-4 mb-6">
            <v-avatar size="80" color="primary" class="mr-2">
              <span class="text-h4 font-weight-bold">{{ authStore.userInitials }}</span>
            </v-avatar>
            <div>
              <p class="text-h6 font-weight-bold">{{ authStore.user?.name }}</p>
              <p class="text-caption text-medium-emphasis">{{ authStore.user?.email }}</p>
              <v-chip size="x-small" color="primary" class="mt-1">{{ authStore.user?.role }}</v-chip>
            </div>
          </div>
          <v-form ref="profileForm">
            <v-row dense>
              <v-col cols="12" sm="6"><v-text-field v-model="profile.name" label="Full Name" id="profile-name" /></v-col>
              <v-col cols="12" sm="6"><v-text-field v-model="profile.email" label="Email" type="email" id="profile-email" /></v-col>
              <v-col cols="12" sm="6"><v-text-field v-model="profile.phone" label="Phone" id="profile-phone" /></v-col>
              <v-col cols="12" sm="6"><v-text-field v-model="profile.role" label="Role" readonly id="profile-role" /></v-col>
            </v-row>
          </v-form>
          <div class="d-flex justify-end mt-4">
            <v-btn color="primary" variant="flat" rounded="lg" @click="saveProfile" id="save-profile">Save Changes</v-btn>
          </div>
        </v-card>

        <!-- Appearance -->
        <v-card v-if="activeTab === 'appearance'" rounded="xl" class="pa-6" id="appearance-settings">
          <h3 class="settings-section-title mb-5">Appearance</h3>
          <div class="pref-row mb-4">
            <div>
              <p class="pref-label">Dark Mode</p>
              <p class="pref-sub">Switch between dark and light theme</p>
            </div>
            <v-switch v-model="themeStore.isDark" color="primary" hide-details @change="applyTheme" id="dark-mode-toggle" />
          </div>
          <v-divider class="mb-4" style="opacity:0.08" />
          <div>
            <p class="pref-label mb-3">Accent Color</p>
            <div class="d-flex gap-3 flex-wrap">
              <div
                v-for="color in accentColors"
                :key="color"
                class="color-swatch"
                :style="`background:${color}`"
                @click="updateAccentColor(color)"
              >
                <v-icon v-if="selectedAccent===color" size="18" color="white">mdi-check</v-icon>
              </div>
            </div>
          </div>
        </v-card>

        <!-- Notifications -->
        <v-card v-if="activeTab === 'notifications'" rounded="xl" class="pa-6" id="notification-settings">
          <h3 class="settings-section-title mb-5">Notifications</h3>
          <div v-for="pref in notifPrefs" :key="pref.key" class="pref-row mb-4">
            <div>
              <p class="pref-label">{{ pref.label }}</p>
              <p class="pref-sub">{{ pref.sub }}</p>
            </div>
            <v-switch v-model="pref.enabled" color="primary" hide-details :id="`notif-${pref.key}`" />
          </div>
        </v-card>

        <!-- Security -->
        <v-card v-if="activeTab === 'security'" rounded="xl" class="pa-6" id="security-settings">
          <h3 class="settings-section-title mb-5">Security</h3>
          <v-form ref="passwordForm">
            <v-text-field v-model="passwords.current" label="Current Password" :type="showPw ? 'text' : 'password'" :append-inner-icon="showPw?'mdi-eye-off':'mdi-eye'" @click:append-inner="showPw=!showPw" class="mb-3" id="current-pw" />
            <v-text-field v-model="passwords.new" label="New Password" :type="showPw ? 'text' : 'password'" class="mb-3" id="new-pw" />
            <v-text-field v-model="passwords.confirm" label="Confirm New Password" :type="showPw ? 'text' : 'password'" class="mb-4" id="confirm-pw" />
            <v-btn color="primary" variant="flat" rounded="lg" @click="changePassword" id="change-pw">Update Password</v-btn>
          </v-form>
          <v-divider class="my-5" style="opacity:0.08"/>
          <div class="d-flex align-center justify-space-between">
            <div>
              <p class="pref-label">Two-Factor Authentication</p>
              <p class="pref-sub">Adds an extra layer of security to your account</p>
            </div>
            <v-btn variant="tonal" rounded="lg" size="small" color="secondary" id="setup-2fa">Set Up 2FA</v-btn>
          </div>
        </v-card>

        <!-- Users (admin) -->
        <v-card v-if="activeTab === 'users'" rounded="xl" class="pa-5" id="user-management">
          <div class="d-flex align-center justify-space-between mb-5">
            <h3 class="settings-section-title">User Management</h3>
            <v-chip color="warning" size="small">Admin Only</v-chip>
          </div>
          <v-list>
            <v-list-item v-for="u in registeredUsers" :key="u.id" class="mb-2 pa-3" rounded="lg" style="background:rgba(255,255,255,0.04)">
              <template #prepend>
                <v-avatar color="primary" variant="tonal" size="40">{{ u.name?.[0] }}</v-avatar>
              </template>
              <v-list-item-title class="font-weight-semibold">{{ u.name }}</v-list-item-title>
              <v-list-item-subtitle>{{ u.email }}</v-list-item-subtitle>
              <template #append>
                <v-chip size="x-small" color="primary">{{ u.role || 'Admin' }}</v-chip>
              </template>
            </v-list-item>
          </v-list>
        </v-card>
      </v-col>
    </v-row>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { useTheme } from 'vuetify'
import { useToast } from 'vue-toast-notification'
import { useAuthStore } from '@/stores/auth'
import { useThemeStore } from '@/stores/theme'

const authStore = useAuthStore()
const themeStore = useThemeStore()
const vuetifyTheme = useTheme()
const toast = useToast()

const activeTab = ref('profile')
const showPw = ref(false)
const selectedAccent = ref('#5C6BC0')

const tabs = [
  { value:'profile', icon:'mdi-account-circle-outline', label:'Profile' },
  { value:'appearance', icon:'mdi-palette-outline', label:'Appearance' },
  { value:'notifications', icon:'mdi-bell-outline', label:'Notifications' },
  { value:'security', icon:'mdi-shield-lock-outline', label:'Security' },
  { value:'users', icon:'mdi-account-group-outline', label:'Users' },
]

const profile = ref({
  name: authStore.user?.name || '',
  email: authStore.user?.email || '',
  phone: authStore.user?.phone || '',
  role: authStore.user?.role || 'Admin',
})

watch(() => authStore.user, u => {
  if (u) { profile.value.name = u.name; profile.value.email = u.email; profile.value.phone = u.phone; profile.value.role = u.role }
})

const passwords = ref({ current:'', new:'', confirm:'' })

const accentColors = ['#5C6BC0','#00BCD4','#7C4DFF','#E91E63','#FF5722','#4CAF50','#FF9800']

const notifPrefs = ref([
  { key:'low-stock', label:'Low Stock Alerts', sub:'Notify when items fall below minimum', enabled:true },
  { key:'order-received', label:'Order Received', sub:'Notify when purchase orders are received', enabled:true },
  { key:'transfer-complete', label:'Transfer Complete', sub:'Notify when transfers are completed', enabled:false },
  { key:'new-user', label:'New User Registered', sub:'Notify when someone registers', enabled:true },
  { key:'daily-report', label:'Daily Summary Report', sub:'Receive a daily digest email', enabled:false },
])

const registeredUsers = computed(() => {
  try { return JSON.parse(localStorage.getItem('wf-users') || '[]').map(({ password: _, ...u }) => u) }
  catch { return [] }
})

function saveProfile() {
  authStore.updateProfile({ name: profile.value.name, email: profile.value.email, phone: profile.value.phone })
  toast.success('Profile updated!')
}

function applyTheme() {
  vuetifyTheme.global.name.value = themeStore.isDark ? 'wareflowDark' : 'wareflowLight'
  vuetifyTheme.themes.value.wareflowDark.colors.primary = selectedAccent.value
  vuetifyTheme.themes.value.wareflowLight.colors.primary = selectedAccent.value
}

function updateAccentColor(color) {
  selectedAccent.value = color
  vuetifyTheme.themes.value.wareflowDark.colors.primary = color
  vuetifyTheme.themes.value.wareflowLight.colors.primary = color
}

function changePassword() {
  if (!passwords.value.current) { toast.error('Enter current password'); return }
  if (passwords.value.new !== passwords.value.confirm) { toast.error('Passwords do not match'); return }
  toast.success('Password updated successfully')
  passwords.value = { current:'', new:'', confirm:'' }
}
</script>

<style scoped>
.page-title { font-size: 1.75rem; font-weight: 800; letter-spacing: -0.5px; }
.page-subtitle { color: rgba(255,255,255,0.45); font-size: 0.9rem; }
.settings-section-title { font-size: 1.1rem; font-weight: 700; }
.pref-row { display: flex; align-items: center; justify-content: space-between; gap: 16px; }
.pref-label { font-size: 0.9rem; font-weight: 600; }
.pref-sub { font-size: 0.78rem; color: rgba(255,255,255,0.4); margin-top: 2px; }
.color-swatch {
  width: 32px; height: 32px; border-radius: 50%; cursor: pointer;
  display: flex; align-items: center; justify-content: center;
  transition: transform 0.15s; border: 2px solid transparent;
}
.color-swatch:hover { transform: scale(1.15); }
</style>
