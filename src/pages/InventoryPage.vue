<template>
  <div>
    <!-- Header -->
    <div class="d-flex align-center justify-space-between mb-6 flex-wrap gap-3">
      <div>
        <h1 class="page-title">Inventory</h1>
        <p class="page-subtitle">{{ inventoryStore.items.length }} total SKUs · {{ inventoryStore.lowStockCount }} low stock</p>
      </div>
      <div class="d-flex gap-2 flex-wrap">
        <v-btn prepend-icon="mdi-download" variant="tonal" rounded="lg" @click="exportCsv" id="export-inventory">Export CSV</v-btn>
        <v-btn prepend-icon="mdi-plus" rounded="lg" color="primary" @click="openAdd" id="add-item">Add Item</v-btn>
      </div>
    </div>

    <!-- Filters -->
    <v-card rounded="xl" class="pa-4 mb-5">
      <v-row dense>
        <v-col cols="12" sm="4">
          <v-text-field v-model="inventoryStore.search" placeholder="Search by name, SKU…" prepend-inner-icon="mdi-magnify" clearable hide-details rounded="lg" density="compact" id="inventory-search" />
        </v-col>
        <v-col cols="12" sm="3">
          <v-select v-model="inventoryStore.filterCategory" :items="['All', ...inventoryStore.categories]" label="Category" clearable hide-details rounded="lg" density="compact" id="filter-category" />
        </v-col>
        <v-col cols="12" sm="3">
          <v-select v-model="inventoryStore.filterWarehouse" :items="['All', ...inventoryStore.warehouses]" label="Warehouse" clearable hide-details rounded="lg" density="compact" id="filter-warehouse" />
        </v-col>
        <v-col cols="12" sm="2">
          <v-btn-toggle v-model="stockFilter" rounded="lg" density="compact" id="stock-filter-toggle">
            <v-btn value="all" size="small">All</v-btn>
            <v-btn value="low" size="small" color="error">Low</v-btn>
          </v-btn-toggle>
        </v-col>
      </v-row>
    </v-card>

    <!-- Data Table -->
    <v-card rounded="xl">
      <v-data-table
        id="inventory-table"
        :headers="headers"
        :items="displayItems"
        :loading="inventoryStore.loading"
        v-model="selected"
        show-select
        item-value="id"
        hover
        :items-per-page="15"
      >
        <!-- Stock quantity -->
        <template #item.quantity="{ item }">
          <div class="d-flex align-center gap-2">
            <v-progress-linear
              :model-value="(item.quantity / 500) * 100"
              :color="item.quantity <= item.minStock ? 'error' : item.quantity < 100 ? 'warning' : 'success'"
              rounded height="6" style="min-width:60px;max-width:80px"
            />
            <span :class="item.quantity <= item.minStock ? 'text-error' : ''">{{ item.quantity }}</span>
            <v-icon v-if="item.quantity <= item.minStock" color="error" size="14">mdi-alert</v-icon>
          </div>
        </template>

        <!-- Price -->
        <template #item.price="{ item }">
          ${{ item.price.toFixed(2) }}
        </template>

        <!-- Last updated -->
        <template #item.lastUpdated="{ item }">
          {{ new Date(item.lastUpdated).toLocaleDateString() }}
        </template>

        <!-- Actions -->
        <template #item.actions="{ item }">
          <div class="d-flex gap-1">
            <v-btn icon size="x-small" variant="text" color="primary" @click="openAdjust(item)" :id="`adjust-${item.id}`">
              <v-icon size="16">mdi-plus-minus</v-icon>
              <v-tooltip activator="parent">Adjust Stock</v-tooltip>
            </v-btn>
            <v-btn icon size="x-small" variant="text" @click="openEdit(item)" :id="`edit-${item.id}`">
              <v-icon size="16">mdi-pencil</v-icon>
              <v-tooltip activator="parent">Edit</v-tooltip>
            </v-btn>
            <v-btn icon size="x-small" variant="text" color="error" @click="confirmDelete(item)" :id="`delete-${item.id}`">
              <v-icon size="16">mdi-delete</v-icon>
              <v-tooltip activator="parent">Delete</v-tooltip>
            </v-btn>
          </div>
        </template>

        <!-- Bulk actions bar -->
        <template #bottom>
          <div v-if="selected.length" class="d-flex align-center gap-3 pa-3 bg-surface-variant">
            <span class="text-caption">{{ selected.length }} selected</span>
            <v-btn size="small" color="error" variant="tonal" @click="bulkDelete" id="bulk-delete">
              <v-icon start size="14">mdi-delete</v-icon>Delete
            </v-btn>
          </div>
        </template>
      </v-data-table>
    </v-card>

    <!-- Add/Edit Dialog -->
    <v-dialog v-model="dialog" max-width="560" rounded="xl" id="item-dialog">
      <v-card rounded="xl">
        <v-card-title class="pa-6 pb-2">
          <v-icon start color="primary">{{ editItem ? 'mdi-pencil' : 'mdi-plus' }}</v-icon>
          {{ editItem ? 'Edit Item' : 'Add Item' }}
        </v-card-title>
        <v-card-text class="pa-6 pt-4">
          <v-form ref="dialogForm">
            <v-row dense>
              <v-col cols="12" sm="8">
                <v-text-field v-model="form.name" label="Product Name" :rules="[r.required]" id="form-name" />
              </v-col>
              <v-col cols="12" sm="4">
                <v-text-field v-model="form.sku" label="SKU" :rules="[r.required]" id="form-sku" />
              </v-col>
              <v-col cols="12" sm="6">
                <v-select v-model="form.category" :items="inventoryStore.categories" label="Category" :rules="[r.required]" id="form-category" />
              </v-col>
              <v-col cols="12" sm="6">
                <v-select v-model="form.warehouse" :items="inventoryStore.warehouses" label="Warehouse" :rules="[r.required]" id="form-warehouse" />
              </v-col>
              <v-col cols="6" sm="3">
                <v-text-field v-model.number="form.quantity" label="Qty" type="number" :rules="[r.required]" id="form-qty" />
              </v-col>
              <v-col cols="6" sm="3">
                <v-text-field v-model.number="form.minStock" label="Min Stock" type="number" id="form-min" />
              </v-col>
              <v-col cols="6" sm="3">
                <v-select v-model="form.unit" :items="['pcs','kg','ltr','box','set']" label="Unit" id="form-unit" />
              </v-col>
              <v-col cols="6" sm="3">
                <v-text-field v-model.number="form.price" label="Price ($)" type="number" :rules="[r.required]" id="form-price" />
              </v-col>
              <v-col cols="12">
                <v-text-field v-model="form.supplier" label="Supplier" id="form-supplier" />
              </v-col>
            </v-row>
          </v-form>
        </v-card-text>
        <v-card-actions class="pa-6 pt-0">
          <v-spacer />
          <v-btn @click="dialog=false" id="cancel-item">Cancel</v-btn>
          <v-btn color="primary" variant="flat" rounded="lg" @click="saveItem" id="save-item">Save</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- Adjust Stock Dialog -->
    <v-dialog v-model="adjustDialog" max-width="400" rounded="xl" id="adjust-dialog">
      <v-card rounded="xl">
        <v-card-title class="pa-6 pb-2">
          <v-icon start color="secondary">mdi-plus-minus</v-icon>
          Adjust Stock — {{ adjustTarget?.name }}
        </v-card-title>
        <v-card-text class="pa-6 pt-3">
          <p class="mb-4" style="color:rgba(255,255,255,0.5)">Current: <strong>{{ adjustTarget?.quantity }} {{ adjustTarget?.unit }}</strong></p>
          <v-btn-toggle v-model="adjustType" mandatory rounded="lg" class="mb-4" density="compact">
            <v-btn value="add" color="success">+ Add</v-btn>
            <v-btn value="remove" color="error">- Remove</v-btn>
          </v-btn-toggle>
          <v-text-field v-model.number="adjustQty" label="Quantity" type="number" min="1" id="adjust-qty" class="mb-3" />
          <v-text-field v-model="adjustReason" label="Reason (optional)" id="adjust-reason" />
        </v-card-text>
        <v-card-actions class="pa-6 pt-0">
          <v-spacer />
          <v-btn @click="adjustDialog=false">Cancel</v-btn>
          <v-btn color="primary" variant="flat" rounded="lg" @click="doAdjust" id="confirm-adjust">Confirm</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- Delete confirm -->
    <v-dialog v-model="deleteDialog" max-width="380" id="delete-dialog">
      <v-card rounded="xl">
        <v-card-title class="pa-6 pb-2 text-error">Delete Item</v-card-title>
        <v-card-text class="pa-6 pt-2">Delete <strong>{{ deleteTarget?.name }}</strong>? This cannot be undone.</v-card-text>
        <v-card-actions class="pa-6 pt-0">
          <v-spacer />
          <v-btn @click="deleteDialog=false">Cancel</v-btn>
          <v-btn color="error" variant="flat" rounded="lg" @click="doDelete" id="confirm-delete">Delete</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useToast } from 'vue-toast-notification'
import { useInventoryStore } from '@/stores/inventory'

const inventoryStore = useInventoryStore()
const toast = useToast()

const selected = ref([])
const stockFilter = ref('all')
const dialog = ref(false)
const adjustDialog = ref(false)
const deleteDialog = ref(false)
const dialogForm = ref(null)
const editItem = ref(null)
const adjustTarget = ref(null)
const deleteTarget = ref(null)
const adjustType = ref('add')
const adjustQty = ref(1)
const adjustReason = ref('')

const form = ref(emptyForm())
function emptyForm() { return { name:'',sku:'',category:'',warehouse:'',quantity:0,minStock:20,unit:'pcs',price:0,supplier:'' } }

const r = { required: v => !!v || 'Required' }

const headers = [
  { title: 'SKU', key: 'id', width: 110 },
  { title: 'Name', key: 'name' },
  { title: 'Category', key: 'category' },
  { title: 'Warehouse', key: 'warehouse' },
  { title: 'Quantity', key: 'quantity' },
  { title: 'Unit', key: 'unit', width: 70 },
  { title: 'Price', key: 'price' },
  { title: 'Last Updated', key: 'lastUpdated' },
  { title: 'Actions', key: 'actions', sortable: false, width: 120 },
]

const displayItems = computed(() => {
  let list = inventoryStore.filtered
  if (stockFilter.value === 'low') list = list.filter(i => i.quantity <= i.minStock)
  return list
})

function openAdd() { editItem.value = null; form.value = emptyForm(); dialog.value = true }
function openEdit(item) { editItem.value = item; form.value = { ...item }; dialog.value = true }
function openAdjust(item) { adjustTarget.value = item; adjustQty.value = 1; adjustReason.value = ''; adjustDialog.value = true }
function confirmDelete(item) { deleteTarget.value = item; deleteDialog.value = true }

async function saveItem() {
  const { valid } = await dialogForm.value.validate()
  if (!valid) return
  if (editItem.value) { inventoryStore.updateItem(editItem.value.id, form.value); toast.success('Item updated!') }
  else { inventoryStore.addItem(form.value); toast.success('Item added!') }
  dialog.value = false
}

function doAdjust() {
  const delta = adjustType.value === 'add' ? adjustQty.value : -adjustQty.value
  inventoryStore.adjustStock(adjustTarget.value.id, delta, adjustReason.value)
  toast.success(`Stock adjusted by ${delta > 0 ? '+' : ''}${delta}`)
  adjustDialog.value = false
}

function doDelete() {
  inventoryStore.deleteItem(deleteTarget.value.id)
  toast.success('Item deleted')
  deleteDialog.value = false
}

function bulkDelete() {
  inventoryStore.deleteItems(selected.value)
  toast.success(`${selected.value.length} items deleted`)
  selected.value = []
}

function exportCsv() {
  const rows = [Object.keys(headers.map(h => h.key)).join(',')]
  const data = inventoryStore.filtered.map(i => Object.values(i).join(',')).join('\n')
  const blob = new Blob([data], { type: 'text/csv' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a'); a.href = url; a.download = 'inventory.csv'; a.click()
  toast.info('CSV exported')
}
</script>

<style scoped>
.page-title { font-size: 1.75rem; font-weight: 800; letter-spacing: -0.5px; }
.page-subtitle { color: rgba(255,255,255,0.45); font-size: 0.9rem; }
</style>
