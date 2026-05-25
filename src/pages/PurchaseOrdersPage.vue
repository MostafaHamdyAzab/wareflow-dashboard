<template>
  <div>
    <div class="d-flex align-center justify-space-between mb-6 flex-wrap gap-3">
      <div>
        <h1 class="page-title">Purchase Orders</h1>
        <p class="page-subtitle">{{ store.orders.length }} orders · {{ store.pendingCount }} pending</p>
      </div>
      <v-btn prepend-icon="mdi-plus" color="primary" rounded="lg" @click="openAdd" id="add-po">Create Order</v-btn>
    </div>

    <!-- Status filter tabs -->
    <v-card rounded="xl" class="mb-5">
      <v-tabs v-model="statusTab" color="primary" id="po-status-tabs">
        <v-tab value="all">All ({{ store.orders.length }})</v-tab>
        <v-tab v-for="s in store.statusFlow" :key="s" :value="s">{{ s }}</v-tab>
      </v-tabs>
    </v-card>

    <!-- Orders table -->
    <v-card rounded="xl">
      <v-data-table :headers="headers" :items="filteredOrders" hover id="po-table">
        <!-- Status chip -->
        <template #item.status="{ item }">
          <v-chip :class="`status-${item.status.toLowerCase().replace(' ','-')}`" size="x-small">{{ item.status }}</v-chip>
        </template>

        <!-- Total -->
        <template #item.total="{ item }">${{ item.total.toLocaleString() }}</template>

        <!-- Items count -->
        <template #item.items="{ item }">
          <v-chip size="x-small" variant="tonal">{{ item.items.length }} lines</v-chip>
        </template>

        <!-- Actions -->
        <template #item.actions="{ item }">
          <div class="d-flex gap-1">
            <v-btn icon size="x-small" variant="text" color="primary" @click="openView(item)" :id="`view-po-${item.id}`">
              <v-icon size="16">mdi-eye</v-icon>
              <v-tooltip activator="parent">View</v-tooltip>
            </v-btn>
            <v-btn
              v-if="!['Received','Cancelled'].includes(item.status)"
              icon size="x-small" variant="text" color="success"
              @click="advanceStatus(item)"
              :id="`advance-po-${item.id}`"
            >
              <v-icon size="16">mdi-arrow-right-circle</v-icon>
              <v-tooltip activator="parent">Advance Status</v-tooltip>
            </v-btn>
            <v-btn
              v-if="!['Received','Cancelled'].includes(item.status)"
              icon size="x-small" variant="text" color="error"
              @click="cancelOrder(item)"
              :id="`cancel-po-${item.id}`"
            >
              <v-icon size="16">mdi-cancel</v-icon>
              <v-tooltip activator="parent">Cancel</v-tooltip>
            </v-btn>
            <v-btn icon size="x-small" variant="text" color="error" @click="deleteOrder(item)" :id="`delete-po-${item.id}`">
              <v-icon size="16">mdi-delete</v-icon>
              <v-tooltip activator="parent">Delete</v-tooltip>
            </v-btn>
          </div>
        </template>
      </v-data-table>
    </v-card>

    <!-- View Order Dialog -->
    <v-dialog v-model="viewDialog" max-width="640" rounded="xl" id="view-po-dialog">
      <v-card v-if="viewTarget" rounded="xl">
        <v-card-title class="pa-6 pb-3 d-flex align-center justify-space-between">
          <div>
            <span>{{ viewTarget.id }}</span>
            <v-chip :class="`status-${viewTarget.status.toLowerCase()} ml-3`" size="x-small">{{ viewTarget.status }}</v-chip>
          </div>
          <v-btn icon variant="text" @click="viewDialog=false"><v-icon>mdi-close</v-icon></v-btn>
        </v-card-title>
        <v-card-text class="pa-6 pt-0">
          <v-row class="mb-4">
            <v-col cols="6"><p class="detail-label">Supplier</p><p class="detail-val">{{ viewTarget.supplier }}</p></v-col>
            <v-col cols="6"><p class="detail-label">Warehouse</p><p class="detail-val">{{ viewTarget.warehouse }}</p></v-col>
            <v-col cols="6"><p class="detail-label">Created</p><p class="detail-val">{{ viewTarget.createdAt }}</p></v-col>
            <v-col cols="6"><p class="detail-label">Expected</p><p class="detail-val">{{ viewTarget.expectedDate }}</p></v-col>
          </v-row>
          <v-table density="compact">
            <thead><tr><th>Item</th><th>SKU</th><th>Ordered</th><th>Received</th><th>Unit Price</th><th>Subtotal</th></tr></thead>
            <tbody>
              <tr v-for="item in viewTarget.items" :key="item.sku">
                <td>{{ item.name }}</td>
                <td><code>{{ item.sku }}</code></td>
                <td>{{ item.qty }}</td>
                <td>{{ item.received }}</td>
                <td>${{ item.unitPrice }}</td>
                <td>${{ (item.qty * item.unitPrice).toLocaleString() }}</td>
              </tr>
            </tbody>
          </v-table>
          <div class="d-flex justify-end mt-4">
            <div class="text-right">
              <p class="text-caption text-medium-emphasis">Total Amount</p>
              <p class="text-h5 font-weight-black" style="color:#00E676">${{ viewTarget.total.toLocaleString() }}</p>
            </div>
          </div>
          <p v-if="viewTarget.notes" class="text-caption text-medium-emphasis mt-3">Notes: {{ viewTarget.notes }}</p>
        </v-card-text>
      </v-card>
    </v-dialog>

    <!-- Create Order Dialog -->
    <v-dialog v-model="dialog" max-width="640" rounded="xl" id="create-po-dialog">
      <v-card rounded="xl">
        <v-card-title class="pa-6 pb-3">Create Purchase Order</v-card-title>
        <v-card-text class="pa-6 pt-0">
          <v-form ref="dialogForm">
            <v-row dense class="mb-3">
              <v-col cols="12" sm="6"><v-select v-model="form.supplier" :items="supplierNames" label="Supplier" :rules="[r.req]" id="po-supplier" /></v-col>
              <v-col cols="12" sm="6"><v-select v-model="form.warehouse" :items="warehouseNames" label="Warehouse" :rules="[r.req]" id="po-warehouse" /></v-col>
              <v-col cols="12" sm="6"><v-text-field v-model="form.expectedDate" label="Expected Date" type="date" id="po-date" /></v-col>
              <v-col cols="12"><v-text-field v-model="form.notes" label="Notes (optional)" id="po-notes" /></v-col>
            </v-row>

            <!-- Line items -->
            <div class="d-flex align-center justify-space-between mb-2">
              <p class="text-subtitle-2 font-weight-bold">Line Items</p>
              <v-btn size="x-small" variant="tonal" prepend-icon="mdi-plus" @click="addLine" id="add-line">Add Line</v-btn>
            </div>
            <div v-for="(line, idx) in form.items" :key="idx" class="d-flex gap-2 mb-2 align-center">
              <v-text-field v-model="line.name" label="Product" density="compact" hide-details :id="`line-name-${idx}`" style="flex:2" />
              <v-text-field v-model.number="line.qty" label="Qty" density="compact" hide-details type="number" :id="`line-qty-${idx}`" style="flex:1" />
              <v-text-field v-model.number="line.unitPrice" label="Price ($)" density="compact" hide-details type="number" :id="`line-price-${idx}`" style="flex:1" />
              <v-btn icon size="x-small" color="error" variant="text" @click="removeLine(idx)"><v-icon size="16">mdi-delete</v-icon></v-btn>
            </div>
          </v-form>
        </v-card-text>
        <v-card-actions class="pa-6 pt-0">
          <v-spacer />
          <v-btn @click="dialog=false">Cancel</v-btn>
          <v-btn color="primary" variant="flat" rounded="lg" @click="save" id="save-po">Create Order</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useToast } from 'vue-toast-notification'
import { usePurchaseOrderStore } from '@/stores/purchaseOrder'
import { useSupplierStore } from '@/stores/supplier'
import { useWarehouseStore } from '@/stores/warehouse'

const store = usePurchaseOrderStore()
const supplierStore = useSupplierStore()
const warehouseStore = useWarehouseStore()
const toast = useToast()

const statusTab = ref('all')
const dialog = ref(false)
const viewDialog = ref(false)
const dialogForm = ref(null)
const viewTarget = ref(null)
const r = { req: v => !!v || 'Required' }

const supplierNames = computed(() => supplierStore.suppliers.map(s => s.name))
const warehouseNames = computed(() => warehouseStore.warehouses.map(w => w.name))

const form = ref(emptyForm())
function emptyForm() { return { supplier:'', warehouse:'', expectedDate:'', notes:'', items:[{ name:'', sku:'', qty:1, received:0, unitPrice:0 }] } }

const headers = [
  { title:'Order ID', key:'id' },
  { title:'Supplier', key:'supplier' },
  { title:'Warehouse', key:'warehouse' },
  { title:'Status', key:'status' },
  { title:'Items', key:'items' },
  { title:'Total', key:'total' },
  { title:'Expected', key:'expectedDate' },
  { title:'Actions', key:'actions', sortable:false, width:140 },
]

const filteredOrders = computed(() =>
  statusTab.value === 'all' ? store.orders : store.orders.filter(o => o.status === statusTab.value)
)

function openAdd() { form.value = emptyForm(); dialog.value = true }
function openView(order) { viewTarget.value = order; viewDialog.value = true }
function addLine() { form.value.items.push({ name:'', sku:`SKU-${Math.random().toString(36).substring(2,8).toUpperCase()}`, qty:1, received:0, unitPrice:0 }) }
function removeLine(idx) { form.value.items.splice(idx, 1) }

async function save() {
  const { valid } = await dialogForm.value.validate()
  if (!valid) return
  store.addOrder(form.value)
  toast.success('Purchase order created!')
  dialog.value = false
}

function advanceStatus(order) {
  const before = order.status
  store.advanceStatus(order.id)
  toast.success(`Status: ${before} → ${order.status}`)
}

function cancelOrder(order) {
  store.cancelOrder(order.id)
  toast.warning('Order cancelled')
}

function deleteOrder(order) {
  store.deleteOrder(order.id)
  toast.success('Order deleted')
}
</script>

<style scoped>
.page-title { font-size: 1.75rem; font-weight: 800; letter-spacing: -0.5px; }
.page-subtitle { color: rgba(255,255,255,0.45); font-size: 0.9rem; }
.detail-label { font-size: 0.72rem; text-transform: uppercase; letter-spacing: 0.06em; color: rgba(255,255,255,0.35); margin-bottom: 2px; }
.detail-val { font-size: 0.9rem; font-weight: 600; }
</style>
