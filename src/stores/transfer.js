import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useTransferStore = defineStore('wareflow-transfers', () => {
  const transfers = ref([
    { id: 'TR-001', fromWarehouse: 'Main Warehouse', toWarehouse: 'North Hub', status: 'Completed', createdAt: '2025-05-03', completedAt: '2025-05-05', items: [{ name: 'USB-C Hub', sku: 'SKU-D4E5F6', qty: 50 }], notes: 'Stock balancing' },
    { id: 'TR-002', fromWarehouse: 'East Wing', toWarehouse: 'Main Warehouse', status: 'In Transit', createdAt: '2025-05-09', completedAt: null, items: [{ name: 'Safety Vest', sku: 'SKU-P1Q2R3', qty: 30 }], notes: '' },
    { id: 'TR-003', fromWarehouse: 'South Hub', toWarehouse: 'West Wing', status: 'Pending', createdAt: '2025-05-11', completedAt: null, items: [{ name: 'Cardboard Box L', sku: 'SKU-S4T5U6', qty: 200 }], notes: 'Seasonal stock move' },
  ])

  function addTransfer(payload) {
    transfers.value.unshift({
      id: `TR-${String(transfers.value.length + 1).padStart(3, '0')}`,
      status: 'Pending', createdAt: new Date().toISOString().slice(0, 10), completedAt: null, ...payload,
    })
  }

  function advanceStatus(id) {
    const t = transfers.value.find(t => t.id === id)
    if (!t) return
    if (t.status === 'Pending') t.status = 'In Transit'
    else if (t.status === 'In Transit') { t.status = 'Completed'; t.completedAt = new Date().toISOString().slice(0, 10) }
  }

  function deleteTransfer(id) {
    transfers.value = transfers.value.filter(t => t.id !== id)
  }

  return { transfers, addTransfer, advanceStatus, deleteTransfer }
}, { persist: true })
