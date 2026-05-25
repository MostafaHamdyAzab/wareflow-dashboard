import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useWarehouseStore = defineStore('wareflow-warehouse', () => {
  const warehouses = ref([
    { id: 'WH-001', name: 'Main Warehouse', location: 'Chicago, IL', capacity: 10000, used: 7400, manager: 'John Smith', phone: '+1 312-555-0100', status: 'Active', zones: ['Zone A', 'Zone B', 'Zone C', 'Zone D'], type: 'General', temp: 'Ambient' },
    { id: 'WH-002', name: 'North Hub', location: 'Milwaukee, WI', capacity: 5000, used: 2100, manager: 'Sarah Lee', phone: '+1 414-555-0101', status: 'Active', zones: ['Zone A', 'Zone B'], type: 'Cold Storage', temp: '2-8°C' },
    { id: 'WH-003', name: 'South Hub', location: 'Indianapolis, IN', capacity: 7500, used: 5800, manager: 'Mike Johnson', phone: '+1 317-555-0102', status: 'Active', zones: ['Zone A', 'Zone B', 'Zone C'], type: 'General', temp: 'Ambient' },
    { id: 'WH-004', name: 'East Wing', location: 'Detroit, MI', capacity: 3000, used: 3000, manager: 'Emily Davis', phone: '+1 313-555-0103', status: 'Full', zones: ['Zone A'], type: 'General', temp: 'Ambient' },
    { id: 'WH-005', name: 'West Wing', location: 'St. Louis, MO', capacity: 6000, used: 1200, manager: 'Robert Brown', phone: '+1 314-555-0104', status: 'Active', zones: ['Zone A', 'Zone B', 'Zone C'], type: 'Hazmat', temp: 'Controlled' },
  ])

  const totalCapacity = computed(() => warehouses.value.reduce((s, w) => s + w.capacity, 0))
  const totalUsed = computed(() => warehouses.value.reduce((s, w) => s + w.used, 0))

  function addWarehouse(payload) {
    warehouses.value.push({
      id: `WH-${String(warehouses.value.length + 1).padStart(3, '0')}`,
      status: 'Active',
      used: 0,
      zones: ['Zone A'],
      ...payload,
    })
  }

  function updateWarehouse(id, payload) {
    const idx = warehouses.value.findIndex(w => w.id === id)
    if (idx !== -1) warehouses.value[idx] = { ...warehouses.value[idx], ...payload }
  }

  function deleteWarehouse(id) {
    warehouses.value = warehouses.value.filter(w => w.id !== id)
  }

  return { warehouses, totalCapacity, totalUsed, addWarehouse, updateWarehouse, deleteWarehouse }
}, { persist: true })
