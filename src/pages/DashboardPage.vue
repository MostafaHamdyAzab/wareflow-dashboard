<template>
  <div>
    <!-- Header -->
    <div class="d-flex align-center justify-space-between mb-6 flex-wrap gap-3">
      <div>
        <h1 class="page-title">Dashboard</h1>
        <p class="page-subtitle">Good {{ greeting }}, {{ authStore.user?.name?.split(' ')[0] }} 👋</p>
      </div>
      <v-btn prepend-icon="mdi-refresh" variant="tonal" rounded="lg" @click="refresh" id="dashboard-refresh">
        Refresh
      </v-btn>
    </div>

    <!-- KPI Cards -->
    <v-row class="mb-6">
      <v-col v-for="kpi in kpis" :key="kpi.label" cols="12" sm="6" lg="3">
        <v-card class="kpi-card pa-5" rounded="xl" :style="`border-left: 4px solid ${kpi.color}`">
          <div class="d-flex align-start justify-space-between mb-3">
            <div>
              <p class="kpi-label">{{ kpi.label }}</p>
              <p class="kpi-value stat-value">{{ kpi.value }}</p>
            </div>
            <div class="kpi-icon-wrap" :style="`background: ${kpi.color}20`">
              <v-icon :color="kpi.color" size="26">{{ kpi.icon }}</v-icon>
            </div>
          </div>
          <div class="d-flex align-center gap-2">
            <v-icon :color="kpi.trend > 0 ? '#00E676' : '#FF5252'" size="16">
              {{ kpi.trend > 0 ? 'mdi-trending-up' : 'mdi-trending-down' }}
            </v-icon>
            <span class="kpi-trend" :style="`color: ${kpi.trend > 0 ? '#00E676' : '#FF5252'}`">
              {{ Math.abs(kpi.trend) }}% vs last month
            </span>
          </div>
        </v-card>
      </v-col>
    </v-row>

    <!-- Charts Row -->
    <v-row class="mb-6">
      <!-- Stock movement line chart -->
      <v-col cols="12" lg="8">
        <v-card rounded="xl" class="pa-5 h-100">
          <div class="d-flex align-center justify-space-between mb-4">
            <div>
              <h3 class="chart-title">Stock Movement</h3>
              <p class="chart-sub">Last 30 days</p>
            </div>
            <v-chip-group v-model="stockPeriod" mandatory class="flex-nowrap">
              <v-chip v-for="p in ['7D','30D','90D']" :key="p" :value="p" size="small" rounded="lg" filter>{{ p }}</v-chip>
            </v-chip-group>
          </div>
          <Line v-if="lineReady" :data="lineData" :options="lineOptions" style="max-height:260px" />
        </v-card>
      </v-col>

      <!-- Category doughnut -->
      <v-col cols="12" lg="4">
        <v-card rounded="xl" class="pa-5 h-100">
          <h3 class="chart-title mb-1">Inventory by Category</h3>
          <p class="chart-sub mb-4">Distribution</p>
          <Doughnut v-if="doughnutReady" :data="doughnutData" :options="doughnutOptions" style="max-height:220px" />
          <div class="mt-3">
            <div v-for="(cat, i) in topCategories" :key="cat.name" class="d-flex align-center justify-space-between mb-2">
              <div class="d-flex align-center gap-2">
                <div class="cat-dot" :style="`background:${chartColors[i]}`"></div>
                <span style="font-size:0.78rem">{{ cat.name }}</span>
              </div>
              <span style="font-size:0.78rem;font-weight:600">{{ cat.count }}</span>
            </div>
          </div>
        </v-card>
      </v-col>
    </v-row>

    <!-- Bottom Row -->
    <v-row>
      <!-- Low stock alerts -->
      <v-col cols="12" lg="6">
        <v-card rounded="xl" class="pa-5">
          <div class="d-flex align-center justify-space-between mb-4">
            <h3 class="chart-title">⚠️ Low Stock Alerts</h3>
            <v-btn size="small" variant="tonal" rounded="lg" to="/inventory" id="view-inventory">View All</v-btn>
          </div>
          <div v-for="item in lowStockItems" :key="item.id" class="low-stock-row">
            <div class="d-flex align-center gap-3 flex-1">
              <v-avatar size="36" color="error" variant="tonal" rounded="lg">
                <v-icon size="18" color="error">mdi-package-variant</v-icon>
              </v-avatar>
              <div>
                <p class="ls-name">{{ item.name }}</p>
                <p class="ls-sku">{{ item.sku }} • {{ item.warehouse }}</p>
              </div>
            </div>
            <v-chip size="x-small" color="error" variant="tonal">{{ item.quantity }} left</v-chip>
          </div>
          <p v-if="!lowStockItems.length" class="text-center text-medium-emphasis pa-4">
            <v-icon>mdi-check-circle-outline</v-icon> All stock levels are healthy!
          </p>
        </v-card>
      </v-col>

      <!-- Recent activity -->
      <v-col cols="12" lg="6">
        <v-card rounded="xl" class="pa-5">
          <h3 class="chart-title mb-4">Recent Activity</h3>
          <v-timeline density="compact" side="end" truncate-line="both">
            <v-timeline-item
              v-for="activity in recentActivity"
              :key="activity.id"
              :dot-color="activity.color"
              size="x-small"
            >
              <div class="d-flex justify-space-between">
                <div>
                  <p style="font-size:0.875rem;font-weight:500">{{ activity.title }}</p>
                  <p style="font-size:0.75rem;color:rgba(255,255,255,0.4)">{{ activity.sub }}</p>
                </div>
                <span style="font-size:0.72rem;color:rgba(255,255,255,0.35);white-space:nowrap;padding-left:8px">{{ activity.time }}</span>
              </div>
            </v-timeline-item>
          </v-timeline>
        </v-card>
      </v-col>
    </v-row>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { Line, Doughnut } from 'vue-chartjs'
import {
  Chart as ChartJS, Title, Tooltip, Legend, LineElement, PointElement,
  CategoryScale, LinearScale, ArcElement, Filler,
} from 'chart.js'
import { useAuthStore } from '@/stores/auth'
import { useInventoryStore } from '@/stores/inventory'
import { useSalesOrderStore } from '@/stores/salesOrder'
import { usePurchaseOrderStore } from '@/stores/purchaseOrder'

ChartJS.register(Title, Tooltip, Legend, LineElement, PointElement, CategoryScale, LinearScale, ArcElement, Filler)

const authStore = useAuthStore()
const inventoryStore = useInventoryStore()
const salesStore = useSalesOrderStore()
const purchaseStore = usePurchaseOrderStore()

const stockPeriod = ref('30D')
const lineReady = ref(false)
const doughnutReady = ref(false)

onMounted(() => {
  setTimeout(() => { lineReady.value = true; doughnutReady.value = true }, 100)
})

const greeting = computed(() => {
  const h = new Date().getHours()
  if (h < 12) return 'morning'
  if (h < 17) return 'afternoon'
  return 'evening'
})

const kpis = computed(() => [
  { label: 'Total SKUs', value: inventoryStore.items.length.toLocaleString(), icon: 'mdi-package-variant-closed', color: '#5C6BC0', trend: 8.2 },
  { label: 'Low Stock', value: inventoryStore.lowStockCount, icon: 'mdi-alert-circle-outline', color: '#FF5252', trend: -3.1 },
  { label: 'Pending Orders', value: purchaseStore.pendingCount + salesStore.pendingCount, icon: 'mdi-clipboard-list-outline', color: '#FFD740', trend: 12.4 },
  { label: 'Inventory Value', value: `$${(inventoryStore.totalValue / 1000).toFixed(1)}K`, icon: 'mdi-currency-usd', color: '#00E676', trend: 5.7 },
])

const lowStockItems = computed(() => inventoryStore.items.filter(i => i.quantity <= i.minStock).slice(0, 5))

const chartColors = ['#5C6BC0','#00BCD4','#7C4DFF','#FFD740','#00E676','#FF5252','#FF9800','#E91E63']

const topCategories = computed(() => {
  const map = {}
  inventoryStore.items.forEach(i => { map[i.category] = (map[i.category] || 0) + 1 })
  return Object.entries(map).map(([name, count]) => ({ name, count })).sort((a,b) => b.count - a.count).slice(0, 6)
})

// Line chart
const days30 = Array.from({ length: 30 }, (_, i) => {
  const d = new Date(); d.setDate(d.getDate() - 29 + i)
  return d.toLocaleDateString('en', { month: 'short', day: 'numeric' })
})
const lineData = computed(() => ({
  labels: days30,
  datasets: [
    {
      label: 'Stock In',
      data: days30.map(() => Math.floor(Math.random() * 200 + 50)),
      borderColor: '#5C6BC0', backgroundColor: 'rgba(92,107,192,0.12)',
      tension: 0.4, fill: true, pointRadius: 0, pointHoverRadius: 4,
    },
    {
      label: 'Stock Out',
      data: days30.map(() => Math.floor(Math.random() * 150 + 30)),
      borderColor: '#00BCD4', backgroundColor: 'rgba(0,188,212,0.08)',
      tension: 0.4, fill: true, pointRadius: 0, pointHoverRadius: 4,
    },
  ],
}))

const lineOptions = {
  responsive: true, maintainAspectRatio: true,
  plugins: { legend: { labels: { color: 'rgba(255,255,255,0.6)', boxWidth: 12 } }, tooltip: { mode: 'index', intersect: false } },
  scales: {
    x: { ticks: { color: 'rgba(255,255,255,0.35)', maxTicksLimit: 8 }, grid: { color: 'rgba(255,255,255,0.04)' } },
    y: { ticks: { color: 'rgba(255,255,255,0.35)' }, grid: { color: 'rgba(255,255,255,0.04)' } },
  },
}

// Doughnut chart
const doughnutData = computed(() => ({
  labels: topCategories.value.map(c => c.name),
  datasets: [{ data: topCategories.value.map(c => c.count), backgroundColor: chartColors, borderWidth: 0, hoverOffset: 8 }],
}))
const doughnutOptions = {
  responsive: true, maintainAspectRatio: true,
  plugins: { legend: { display: false }, tooltip: { callbacks: { label: c => ` ${c.label}: ${c.raw} items` } } },
  cutout: '65%',
}

const recentActivity = [
  { id: 1, title: 'PO-2025-003 received', sub: 'SafeGuard Supplies • 250 items', time: '2h ago', color: '#00E676' },
  { id: 2, title: 'Low stock alert: Scanner', sub: 'Only 3 units remaining', time: '4h ago', color: '#FF5252' },
  { id: 3, title: 'Transfer TR-002 dispatched', sub: 'East Wing → Main Warehouse', time: '6h ago', color: '#FFD740' },
  { id: 4, title: 'SO-2025-004 created', sub: 'Delta Mart • $599', time: '8h ago', color: '#5C6BC0' },
  { id: 5, title: 'New supplier added', sub: 'MedEquip GmbH registered', time: '1d ago', color: '#7C4DFF' },
]

function refresh() { lineReady.value = false; doughnutReady.value = false; setTimeout(() => { lineReady.value = true; doughnutReady.value = true }, 200) }
</script>

<style scoped>
.page-title { font-size: 1.75rem; font-weight: 800; letter-spacing: -0.5px; }
.page-subtitle { color: rgba(255,255,255,0.45); font-size: 0.9rem; }
.chart-title { font-size: 1rem; font-weight: 700; }
.chart-sub { font-size: 0.78rem; color: rgba(255,255,255,0.4); }

.kpi-label { font-size: 0.78rem; text-transform: uppercase; letter-spacing: 0.07em; color: rgba(255,255,255,0.45); margin-bottom: 4px; }
.kpi-value { font-size: 2rem; font-weight: 800; letter-spacing: -1px; }
.kpi-trend { font-size: 0.78rem; font-weight: 500; }
.kpi-icon-wrap { width: 48px; height: 48px; border-radius: 12px; display: flex; align-items: center; justify-content: center; }

.low-stock-row { display: flex; align-items: center; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid rgba(255,255,255,0.05); }
.low-stock-row:last-child { border-bottom: none; }
.ls-name { font-size: 0.875rem; font-weight: 600; }
.ls-sku { font-size: 0.72rem; color: rgba(255,255,255,0.4); }

.cat-dot { width: 10px; height: 10px; border-radius: 50%; }
</style>
