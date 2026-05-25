import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

const STATUSES = ['Draft', 'Sent', 'Confirmed', 'Received', 'Cancelled']

export const usePurchaseOrderStore = defineStore('wareflow-purchase-orders', () => {
  const orders = ref([
    {
      id: 'PO-2025-001', supplier: 'TechPro Solutions', warehouse: 'Main Warehouse',
      status: 'Received', createdAt: '2025-05-01', expectedDate: '2025-05-15', receivedDate: '2025-05-14',
      items: [{ name: 'Laptop Pro X1', sku: 'SKU-A1B2C3', qty: 10, received: 10, unitPrice: 899 }, { name: 'USB-C Hub', sku: 'SKU-D4E5F6', qty: 25, received: 25, unitPrice: 45 }],
      notes: 'Urgent restocking', total: 10115,
    },
    {
      id: 'PO-2025-002', supplier: 'FurnCo International', warehouse: 'South Hub',
      status: 'Confirmed', createdAt: '2025-05-05', expectedDate: '2025-05-20', receivedDate: null,
      items: [{ name: 'Office Chair Ergo', sku: 'SKU-G7H8I9', qty: 30, received: 0, unitPrice: 285 }],
      notes: '', total: 8550,
    },
    {
      id: 'PO-2025-003', supplier: 'SafeGuard Supplies', warehouse: 'East Wing',
      status: 'Sent', createdAt: '2025-05-08', expectedDate: '2025-05-22', receivedDate: null,
      items: [{ name: 'Safety Gloves L', sku: 'SKU-J1K2L3', qty: 200, received: 0, unitPrice: 8.5 }, { name: 'Hard Hat Yellow', sku: 'SKU-M4N5O6', qty: 50, received: 0, unitPrice: 22 }],
      notes: 'Safety equipment for new staff', total: 2800,
    },
    {
      id: 'PO-2025-004', supplier: 'LogiWrap Co.', warehouse: 'Main Warehouse',
      status: 'Draft', createdAt: '2025-05-10', expectedDate: '2025-05-30', receivedDate: null,
      items: [{ name: 'Stretch Wrap Roll', sku: 'SKU-P7Q8R9', qty: 100, received: 0, unitPrice: 12 }],
      notes: '', total: 1200,
    },
  ])

  const statusFlow = STATUSES
  const totalOrders = computed(() => orders.value.length)
  const pendingCount = computed(() => orders.value.filter(o => ['Draft', 'Sent', 'Confirmed'].includes(o.status)).length)

  function addOrder(payload) {
    const total = payload.items.reduce((s, i) => s + i.qty * i.unitPrice, 0)
    orders.value.unshift({
      id: `PO-${new Date().getFullYear()}-${String(orders.value.length + 1).padStart(3, '0')}`,
      status: 'Draft',
      createdAt: new Date().toISOString().slice(0, 10),
      receivedDate: null,
      total,
      ...payload,
    })
  }

  function advanceStatus(id) {
    const o = orders.value.find(o => o.id === id)
    if (!o) return
    const idx = STATUSES.indexOf(o.status)
    if (idx < STATUSES.length - 2) o.status = STATUSES[idx + 1]
    if (o.status === 'Received') o.receivedDate = new Date().toISOString().slice(0, 10)
  }

  function cancelOrder(id) {
    const o = orders.value.find(o => o.id === id)
    if (o) o.status = 'Cancelled'
  }

  function deleteOrder(id) {
    orders.value = orders.value.filter(o => o.id !== id)
  }

  function receiveItems(id, updates) {
    const o = orders.value.find(o => o.id === id)
    if (!o) return
    o.items = o.items.map(item => {
      const upd = updates.find(u => u.sku === item.sku)
      return upd ? { ...item, received: Math.min(item.qty, item.received + upd.qty) } : item
    })
    const allReceived = o.items.every(i => i.received >= i.qty)
    if (allReceived) { o.status = 'Received'; o.receivedDate = new Date().toISOString().slice(0, 10) }
  }

  return { orders, statusFlow, totalOrders, pendingCount, addOrder, advanceStatus, cancelOrder, deleteOrder, receiveItems }
}, { persist: true })
