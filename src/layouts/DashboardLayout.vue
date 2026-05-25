<template>
  <v-layout class="fill-height">
    <!-- ── Sidebar ──────────────────────────────────────────────────────────── -->
    <v-navigation-drawer
      v-model="drawer"
      :rail="rail"
      :permanent="smAndUp"
      :temporary="!smAndUp"
      color="sidebar-bg"
      width="260"
      rail-width="68"
      id="sidebar"
    >
      <!-- Logo area -->
      <div class="sidebar-logo" :class="{ 'rail-mode': rail }">
        <div class="logo-icon-sm">
          <v-icon size="22" color="white">mdi-warehouse</v-icon>
        </div>
        <transition name="fade">
          <span v-if="!rail" class="logo-text">WareFlow</span>
        </transition>
      </div>

      <v-divider class="mb-2" style="opacity:0.08" />

      <!-- Navigation items -->
      <v-list density="compact" nav class="px-2">
        <v-list-item
          v-for="item in navItems"
          :key="item.to"
          :to="item.to"
          :value="item.to"
          :prepend-icon="item.icon"
          :title="rail ? '' : item.label"
          active-class="nav-item-active"
          rounded="lg"
          class="nav-item mb-1"
          :id="`nav-${item.name}`"
         
        >
          <template v-if="rail" #prepend>
            <v-tooltip :text="item.label" location="right">
              <template #activator="{ props }">
                <v-icon v-bind="props">{{ item.icon }}</v-icon>
              </template>
            </v-tooltip>
          </template>

          <template v-if="item.badge && !rail" #append>
            <v-badge :content="item.badge" color="error" inline />
          </template>
        </v-list-item>
      </v-list>

      <template #append>
        <v-divider style="opacity:0.08" />
        <div class="sidebar-footer">
          <!-- User info -->
          <div v-if="!rail" class="user-info">
            <v-avatar size="36" color="primary" class="mr-3">
              <span class="text-caption font-weight-bold">{{ authStore.userInitials }}</span>
            </v-avatar>
            <div class="user-text">
              <p class="user-name">{{ authStore.user?.name }}</p>
              <p class="user-role">{{ authStore.user?.role }}</p>
            </div>
          </div>
          <v-btn v-else variant="text" icon @click="handleLogout">
            <v-icon color="error">mdi-logout</v-icon>
          </v-btn>
        </div>
      </template>
    </v-navigation-drawer>

    <!-- ── App Bar ──────────────────────────────────────────────────────────── -->
    <v-app-bar
      color="surface"
      elevation="0"
      border="b"
      id="app-bar"
    >
      <!-- Menu toggle -->
      <v-app-bar-nav-icon
        v-if="smAndUp"
        @click="rail = !rail"
        :icon="rail ? 'mdi-menu-open' : 'mdi-menu'"
        id="sidebar-toggle"
      />
      <v-app-bar-nav-icon
        v-else
        @click="drawer = !drawer"
        id="mobile-menu"
      />

      <!-- Breadcrumb -->
      <v-breadcrumbs :items="breadcrumbs" density="compact" class="pa-0 ml-2" />

      <v-spacer />

      <!-- Search -->
      <v-text-field
        v-model="searchQuery"
        id="global-search"
        :placeholder="t('app.search')"
        prepend-inner-icon="mdi-magnify"
        variant="outlined"
        density="compact"
        rounded="lg"
        hide-details
        class="search-bar mr-2"
        style="max-width:240px"
        bg-color="rgba(255,255,255,0.05)"
      />

      <!-- Notifications -->
      <v-menu id="notifications-menu">
        <template #activator="{ props }">
          <v-btn v-bind="props" id="notif-btn" icon class="mr-1">
            <v-badge color="error" content="3" floating>
              <v-icon>mdi-bell-outline</v-icon>
            </v-badge>
          </v-btn>
        </template>
        <v-card min-width="320" rounded="xl" elevation="8">
          <v-card-title class="text-subtitle-1 pa-4 pb-2">{{ t('app.notifications') }}</v-card-title>
          <v-list density="compact">
            <v-list-item v-for="n in notifications" :key="n.id" :prepend-icon="n.icon" :title="n.title" :subtitle="n.time" />
          </v-list>
        </v-card>
      </v-menu>

      <!-- Language toggle -->
      <v-btn icon @click="toggleLang" id="lang-toggle" class="mr-1 text-h6 font-weight-bold">
        {{ langStore.locale === 'en' ? 'ع' : 'EN' }}
      </v-btn>

      <!-- Theme toggle -->
      <v-btn :icon="themeStore.isDark ? 'mdi-weather-sunny' : 'mdi-weather-night'" @click="toggleTheme" id="theme-toggle" class="mr-1" />

      <!-- User menu -->
      <v-menu id="user-menu">
        <template #activator="{ props }">
          <v-avatar size="36" color="primary" v-bind="props" id="user-avatar" class="mr-2" style="cursor:pointer">
            <span class="text-caption font-weight-bold">{{ authStore.userInitials }}</span>
          </v-avatar>
        </template>
        <v-card min-width="200" rounded="xl" elevation="8">
          <v-list density="compact">
            <v-list-item :title="authStore.user?.name" :subtitle="authStore.user?.email" class="pb-2" />
            <v-divider />
            <v-list-item prepend-icon="mdi-account-circle" :title="t('app.profile')" to="/settings" />
            <v-list-item prepend-icon="mdi-cog" :title="t('app.settings')" to="/settings" />
            <v-divider />
            <v-list-item prepend-icon="mdi-logout" :title="t('app.logout')" @click="handleLogout" id="logout-btn" base-color="error" />
          </v-list>
        </v-card>
      </v-menu>
    </v-app-bar>

    <!-- ── Main content ──────────────────────────────────────────────────────── -->
    <v-main style="height: 100vh; overflow: hidden;">
      <div class="page-content">
        <router-view v-slot="{ Component, route }">
          <transition name="page" mode="out-in">
            <component :is="Component" :key="route.path" />
          </transition>
        </router-view>
      </div>
    </v-main>
  </v-layout>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useDisplay } from 'vuetify'
import { useTheme } from 'vuetify'
import { useToast } from 'vue-toast-notification'
import { useAuthStore } from '@/stores/auth'
import { useThemeStore } from '@/stores/theme'
import { useLangStore } from '@/stores/lang'
import { useInventoryStore } from '@/stores/inventory'
import { useI18n } from 'vue-i18n'

const authStore = useAuthStore()
const themeStore = useThemeStore()
const langStore = useLangStore()
const inventoryStore = useInventoryStore()
const router = useRouter()
const route = useRoute()
const toast = useToast()
const { smAndUp } = useDisplay()
const vuetifyTheme = useTheme()
const { t } = useI18n()

const drawer = ref(true)
const rail = ref(false)
const searchQuery = ref('')

const navItems = computed(() => [
  { to: '/dashboard', icon: 'mdi-view-dashboard-outline', label: t('nav.dashboard'), name: 'dashboard' },
  { to: '/inventory', icon: 'mdi-package-variant-closed', label: t('nav.inventory'), name: 'inventory', badge: inventoryStore.lowStockCount > 0 ? inventoryStore.lowStockCount : null },
  { to: '/warehouses', icon: 'mdi-warehouse', label: t('nav.warehouses'), name: 'warehouses' },
  { to: '/suppliers', icon: 'mdi-truck-delivery-outline', label: t('nav.suppliers'), name: 'suppliers' },
  { to: '/purchase-orders', icon: 'mdi-cart-arrow-down', label: t('nav.purchase_orders'), name: 'purchase-orders' },
  { to: '/sales-orders', icon: 'mdi-cart-arrow-up', label: t('nav.sales_orders'), name: 'sales-orders' },
  { to: '/transfers', icon: 'mdi-transfer', label: t('nav.transfers'), name: 'transfers' },
  { to: '/reports', icon: 'mdi-chart-bar', label: t('nav.reports'), name: 'reports' },
  { to: '/settings', icon: 'mdi-cog-outline', label: t('app.settings'), name: 'settings' },
])

const breadcrumbs = computed(() => {
  const crumb = route.meta.breadcrumb
  return [
    { title: t('app.title'), disabled: false, to: '/dashboard' },
    { title: crumb || 'Page', disabled: true },
  ]
})

const notifications = [
  { id: 1, icon: 'mdi-alert-circle', title: 'Low stock: Laptop Pro X1 (3 left)', time: '2 min ago' },
  { id: 2, icon: 'mdi-truck-delivery', title: 'PO-2025-003 has been received', time: '1 hr ago' },
  { id: 3, icon: 'mdi-package-variant', title: 'Transfer TR-002 completed', time: '3 hr ago' },
]

function toggleTheme() {
  themeStore.toggleTheme()
  vuetifyTheme.global.name.value = themeStore.isDark ? 'wareflowDark' : 'wareflowLight'
}

function toggleLang() {
  langStore.setLocale(langStore.locale === 'en' ? 'ar' : 'en')
}

function handleLogout() {
  authStore.logout()
  toast.success('Logged out successfully')
  router.push({ name: 'Login' })
}
</script>

<style scoped>
.sidebar-logo {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 18px 16px 14px;
  transition: all 0.25s ease;
}
.sidebar-logo.rail-mode { justify-content: center; padding: 18px 0 14px; }

.logo-icon-sm {
  width: 36px; height: 36px; border-radius: 10px;
  background: linear-gradient(135deg, #5C6BC0, #7C4DFF);
  display: flex; align-items: center; justify-content: center;
  flex-shrink: 0;
}

.logo-text { font-size: 1.25rem; font-weight: 800; color: white; letter-spacing: -0.3px; }

.nav-item { transition: all 0.18s ease !important; }
.nav-item:hover { background: rgba(92,107,192,0.12) !important; }

.sidebar-footer {
  padding: 12px 16px;
  display: flex; align-items: center;
}

.user-info { display: flex; align-items: center; min-width: 0; }
.user-text { min-width: 0; }
.user-name { font-size: 0.85rem; font-weight: 600; color: rgba(255,255,255,0.85); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.user-role { font-size: 0.72rem; color: rgba(255,255,255,0.4); text-transform: uppercase; letter-spacing: 0.05em; }

.search-bar { font-size: 0.875rem !important; }

.fade-enter-active, .fade-leave-active { transition: opacity 0.2s, transform 0.2s; }
.fade-enter-from, .fade-leave-to { opacity: 0; transform: translateX(-8px); }
</style>
