import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useSupplierStore = defineStore('wareflow-supplier', () => {
  const suppliers = ref([
    { id: 'SUP-001', name: 'TechPro Solutions', contact: 'Alice Wang', email: 'alice@techpro.com', phone: '+1 415-555-0201', country: 'USA', category: 'Electronics', rating: 4.8, paymentTerms: 'Net 30', status: 'Active', totalOrders: 124, totalSpent: 284500 },
    { id: 'SUP-002', name: 'FurnCo International', contact: 'Brian Foster', email: 'brian@furnco.com', phone: '+44 20-5555-0202', country: 'UK', category: 'Furniture', rating: 4.2, paymentTerms: 'Net 60', status: 'Active', totalOrders: 56, totalSpent: 142300 },
    { id: 'SUP-003', name: 'SafeGuard Supplies', contact: 'Carlos Martinez', email: 'carlos@safeguard.mx', phone: '+52 55-5555-0203', country: 'Mexico', category: 'Safety', rating: 4.6, paymentTerms: 'Net 45', status: 'Active', totalOrders: 89, totalSpent: 67800 },
    { id: 'SUP-004', name: 'LogiWrap Co.', contact: 'Diana Chen', email: 'diana@logiwrap.cn', phone: '+86 10-5555-0204', country: 'China', category: 'Packaging', rating: 3.9, paymentTerms: 'Net 90', status: 'Active', totalOrders: 210, totalSpent: 98400 },
    { id: 'SUP-005', name: 'OfficeWorld Ltd.', contact: 'Edward Hill', email: 'ed@officeworld.ca', phone: '+1 416-555-0205', country: 'Canada', category: 'Office Supplies', rating: 4.5, paymentTerms: 'Net 30', status: 'Inactive', totalOrders: 33, totalSpent: 21000 },
    { id: 'SUP-006', name: 'MedEquip GmbH', contact: 'Franziska Bauer', email: 'franziska@medequip.de', phone: '+49 30-5555-0206', country: 'Germany', category: 'Medical', rating: 5.0, paymentTerms: 'Net 15', status: 'Active', totalOrders: 47, totalSpent: 512000 },
    { id: 'SUP-007', name: 'AutoParts Depot', contact: 'George Williams', email: 'george@autoparts.us', phone: '+1 313-555-0207', country: 'USA', category: 'Automotive', rating: 4.1, paymentTerms: 'Net 45', status: 'Active', totalOrders: 78, totalSpent: 198700 },
    { id: 'SUP-008', name: 'FreshSource Co.', contact: 'Hina Patel', email: 'hina@freshsource.in', phone: '+91 98-5555-0208', country: 'India', category: 'Food & Beverage', rating: 4.3, paymentTerms: 'Net 7', status: 'Active', totalOrders: 305, totalSpent: 87600 },
  ])

  function addSupplier(payload) {
    suppliers.value.unshift({
      id: `SUP-${String(suppliers.value.length + 1).padStart(3, '0')}`,
      status: 'Active',
      totalOrders: 0,
      totalSpent: 0,
      rating: 0,
      ...payload,
    })
  }

  function updateSupplier(id, payload) {
    const idx = suppliers.value.findIndex(s => s.id === id)
    if (idx !== -1) suppliers.value[idx] = { ...suppliers.value[idx], ...payload }
  }

  function deleteSupplier(id) {
    suppliers.value = suppliers.value.filter(s => s.id !== id)
  }

  return { suppliers, addSupplier, updateSupplier, deleteSupplier }
}, { persist: true })
