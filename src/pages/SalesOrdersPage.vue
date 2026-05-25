<template>
  <div>
    <div class="d-flex align-center justify-space-between mb-6 flex-wrap gap-3">
      <div>
        <h1 class="page-title">Sales Orders</h1>
        <p class="page-subtitle">{{ store.orders.length }} orders · ${{ store.revenue.toLocaleString() }} revenue</p>
      </div>
      <v-btn prepend-icon="mdi-plus" color="primary" rounded="lg" @click="openAdd" id="add-so">New Sales Order</v-btn>
    </div>

    <!-- Status tabs -->
    <v-card rounded="xl" class="mb-5">
      <v-tabs v-model="statusTab" color="primary" id="so-status-tabs">
        <v-tab value="all">All ({{ store.orders.length }})</v-tab>
        <v-tab v-for="s in store.statusFlow" :key="s" :value="s">{{ s }}</v-tab>
      </v-tabs>
    </v-card>

    <v-card rounded="xl">
      <v-data-table :headers="headers" :items="filteredOrders" hover id="so-table">
        <template #item.status="{ item }">
          <v-chip :class="`status-${item.status.toLowerCase()}`" size="x-small">{{ item.status }}</v-chip>
        </template>
        <template #item.total="{ item }">${{ item.total.toLocaleString() }}</template>
        <template #item.items="{ item }">
          <v-chip size="x-small" variant="tonal">{{ item.items.length }} lines</v-chip>
        </template>
        <template #item.actions="{ item }">
          <div class="d-flex gap-1">
            <v-btn icon size="x-small" variant="text" color="primary" @click="openView(item)" :id="`view-so-${item.id}`">
              <v-icon size="16">mdi-eye</v-icon>
            </v-btn>
            <v-btn v-if="!['Delivered','Cancelled'].includes(item.status)" icon size="x-small" variant="text" color="success" @click="advance(item)" :id="`advance-so-${item.id}`">
              <v-icon size="16">mdi-arrow-right-circle</v-icon>
            </v-btn>
            <v-btn v-if="!['Delivered','Cancelled'].includes(item.status)" icon size="x-small" variant="text" color="error" @click="cancel(item)" :id="`cancel-so-${item.id}`">
              <v-icon size="16">mdi-cancel</v-icon>
            </v-btn>
            <v-btn icon size="x-small" variant="text" color="error" @click="remove(item)" :id="`delete-so-${item.id}`">
              <v-icon size="16">mdi-delete</v-icon>
            </v-btn>
          </div>
        </template>
      </v-data-table>
    </v-card>

    <!-- View Dialog -->
    <v-dialog v-model="viewDialog" max-width="600" rounded="xl" id="view-so-dialog">
      <v-card v-if="viewTarget" rounded="xl">
        <v-card-title class="pa-6 pb-3 d-flex align-center justify-space-between">
          <div>
            {{ viewTarget.id }}
            <v-chip :class="`status-${viewTarget.status.toLowerCase()} ml-3`" size="x-small">{{ viewTarget.status }}</v-chip>
          </div>
          <v-btn icon variant="text" @click="viewDialog=false"><v-icon>mdi-close</v-icon></v-btn>
        </v-card-title>
        <v-card-text class="pa-6 pt-0">
          <v-row class="mb-4">
            <v-col cols="6"><p class="detail-label">Customer</p><p class="detail-val">{{ viewTarget.customer }}</p></v-col>
            <v-col cols="6"><p class="detail-label">Email</p><p class="detail-val">{{ viewTarget.customerEmail }}</p></v-col>
            <v-col cols="6"><p class="detail-label">Warehouse</p><p class="detail-val">{{ viewTarget.warehouse }}</p></v-col>
            <v-col cols="6"><p class="detail-label">Created</p><p class="detail-val">{{ viewTarget.createdAt }}</p></v-col>
          </v-row>
          <v-table density="compact">
            <thead><tr><th>Item</th><th>SKU</th><th>Qty</th><th>Unit Price</th><th>Subtotal</th></tr></thead>
            <tbody>
              <tr v-for="item in viewTarget.items" :key="item.sku">
                <td>{{ item.name }}</td>
                <td><code>{{ item.sku }}</code></td>
                <td>{{ item.qty }}</td>
                <td>${{ item.unitPrice }}</td>
                <td>${{ (item.qty * item.unitPrice).toLocaleString() }}</td>
              </tr>
            </tbody>
          </v-table>
          <div class="d-flex justify-end mt-4">
            <div class="text-right">
              <p class="text-caption text-medium-emphasis">Total</p>
              <p class="text-h5 font-weight-black" style="color:#00BCD4">${{ viewTarget.total.toLocaleString() }}</p>
            </div>
          </div>
        </v-card-text>
      </v-card>
    </v-dialog>

    <!-- Create Dialog -->
    <v-dialog v-model="dialog" max-width="600" rounded="xl" id="create-so-dialog">
      <v-card rounded="xl">
        <v-card-title class="pa-6 pb-3">New Sales Order</v-card-title>
        <v-card-text class="pa-6 pt-0">
          <v-form ref="dialogForm">
            <v-row dense class="mb-3">
              <v-col cols="12" sm="6"><v-text-field v-model="form.customer" label="Customer Name" :rules="[r.req]" id="so-customer" /></v-col>
              <v-col cols="12" sm="6"><v-text-field v-model="form.customerEmail" label="Customer Email" type="email" id="so-email" /></v-col>
              <v-col cols="12" sm="6"><v-select v-model="form.warehouse" :items="warehouseNames" label="Warehouse" :rules="[r.req]" id="so-warehouse" /></v-col>
              <v-col cols="12"><v-text-field v-model="form.notes" label="Notes" id="so-notes" /></v-col>
            </v-row>
            <div class="d-flex align-center justify-space-between mb-2">
              <p class="text-subtitle-2 font-weight-bold">Line Items</p>
              <v-btn size="x-small" variant="tonal" prepend-icon="mdi-plus" @click="addLine" id="so-add-line">Add Line</v-btn>
            </div>
            <div v-for="(line, idx) in form.items" :key="idx" class="d-flex gap-2 mb-2 align-center">
              <v-text-field v-model="line.name" label="Product" density="compact" hide-details style="flex:2" />
              <v-text-field v-model.number="line.qty" label="Qty" density="compact" hide-details type="number" style="flex:1" />
              <v-text-field v-model.number="line.unitPrice" label="Price ($)" density="compact" hide-details type="number" style="flex:1" />
              <v-btn icon size="x-small" color="error" variant="text" @click="removeLine(idx)"><v-icon size="16">mdi-delete</v-icon></v-btn>
            </div>
          </v-form>
        </v-card-text>
        <v-card-actions class="pa-6 pt-0">
          <v-spacer />
          <v-btn @click="dialog=false">Cancel</v-btn>
          <v-btn color="primary" variant="flat" rounded="lg" @click="save" id="save-so">Create Order</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useToast } from 'vue-toast-notification'
import { useSalesOrderStore } from '@/stores/salesOrder'
import { useWarehouseStore } from '@/stores/warehouse'

const store = useSalesOrderStore()
const warehouseStore = useWarehouseStore()
const toast = useToast()

const statusTab = ref('all')
const dialog = ref(false)
const viewDialog = ref(false)
const dialogForm = ref(null)
const viewTarget = ref(null)
const r = { req: v => !!v || 'Required' }
const warehouseNames = computed(() => warehouseStore.warehouses.map(w => w.name))

const form = ref(emptyForm())
function emptyForm() { return { customer:'', customerEmail:'', warehouse:'', notes:'', items:[{ name:'', sku:'', qty:1, unitPrice:0 }] } }

const headers = [
  { title:'Order ID', key:'id' },
  { title:'Customer', key:'customer' },
  { title:'Warehouse', key:'warehouse' },
  { title:'Status', key:'status' },
  { title:'Items', key:'items' },
  { title:'Total', key:'total' },
  { title:'Created', key:'createdAt' },
  { title:'Actions', key:'actions', sortable:false, width:140 },
]

const filteredOrders = computed(() =>
  statusTab.value === 'all' ? store.orders : store.orders.filter(o => o.status === statusTab.value)
)

function openAdd() { form.value = emptyForm(); dialog.value = true }
function openView(o) { viewTarget.value = o; viewDialog.value = true }
function addLine() { form.value.items.push({ name:'', sku:`SKU-${Math.random().toString(36).substring(2,8).toUpperCase()}`, qty:1, unitPrice:0 }) }
function removeLine(idx) { form.value.items.splice(idx, 1) }

async function save() {
  const { valid } = await dialogForm.value.validate()
  if (!valid) return
  store.addOrder(form.value)
  toast.success('Sales order created!')
  dialog.value = false
}

function advance(order) { store.advanceStatus(order.id); toast.success(`Status advanced to ${order.status}`) }
function cancel(order) { store.cancelOrder(order.id); toast.warning('Order cancelled') }
function remove(order) { store.deleteOrder(order.id); toast.success('Order deleted') }
</script>

<style scoped>
.page-title { font-size: 1.75rem; font-weight: 800; letter-spacing: -0.5px; }
.page-subtitle { color: rgba(255,255,255,0.45); font-size: 0.9rem; }
.detail-label { font-size: 0.72rem; text-transform: uppercase; letter-spacing: 0.06em; color: rgba(255,255,255,0.35); }
.detail-val { font-size: 0.9rem; font-weight: 600; }
</style>
