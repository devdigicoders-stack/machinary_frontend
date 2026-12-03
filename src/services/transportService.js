import api from './api'

export const transportService = {
  getOverview: async () => {
    const response = await api.get('/transport/admin/overview')
    return response.data?.data || {
      loads: [],
      availabilities: [],
      transportListings: [],
      quotations: [],
      bookings: [],
      stats: {},
    }
  },

  updateLoad: async (id, payload) => {
    const response = await api.patch(`/transport/admin/loads/${id}`, payload)
    return response.data?.data?.load
  },

  verifyVehicle: async (id, payload) => {
    const response = await api.patch(`/transport/admin/vehicles/${id}/verify`, payload)
    return response.data?.data?.availability
  },

  matchLoadAndVehicle: async (loadId, vehicleAvailabilityId) => {
    const response = await api.post('/transport/admin/match', {
      loadId,
      vehicleAvailabilityId,
    })
    return response.data?.data
  },

  updateQuotation: async (id, payload) => {
    const response = await api.patch(`/transport/admin/quotations/${id}`, payload)
    return response.data?.data?.quotation
  },

  updateBooking: async (id, payload) => {
    const response = await api.patch(`/transport/admin/bookings/${id}`, payload)
    return response.data?.data?.booking
  },
}
