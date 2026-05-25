import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

const CATEGORIES = ['Electronics', 'Furniture', 'Clothing', 'Food & Beverage', 'Office Supplies', 'Hardware', 'Medical', 'Automotive']
const WAREHOUSES = ['Main Warehouse', 'North Hub', 'South Hub', 'East Wing', 'West Wing']

function seed() {
  return Array.from({ length: 48 }, (_, i) => ({
    id: `ITEM-${String(i + 1).padStart(4, '0')}`,
    name: [
      'Laptop Pro X1', 'Wireless Mouse', 'USB-C Hub', 'Office Chair Ergo', 'Standing Desk',
      'Mechanical Keyboard', 'Monitor 27"', 'Webcam HD', 'Headset Pro', 'Desk Lamp LED',
      'Filing Cabinet', 'Whiteboard Magnetic', 'Printer LaserJet', 'Paper Ream A4', 'Pen Set Blue',
      'Safety Gloves L', 'Hard Hat Yellow', 'Safety Vest', 'Tool Kit Basic', 'Wrench Set',
      'First Aid Kit', 'Fire Extinguisher', 'CCTV Camera', 'Network Switch 24P', 'UPS 1000VA',
      'Forklift Battery', 'Pallet Jack 2T', 'Stretch Wrap Roll', 'Bubble Wrap 50m', 'Tape Dispenser',
      'Cardboard Box L', 'Cardboard Box M', 'Plastic Bin 60L', 'Label Maker', 'Barcode Scanner',
      'RFID Reader', 'Conveyor Belt 5m', 'Trolley Cart', 'Hand Truck', 'Scale Digital 100kg',
      'Temperature Logger', 'Humidity Sensor', 'CO2 Detector', 'Door Sensor IoT', 'Smart Lock Pro',
      'Solar Panel 250W', 'Battery Bank 200Ah', 'LED Strip 5m',
    ][i] || `Product ${i + 1}`,
    sku: `SKU-${Math.random().toString(36).substring(2, 8).toUpperCase()}`,
    category: CATEGORIES[i % CATEGORIES.length],
    warehouse: WAREHOUSES[i % WAREHOUSES.length],
    quantity: Math.floor(Math.random() * 500),
    minStock: 20,
    unit: ['pcs', 'kg', 'ltr', 'box', 'set'][i % 5],
    price: parseFloat((Math.random() * 500 + 5).toFixed(2)),
    supplier: `Supplier ${(i % 8) + 1}`,
    lastUpdated: new Date(Date.now() - Math.random() * 30 * 86400000).toISOString(),
  }))
}

export const useInventoryStore = defineStore('wareflow-inventory', () => {
  const items = ref(seed())
  const loading = ref(false)
  const search = ref('')
  const filterCategory = ref(null)
  const filterWarehouse = ref(null)

  const categories = CATEGORIES
  const warehouses = WAREHOUSES

  const filtered = computed(() => {
    let list = items.value
    if (search.value) {
      const q = search.value.toLowerCase()
      list = list.filter(i =>
        i.name.toLowerCase().includes(q) ||
        i.sku.toLowerCase().includes(q) ||
        i.category.toLowerCase().includes(q)
      )
    }
    if (filterCategory.value) list = list.filter(i => i.category === filterCategory.value)
    if (filterWarehouse.value) list = list.filter(i => i.warehouse === filterWarehouse.value)
    return list
  })

  const lowStockCount = computed(() => items.value.filter(i => i.quantity <= i.minStock).length)
  const totalValue = computed(() => items.value.reduce((s, i) => s + i.quantity * i.price, 0))

  function addItem(payload) {
    items.value.unshift({
      id: `ITEM-${String(items.value.length + 1).padStart(4, '0')}`,
      lastUpdated: new Date().toISOString(),
      ...payload,
    })
  }

  function updateItem(id, payload) {
    const idx = items.value.findIndex(i => i.id === id)
    if (idx !== -1) {
      items.value[idx] = { ...items.value[idx], ...payload, lastUpdated: new Date().toISOString() }
    }
  }

  function deleteItem(id) {
    items.value = items.value.filter(i => i.id !== id)
  }

  function deleteItems(ids) {
    items.value = items.value.filter(i => !ids.includes(i.id))
  }

  function adjustStock(id, delta, reason) {
    const item = items.value.find(i => i.id === id)
    if (item) {
      item.quantity = Math.max(0, item.quantity + delta)
      item.lastUpdated = new Date().toISOString()
    }
  }

  return {
    items, loading, search, filterCategory, filterWarehouse,
    categories, warehouses, filtered, lowStockCount, totalValue,
    addItem, updateItem, deleteItem, deleteItems, adjustStock,
  }
}, { persist: true })
