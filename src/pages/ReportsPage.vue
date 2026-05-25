<template>
  <div>
    <div class="d-flex align-center justify-space-between mb-6 flex-wrap gap-3">
      <div>
        <h1 class="page-title">Reports</h1>
        <p class="page-subtitle">Analytics & business intelligence</p>
      </div>
      <div class="d-flex gap-2">
        <v-btn prepend-icon="mdi-download" variant="tonal" rounded="lg" @click="exportCsv" id="export-report-csv">Export CSV</v-btn>
        <v-btn prepend-icon="mdi-printer" variant="tonal" rounded="lg" @click="printReport" id="print-report">Print</v-btn>
      </div>
    </div>

    <!-- Date Range -->
    <v-card rounded="xl" class="pa-4 mb-6">
      <v-row dense align="center">
        <v-col cols="12" sm="3">
          <v-text-field v-model="dateFrom" label="From Date" type="date" hide-details density="compact" rounded="lg" id="report-from" />
        </v-col>
        <v-col cols="12" sm="3">
          <v-text-field v-model="dateTo" label="To Date" type="date" hide-details density="compact" rounded="lg" id="report-to" />
        </v-col>
        <v-col cols="12" sm="3">
          <v-select v-model="reportType" :items="reportTypes" label="Report Type" hide-details density="compact" rounded="lg" id="report-type" />
        </v-col>
        <v-col cols="12" sm="3">
          <v-btn block color="primary" rounded="lg" prepend-icon="mdi-magnify" @click="generateReport" id="generate-report">Generate</v-btn>
        </v-col>
      </v-row>
    </v-card>

    <!-- Summary KPIs -->
    <v-row class="mb-6">
      <v-col v-for="kpi in summaryKpis" :key="kpi.label" cols="6" sm="3">
        <v-card rounded="xl" class="pa-4 text-center kpi-card">
          <v-icon :color="kpi.color" size="28" class="mb-2">{{ kpi.icon }}</v-icon>
          <p class="text-h5 font-weight-black" :style="`color:${kpi.color}`">{{ kpi.value }}</p>
          <p class="text-caption text-medium-emphasis">{{ kpi.label }}</p>
        </v-card>
      </v-col>
    </v-row>

    <!-- Charts row -->
    <v-row class="mb-6">
      <v-col cols="12" lg="6">
        <v-card rounded="xl" class="pa-5">
          <h3 class="chart-title mb-1">Purchase vs Sales</h3>
          <p class="chart-sub mb-4">Order value comparison</p>
          <Bar v-if="barReady" :data="barData" :options="barOptions" style="max-height:250px" />
        </v-card>
      </v-col>
      <v-col cols="12" lg="6">
        <v-card rounded="xl" class="pa-5">
          <h3 class="chart-title mb-1">Category Stock Value</h3>
          <p class="chart-sub mb-4">Value per category ($)</p>
          <Bar v-if="barReady" :data="catBarData" :options="barOptions" style="max-height:250px" />
        </v-card>
      </v-col>
    </v-row>

    <!-- Low stock report table -->
    <v-card rounded="xl" class="mb-6">
      <v-card-title class="pa-5 pb-3">⚠️ Low Stock Report</v-card-title>
      <v-data-table :headers="lowStockHeaders" :items="lowStockItems" density="compact" id="low-stock-report">
        <template #item.quantity="{ item }">
          <v-chip color="error" variant="tonal" size="x-small">{{ item.quantity }} / {{ item.minStock }} min</v-chip>
        </template>
        <template #item.value="{ item }">
          ${{ (item.quantity * item.price).toFixed(2) }}
        </template>
      </v-data-table>
    </v-card>

    <!-- Stock valuation -->
    <v-card rounded="xl">
      <v-card-title class="pa-5 pb-3">📊 Stock Valuation by Warehouse</v-card-title>
      <v-data-table :headers="valuationHeaders" :items="valuationByWH" density="compact" id="valuation-table">
        <template #item.value="{ item }">
          <span class="font-weight-bold" style="color:#00E676">${{ item.value.toLocaleString() }}</span>
        </template>
      </v-data-table>
    </v-card>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { Bar } from 'vue-chartjs'
import { Chart as ChartJS, BarElement, CategoryScale, LinearScale, Title, Tooltip, Legend } from 'chart.js'
import { useToast } from 'vue-toast-notification'
import { useInventoryStore } from '@/stores/inventory'
import { usePurchaseOrderStore } from '@/stores/purchaseOrder'
import { useSalesOrderStore } from '@/stores/salesOrder'

ChartJS.register(BarElement, CategoryScale, LinearScale, Title, Tooltip, Legend)

const inventoryStore = useInventoryStore()
const purchaseStore = usePurchaseOrderStore()
const salesStore = useSalesOrderStore()
const toast = useToast()

const dateFrom = ref(new Date(Date.now() - 30*86400000).toISOString().slice(0,10))
const dateTo = ref(new Date().toISOString().slice(0,10))
const reportType = ref('Stock Valuation')
const reportTypes = ['Stock Valuation', 'Low Stock', 'Purchase Summary', 'Sales Summary']
const barReady = ref(false)

onMounted(() => setTimeout(() => barReady.value = true, 100))

const summaryKpis = computed(() => [
  { label:'Total Inventory Value', value:`$${(inventoryStore.totalValue/1000).toFixed(1)}K`, icon:'mdi-currency-usd', color:'#00E676' },
  { label:'Low Stock Items', value:inventoryStore.lowStockCount, icon:'mdi-alert-circle', color:'#FF5252' },
  { label:'Total PO Value', value:`$${(purchaseStore.orders.reduce((s,o)=>s+o.total,0)/1000).toFixed(1)}K`, icon:'mdi-cart-arrow-down', color:'#5C6BC0' },
  { label:'Sales Revenue', value:`$${(salesStore.revenue/1000).toFixed(1)}K`, icon:'mdi-chart-line', color:'#00BCD4' },
])

const lowStockItems = computed(() => inventoryStore.items.filter(i => i.quantity <= i.minStock))
const lowStockHeaders = [
  { title:'SKU', key:'id' }, { title:'Name', key:'name' }, { title:'Category', key:'category' },
  { title:'Warehouse', key:'warehouse' }, { title:'Stock / Min', key:'quantity' }, { title:'Current Value', key:'value' },
]

const valuationByWH = computed(() => {
  const map = {}
  inventoryStore.items.forEach(i => {
    if (!map[i.warehouse]) map[i.warehouse] = { warehouse: i.warehouse, items: 0, value: 0 }
    map[i.warehouse].items++
    map[i.warehouse].value += i.quantity * i.price
  })
  return Object.values(map).map(v => ({ ...v, value: Math.round(v.value) }))
})
const valuationHeaders = [
  { title:'Warehouse', key:'warehouse' }, { title:'Items', key:'items' }, { title:'Total Value', key:'value' },
]

const months = ['Jan','Feb','Mar','Apr','May','Jun']
const barData = computed(() => ({
  labels: months,
  datasets: [
    { label:'Purchase Orders ($K)', data: months.map(()=>Math.floor(Math.random()*50+20)), backgroundColor:'rgba(92,107,192,0.7)', borderRadius:6 },
    { label:'Sales Orders ($K)', data: months.map(()=>Math.floor(Math.random()*40+15)), backgroundColor:'rgba(0,188,212,0.7)', borderRadius:6 },
  ],
}))

const catBarData = computed(() => {
  const cats = {}
  inventoryStore.items.forEach(i => { cats[i.category] = (cats[i.category]||0) + i.quantity * i.price })
  const sorted = Object.entries(cats).sort((a,b)=>b[1]-a[1]).slice(0,6)
  return {
    labels: sorted.map(([k])=>k),
    datasets: [{ label:'Value ($)', data: sorted.map(([,v])=>Math.round(v)), backgroundColor:'rgba(124,77,255,0.7)', borderRadius:6 }],
  }
})

const barOptions = {
  responsive:true, maintainAspectRatio:true,
  plugins:{ legend:{ labels:{ color:'rgba(255,255,255,0.6)', boxWidth:12 } } },
  scales:{
    x:{ ticks:{ color:'rgba(255,255,255,0.4)' }, grid:{ color:'rgba(255,255,255,0.04)' } },
    y:{ ticks:{ color:'rgba(255,255,255,0.4)' }, grid:{ color:'rgba(255,255,255,0.04)' } },
  },
}

function generateReport() { barReady.value = false; setTimeout(()=>barReady.value=true, 200); toast.success(`${reportType.value} report generated`) }
function exportCsv() { toast.info('CSV export initiated') }
function printReport() { window.print() }
</script>

<style scoped>
.page-title { font-size: 1.75rem; font-weight: 800; letter-spacing: -0.5px; }
.page-subtitle { color: rgba(255,255,255,0.45); font-size: 0.9rem; }
.chart-title { font-size: 1rem; font-weight: 700; }
.chart-sub { font-size: 0.78rem; color: rgba(255,255,255,0.4); }
</style>
