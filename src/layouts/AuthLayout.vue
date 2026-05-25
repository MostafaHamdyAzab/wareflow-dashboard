<template>
  <div class="auth-root">
    <!-- Animated brand panel (left) -->
    <div class="auth-brand">
      <!-- Animated blobs -->
      <div class="blob blob-1"></div>
      <div class="blob blob-2"></div>
      <div class="blob blob-3"></div>

      <!-- Floating warehouse icons -->
      <div class="floating-icons">
        <div class="fi fi-1 animate-float"><v-icon size="32" color="rgba(255,255,255,0.35)">mdi-warehouse</v-icon></div>
        <div class="fi fi-2 animate-float" style="animation-delay:-2s"><v-icon size="24" color="rgba(255,255,255,0.25)">mdi-package-variant-closed</v-icon></div>
        <div class="fi fi-3 animate-float" style="animation-delay:-4s"><v-icon size="28" color="rgba(255,255,255,0.3)">mdi-truck-delivery</v-icon></div>
        <div class="fi fi-4 animate-float" style="animation-delay:-1s"><v-icon size="20" color="rgba(255,255,255,0.2)">mdi-barcode-scan</v-icon></div>
        <div class="fi fi-5 animate-float" style="animation-delay:-3s"><v-icon size="26" color="rgba(255,255,255,0.28)">mdi-chart-bar</v-icon></div>
        <div class="fi fi-6 animate-float" style="animation-delay:-5s"><v-icon size="22" color="rgba(255,255,255,0.22)">mdi-forklift</v-icon></div>
      </div>

      <!-- Brand content -->
      <div class="brand-content animate-slide-left">
        <!-- Logo -->
        <div class="logo-wrap animate-pulse-glow">
          <div class="logo-icon">
            <v-icon size="40" color="white">mdi-warehouse</v-icon>
          </div>
        </div>

        <h1 class="brand-name">WareFlow</h1>
        <p class="brand-tagline">Warehouse Management<br />Reimagined for the Modern Era</p>

        <!-- Feature pills -->
        <div class="feature-pills">
          <span v-for="f in features" :key="f.text" class="pill">
            <v-icon size="14" class="mr-1">{{ f.icon }}</v-icon>{{ f.text }}
          </span>
        </div>

        <!-- Decorative stat cards -->
        <div class="mini-stats">
          <div class="mini-stat">
            <span class="ms-value">48K+</span>
            <span class="ms-label">SKUs Managed</span>
          </div>
          <div class="ms-divider"></div>
          <div class="mini-stat">
            <span class="ms-value">99.8%</span>
            <span class="ms-label">Uptime</span>
          </div>
          <div class="ms-divider"></div>
          <div class="mini-stat">
            <span class="ms-value">5 WH</span>
            <span class="ms-label">Locations</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Form panel (right) -->
    <div class="auth-form-panel">
      <div class="auth-form-wrap animate-slide-right">
        <router-view v-slot="{ Component, route }">
          <transition name="page" mode="out-in">
            <component :is="Component" :key="route.path" />
          </transition>
        </router-view>
      </div>
    </div>
  </div>
</template>

<script setup>
const features = [
  { icon: 'mdi-package-variant-closed', text: 'Real-time Inventory' },
  { icon: 'mdi-chart-line', text: 'Advanced Analytics' },
  { icon: 'mdi-truck-delivery', text: 'Supply Chain' },
  { icon: 'mdi-shield-check', text: 'Secure & Reliable' },
]
</script>

<style scoped>
.auth-root {
  min-height: 100vh;
  display: flex;
  overflow: hidden;
  background: #0D1117;
}

/* ── Brand Panel ─────────────────────────────────────────────────────────── */
.auth-brand {
  flex: 1;
  position: relative;
  background: linear-gradient(135deg, #0a0e1a 0%, #131929 40%, #1a1040 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  min-height: 100vh;
}

@media (max-width: 900px) { .auth-brand { display: none; } }

/* Animated blobs */
.blob {
  position: absolute;
  border-radius: 50%;
  filter: blur(60px);
  opacity: 0.55;
  pointer-events: none;
}
.blob-1 {
  width: 400px; height: 400px;
  background: radial-gradient(circle, #5C6BC0 0%, transparent 70%);
  top: -10%; left: -10%;
  animation: drift1 14s ease-in-out infinite;
}
.blob-2 {
  width: 350px; height: 350px;
  background: radial-gradient(circle, #7C4DFF 0%, transparent 70%);
  bottom: 5%; right: -5%;
  animation: drift2 18s ease-in-out infinite;
}
.blob-3 {
  width: 280px; height: 280px;
  background: radial-gradient(circle, #00BCD4 0%, transparent 70%);
  top: 50%; left: 50%;
  transform: translate(-50%, -50%);
  animation: drift3 12s ease-in-out infinite;
}

/* Floating icons */
.floating-icons { position: absolute; inset: 0; pointer-events: none; }
.fi { position: absolute; }
.fi-1 { top: 12%; left: 8%; }
.fi-2 { top: 20%; right: 12%; }
.fi-3 { top: 60%; left: 6%; }
.fi-4 { bottom: 20%; right: 8%; }
.fi-5 { bottom: 35%; left: 15%; }
.fi-6 { top: 40%; right: 6%; }

/* Brand content */
.brand-content {
  position: relative;
  z-index: 2;
  text-align: center;
  color: white;
  padding: 40px;
  max-width: 480px;
}

.logo-wrap {
  width: 88px; height: 88px;
  border-radius: 24px;
  background: linear-gradient(135deg, #5C6BC0, #7C4DFF);
  display: flex; align-items: center; justify-content: center;
  margin: 0 auto 24px;
}

.brand-name {
  font-size: 3rem;
  font-weight: 900;
  letter-spacing: -1px;
  background: linear-gradient(135deg, #FFFFFF 30%, #a8b4e8 100%);
  background-clip: text;
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  margin-bottom: 12px;
}

.brand-tagline {
  font-size: 1.1rem;
  color: rgba(255,255,255,0.6);
  line-height: 1.6;
  margin-bottom: 32px;
}

.feature-pills {
  display: flex; flex-wrap: wrap; gap: 10px; justify-content: center;
  margin-bottom: 40px;
}

.pill {
  display: inline-flex; align-items: center;
  padding: 6px 16px;
  border-radius: 100px;
  background: rgba(255,255,255,0.1);
  border: 1px solid rgba(255,255,255,0.15);
  font-size: 0.78rem;
  font-weight: 500;
  color: rgba(255,255,255,0.8);
  backdrop-filter: blur(10px);
}

.mini-stats {
  display: flex; align-items: center; gap: 0;
  background: rgba(255,255,255,0.06);
  border: 1px solid rgba(255,255,255,0.1);
  border-radius: 16px;
  padding: 16px 24px;
  backdrop-filter: blur(20px);
}

.mini-stat { flex: 1; text-align: center; }
.ms-value { display: block; font-size: 1.5rem; font-weight: 800; color: white; }
.ms-label { display: block; font-size: 0.7rem; color: rgba(255,255,255,0.45); margin-top: 2px; text-transform: uppercase; letter-spacing: 0.08em; }
.ms-divider { width: 1px; height: 40px; background: rgba(255,255,255,0.12); margin: 0 8px; }

/* ── Form Panel ──────────────────────────────────────────────────────────── */
.auth-form-panel {
  width: 100%;
  max-width: 520px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #0D1117;
  padding: 24px;
  overflow-y: auto;
}

@media (max-width: 900px) {
  .auth-form-panel { max-width: 100%; }
}

.auth-form-wrap { width: 100%; max-width: 440px; }
</style>
