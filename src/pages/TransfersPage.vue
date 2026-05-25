<template>
  <div>
    <div class="d-flex align-center justify-space-between mb-6 flex-wrap gap-3">
      <div>
        <h1 class="page-title">Transfers</h1>
        <p class="page-subtitle">{{ store.transfers.length }} transfers tracked</p>
      </div>
      <v-btn prepend-icon="mdi-plus" color="primary" rounded="lg" @click="openAdd" id="add-transfer">New Transfer</v-btn>
    </div>

    <!-- Status overview -->
    <v-row class="mb-5">
      <v-col v-for="stat in statusStats" :key="stat.label" cols="12" sm="4">
        <v-card rounded="xl" class="pa-4 d-flex align-center gap-4">
          <div class="stat-icon" :style="`background:${stat.color}20`">
            <v-icon :color="stat.color" size="22">{{ stat.icon }}</v-icon>
          </div>
          <div>
            <p class="text-h5 font-weight-black" :style="`color:${stat.color}`">{{ stat.count }}</p>
            <p class="text-caption text-medium-emphasis text-uppercase">{{ stat.label }}</p>
          </div>
        </v-card>
      </v-col>
    </v-row>

    <v-card rounded="xl">
      <v-data-table :headers="headers" :items="store.transfers" hover id="transfers-table">
        <template #item.status="{ item }">
          <v-chip :class="`status-${item.status.toLowerCase().replace(' ','-')}`" size="x-small">{{ item.status }}</v-chip>
        </template>
        <template #item.items="{ item }">
          <v-chip size="x-small" variant="tonal">{{ item.items.length }} items</v-chip>
        </template>
        <template #item.actions="{ item }">
          <div class="d-flex gap-1">
            <v-btn icon size="x-small" variant="text" color="primary" @click="openView(item)" :id="`view-tr-${item.id}`">
              <v-icon size="16">mdi-eye</v-icon>
            </v-btn>
            <v-btn v-if="item.status !== 'Completed'" icon size="x-small" variant="text" color="success" @click="advance(item)" :id="`advance-tr-${item.id}`">
              <v-icon size="16">mdi-arrow-right-circle</v-icon>
              <v-tooltip activator="parent">{{ item.status === 'Pending' ? 'Dispatch' : 'Mark Completed' }}</v-tooltip>
            </v-btn>
            <v-btn icon size="x-small" variant="text" color="error" @click="remove(item)" :id="`delete-tr-${item.id}`">
              <v-icon size="16">mdi-delete</v-icon>
            </v-btn>
          </div>
        </template>
      </v-data-table>
    </v-card>

    <!-- View Dialog -->
    <v-dialog v-model="viewDialog" max-width="520" rounded="xl" id="view-tr-dialog">
      <v-card v-if="viewTarget" rounded="xl">
        <v-card-title class="pa-6 pb-3 d-flex justify-space-between">
          {{ viewTarget.id }}
          <v-chip :class="`status-${viewTarget.status.toLowerCase().replace(' ','-')}`" size="x-small">{{ viewTarget.status }}</v-chip>
        </v-card-title>
        <v-card-text class="pa-6 pt-0">
          <div class="d-flex align-center gap-4 mb-5">
            <div class="text-center flex-1">
              <v-icon color="primary" size="28">mdi-warehouse</v-icon>
              <p class="text-subtitle-2 font-weight-bold mt-1">{{ viewTarget.fromWarehouse }}</p>
              <p class="text-caption text-medium-emphasis">From</p>
            </div>
            <v-icon size="28" color="secondary">mdi-arrow-right-bold</v-icon>
            <div class="text-center flex-1">
              <v-icon color="success" size="28">mdi-warehouse</v-icon>
              <p class="text-subtitle-2 font-weight-bold mt-1">{{ viewTarget.toWarehouse }}</p>
              <p class="text-caption text-medium-emphasis">To</p>
            </div>
          </div>
          <v-table density="compact" class="mb-4">
            <thead><tr><th>Item</th><th>SKU</th><th>Qty</th></tr></thead>
            <tbody>
              <tr v-for="item in viewTarget.items" :key="item.sku">
                <td>{{ item.name }}</td>
                <td><code>{{ item.sku }}</code></td>
                <td>{{ item.qty }}</td>
              </tr>
            </tbody>
          </v-table>
          <p v-if="viewTarget.notes" class="text-caption text-medium-emphasis">Notes: {{ viewTarget.notes }}</p>
        </v-card-text>
        <v-card-actions class="pa-6 pt-0"><v-spacer/><v-btn @click="viewDialog=false">Close</v-btn></v-card-actions>
      </v-card>
    </v-dialog>

    <!-- Create Dialog -->
    <v-dialog v-model="dialog" max-width="560" rounded="xl" id="create-tr-dialog">
      <v-card rounded="xl">
        <v-card-title class="pa-6 pb-3">New Transfer</v-card-title>
        <v-card-text class="pa-6 pt-0">
          <v-form ref="dialogForm">
            <v-row dense class="mb-3">
              <v-col cols="12" sm="6"><v-select v-model="form.fromWarehouse" :items="warehouseNames" label="From Warehouse" :rules="[r.req]" id="tr-from" /></v-col>
              <v-col cols="12" sm="6"><v-select v-model="form.toWarehouse" :items="warehouseNames" label="To Warehouse" :rules="[r.req, r.diff]" id="tr-to" /></v-col>
              <v-col cols="12"><v-text-field v-model="form.notes" label="Notes" id="tr-notes" /></v-col>
            </v-row>
            <div class="d-flex align-center justify-space-between mb-2">
              <p class="text-subtitle-2 font-weight-bold">Items</p>
              <v-btn size="x-small" variant="tonal" prepend-icon="mdi-plus" @click="addLine">Add Item</v-btn>
            </div>
            <div v-for="(line, idx) in form.items" :key="idx" class="d-flex gap-2 mb-2 align-center">
              <v-text-field v-model="line.name" label="Product" density="compact" hide-details style="flex:2" />
              <v-text-field v-model.number="line.qty" label="Qty" density="compact" hide-details type="number" style="flex:1" />
              <v-btn icon size="x-small" color="error" variant="text" @click="form.items.splice(idx,1)"><v-icon size="16">mdi-delete</v-icon></v-btn>
            </div>
          </v-form>
        </v-card-text>
        <v-card-actions class="pa-6 pt-0">
          <v-spacer />
          <v-btn @click="dialog=false">Cancel</v-btn>
          <v-btn color="primary" variant="flat" rounded="lg" @click="save" id="save-transfer">Create Transfer</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useToast } from 'vue-toast-notification'
import { useTransferStore } from '@/stores/transfer'
import { useWarehouseStore } from '@/stores/warehouse'

const store = useTransferStore()
const warehouseStore = useWarehouseStore()
const toast = useToast()

const dialog = ref(false)
const viewDialog = ref(false)
const dialogForm = ref(null)
const viewTarget = ref(null)
const r = {
  req: v => !!v || 'Required',
  diff: v => v !== form.value.fromWarehouse || 'Must differ from source',
}
const warehouseNames = computed(() => warehouseStore.warehouses.map(w => w.name))

const form = ref(emptyForm())
function emptyForm() { return { fromWarehouse:'', toWarehouse:'', notes:'', items:[{ name:'', sku:'', qty:1 }] } }

const statusStats = computed(() => [
  { label:'Pending', count: store.transfers.filter(t=>t.status==='Pending').length, icon:'mdi-clock-outline', color:'#FFA726' },
  { label:'In Transit', count: store.transfers.filter(t=>t.status==='In Transit').length, icon:'mdi-truck-delivery', color:'#FFD740' },
  { label:'Completed', count: store.transfers.filter(t=>t.status==='Completed').length, icon:'mdi-check-circle', color:'#00E676' },
])

const headers = [
  { title:'ID', key:'id' },
  { title:'From', key:'fromWarehouse' },
  { title:'To', key:'toWarehouse' },
  { title:'Status', key:'status' },
  { title:'Items', key:'items' },
  { title:'Created', key:'createdAt' },
  { title:'Completed', key:'completedAt' },
  { title:'Actions', key:'actions', sortable:false },
]

function openAdd() { form.value = emptyForm(); dialog.value = true }
function openView(t) { viewTarget.value = t; viewDialog.value = true }
function addLine() { form.value.items.push({ name:'', sku:`SKU-${Math.random().toString(36).substring(2,8).toUpperCase()}`, qty:1 }) }

async function save() {
  const { valid } = await dialogForm.value.validate()
  if (!valid) return
  store.addTransfer(form.value)
  toast.success('Transfer created!')
  dialog.value = false
}

function advance(t) { store.advanceStatus(t.id); toast.success(`Transfer ${t.id}: ${t.status}`) }
function remove(t) { store.deleteTransfer(t.id); toast.success('Transfer deleted') }
</script>

<style scoped>
.page-title { font-size: 1.75rem; font-weight: 800; letter-spacing: -0.5px; }
.page-subtitle { color: rgba(255,255,255,0.45); font-size: 0.9rem; }
.stat-icon { width: 48px; height: 48px; border-radius: 12px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
</style>
