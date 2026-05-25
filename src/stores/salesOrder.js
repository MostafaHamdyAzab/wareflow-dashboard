import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

const STATUSES = ['Draft', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled']

export const useSalesOrderStore = defineStore('wareflow-sales-orders', () => {
  const orders = ref([
    {
      id: 'SO-2025-001', customer: 'Acme Corp', customerEmail: 'purchasing@acme.com',
      warehouse: 'Main Warehouse', status: 'Delivered', createdAt: '2025-05-02', shippedDate: '2025-05-10', deliveredDate: '2025-05-13',
      items: [{ name: 'Laptop Pro X1', sku: 'SKU-A1B2C3', qty: 5, unitPrice: 1099 }, { name: 'Wireless Mouse', sku: 'SKU-B2C3D4', qty: 5, unitPrice: 49 }],
      total: 5740, notes: 'Priority customer',
    },
    {
      id: 'SO-2025-002', customer: 'Beta Industries', customerEmail: 'orders@beta.com',
      warehouse: 'South Hub', status: 'Shipped', createdAt: '2025-05-07', shippedDate: '2025-05-12', deliveredDate: null,
      items: [{ name: 'Office Chair Ergo', sku: 'SKU-G7H8I9', qty: 10, unitPrice: 320 }],
      total: 3200, notes: '',
    },
    {
      id: 'SO-2025-003', customer: 'Gamma LLC', customerEmail: 'supply@gamma.io',
      warehouse: 'North Hub', status: 'Confirmed', createdAt: '2025-05-09', shippedDate: null, deliveredDate: null,
      items: [{ name: 'Barcode Scanner', sku: 'SKU-R9S0T1', qty: 8, unitPrice: 189 }],
      total: 1512, notes: 'Verify address before shipping',
    },
    {
      id: 'SO-2025-004', customer: 'Delta Mart', customerEmail: 'store@deltamart.com',
      warehouse: 'Main Warehouse', status: 'Draft', createdAt: '2025-05-11', shippedDate: null, deliveredDate: null,
      items: [{ name: 'Paper Ream A4', sku: 'SKU-N5O6P7', qty: 100, unitPrice: 5.99 }],
      total: 599, notes: '',
    },
  ])

  const statusFlow = STATUSES
  const revenue = computed(() => orders.value.filter(o => o.status === 'Delivered').reduce((s, o) => s + o.total, 0))
  const pendingCount = computed(() => orders.value.filter(o => ['Draft', 'Confirmed', 'Shipped'].includes(o.status)).length)

  function addOrder(payload) {
    const total = payload.items.reduce((s, i) => s + i.qty * i.unitPrice, 0)
    orders.value.unshift({
      id: `SO-${new Date().getFullYear()}-${String(orders.value.length + 1).padStart(3, '0')}`,
      status: 'Draft', createdAt: new Date().toISOString().slice(0, 10),
      shippedDate: null, deliveredDate: null, total, ...payload,
    })
  }

  function advanceStatus(id) {
    const o = orders.value.find(o => o.id === id)
    if (!o) return
    const idx = STATUSES.indexOf(o.status)
    if (idx < STATUSES.length - 2) {
      o.status = STATUSES[idx + 1]
      if (o.status === 'Shipped') o.shippedDate = new Date().toISOString().slice(0, 10)
      if (o.status === 'Delivered') o.deliveredDate = new Date().toISOString().slice(0, 10)
    }
  }

  function cancelOrder(id) {
    const o = orders.value.find(o => o.id === id)
    if (o) o.status = 'Cancelled'
  }

  function deleteOrder(id) {
    orders.value = orders.value.filter(o => o.id !== id)
  }

  return { orders, statusFlow, revenue, pendingCount, addOrder, advanceStatus, cancelOrder, deleteOrder }
}, { persist: true })
