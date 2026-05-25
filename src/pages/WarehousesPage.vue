<template>
  <div>
    <div class="d-flex align-center justify-space-between mb-6 flex-wrap gap-3">
      <div>
        <h1 class="page-title">Warehouses</h1>
        <p class="page-subtitle">{{ warehouseStore.warehouses.length }} locations · {{ Math.round((warehouseStore.totalUsed/warehouseStore.totalCapacity)*100) }}% total utilization</p>
      </div>
      <div class="d-flex gap-2">
        <v-btn-toggle v-model="viewMode" mandatory rounded="lg" density="compact">
          <v-btn value="grid" icon="mdi-view-grid" id="view-grid" />
          <v-btn value="list" icon="mdi-view-list" id="view-list" />
        </v-btn-toggle>
        <v-btn prepend-icon="mdi-plus" color="primary" rounded="lg" @click="openAdd" id="add-warehouse">Add Warehouse</v-btn>
      </div>
    </div>

    <!-- Overview stats -->
    <v-row class="mb-6">
      <v-col cols="6" sm="3">
        <v-card class="pa-4 text-center" rounded="xl">
          <p class="text-h4 font-weight-black" style="color:#5C6BC0">{{ warehouseStore.warehouses.length }}</p>
          <p class="text-caption text-medium-emphasis text-uppercase">Total</p>
        </v-card>
      </v-col>
      <v-col cols="6" sm="3">
        <v-card class="pa-4 text-center" rounded="xl">
          <p class="text-h4 font-weight-black" style="color:#00E676">{{ warehouseStore.warehouses.filter(w=>w.status==='Active').length }}</p>
          <p class="text-caption text-medium-emphasis text-uppercase">Active</p>
        </v-card>
      </v-col>
      <v-col cols="6" sm="3">
        <v-card class="pa-4 text-center" rounded="xl">
          <p class="text-h4 font-weight-black" style="color:#FFD740">{{ warehouseStore.totalCapacity.toLocaleString() }}</p>
          <p class="text-caption text-medium-emphasis text-uppercase">Total Cap (m²)</p>
        </v-card>
      </v-col>
      <v-col cols="6" sm="3">
        <v-card class="pa-4 text-center" rounded="xl">
          <p class="text-h4 font-weight-black" style="color:#FF5252">{{ warehouseStore.warehouses.filter(w=>w.status==='Full').length }}</p>
          <p class="text-caption text-medium-emphasis text-uppercase">Full</p>
        </v-card>
      </v-col>
    </v-row>

    <!-- Grid View -->
    <v-row v-if="viewMode === 'grid'">
      <v-col v-for="wh in warehouseStore.warehouses" :key="wh.id" cols="12" sm="6" lg="4">
        <v-card rounded="xl" class="wh-card pa-5 h-100">
          <div class="d-flex align-start justify-space-between mb-4">
            <div>
              <h3 class="wh-name">{{ wh.name }}</h3>
              <p class="wh-location"><v-icon size="13" class="mr-1">mdi-map-marker</v-icon>{{ wh.location }}</p>
            </div>
            <v-chip :class="`status-${wh.status.toLowerCase()}`" size="x-small">{{ wh.status }}</v-chip>
          </div>

          <!-- Capacity bar -->
          <div class="mb-4">
            <div class="d-flex justify-space-between mb-1">
              <span class="text-caption text-medium-emphasis">Capacity Used</span>
              <span class="text-caption font-weight-bold">{{ Math.round((wh.used/wh.capacity)*100) }}%</span>
            </div>
            <v-progress-linear
              :model-value="(wh.used/wh.capacity)*100"
              :color="wh.used/wh.capacity > 0.9 ? 'error' : wh.used/wh.capacity > 0.7 ? 'warning' : 'success'"
              rounded height="8"
            />
            <div class="d-flex justify-space-between mt-1">
              <span class="text-caption text-medium-emphasis">{{ wh.used.toLocaleString() }} m²</span>
              <span class="text-caption text-medium-emphasis">{{ wh.capacity.toLocaleString() }} m²</span>
            </div>
          </div>

          <!-- Details -->
          <div class="wh-details mb-4">
            <div class="wh-detail-row">
              <v-icon size="14" class="mr-2" color="primary">mdi-account</v-icon>
              <span>{{ wh.manager }}</span>
            </div>
            <div class="wh-detail-row">
              <v-icon size="14" class="mr-2" color="secondary">mdi-thermometer</v-icon>
              <span>{{ wh.temp }}</span>
            </div>
            <div class="wh-detail-row">
              <v-icon size="14" class="mr-2" color="accent">mdi-warehouse</v-icon>
              <span>{{ wh.type }}</span>
            </div>
          </div>

          <!-- Zones -->
          <div class="mb-4">
            <p class="text-caption text-medium-emphasis mb-2">Zones</p>
            <div class="d-flex flex-wrap gap-1">
              <v-chip v-for="z in wh.zones" :key="z" size="x-small" variant="tonal" color="primary">{{ z }}</v-chip>
            </div>
          </div>

          <!-- Actions -->
          <div class="d-flex gap-2 pt-2">
            <v-btn size="small" variant="tonal" prepend-icon="mdi-pencil" rounded="lg" @click="openEdit(wh)" :id="`edit-wh-${wh.id}`">Edit</v-btn>
            <v-btn size="small" color="error" variant="tonal" icon @click="confirmDelete(wh)" :id="`delete-wh-${wh.id}`">
              <v-icon size="16">mdi-delete</v-icon>
            </v-btn>
          </div>
        </v-card>
      </v-col>
    </v-row>

    <!-- List View -->
    <v-card v-else rounded="xl">
      <v-data-table :headers="headers" :items="warehouseStore.warehouses" hover id="warehouse-table">
        <template #item.used="{ item }">
          <div class="d-flex align-center gap-2">
            <v-progress-linear :model-value="(item.used/item.capacity)*100" :color="item.used/item.capacity>0.9?'error':'primary'" rounded height="6" style="min-width:80px" />
            <span class="text-caption">{{ Math.round((item.used/item.capacity)*100) }}%</span>
          </div>
        </template>
        <template #item.status="{ item }">
          <v-chip :class="`status-${item.status.toLowerCase()}`" size="x-small">{{ item.status }}</v-chip>
        </template>
        <template #item.zones="{ item }">
          <v-chip v-for="z in item.zones.slice(0,2)" :key="z" size="x-small" class="mr-1" variant="tonal">{{ z }}</v-chip>
          <span v-if="item.zones.length > 2" class="text-caption">+{{ item.zones.length - 2 }}</span>
        </template>
        <template #item.actions="{ item }">
          <div class="d-flex gap-1">
            <v-btn icon size="x-small" variant="text" @click="openEdit(item)"><v-icon size="16">mdi-pencil</v-icon></v-btn>
            <v-btn icon size="x-small" variant="text" color="error" @click="confirmDelete(item)"><v-icon size="16">mdi-delete</v-icon></v-btn>
          </div>
        </template>
      </v-data-table>
    </v-card>

    <!-- Add/Edit Dialog -->
    <v-dialog v-model="dialog" max-width="560" rounded="xl" id="warehouse-dialog">
      <v-card rounded="xl">
        <v-card-title class="pa-6 pb-2">{{ editItem ? 'Edit Warehouse' : 'Add Warehouse' }}</v-card-title>
        <v-card-text class="pa-6 pt-3">
          <v-form ref="dialogForm">
            <v-row dense>
              <v-col cols="12" sm="7"><v-text-field v-model="form.name" label="Warehouse Name" :rules="[r.req]" id="wh-name" /></v-col>
              <v-col cols="12" sm="5"><v-text-field v-model="form.location" label="Location" :rules="[r.req]" id="wh-location" /></v-col>
              <v-col cols="12" sm="6"><v-text-field v-model.number="form.capacity" label="Capacity (m²)" type="number" :rules="[r.req]" id="wh-capacity" /></v-col>
              <v-col cols="12" sm="6"><v-select v-model="form.type" :items="['General','Cold Storage','Hazmat','Automated']" label="Type" id="wh-type" /></v-col>
              <v-col cols="12" sm="6"><v-text-field v-model="form.manager" label="Manager" id="wh-manager" /></v-col>
              <v-col cols="12" sm="6"><v-text-field v-model="form.phone" label="Phone" id="wh-phone" /></v-col>
              <v-col cols="12" sm="6"><v-text-field v-model="form.temp" label="Temperature" id="wh-temp" /></v-col>
              <v-col cols="12" sm="6">
                <v-select v-model="form.status" :items="['Active','Inactive','Full']" label="Status" id="wh-status" />
              </v-col>
            </v-row>
          </v-form>
        </v-card-text>
        <v-card-actions class="pa-6 pt-0">
          <v-spacer />
          <v-btn @click="dialog=false">Cancel</v-btn>
          <v-btn color="primary" variant="flat" rounded="lg" @click="save" id="save-warehouse">Save</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- Delete confirm -->
    <v-dialog v-model="deleteDialog" max-width="380">
      <v-card rounded="xl">
        <v-card-title class="pa-6 pb-2 text-error">Delete Warehouse</v-card-title>
        <v-card-text class="pa-6 pt-2">Delete <strong>{{ deleteTarget?.name }}</strong>? All zones will be removed.</v-card-text>
        <v-card-actions class="pa-6 pt-0">
          <v-spacer />
          <v-btn @click="deleteDialog=false">Cancel</v-btn>
          <v-btn color="error" variant="flat" rounded="lg" @click="doDelete" id="confirm-delete-wh">Delete</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useToast } from 'vue-toast-notification'
import { useWarehouseStore } from '@/stores/warehouse'

const warehouseStore = useWarehouseStore()
const toast = useToast()

const viewMode = ref('grid')
const dialog = ref(false)
const deleteDialog = ref(false)
const dialogForm = ref(null)
const editItem = ref(null)
const deleteTarget = ref(null)
const r = { req: v => !!v || 'Required' }

const form = ref(emptyForm())
function emptyForm() { return { name:'',location:'',capacity:5000,used:0,type:'General',manager:'',phone:'',temp:'Ambient',status:'Active',zones:['Zone A'] } }

const headers = [
  { title:'ID', key:'id', width:90 },
  { title:'Name', key:'name' },
  { title:'Location', key:'location' },
  { title:'Utilization', key:'used' },
  { title:'Type', key:'type' },
  { title:'Manager', key:'manager' },
  { title:'Status', key:'status' },
  { title:'Zones', key:'zones' },
  { title:'Actions', key:'actions', sortable:false },
]

function openAdd() { editItem.value = null; form.value = emptyForm(); dialog.value = true }
function openEdit(item) { editItem.value = item; form.value = { ...item }; dialog.value = true }
function confirmDelete(item) { deleteTarget.value = item; deleteDialog.value = true }

async function save() {
  const { valid } = await dialogForm.value.validate()
  if (!valid) return
  if (editItem.value) { warehouseStore.updateWarehouse(editItem.value.id, form.value); toast.success('Warehouse updated!') }
  else { warehouseStore.addWarehouse(form.value); toast.success('Warehouse added!') }
  dialog.value = false
}

function doDelete() {
  warehouseStore.deleteWarehouse(deleteTarget.value.id)
  toast.success('Warehouse deleted')
  deleteDialog.value = false
}
</script>

<style scoped>
.page-title { font-size: 1.75rem; font-weight: 800; letter-spacing: -0.5px; }
.page-subtitle { color: rgba(255,255,255,0.45); font-size: 0.9rem; }
.wh-card { transition: transform 0.2s, box-shadow 0.2s; border: 1px solid rgba(255,255,255,0.06); }
.wh-card:hover { transform: translateY(-3px); box-shadow: 0 12px 32px rgba(0,0,0,0.25) !important; }
.wh-name { font-size: 1.05rem; font-weight: 700; }
.wh-location { font-size: 0.78rem; color: rgba(255,255,255,0.4); margin-top: 2px; }
.wh-details { display: flex; flex-direction: column; gap: 6px; }
.wh-detail-row { display: flex; align-items: center; font-size: 0.82rem; color: rgba(255,255,255,0.6); }
</style>
