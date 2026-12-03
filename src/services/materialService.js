import api from './api'

export const materialService = {
  getOverview: async () => {
    const response = await api.get('/material/admin/overview')
    return response.data?.data || {
      suppliers: [],
      legacyMaterialListings: [],
      requirements: [],
      quotations: [],
      orders: [],
      stats: {},
    }
  },

  updateSupplier: async (id, payload) => {
    const response = await api.patch(`/material/admin/suppliers/${id}`, payload)
    return response.data?.data?.supplierMaterial
  },

  updateRequirement: async (id, payload) => {
    const response = await api.patch(`/material/admin/requirements/${id}`, payload)
    return response.data?.data?.requirement
  },

  matchRequirementAndSupplier: async (requirementId, supplierListingId) => {
    const response = await api.post('/material/admin/match', {
      requirementId,
      supplierListingId,
    })
    return response.data?.data
  },

  updateQuotation: async (id, payload) => {
    const response = await api.patch(`/material/admin/quotations/${id}`, payload)
    return response.data?.data?.quotation
  },

  updateOrder: async (id, payload) => {
    const response = await api.patch(`/material/admin/orders/${id}`, payload)
    return response.data?.data?.order
  },
}
