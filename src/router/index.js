import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const routes = [
  // ── Root redirect ──────────────────────────────────────────────────────────
  {
    path: '/',
    redirect: '/dashboard',
  },

  // ── Auth routes (guest only) ───────────────────────────────────────────────
  {
    path: '/auth',
    component: () => import('@/layouts/AuthLayout.vue'),
    meta: { guestOnly: true },
    children: [
      {
        path: 'login',
        name: 'Login',
        component: () => import('@/pages/auth/LoginPage.vue'),
        meta: { title: 'Login — WareFlow', guestOnly: true },
      },
      {
        path: 'register',
        name: 'Register',
        component: () => import('@/pages/auth/RegisterPage.vue'),
        meta: { title: 'Create Account — WareFlow', guestOnly: true },
      },
      {
        path: 'otp',
        name: 'OTP',
        component: () => import('@/pages/auth/OtpPage.vue'),
        meta: { title: 'Verify OTP — WareFlow', guestOnly: true },
      },
    ],
  },

  // ── Authenticated routes ───────────────────────────────────────────────────
  {
    path: '/',
    component: () => import('@/layouts/DashboardLayout.vue'),
    meta: { requiresAuth: true },
    children: [
      {
        path: 'dashboard',
        name: 'Dashboard',
        component: () => import('@/pages/DashboardPage.vue'),
        meta: { title: 'Dashboard — WareFlow', breadcrumb: 'Dashboard', requiresAuth: true },
      },
      {
        path: 'inventory',
        name: 'Inventory',
        component: () => import('@/pages/InventoryPage.vue'),
        meta: { title: 'Inventory — WareFlow', breadcrumb: 'Inventory', requiresAuth: true },
      },
      {
        path: 'warehouses',
        name: 'Warehouses',
        component: () => import('@/pages/WarehousesPage.vue'),
        meta: { title: 'Warehouses — WareFlow', breadcrumb: 'Warehouses', requiresAuth: true },
      },
      {
        path: 'suppliers',
        name: 'Suppliers',
        component: () => import('@/pages/SuppliersPage.vue'),
        meta: { title: 'Suppliers — WareFlow', breadcrumb: 'Suppliers', requiresAuth: true },
      },
      {
        path: 'purchase-orders',
        name: 'PurchaseOrders',
        component: () => import('@/pages/PurchaseOrdersPage.vue'),
        meta: { title: 'Purchase Orders — WareFlow', breadcrumb: 'Purchase Orders', requiresAuth: true },
      },
      {
        path: 'sales-orders',
        name: 'SalesOrders',
        component: () => import('@/pages/SalesOrdersPage.vue'),
        meta: { title: 'Sales Orders — WareFlow', breadcrumb: 'Sales Orders', requiresAuth: true },
      },
      {
        path: 'transfers',
        name: 'Transfers',
        component: () => import('@/pages/TransfersPage.vue'),
        meta: { title: 'Transfers — WareFlow', breadcrumb: 'Transfers', requiresAuth: true },
      },
      {
        path: 'reports',
        name: 'Reports',
        component: () => import('@/pages/ReportsPage.vue'),
        meta: { title: 'Reports — WareFlow', breadcrumb: 'Reports', requiresAuth: true },
      },
      {
        path: 'settings',
        name: 'Settings',
        component: () => import('@/pages/SettingsPage.vue'),
        meta: { title: 'Settings — WareFlow', breadcrumb: 'Settings', requiresAuth: true },
      },
    ],
  },

  // ── 404 catch-all ──────────────────────────────────────────────────────────
  {
    path: '/:pathMatch(.*)*',
    redirect: '/dashboard',
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior: () => ({ top: 0 }),
})

// ── Navigation guard (return-value style — no next callback) ──────────────
router.beforeEach((to, from) => {
  const auth = useAuthStore()

  // Update document title
  if (to.meta.title) document.title = to.meta.title

  // OTP gate: if OTP pending and heading to a guest-only page other than OTP itself
  if (auth.otpPending && to.name !== 'OTP' && to.meta.guestOnly) {
    return { name: 'OTP' }
  }

  // Must be authenticated
  if (to.meta.requiresAuth && !auth.isLoggedIn) {
    return { name: 'Login', query: { redirect: to.fullPath } }
  }

  // Already logged in → don't show auth pages
  if (to.meta.guestOnly && auth.isLoggedIn) {
    return { name: 'Dashboard' }
  }

  return true
})

export default router
