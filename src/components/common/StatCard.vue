<template>
  <v-card class="stat-card pa-5" rounded="xl" :style="`border-left: 4px solid ${color}`">
    <div class="d-flex align-start justify-space-between mb-3">
      <div>
        <p class="stat-label">{{ label }}</p>
        <p class="stat-value">{{ value }}</p>
      </div>
      <div class="stat-icon-wrap" :style="`background: ${color}20`">
        <v-icon :color="color" size="26">{{ icon }}</v-icon>
      </div>
    </div>
    <div v-if="trend !== undefined" class="d-flex align-center gap-2">
      <v-icon :color="trend > 0 ? '#00E676' : '#FF5252'" size="16">
        {{ trend > 0 ? 'mdi-trending-up' : 'mdi-trending-down' }}
      </v-icon>
      <span class="stat-trend" :style="`color: ${trend > 0 ? '#00E676' : '#FF5252'}`">
        {{ Math.abs(trend) }}% {{ trendText }}
      </span>
    </div>
    <slot></slot>
  </v-card>
</template>

<script setup>
defineProps({
  label: { type: String, required: true },
  value: { type: [String, Number], required: true },
  icon: { type: String, required: true },
  color: { type: String, default: '#5C6BC0' },
  trend: { type: Number, default: undefined },
  trendText: { type: String, default: 'vs last month' }
})
</script>

<style scoped>
.stat-card {
  transition: transform var(--transition-fast), box-shadow var(--transition-fast);
}
.stat-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 12px 40px rgba(0,0,0,0.25) !important;
}
.stat-label {
  font-size: 0.78rem;
  text-transform: uppercase;
  letter-spacing: 0.07em;
  color: rgba(255,255,255,0.45);
  margin-bottom: 4px;
}
.stat-value {
  font-size: 2rem;
  font-weight: 800;
  letter-spacing: -1px;
}
.stat-trend {
  font-size: 0.78rem;
  font-weight: 500;
}
.stat-icon-wrap {
  width: 48px;
  height: 48px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
}
</style>
