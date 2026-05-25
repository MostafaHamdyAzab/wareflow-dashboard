<template>
  <div>
    <div class="d-flex align-center justify-space-between mb-6 flex-wrap gap-3">
      <div>
        <h1 class="page-title">Suppliers</h1>
        <p class="page-subtitle">{{ supplierStore.suppliers.length }} suppliers registered</p>
      </div>
      <v-btn prepend-icon="mdi-plus" color="primary" rounded="lg" @click="openAdd" id="add-supplier">Add Supplier</v-btn>
    </div>

    <!-- Search -->
    <v-card rounded="xl" class="pa-4 mb-5">
      <v-text-field v-model="search" placeholder="Search by name, contact, category…" prepend-inner-icon="mdi-magnify" clearable hide-details rounded="lg" density="compact" id="supplier-search" />
    </v-card>

    <v-row>
      <v-col v-for="s in filteredSuppliers" :key="s.id" cols="12" sm="6" lg="4">
        <v-card rounded="xl" class="sup-card pa-5" :id="`supplier-${s.id}`">
          <div class="d-flex align-start justify-space-between mb-3">
            <div class="d-flex align-center gap-3">
              <v-avatar size="48" color="primary" variant="tonal" rounded="lg">
                <span class="font-weight-bold">{{ s.name[0] }}</span>
              </v-avatar>
              <div>
                <h3 class="sup-name">{{ s.name }}</h3>
                <p class="sup-country"><v-icon size="12" class="mr-1">mdi-map-marker</v-icon>{{ s.country }}</p>
              </div>
            </div>
            <v-chip :class="`status-${s.status.toLowerCase()}`" size="x-small">{{ s.status }}</v-chip>
          </div>

          <!-- Rating -->
          <div class="d-flex align-center gap-2 mb-3">
            <v-rating :model-value="s.rating" density="compact" size="small" readonly color="warning" half-increments />
            <span class="text-caption font-weight-bold">{{ s.rating }}</span>
          </div>

          <v-divider class="mb-3" style="opacity:0.08" />

          <!-- Details -->
          <div class="sup-details">
            <div><v-icon size="13" color="secondary" class="mr-1">mdi-account</v-icon><span>{{ s.contact }}</span></div>
            <div><v-icon size="13" color="secondary" class="mr-1">mdi-email</v-icon><span>{{ s.email }}</span></div>
            <div><v-icon size="13" color="secondary" class="mr-1">mdi-phone</v-icon><span>{{ s.phone }}</span></div>
            <div><v-icon size="13" color="secondary" class="mr-1">mdi-tag</v-icon><span>{{ s.category }}</span></div>
            <div><v-icon size="13" color="secondary" class="mr-1">mdi-cash</v-icon><span>{{ s.paymentTerms }}</span></div>
          </div>

          <v-divider class="my-3" style="opacity:0.08" />

          <!-- Stats -->
          <div class="d-flex justify-space-around text-center">
            <div>
              <p class="text-subtitle-2 font-weight-bold" style="color:#5C6BC0">{{ s.totalOrders }}</p>
              <p class="text-caption text-medium-emphasis">Orders</p>
            </div>
            <div>
              <p class="text-subtitle-2 font-weight-bold" style="color:#00BCD4">${{ (s.totalSpent / 1000).toFixed(1) }}K</p>
              <p class="text-caption text-medium-emphasis">Spent</p>
            </div>
          </div>

          <v-card-actions class="pa-0 pt-4">
            <v-btn size="small" variant="tonal" prepend-icon="mdi-pencil" rounded="lg" @click="openEdit(s)" :id="`edit-sup-${s.id}`">Edit</v-btn>
            <v-spacer />
            <v-btn size="small" color="error" variant="tonal" icon @click="confirmDelete(s)" :id="`delete-sup-${s.id}`">
              <v-icon size="16">mdi-delete</v-icon>
            </v-btn>
          </v-card-actions>
        </v-card>
      </v-col>
    </v-row>

    <!-- Add/Edit Dialog -->
    <v-dialog v-model="dialog" max-width="560" rounded="xl" id="supplier-dialog">
      <v-card rounded="xl">
        <v-card-title class="pa-6 pb-2">{{ editItem ? 'Edit Supplier' : 'Add Supplier' }}</v-card-title>
        <v-card-text class="pa-6 pt-3">
          <v-form ref="dialogForm">
            <v-row dense>
              <v-col cols="12"><v-text-field v-model="form.name" label="Company Name" :rules="[r.req]" id="sup-name" /></v-col>
              <v-col cols="12" sm="6"><v-text-field v-model="form.contact" label="Contact Person" id="sup-contact" /></v-col>
              <v-col cols="12" sm="6"><v-text-field v-model="form.email" label="Email" id="sup-email" /></v-col>
              <v-col cols="12" sm="6"><v-text-field v-model="form.phone" label="Phone" id="sup-phone" /></v-col>
              <v-col cols="12" sm="6"><v-text-field v-model="form.country" label="Country" id="sup-country" /></v-col>
              <v-col cols="12" sm="6"><v-select v-model="form.category" :items="categories" label="Category" id="sup-category" /></v-col>
              <v-col cols="12" sm="6"><v-select v-model="form.paymentTerms" :items="paymentTerms" label="Payment Terms" id="sup-terms" /></v-col>
              <v-col cols="12" sm="6"><v-select v-model="form.status" :items="['Active','Inactive']" label="Status" id="sup-status" /></v-col>
            </v-row>
          </v-form>
        </v-card-text>
        <v-card-actions class="pa-6 pt-0">
          <v-spacer />
          <v-btn @click="dialog=false">Cancel</v-btn>
          <v-btn color="primary" variant="flat" rounded="lg" @click="save" id="save-supplier">Save</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- Delete -->
    <v-dialog v-model="deleteDialog" max-width="380">
      <v-card rounded="xl">
        <v-card-title class="pa-6 pb-2 text-error">Delete Supplier</v-card-title>
        <v-card-text class="pa-6 pt-2">Delete <strong>{{ deleteTarget?.name }}</strong>?</v-card-text>
        <v-card-actions class="pa-6 pt-0">
          <v-spacer />
          <v-btn @click="deleteDialog=false">Cancel</v-btn>
          <v-btn color="error" variant="flat" rounded="lg" @click="doDelete" id="confirm-delete-sup">Delete</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useToast } from 'vue-toast-notification'
import { useSupplierStore } from '@/stores/supplier'

const supplierStore = useSupplierStore()
const toast = useToast()

const search = ref('')
const dialog = ref(false)
const deleteDialog = ref(false)
const dialogForm = ref(null)
const editItem = ref(null)
const deleteTarget = ref(null)
const r = { req: v => !!v || 'Required' }
const categories = ['Electronics','Furniture','Safety','Packaging','Office Supplies','Medical','Automotive','Food & Beverage','Hardware']
const paymentTerms = ['Net 7','Net 15','Net 30','Net 45','Net 60','Net 90']

const form = ref(emptyForm())
function emptyForm() { return { name:'',contact:'',email:'',phone:'',country:'',category:'',paymentTerms:'Net 30',status:'Active',rating:0 } }

const filteredSuppliers = computed(() => {
  if (!search.value) return supplierStore.suppliers
  const q = search.value.toLowerCase()
  return supplierStore.suppliers.filter(s =>
    s.name.toLowerCase().includes(q) || s.contact.toLowerCase().includes(q) || s.category.toLowerCase().includes(q)
  )
})

function openAdd() { editItem.value = null; form.value = emptyForm(); dialog.value = true }
function openEdit(s) { editItem.value = s; form.value = { ...s }; dialog.value = true }
function confirmDelete(s) { deleteTarget.value = s; deleteDialog.value = true }

async function save() {
  const { valid } = await dialogForm.value.validate()
  if (!valid) return
  if (editItem.value) { supplierStore.updateSupplier(editItem.value.id, form.value); toast.success('Supplier updated!') }
  else { supplierStore.addSupplier(form.value); toast.success('Supplier added!') }
  dialog.value = false
}

function doDelete() {
  supplierStore.deleteSupplier(deleteTarget.value.id)
  toast.success('Supplier deleted')
  deleteDialog.value = false
}
</script>

<style scoped>
.page-title { font-size: 1.75rem; font-weight: 800; letter-spacing: -0.5px; }
.page-subtitle { color: rgba(255,255,255,0.45); font-size: 0.9rem; }
.sup-card { border: 1px solid rgba(255,255,255,0.06); transition: transform 0.2s, box-shadow 0.2s; }
.sup-card:hover { transform: translateY(-3px); box-shadow: 0 12px 32px rgba(0,0,0,0.25) !important; }
.sup-name { font-size: 1rem; font-weight: 700; }
.sup-country { font-size: 0.75rem; color: rgba(255,255,255,0.4); margin-top: 2px; }
.sup-details { display: flex; flex-direction: column; gap: 5px; }
.sup-details > div { display: flex; align-items: center; font-size: 0.8rem; color: rgba(255,255,255,0.55); }
</style>
