import React, { useState, useEffect, useCallback, useMemo } from 'react'
import {
  Truck,
  Package,
  MapPin,
  RefreshCw,
  CheckCircle2,
  XCircle,
  ShieldCheck,
  ShieldAlert,
  Link2,
  Receipt,
  CreditCard,
  Phone,
  Search,
  IndianRupee,
  ArrowRight,
  Clock,
  Copy,
} from 'lucide-react'
import { Toast } from '../../components/common/Toast'
import { transportService } from '../../services/transportService'

const VEHICLE_OPTIONS = [
  'Low Bed Trailer',
  'Semi Low Bed Trailer',
  'Flat Bed Trailer',
  'Hyva / Dumper',
  'Truck',
  'Pickup / Mini Truck',
  'Suggest Me Vehicle',
]

const LOAD_STATUS_OPTIONS = ['Open', 'Quoted', 'Matched', 'Booked', 'In Transit', 'Completed', 'Cancelled']
const QUOTE_STATUS_OPTIONS = ['Pending', 'Forwarded', 'Accepted', 'Rejected']
const BOOKING_STATUS_OPTIONS = ['Confirmed', 'Driver Assigned', 'In Transit', 'Completed', 'Cancelled']
const PAYMENT_STATUS_OPTIONS = ['Pending', 'Partial', 'Paid', 'Settled']

const TABS = [
  { id: 'loads', label: 'Customer Loads', icon: Package },
  { id: 'vehicles', label: 'Vehicles & Return Loads', icon: Truck },
  { id: 'matching', label: 'Load & Vehicle Match', icon: Link2 },
  { id: 'quotations', label: 'Quotations', icon: Receipt },
  { id: 'bookings', label: 'Bookings & Payments', icon: CreditCard },
  { id: 'contacts', label: 'Contact Management', icon: Phone },
]

function StatusPill({ value }) {
  const v = String(value || '')
  const map = {
    Open: 'bg-amber-50 text-amber-700 border-amber-200',
    Pending: 'bg-amber-50 text-amber-700 border-amber-200',
    Matched: 'bg-blue-50 text-blue-700 border-blue-200',
    Quoted: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    Forwarded: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    Booked: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    Confirmed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    Verified: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    Accepted: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    Paid: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    Settled: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    Completed: 'bg-slate-100 text-slate-700 border-slate-200',
    Rejected: 'bg-red-50 text-red-700 border-red-200',
    Cancelled: 'bg-red-50 text-red-700 border-red-200',
    Partial: 'bg-orange-50 text-orange-700 border-orange-200',
    'In Transit': 'bg-sky-50 text-sky-700 border-sky-200',
    'Driver Assigned': 'bg-sky-50 text-sky-700 border-sky-200',
  }
  const cls = map[v] || 'bg-slate-100 text-slate-700 border-slate-200'
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${cls}`}>
      {v || 'Unknown'}
    </span>
  )
}

export default function ManageTransportPage() {
  const [activeTab, setActiveTab] = useState('loads')
  const [loading, setLoading] = useState(true)
  const [savingId, setSavingId] = useState('')
  const [toastMessage, setToastMessage] = useState('')
  const [searchTerm, setSearchTerm] = useState('')

  const [data, setData] = useState({
    loads: [],
    availabilities: [],
    transportListings: [],
    quotations: [],
    bookings: [],
    stats: {},
  })

  // Load-Vehicle Match form
  const [selectedLoadId, setSelectedLoadId] = useState('')
  const [selectedVehicleId, setSelectedVehicleId] = useState('')
  const [isMatching, setIsMatching] = useState(false)

  // Booking/Payment edit modal
  const [editingBooking, setEditingBooking] = useState(null)
  const [bookingForm, setBookingForm] = useState({
    bookingStatus: 'Confirmed',
    paymentStatus: 'Pending',
    agreedAmount: '',
    paidAmount: '',
    paymentMode: '',
    paymentReference: '',
    paymentNotes: '',
    adminContactAllowed: false,
  })

  const showToast = (msg) => {
    setToastMessage(msg)
    setTimeout(() => setToastMessage(''), 3200)
  }

  const fetchOverview = useCallback(async () => {
    try {
      setLoading(true)
      const res = await transportService.getOverview()
      setData(res)
    } catch (err) {
      showToast(err?.response?.data?.message || 'Failed to load transport division data')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchOverview()
  }, [fetchOverview])

  const term = searchTerm.trim().toLowerCase()

  const filteredLoads = useMemo(() => {
    if (!term) return data.loads
    return data.loads.filter((l) =>
      [l.loadCode, l.customerName, l.customerPhone, l.machineName, l.pickupLocation, l.dropLocation, l.vehicleType, l.status]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(term))
    )
  }, [data.loads, term])

  const filteredVehicles = useMemo(() => {
    if (!term) return data.availabilities
    return data.availabilities.filter((v) =>
      [v.availabilityCode, v.ownerName, v.ownerPhone, v.vehicleType, v.vehicleNumber, v.currentLocation, v.returnDestination, v.verificationStatus]
        .filter(Boolean)
        .some((x) => String(x).toLowerCase().includes(term))
    )
  }, [data.availabilities, term])

  const filteredQuotations = useMemo(() => {
    if (!term) return data.quotations
    return data.quotations.filter((q) =>
      [q.quoteCode, q.ownerName, q.ownerPhone, q.vehicleType, q.status, q.loadId?.loadCode, q.loadId?.machineName]
        .filter(Boolean)
        .some((x) => String(x).toLowerCase().includes(term))
    )
  }, [data.quotations, term])

  const filteredBookings = useMemo(() => {
    if (!term) return data.bookings
    return data.bookings.filter((b) =>
      [b.bookingCode, b.customerName, b.customerPhone, b.ownerName, b.ownerPhone, b.machineName, b.pickupLocation, b.dropLocation, b.bookingStatus, b.paymentStatus]
        .filter(Boolean)
        .some((x) => String(x).toLowerCase().includes(term))
    )
  }, [data.bookings, term])

  const tabCounts = useMemo(
    () => ({
      loads: filteredLoads.length,
      vehicles: filteredVehicles.length + (data.transportListings?.length || 0),
      matching: data.loads.filter((l) => !['Completed', 'Cancelled'].includes(l.status)).length,
      quotations: filteredQuotations.length,
      bookings: filteredBookings.length,
      contacts: filteredBookings.length + filteredLoads.length + filteredVehicles.length + filteredQuotations.length,
    }),
    [filteredLoads, filteredVehicles, data.transportListings, data.loads, filteredQuotations, filteredBookings]
  )

  const handleLoadUpdate = async (loadId, payload, msg = 'Load updated') => {
    try {
      setSavingId(loadId)
      await transportService.updateLoad(loadId, payload)
      showToast(msg)
      await fetchOverview()
    } catch (err) {
      showToast(err?.response?.data?.message || 'Could not update load')
    } finally {
      setSavingId('')
    }
  }

  const handleVerifyVehicle = async (vehicleId, verificationStatus) => {
    try {
      setSavingId(vehicleId)
      await transportService.verifyVehicle(vehicleId, { verificationStatus })
      showToast(`Vehicle marked as ${verificationStatus}`)
      await fetchOverview()
    } catch (err) {
      showToast(err?.response?.data?.message || 'Verification update failed')
    } finally {
      setSavingId('')
    }
  }

  const handleMatchSubmit = async (e) => {
    e.preventDefault()
    if (!selectedLoadId || !selectedVehicleId) {
      showToast('Select both a customer load and an available transporter vehicle')
      return
    }
    try {
      setIsMatching(true)
      await transportService.matchLoadAndVehicle(selectedLoadId, selectedVehicleId)
      showToast('Load & vehicle matched! Notification sent to transporter.')
      setSelectedLoadId('')
      setSelectedVehicleId('')
      await fetchOverview()
    } catch (err) {
      showToast(err?.response?.data?.message || 'Failed to match load and vehicle')
    } finally {
      setIsMatching(false)
    }
  }

  const handleQuotationStatus = async (quoteId, status) => {
    try {
      setSavingId(quoteId)
      await transportService.updateQuotation(quoteId, { status })
      showToast(`Quotation marked as ${status}`)
      await fetchOverview()
    } catch (err) {
      showToast(err?.response?.data?.message || 'Could not update quotation')
    } finally {
      setSavingId('')
    }
  }

  const openBookingEditor = (booking) => {
    setEditingBooking(booking)
    setBookingForm({
      bookingStatus: booking.bookingStatus || 'Confirmed',
      paymentStatus: booking.paymentStatus || 'Pending',
      agreedAmount: booking.agreedAmount ?? '',
      paidAmount: booking.paidAmount ?? 0,
      paymentMode: booking.paymentMode || '',
      paymentReference: booking.paymentReference || '',
      paymentNotes: booking.paymentNotes || '',
      adminContactAllowed: Boolean(booking.adminContactAllowed),
    })
  }

  const handleSaveBooking = async (e) => {
    e.preventDefault()
    if (!editingBooking) return
    try {
      setSavingId(editingBooking._id)
      await transportService.updateBooking(editingBooking._id, {
        ...bookingForm,
        agreedAmount: Number(bookingForm.agreedAmount) || 0,
        paidAmount: Number(bookingForm.paidAmount) || 0,
      })
      showToast('Booking & payment record saved')
      setEditingBooking(null)
      await fetchOverview()
    } catch (err) {
      showToast(err?.response?.data?.message || 'Failed to save booking update')
    } finally {
      setSavingId('')
    }
  }

  const copyPhone = async (phone, label) => {
    if (!phone) return
    try {
      await navigator.clipboard.writeText(phone)
      showToast(`Copied ${label} number: ${phone}`)
    } catch (_) {
      showToast(phone)
    }
  }

  const stats = data.stats || {}

  return (
    <div className="space-y-6 pb-10">
      <Toast message={toastMessage} />

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-[#F5A623]/15 text-[#F5A623] flex items-center justify-center">
              <Truck className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900">Transport Division Control</h1>
              <p className="text-xs text-slate-500">
                Customer Loads, Transporter Verification, Load Matching, Quotations, Payments & Admin Contact Privacy
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search code, route, phone, owner..."
              className="pl-9 pr-4 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#F5A623]/40 w-64"
            />
          </div>
          <button
            onClick={fetchOverview}
            disabled={loading}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#F5A623] text-white text-sm font-semibold hover:bg-[#e0961a] transition-colors disabled:opacity-60"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-6 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-slate-200">
          <p className="text-xs font-semibold text-slate-500 uppercase">Customer Loads</p>
          <p className="text-2xl font-bold text-slate-900 mt-1">{stats.totalLoads || 0}</p>
          <p className="text-xs text-amber-600 font-medium mt-1">{stats.openLoads || 0} open / active</p>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200">
          <p className="text-xs font-semibold text-slate-500 uppercase">Return Vehicles</p>
          <p className="text-2xl font-bold text-slate-900 mt-1">{data.availabilities?.length || 0}</p>
          <p className="text-xs text-blue-600 font-medium mt-1">{stats.returnLoads || 0} return trips</p>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200">
          <p className="text-xs font-semibold text-slate-500 uppercase">Pending Verify</p>
          <p className="text-2xl font-bold text-slate-900 mt-1">{stats.pendingVehicleVerifications || 0}</p>
          <p className="text-xs text-orange-600 font-medium mt-1">Need admin check</p>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200">
          <p className="text-xs font-semibold text-slate-500 uppercase">Quotations</p>
          <p className="text-2xl font-bold text-slate-900 mt-1">{stats.totalQuotations || 0}</p>
          <p className="text-xs text-indigo-600 font-medium mt-1">Owner bids</p>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200">
          <p className="text-xs font-semibold text-slate-500 uppercase">Bookings</p>
          <p className="text-2xl font-bold text-slate-900 mt-1">{stats.totalBookings || 0}</p>
          <p className="text-xs text-emerald-600 font-medium mt-1">Confirmed jobs</p>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200">
          <p className="text-xs font-semibold text-slate-500 uppercase">Collected</p>
          <p className="text-2xl font-bold text-emerald-700 mt-1">₹{Number(stats.collectedPayments || 0).toLocaleString()}</p>
          <p className="text-xs text-slate-500 font-medium mt-1">of ₹{Number(stats.totalRevenue || 0).toLocaleString()}</p>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2 bg-white p-2 rounded-2xl border border-slate-200">
        {TABS.map((tab) => {
          const Icon = tab.icon
          const active = activeTab === tab.id
          const count = tabCounts[tab.id] ?? 0
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                active
                  ? 'bg-[#F5A623] text-white shadow-sm'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
              <span
                className={`px-2 py-0.5 rounded-full text-xs font-bold ${
                  active
                    ? 'bg-white/25 text-white'
                    : 'bg-slate-100 text-slate-700'
                }`}
              >
                {count}
              </span>
            </button>
          )
        })}
      </div>

      {/* TAB 1: CUSTOMER LOAD MANAGEMENT */}
      {activeTab === 'loads' && (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
            <h2 className="font-bold text-slate-800">Customer Load Requests ({filteredLoads.length})</h2>
            <span className="text-xs text-slate-500">Customer & owner phones are hidden in apps unless Admin enables direct contact</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Load Code & Item</th>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Route & Date</th>
                  <th className="px-4 py-3">Vehicle / Suggested</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Direct Contact</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredLoads.map((load) => (
                  <tr key={load._id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3.5">
                      <div className="font-bold text-slate-900">{load.loadCode}</div>
                      <div className="font-semibold text-slate-800">{load.machineName}</div>
                      <div className="text-xs text-slate-500">
                        {load.category} • {load.weight || 'N/A'} • Qty {load.quantity || '1'}
                        {load.expectedBudget ? ` • Budget ₹${load.expectedBudget}` : ''}
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="font-semibold text-slate-800">{load.customerName || 'Customer'}</div>
                      <div className="text-xs text-slate-600 font-mono">{load.customerPhone || '—'}</div>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-1 font-medium text-slate-800">
                        <MapPin className="w-3.5 h-3.5 text-[#F5A623]" />
                        {load.pickupLocation} → {load.dropLocation}
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5">
                        {load.transportDate} • <span className="font-semibold">{load.tripType}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 space-y-1">
                      <div className="text-xs font-semibold text-slate-700">{load.vehicleType}</div>
                      {load.vehicleType === 'Suggest Me Vehicle' || load.suggestedVehicleType ? (
                        <select
                          value={load.suggestedVehicleType || ''}
                          disabled={savingId === load._id}
                          onChange={(e) =>
                            handleLoadUpdate(load._id, { suggestedVehicleType: e.target.value }, 'Suggested vehicle updated')
                          }
                          className="text-xs border border-amber-300 bg-amber-50 rounded-lg px-2 py-1 font-medium"
                        >
                          <option value="">Suggest Vehicle...</option>
                          {VEHICLE_OPTIONS.filter((v) => v !== 'Suggest Me Vehicle').map((v) => (
                            <option key={v} value={v}>
                              {v}
                            </option>
                          ))}
                        </select>
                      ) : null}
                    </td>
                    <td className="px-4 py-3.5">
                      <select
                        value={load.status}
                        disabled={savingId === load._id}
                        onChange={(e) => handleLoadUpdate(load._id, { status: e.target.value }, `Status -> ${e.target.value}`)}
                        className="text-xs border border-slate-200 rounded-lg px-2.5 py-1.5 font-semibold bg-white"
                      >
                        {LOAD_STATUS_OPTIONS.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-3.5">
                      <button
                        disabled={savingId === load._id}
                        onClick={() =>
                          handleLoadUpdate(
                            load._id,
                            { adminContactAllowed: !load.adminContactAllowed },
                            !load.adminContactAllowed ? 'Direct contact enabled' : 'Direct contact hidden via Admin'
                          )
                        }
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                          load.adminContactAllowed
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : 'bg-slate-100 text-slate-600 border-slate-200 hover:bg-amber-50 hover:text-amber-700'
                        }`}
                      >
                        {load.adminContactAllowed ? 'Visible to Parties' : 'Hidden (Admin Only)'}
                      </button>
                    </td>
                  </tr>
                ))}
                {filteredLoads.length === 0 && (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-slate-400">
                      No customer load requests found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: TRANSPORTER & VEHICLE VERIFICATION */}
      {activeTab === 'vehicles' && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
              <h2 className="font-bold text-slate-800">
                Owner Empty Vehicle & Return Load Availability ({filteredVehicles.length})
              </h2>
              <span className="text-xs text-slate-500">Verify transporters before matching loads</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Code & Vehicle</th>
                    <th className="px-4 py-3">Transporter / Owner</th>
                    <th className="px-4 py-3">Current Location & Return Route</th>
                    <th className="px-4 py-3">Available Date</th>
                    <th className="px-4 py-3">Verification</th>
                    <th className="px-4 py-3">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredVehicles.map((v) => (
                    <tr key={v._id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-slate-900">{v.availabilityCode}</span>
                          {v.isReturnLoad && (
                            <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800">
                              RETURN LOAD
                            </span>
                          )}
                        </div>
                        <div className="font-semibold text-slate-800">{v.vehicleType}</div>
                        <div className="text-xs text-slate-500">
                          {v.vehicleNumber || 'No plate'} • Cap: {v.loadingCapacity || 'Standard'}
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="font-semibold text-slate-800">{v.ownerName || 'Transporter'}</div>
                        <div className="text-xs font-mono text-slate-600">{v.ownerPhone || '—'}</div>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="font-medium text-slate-800">{v.currentLocation}</div>
                        {v.returnDestination ? (
                          <div className="text-xs text-emerald-700 font-semibold mt-0.5">
                            Return To → {v.returnDestination}
                          </div>
                        ) : (
                          <div className="text-xs text-slate-400">Any destination</div>
                        )}
                      </td>
                      <td className="px-4 py-3.5 text-slate-700 font-medium">{v.availableDate}</td>
                      <td className="px-4 py-3.5">
                        <StatusPill value={v.verificationStatus} />
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-2">
                          <button
                            disabled={savingId === v._id || v.verificationStatus === 'Verified'}
                            onClick={() => handleVerifyVehicle(v._id, 'Verified')}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 disabled:opacity-50"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Verify
                          </button>
                          <button
                            disabled={savingId === v._id || v.verificationStatus === 'Rejected'}
                            onClick={() => handleVerifyVehicle(v._id, 'Rejected')}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-red-50 text-red-700 border border-red-200 text-xs font-semibold hover:bg-red-100 disabled:opacity-50"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                            Reject
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {filteredVehicles.length === 0 && (
                    <tr>
                      <td colSpan={6} className="py-10 text-center text-slate-400">
                        No transporter vehicle availability posts yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Registered Fleet Listings */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
            <h3 className="font-bold text-slate-800 mb-3">
              Registered Transport Fleet Listings ({data.transportListings?.length || 0})
            </h3>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {(data.transportListings || []).map((l) => (
                <div key={l._id} className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/50">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-slate-900 text-sm truncate">{l.title}</span>
                    <StatusPill value={l.approvalStatus || 'Pending'} />
                  </div>
                  <div className="text-xs text-slate-600 mt-1">
                    Owner: {l.seller?.name || 'Owner'} ({l.seller?.phone || '—'})
                  </div>
                  <div className="text-xs text-slate-500 mt-0.5">
                    {l.location?.city || l.location?.address || 'India'} • RC: {l.rcNumber || 'N/A'}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: LOAD AND VEHICLE MATCHING */}
      {activeTab === 'matching' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-6">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Manual Load & Vehicle Matching</h2>
            <p className="text-sm text-slate-500">
              Pair a Customer Load with a Transporter Vehicle or Return Load. The transporter automatically receives an in-app + push notification to submit a quotation.
            </p>
          </div>

          <form onSubmit={handleMatchSubmit} className="grid md:grid-cols-2 gap-5">
            <div className="space-y-2">
              <label className="block text-xs font-bold uppercase text-slate-600">
                1. Select Customer Load
              </label>
              <select
                value={selectedLoadId}
                onChange={(e) => setSelectedLoadId(e.target.value)}
                className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm bg-white focus:ring-2 focus:ring-[#F5A623]/40"
              >
                <option value="">-- Choose Customer Load --</option>
                {data.loads
                  .filter((l) => !['Completed', 'Cancelled'].includes(l.status))
                  .map((l) => (
                    <option key={l._id} value={l._id}>
                      [{l.loadCode}] {l.machineName} ({l.pickupLocation} → {l.dropLocation}) • {l.suggestedVehicleType || l.vehicleType} [{l.status}]
                    </option>
                  ))}
              </select>
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-bold uppercase text-slate-600">
                2. Select Transporter Vehicle / Return Load
              </label>
              <select
                value={selectedVehicleId}
                onChange={(e) => setSelectedVehicleId(e.target.value)}
                className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm bg-white focus:ring-2 focus:ring-[#F5A623]/40"
              >
                <option value="">-- Choose Available Vehicle --</option>
                {data.availabilities.map((v) => (
                  <option key={v._id} value={v._id}>
                    [{v.availabilityCode}] {v.vehicleType} ({v.ownerName}) • At {v.currentLocation}
                    {v.returnDestination ? ` → ${v.returnDestination}` : ''} [{v.verificationStatus}]
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2 flex justify-end">
              <button
                type="submit"
                disabled={isMatching}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#F5A623] text-white font-bold text-sm hover:bg-[#e0961a] disabled:opacity-60"
              >
                <Link2 className="w-4 h-4" />
                {isMatching ? 'Matching & Notifying...' : 'Match Load & Notify Transporter'}
              </button>
            </div>
          </form>

          {/* Active & Matched Loads Table */}
          <div className="border-t border-slate-100 pt-5">
            <h3 className="font-bold text-slate-800 mb-3">
              Loads Available for Matching ({data.loads.filter((l) => !['Completed', 'Cancelled'].includes(l.status)).length})
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Load Code & Machine</th>
                    <th className="px-4 py-3">Route & Date</th>
                    <th className="px-4 py-3">Vehicle Required</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Quick Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {data.loads
                    .filter((l) => !['Completed', 'Cancelled'].includes(l.status))
                    .map((l) => (
                      <tr key={`match-row-${l._id}`} className="hover:bg-slate-50/70">
                        <td className="px-4 py-3">
                          <div className="font-bold text-slate-900">{l.loadCode}</div>
                          <div className="text-xs font-semibold text-slate-700">{l.machineName}</div>
                        </td>
                        <td className="px-4 py-3 text-xs text-slate-600">
                          <div>{l.pickupLocation} → {l.dropLocation}</div>
                          <div className="text-slate-400">{l.transportDate} • {l.tripType}</div>
                        </td>
                        <td className="px-4 py-3 text-xs font-semibold text-slate-700">
                          {l.suggestedVehicleType || l.vehicleType}
                        </td>
                        <td className="px-4 py-3">
                          <StatusPill value={l.status} />
                        </td>
                        <td className="px-4 py-3">
                          <button
                            type="button"
                            onClick={() => setSelectedLoadId(l._id)}
                            className="px-3 py-1.5 rounded-lg bg-[#F5A623]/15 text-[#b87408] hover:bg-[#F5A623] hover:text-white text-xs font-bold"
                          >
                            {selectedLoadId === l._id ? 'Selected ✓' : 'Select Load'}
                          </button>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: QUOTATION MANAGEMENT */}
      {activeTab === 'quotations' && (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
          <div className="px-5 py-4 border-b border-slate-100">
            <h2 className="font-bold text-slate-800">Transporter Quotations ({filteredQuotations.length})</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Quote & Load</th>
                  <th className="px-4 py-3">Transporter</th>
                  <th className="px-4 py-3">Vehicle & Delivery</th>
                  <th className="px-4 py-3">Quoted Price</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredQuotations.map((q) => (
                  <tr key={q._id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3.5">
                      <div className="font-bold text-slate-900">{q.quoteCode}</div>
                      <div className="text-xs font-semibold text-slate-700">
                        Load: {q.loadId?.loadCode || 'N/A'} — {q.loadId?.machineName || 'Load'}
                      </div>
                      <div className="text-xs text-slate-500">
                        {q.loadId?.pickupLocation || ''} → {q.loadId?.dropLocation || ''}
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="font-semibold text-slate-800">{q.ownerName}</div>
                      <div className="text-xs font-mono text-slate-600">{q.ownerPhone}</div>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="font-medium text-slate-800">{q.vehicleType}</div>
                      <div className="text-xs text-slate-500">{q.vehicleNumber || ''} • {q.estimatedDelivery || 'ETA TBD'}</div>
                    </td>
                    <td className="px-4 py-3.5 font-bold text-[#e0961a]">
                      ₹{Number(q.quotedPrice || 0).toLocaleString()}
                    </td>
                    <td className="px-4 py-3.5">
                      <select
                        value={q.status}
                        disabled={savingId === q._id}
                        onChange={(e) => handleQuotationStatus(q._id, e.target.value)}
                        className="text-xs border border-slate-200 rounded-lg px-2.5 py-1.5 font-semibold bg-white"
                      >
                        {QUOTE_STATUS_OPTIONS.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
                {filteredQuotations.length === 0 && (
                  <tr>
                    <td colSpan={5} className="py-10 text-center text-slate-400">
                      No quotations submitted yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 5: BOOKING MANAGEMENT & PAYMENT RECORDS */}
      {activeTab === 'bookings' && (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
          <div className="px-5 py-4 border-b border-slate-100">
            <h2 className="font-bold text-slate-800">Bookings & Payment Records ({filteredBookings.length})</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Booking & Route</th>
                  <th className="px-4 py-3">Customer & Owner</th>
                  <th className="px-4 py-3">Booking Status</th>
                  <th className="px-4 py-3">Payment Record</th>
                  <th className="px-4 py-3">Manage</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredBookings.map((b) => (
                  <tr key={b._id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3.5">
                      <div className="font-bold text-slate-900">{b.bookingCode}</div>
                      <div className="font-semibold text-slate-800">{b.machineName} ({b.vehicleType})</div>
                      <div className="text-xs text-slate-500">{b.pickupLocation} → {b.dropLocation} • {b.transportDate}</div>
                    </td>
                    <td className="px-4 py-3.5 text-xs space-y-1">
                      <div>
                        <span className="font-semibold text-slate-700">Customer:</span> {b.customerName} ({b.customerPhone})
                      </div>
                      <div>
                        <span className="font-semibold text-slate-700">Owner:</span> {b.ownerName} ({b.ownerPhone})
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusPill value={b.bookingStatus} />
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-2">
                        <StatusPill value={b.paymentStatus} />
                        <span className="font-bold text-slate-800">
                          ₹{Number(b.paidAmount || 0).toLocaleString()} / ₹{Number(b.agreedAmount || 0).toLocaleString()}
                        </span>
                      </div>
                      {b.paymentMode && (
                        <div className="text-xs text-slate-500 mt-0.5">
                          {b.paymentMode} {b.paymentReference ? `• Ref: ${b.paymentReference}` : ''}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3.5">
                      <button
                        onClick={() => openBookingEditor(b)}
                        className="px-3 py-1.5 rounded-lg bg-[#F5A623]/15 text-[#b87408] hover:bg-[#F5A623] hover:text-white text-xs font-bold transition-colors"
                      >
                        Update Status / Payment
                      </button>
                    </td>
                  </tr>
                ))}
                {filteredBookings.length === 0 && (
                  <tr>
                    <td colSpan={5} className="py-10 text-center text-slate-400">
                      No bookings found yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 6: CUSTOMER & OWNER CONTACT MANAGEMENT */}
      {activeTab === 'contacts' && (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
          <div className="px-5 py-4 border-b border-slate-100 bg-amber-50/50">
            <h2 className="font-bold text-slate-800">Customer & Owner Contact Management (Admin Mediation)</h2>
            <p className="text-xs text-slate-600 mt-0.5">
              By default, Customer and Owner mobile numbers are hidden from each other inside the app. Use this desk to coordinate calls or grant direct contact access per Load / Booking.
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Type & Code</th>
                  <th className="px-4 py-3">Customer Phone</th>
                  <th className="px-4 py-3">Owner / Transporter Phone</th>
                  <th className="px-4 py-3">Route & Machine</th>
                  <th className="px-4 py-3">In-App Privacy Control</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredBookings.map((b) => (
                  <tr key={`contact-booking-${b._id}`} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3.5">
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">BOOKING</span>
                      <div className="font-bold text-slate-900 mt-1">{b.bookingCode}</div>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="font-semibold text-slate-800">{b.customerName}</div>
                      <button
                        onClick={() => copyPhone(b.customerPhone, 'Customer')}
                        className="inline-flex items-center gap-1 text-xs font-mono text-blue-600 hover:underline"
                      >
                        {b.customerPhone} <Copy className="w-3 h-3" />
                      </button>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="font-semibold text-slate-800">{b.ownerName}</div>
                      <button
                        onClick={() => copyPhone(b.ownerPhone, 'Owner')}
                        className="inline-flex items-center gap-1 text-xs font-mono text-blue-600 hover:underline"
                      >
                        {b.ownerPhone} <Copy className="w-3 h-3" />
                      </button>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-600">
                      <div className="font-semibold text-slate-800">{b.machineName}</div>
                      <div>{b.pickupLocation} → {b.dropLocation}</div>
                    </td>
                    <td className="px-4 py-3.5">
                      <button
                        disabled={savingId === b._id}
                        onClick={async () => {
                          try {
                            setSavingId(b._id)
                            await transportService.updateBooking(b._id, {
                              adminContactAllowed: !b.adminContactAllowed,
                            })
                            showToast(!b.adminContactAllowed ? 'Direct contact shared with both parties' : 'Contact masked back to Admin Only')
                            await fetchOverview()
                          } finally {
                            setSavingId('')
                          }
                        }}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border ${
                          b.adminContactAllowed
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : 'bg-amber-50 text-amber-800 border-amber-200'
                        }`}
                      >
                        {b.adminContactAllowed ? <ShieldCheck className="w-3.5 h-3.5" /> : <ShieldAlert className="w-3.5 h-3.5" />}
                        {b.adminContactAllowed ? 'Direct Contact Allowed' : 'Allow Direct Contact'}
                      </button>
                    </td>
                  </tr>
                ))}
                {filteredLoads.map((l) => (
                  <tr key={`contact-load-${l._id}`} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3.5">
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-blue-100 text-blue-800">LOAD</span>
                      <div className="font-bold text-slate-900 mt-1">{l.loadCode}</div>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="font-semibold text-slate-800">{l.customerName}</div>
                      <button
                        onClick={() => copyPhone(l.customerPhone, 'Customer')}
                        className="inline-flex items-center gap-1 text-xs font-mono text-blue-600 hover:underline"
                      >
                        {l.customerPhone} <Copy className="w-3 h-3" />
                      </button>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-400">Assigned on quotation / match</td>
                    <td className="px-4 py-3.5 text-xs text-slate-600">
                      <div className="font-semibold text-slate-800">{l.machineName}</div>
                      <div>{l.pickupLocation} → {l.dropLocation}</div>
                    </td>
                    <td className="px-4 py-3.5">
                      <button
                        disabled={savingId === l._id}
                        onClick={() =>
                          handleLoadUpdate(
                            l._id,
                            { adminContactAllowed: !l.adminContactAllowed },
                            !l.adminContactAllowed ? 'Direct contact allowed on load' : 'Load contact masked via Admin'
                          )
                        }
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border ${
                          l.adminContactAllowed
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : 'bg-amber-50 text-amber-800 border-amber-200'
                        }`}
                      >
                        {l.adminContactAllowed ? <ShieldCheck className="w-3.5 h-3.5" /> : <ShieldAlert className="w-3.5 h-3.5" />}
                        {l.adminContactAllowed ? 'Direct Contact Allowed' : 'Allow Direct Contact'}
                      </button>
                    </td>
                  </tr>
                ))}
                {filteredVehicles.map((v) => (
                  <tr key={`contact-veh-${v._id}`} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3.5">
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-amber-100 text-amber-800">TRANSPORTER</span>
                      <div className="font-bold text-slate-900 mt-1">{v.availabilityCode}</div>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-400">Available for matched loads</td>
                    <td className="px-4 py-3.5">
                      <div className="font-semibold text-slate-800">{v.ownerName || 'Transporter'}</div>
                      <button
                        onClick={() => copyPhone(v.ownerPhone, 'Transporter')}
                        className="inline-flex items-center gap-1 text-xs font-mono text-blue-600 hover:underline"
                      >
                        {v.ownerPhone} <Copy className="w-3 h-3" />
                      </button>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-600">
                      <div className="font-semibold text-slate-800">{v.vehicleType} ({v.vehicleNumber || 'Fleet'})</div>
                      <div>{v.currentLocation}{v.returnDestination ? ` → ${v.returnDestination}` : ''}</div>
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusPill value={v.verificationStatus} />
                    </td>
                  </tr>
                ))}
                {filteredQuotations.map((q) => (
                  <tr key={`contact-quote-${q._id}`} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3.5">
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-indigo-100 text-indigo-800">QUOTE</span>
                      <div className="font-bold text-slate-900 mt-1">{q.quoteCode}</div>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="font-semibold text-slate-800">{q.loadId?.customerName || 'Customer'}</div>
                      {q.loadId?.customerPhone && (
                        <button
                          onClick={() => copyPhone(q.loadId.customerPhone, 'Customer')}
                          className="inline-flex items-center gap-1 text-xs font-mono text-blue-600 hover:underline"
                        >
                          {q.loadId.customerPhone} <Copy className="w-3 h-3" />
                        </button>
                      )}
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="font-semibold text-slate-800">{q.ownerName}</div>
                      <button
                        onClick={() => copyPhone(q.ownerPhone, 'Owner')}
                        className="inline-flex items-center gap-1 text-xs font-mono text-blue-600 hover:underline"
                      >
                        {q.ownerPhone} <Copy className="w-3 h-3" />
                      </button>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-600">
                      <div className="font-semibold text-slate-800">{q.loadId?.machineName || q.vehicleType} • ₹{q.quotedPrice}</div>
                      <div>{q.loadId?.pickupLocation || ''} → {q.loadId?.dropLocation || ''}</div>
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusPill value={q.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Booking & Payment Edit Modal */}
      {editingBooking && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveBooking}
            className="bg-white w-full max-w-lg rounded-2xl border border-slate-200 shadow-2xl p-6 space-y-4"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  Booking {editingBooking.bookingCode}
                </h3>
                <p className="text-xs text-slate-500">
                  {editingBooking.machineName} • {editingBooking.pickupLocation} → {editingBooking.dropLocation}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditingBooking(null)}
                className="text-slate-400 hover:text-slate-700 font-bold text-lg px-2"
              >
                ×
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Booking Status</label>
                <select
                  value={bookingForm.bookingStatus}
                  onChange={(e) => setBookingForm((p) => ({ ...p, bookingStatus: e.target.value }))}
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm"
                >
                  {BOOKING_STATUS_OPTIONS.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Payment Status</label>
                <select
                  value={bookingForm.paymentStatus}
                  onChange={(e) => setBookingForm((p) => ({ ...p, paymentStatus: e.target.value }))}
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm"
                >
                  {PAYMENT_STATUS_OPTIONS.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Agreed Amount (₹)</label>
                <input
                  type="number"
                  value={bookingForm.agreedAmount}
                  onChange={(e) => setBookingForm((p) => ({ ...p, agreedAmount: e.target.value }))}
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Paid Amount (₹)</label>
                <input
                  type="number"
                  value={bookingForm.paidAmount}
                  onChange={(e) => setBookingForm((p) => ({ ...p, paidAmount: e.target.value }))}
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Payment Mode</label>
                <input
                  type="text"
                  placeholder="UPI / Bank Transfer / Cash"
                  value={bookingForm.paymentMode}
                  onChange={(e) => setBookingForm((p) => ({ ...p, paymentMode: e.target.value }))}
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Transaction / UTR Ref</label>
                <input
                  type="text"
                  placeholder="UTR / Reference ID"
                  value={bookingForm.paymentReference}
                  onChange={(e) => setBookingForm((p) => ({ ...p, paymentReference: e.target.value }))}
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Payment / Admin Notes</label>
              <textarea
                rows={2}
                value={bookingForm.paymentNotes}
                onChange={(e) => setBookingForm((p) => ({ ...p, paymentNotes: e.target.value }))}
                className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm"
              />
            </div>

            <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={bookingForm.adminContactAllowed}
                onChange={(e) => setBookingForm((p) => ({ ...p, adminContactAllowed: e.target.checked }))}
                className="rounded text-[#F5A623]"
              />
              Share Customer & Owner phone numbers directly in app
            </label>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingBooking(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={savingId === editingBooking._id}
                className="px-5 py-2 rounded-xl bg-[#F5A623] text-white text-sm font-bold hover:bg-[#e0961a]"
              >
                Save Changes
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}
