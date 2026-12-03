import React, { useState, useEffect, useCallback, useMemo } from 'react'
import {
  Layers,
  ShieldCheck,
  ShieldAlert,
  Package,
  Link2,
  Receipt,
  CreditCard,
  Truck,
  Phone,
  RefreshCw,
  Search,
  CheckCircle2,
  XCircle,
  Copy,
  MapPin,
  Building2,
} from 'lucide-react'
import { Toast } from '../../components/common/Toast'
import { materialService } from '../../services/materialService'

const REQ_STATUS_OPTIONS = ['Open', 'Matched', 'Quoted', 'Ordered', 'Dispatched', 'Delivered', 'Cancelled']
const QUOTE_STATUS_OPTIONS = ['Pending', 'Forwarded', 'Accepted', 'Rejected']
const ORDER_STATUS_OPTIONS = ['Confirmed', 'Preparing', 'Dispatched', 'Delivered', 'Cancelled']
const PAYMENT_STATUS_OPTIONS = ['Pending', 'Partial', 'Paid', 'Settled']
const TRANSPORT_STATUS_OPTIONS = ['Not Needed', 'Pending Assignment', 'Vehicle Assigned', 'In Transit', 'Delivered']

const TABS = [
  { id: 'verification', label: 'Supplier Verification', icon: Building2 },
  { id: 'materials', label: 'Material & Stock', icon: Layers },
  { id: 'requirements', label: 'Customer Requirements', icon: Package },
  { id: 'matching', label: 'Location Matching', icon: Link2 },
  { id: 'quotations', label: 'Quotations', icon: Receipt },
  { id: 'orders', label: 'Orders & Payments', icon: CreditCard },
  { id: 'transport', label: 'Transport & Contacts', icon: Truck },
]

function StatusPill({ value }) {
  const v = String(value || '')
  const map = {
    Open: 'bg-amber-50 text-amber-700 border-amber-200',
    Pending: 'bg-amber-50 text-amber-700 border-amber-200',
    'Pending Assignment': 'bg-amber-50 text-amber-700 border-amber-200',
    Matched: 'bg-blue-50 text-blue-700 border-blue-200',
    Quoted: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    Forwarded: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    Ordered: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    Confirmed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    Verified: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    Active: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    Accepted: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    Paid: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    Settled: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    Delivered: 'bg-slate-100 text-slate-700 border-slate-200',
    Rejected: 'bg-red-50 text-red-700 border-red-200',
    Cancelled: 'bg-red-50 text-red-700 border-red-200',
    'Out of Stock': 'bg-red-50 text-red-700 border-red-200',
    Partial: 'bg-orange-50 text-orange-700 border-orange-200',
    Preparing: 'bg-sky-50 text-sky-700 border-sky-200',
    Dispatched: 'bg-sky-50 text-sky-700 border-sky-200',
    'Vehicle Assigned': 'bg-sky-50 text-sky-700 border-sky-200',
    'In Transit': 'bg-sky-50 text-sky-700 border-sky-200',
  }
  const cls = map[v] || 'bg-slate-100 text-slate-700 border-slate-200'
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${cls}`}>
      {v || 'Unknown'}
    </span>
  )
}

export default function ManageMaterialPage() {
  const [activeTab, setActiveTab] = useState('verification')
  const [loading, setLoading] = useState(true)
  const [savingId, setSavingId] = useState('')
  const [toastMessage, setToastMessage] = useState('')
  const [searchTerm, setSearchTerm] = useState('')

  const [data, setData] = useState({
    suppliers: [],
    legacyMaterialListings: [],
    requirements: [],
    quotations: [],
    orders: [],
    stats: {},
  })

  const [selectedReqId, setSelectedReqId] = useState('')
  const [selectedSupplierId, setSelectedSupplierId] = useState('')
  const [isMatching, setIsMatching] = useState(false)

  // Order / Payment / Transport editor modal
  const [editingOrder, setEditingOrder] = useState(null)
  const [orderForm, setOrderForm] = useState({
    orderStatus: 'Confirmed',
    paymentStatus: 'Pending',
    agreedAmount: '',
    paidAmount: '',
    paymentMode: '',
    paymentReference: '',
    paymentNotes: '',
    transportStatus: 'Pending Assignment',
    assignedVehicle: '',
    driverDetails: '',
    transitMixerAssigned: false,
    pumpAssigned: false,
    adminContactAllowed: false,
  })

  // Material stock & rate editor modal
  const [editingStock, setEditingStock] = useState(null)
  const [stockForm, setStockForm] = useState({
    ratePerUnit: '',
    stockQuantity: '',
    inStock: true,
    deliveryRadiusKm: 50,
    dailyCapacity: '',
    status: 'Active',
  })

  const showToast = (msg) => {
    setToastMessage(msg)
    setTimeout(() => setToastMessage(''), 3200)
  }

  const fetchOverview = useCallback(async () => {
    try {
      setLoading(true)
      const res = await materialService.getOverview()
      setData(res)
    } catch (err) {
      showToast(err?.response?.data?.message || 'Failed to load material division data')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchOverview()
  }, [fetchOverview])

  const term = searchTerm.trim().toLowerCase()

  const filteredSuppliers = useMemo(() => {
    if (!term) return data.suppliers
    return data.suppliers.filter((s) =>
      [s.supplierCode, s.ownerName, s.ownerPhone, s.businessName, s.materialCategory, s.materialName, s.plantLocation, s.city, s.verificationStatus]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(term))
    )
  }, [data.suppliers, term])

  const filteredRequirements = useMemo(() => {
    if (!term) return data.requirements
    return data.requirements.filter((r) =>
      [r.reqCode, r.customerName, r.customerPhone, r.materialCategory, r.grade, r.brand, r.deliveryLocation, r.city, r.status]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(term))
    )
  }, [data.requirements, term])

  const filteredQuotations = useMemo(() => {
    if (!term) return data.quotations
    return data.quotations.filter((q) =>
      [q.quoteCode, q.supplierName, q.supplierPhone, q.businessName, q.status, q.requirementId?.reqCode, q.requirementId?.materialCategory]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(term))
    )
  }, [data.quotations, term])

  const filteredOrders = useMemo(() => {
    if (!term) return data.orders
    return data.orders.filter((o) =>
      [o.orderCode, o.customerName, o.customerPhone, o.supplierName, o.supplierPhone, o.materialCategory, o.deliveryLocation, o.orderStatus, o.paymentStatus, o.transportStatus]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(term))
    )
  }, [data.orders, term])

  const tabCounts = useMemo(
    () => ({
      verification: filteredSuppliers.length,
      materials: filteredSuppliers.length + (data.legacyMaterialListings?.length || 0),
      requirements: filteredRequirements.length,
      matching: data.requirements.filter((r) => !['Delivered', 'Cancelled'].includes(r.status)).length,
      quotations: filteredQuotations.length,
      orders: filteredOrders.length,
      transport: filteredOrders.length + filteredRequirements.length + filteredSuppliers.length,
    }),
    [filteredSuppliers, data.legacyMaterialListings, filteredRequirements, data.requirements, filteredQuotations, filteredOrders]
  )

  const handleVerifySupplier = async (id, verificationStatus) => {
    try {
      setSavingId(id)
      await materialService.updateSupplier(id, { verificationStatus })
      showToast(`Supplier marked as ${verificationStatus}`)
      await fetchOverview()
    } catch (err) {
      showToast(err?.response?.data?.message || 'Verification update failed')
    } finally {
      setSavingId('')
    }
  }

  const handleRequirementUpdate = async (id, payload, msg = 'Requirement updated') => {
    try {
      setSavingId(id)
      await materialService.updateRequirement(id, payload)
      showToast(msg)
      await fetchOverview()
    } catch (err) {
      showToast(err?.response?.data?.message || 'Could not update requirement')
    } finally {
      setSavingId('')
    }
  }

  const handleMatchSubmit = async (e) => {
    e.preventDefault()
    if (!selectedReqId || !selectedSupplierId) {
      showToast('Select both a customer requirement and a verified supplier')
      return
    }
    try {
      setIsMatching(true)
      await materialService.matchRequirementAndSupplier(selectedReqId, selectedSupplierId)
      showToast('Supplier matched & both parties notified!')
      setSelectedReqId('')
      setSelectedSupplierId('')
      await fetchOverview()
    } catch (err) {
      showToast(err?.response?.data?.message || 'Matching failed')
    } finally {
      setIsMatching(false)
    }
  }

  const handleQuotationStatus = async (quoteId, status) => {
    try {
      setSavingId(quoteId)
      await materialService.updateQuotation(quoteId, { status })
      showToast(`Quotation marked as ${status}`)
      await fetchOverview()
    } catch (err) {
      showToast(err?.response?.data?.message || 'Could not update quotation')
    } finally {
      setSavingId('')
    }
  }

  const openStockEditor = (s) => {
    setEditingStock(s)
    setStockForm({
      ratePerUnit: s.ratePerUnit ?? 0,
      stockQuantity: s.stockQuantity ?? 0,
      inStock: s.inStock !== false,
      deliveryRadiusKm: s.deliveryRadiusKm ?? 50,
      dailyCapacity: s.dailyCapacity || '',
      status: s.status || 'Active',
    })
  }

  const handleSaveStock = async (e) => {
    e.preventDefault()
    if (!editingStock) return
    try {
      setSavingId(editingStock._id)
      await materialService.updateSupplier(editingStock._id, {
        ratePerUnit: Number(stockForm.ratePerUnit) || 0,
        stockQuantity: Number(stockForm.stockQuantity) || 0,
        inStock: Boolean(stockForm.inStock),
        deliveryRadiusKm: Number(stockForm.deliveryRadiusKm) || 50,
        dailyCapacity: stockForm.dailyCapacity,
        status: stockForm.status,
      })
      showToast('Material stock & rate updated')
      setEditingStock(null)
      await fetchOverview()
    } catch (err) {
      showToast(err?.response?.data?.message || 'Failed to save material update')
    } finally {
      setSavingId('')
    }
  }

  const openOrderEditor = (o) => {
    setEditingOrder(o)
    setOrderForm({
      orderStatus: o.orderStatus || 'Confirmed',
      paymentStatus: o.paymentStatus || 'Pending',
      agreedAmount: o.agreedAmount ?? '',
      paidAmount: o.paidAmount ?? 0,
      paymentMode: o.paymentMode || '',
      paymentReference: o.paymentReference || '',
      paymentNotes: o.paymentNotes || '',
      transportStatus: o.transportStatus || 'Pending Assignment',
      assignedVehicle: o.assignedVehicle || '',
      driverDetails: o.driverDetails || '',
      transitMixerAssigned: Boolean(o.transitMixerAssigned),
      pumpAssigned: Boolean(o.pumpAssigned),
      adminContactAllowed: Boolean(o.adminContactAllowed),
    })
  }

  const handleSaveOrder = async (e) => {
    e.preventDefault()
    if (!editingOrder) return
    try {
      setSavingId(editingOrder._id)
      await materialService.updateOrder(editingOrder._id, {
        ...orderForm,
        agreedAmount: Number(orderForm.agreedAmount) || 0,
        paidAmount: Number(orderForm.paidAmount) || 0,
      })
      showToast('Order, transport & payment record updated')
      setEditingOrder(null)
      await fetchOverview()
    } catch (err) {
      showToast(err?.response?.data?.message || 'Failed to update order')
    } finally {
      setSavingId('')
    }
  }

  const copyPhone = async (phone, label) => {
    if (!phone) return
    try {
      await navigator.clipboard.writeText(phone)
      showToast(`Copied ${label}: ${phone}`)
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
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-xl bg-[#F5A623]/15 text-[#F5A623] flex items-center justify-center">
            <Layers className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900">Construction Material Division</h1>
            <p className="text-xs text-slate-500">
              Supplier Verification, Material Stock, RMC Concrete Demands, Location Matching, Payments & Transport Coordination
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search code, category, site, phone..."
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
          <p className="text-xs font-semibold text-slate-500 uppercase">Suppliers</p>
          <p className="text-2xl font-bold text-slate-900 mt-1">{stats.totalSuppliers || 0}</p>
          <p className="text-xs text-orange-600 font-medium mt-1">{stats.pendingSupplierVerifications || 0} pending verify</p>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200">
          <p className="text-xs font-semibold text-slate-500 uppercase">Requirements</p>
          <p className="text-2xl font-bold text-slate-900 mt-1">{stats.totalRequirements || 0}</p>
          <p className="text-xs text-amber-600 font-medium mt-1">{stats.openRequirements || 0} open / active</p>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200">
          <p className="text-xs font-semibold text-slate-500 uppercase">Quotations</p>
          <p className="text-2xl font-bold text-slate-900 mt-1">{stats.totalQuotations || 0}</p>
          <p className="text-xs text-indigo-600 font-medium mt-1">Supplier quotes</p>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200">
          <p className="text-xs font-semibold text-slate-500 uppercase">Orders</p>
          <p className="text-2xl font-bold text-slate-900 mt-1">{stats.totalOrders || 0}</p>
          <p className="text-xs text-emerald-600 font-medium mt-1">Confirmed orders</p>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200">
          <p className="text-xs font-semibold text-slate-500 uppercase">Transport Pending</p>
          <p className="text-2xl font-bold text-slate-900 mt-1">{stats.pendingTransportCoordination || 0}</p>
          <p className="text-xs text-sky-600 font-medium mt-1">Need dispatch</p>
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
              className={`inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                active
                  ? 'bg-[#F5A623] text-white shadow-sm'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
              <span
                className={`px-2 py-0.5 rounded-full text-xs font-bold ${
                  active ? 'bg-white/25 text-white' : 'bg-slate-100 text-slate-700'
                }`}
              >
                {count}
              </span>
            </button>
          )
        })}
      </div>

      {/* TAB 1: SUPPLIER VERIFICATION */}
      {activeTab === 'verification' && (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
          <div className="px-5 py-4 border-b border-slate-100">
            <h2 className="font-bold text-slate-800">Supplier & Plant / Shop Verification ({filteredSuppliers.length})</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Code & Material</th>
                  <th className="px-4 py-3">Supplier / Plant</th>
                  <th className="px-4 py-3">Location & Radius</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Verification Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredSuppliers.map((s) => (
                  <tr key={s._id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3.5">
                      <div className="font-bold text-slate-900">{s.supplierCode}</div>
                      <div className="font-semibold text-slate-800">{s.materialCategory}</div>
                      <div className="text-xs text-slate-500">{s.grade || ''} • {s.brand || ''}</div>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="font-semibold text-slate-800">{s.businessName || s.ownerName}</div>
                      <div className="text-xs font-mono text-slate-600">{s.ownerPhone}</div>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-600">
                      <div className="font-medium text-slate-800">{s.plantLocation}</div>
                      <div>Area: {s.deliveryRadiusKm || 50} km • Cap: {s.dailyCapacity || 'Standard'}</div>
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusPill value={s.verificationStatus} />
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-2">
                        <button
                          disabled={savingId === s._id || s.verificationStatus === 'Verified'}
                          onClick={() => handleVerifySupplier(s._id, 'Verified')}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 disabled:opacity-50"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Verify
                        </button>
                        <button
                          disabled={savingId === s._id || s.verificationStatus === 'Rejected'}
                          onClick={() => handleVerifySupplier(s._id, 'Rejected')}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-red-50 text-red-700 border border-red-200 text-xs font-semibold hover:bg-red-100 disabled:opacity-50"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          Reject
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {filteredSuppliers.length === 0 && (
                  <tr>
                    <td colSpan={5} className="py-10 text-center text-slate-400">
                      No material suppliers added yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: MATERIAL & STOCK MANAGEMENT */}
      {activeTab === 'materials' && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
            <div className="px-5 py-4 border-b border-slate-100">
              <h2 className="font-bold text-slate-800">Supplier Materials, Stock & Rates ({filteredSuppliers.length})</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Material & Specs</th>
                    <th className="px-4 py-3">Supplier & Location</th>
                    <th className="px-4 py-3">Rate & Stock</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredSuppliers.map((s) => (
                    <tr key={`mat-${s._id}`} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3.5">
                        <div className="font-bold text-slate-900">{s.materialCategory} — {s.materialName}</div>
                        <div className="text-xs text-slate-500">
                          {s.grade || ''} {s.size ? `• ${s.size}` : ''}
                          {s.materialCategory === 'RMC Concrete' ? ` • Mixer: ${s.hasTransitMixer ? 'Yes' : 'No'} • Pump: ${s.hasConcretePump ? 'Yes' : 'No'}` : ''}
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-slate-600">
                        <div className="font-semibold text-slate-800">{s.businessName || s.ownerName}</div>
                        <div>{s.plantLocation}</div>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="font-bold text-emerald-700">₹{Number(s.ratePerUnit || 0).toLocaleString()} / {s.unit}</div>
                        <div className="text-xs text-slate-500">Stock: {s.stockQuantity} {s.inStock ? '(In Stock)' : '(Out)'}</div>
                      </td>
                      <td className="px-4 py-3.5">
                        <StatusPill value={s.status} />
                      </td>
                      <td className="px-4 py-3.5">
                        <button
                          onClick={() => openStockEditor(s)}
                          className="px-3 py-1.5 rounded-lg bg-[#F5A623]/15 text-[#b87408] hover:bg-[#F5A623] hover:text-white text-xs font-bold"
                        >
                          Edit Rate / Stock
                        </button>
                      </td>
                    </tr>
                  ))}
                  {filteredSuppliers.length === 0 && (
                    <tr>
                      <td colSpan={5} className="py-10 text-center text-slate-400">
                        No material stock entries found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
            <h3 className="font-bold text-slate-800 mb-3">
              Existing Approved Material Listings ({data.legacyMaterialListings?.length || 0})
            </h3>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {(data.legacyMaterialListings || []).map((l) => (
                <div key={l._id} className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/50">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-slate-900 text-sm truncate">{l.title}</span>
                    <StatusPill value={l.approvalStatus || 'Pending'} />
                  </div>
                  <div className="text-xs text-slate-600 mt-1">Owner: {l.ownerName || 'Supplier'} ({l.ownerPhone || '—'})</div>
                  <div className="text-xs text-slate-500 mt-0.5">{l.location?.city || l.location?.address || 'India'}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: CUSTOMER REQUIREMENT MANAGEMENT */}
      {activeTab === 'requirements' && (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
          <div className="px-5 py-4 border-b border-slate-100">
            <h2 className="font-bold text-slate-800">Customer Material Requirements ({filteredRequirements.length})</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Req Code & Material</th>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Site Location & Delivery</th>
                  <th className="px-4 py-3">RMC / Specs</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Contact Privacy</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredRequirements.map((r) => (
                  <tr key={r._id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3.5">
                      <div className="font-bold text-slate-900">{r.reqCode}</div>
                      <div className="font-semibold text-slate-800">{r.materialCategory} • {r.quantity} {r.unit}</div>
                      {r.expectedBudget && <div className="text-xs text-emerald-700 font-semibold">Budget ₹{r.expectedBudget}</div>}
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="font-semibold text-slate-800">{r.customerName}</div>
                      <div className="text-xs font-mono text-slate-600">{r.customerPhone}</div>
                    </td>
                    <td className="px-4 py-3.5 text-xs">
                      {r.pickupPlantLocation && (
                        <div className="text-emerald-700 font-semibold mb-0.5">
                          Plant: {r.pickupPlantLocation}
                          {r.estimatedDistanceKm != null ? ` (~${r.estimatedDistanceKm} km)` : ''}
                        </div>
                      )}
                      <div className="flex items-center gap-1 font-medium text-slate-800">
                        <MapPin className="w-3.5 h-3.5 text-[#F5A623]" />
                        {r.deliveryLocation}
                      </div>
                      <div className="text-slate-500 mt-0.5">{r.requiredDate} • {r.requiredTime} • {r.deliveryMode}</div>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-600">
                      {r.rmcServiceType && <div className="font-semibold text-slate-800">{r.rmcServiceType}</div>}
                      <div>Grade: {r.rmcConcreteGrade || r.grade || 'Standard'}</div>
                      {r.brand && <div>Brand: {r.brand}</div>}
                      {r.materialCategory === 'RMC Concrete' && (
                        <div className="text-amber-700 font-semibold">
                          Mixer: {r.transitMixerRequired ? 'Yes' : 'No'} • Pump: {r.concretePumpRequired ? 'Yes' : 'No'}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3.5">
                      <select
                        value={r.status}
                        disabled={savingId === r._id}
                        onChange={(e) => handleRequirementUpdate(r._id, { status: e.target.value }, `Status -> ${e.target.value}`)}
                        className="text-xs border border-slate-200 rounded-lg px-2.5 py-1.5 font-semibold bg-white"
                      >
                        {REQ_STATUS_OPTIONS.map((st) => (
                          <option key={st} value={st}>{st}</option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-3.5">
                      <button
                        disabled={savingId === r._id}
                        onClick={() => handleRequirementUpdate(r._id, { adminContactAllowed: !r.adminContactAllowed }, 'Contact privacy updated')}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold border ${
                          r.adminContactAllowed
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : 'bg-slate-100 text-slate-600 border-slate-200'
                        }`}
                      >
                        {r.adminContactAllowed ? 'Visible to Parties' : 'Hidden (Admin Only)'}
                      </button>
                    </td>
                  </tr>
                ))}
                {filteredRequirements.length === 0 && (
                  <tr>
                    <td colSpan={6} className="py-10 text-center text-slate-400">
                      No customer material requirements found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 4: LOCATION-BASED SUPPLIER MATCHING */}
      {activeTab === 'matching' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-6">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Location-Based Supplier Matching</h2>
            <p className="text-sm text-slate-500">
              Match a Customer Material Requirement with a nearby Verified Supplier/Plant. Both Customer & Supplier receive instant notifications.
            </p>
          </div>

          <form onSubmit={handleMatchSubmit} className="grid md:grid-cols-2 gap-5">
            <div className="space-y-2">
              <label className="block text-xs font-bold uppercase text-slate-600">1. Select Customer Requirement</label>
              <select
                value={selectedReqId}
                onChange={(e) => setSelectedReqId(e.target.value)}
                className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm bg-white"
              >
                <option value="">-- Choose Customer Requirement --</option>
                {data.requirements
                  .filter((r) => !['Delivered', 'Cancelled'].includes(r.status))
                  .map((r) => (
                    <option key={r._id} value={r._id}>
                      [{r.reqCode}] {r.materialCategory} ({r.quantity} {r.unit}) • {r.deliveryLocation} [{r.status}]
                    </option>
                  ))}
              </select>
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-bold uppercase text-slate-600">2. Select Nearby Supplier / Plant</label>
              <select
                value={selectedSupplierId}
                onChange={(e) => setSelectedSupplierId(e.target.value)}
                className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm bg-white"
              >
                <option value="">-- Choose Supplier Listing --</option>
                {data.suppliers.map((s) => (
                  <option key={s._id} value={s._id}>
                    [{s.supplierCode}] {s.businessName || s.ownerName} • {s.materialCategory} ₹{s.ratePerUnit}/{s.unit} • At {s.plantLocation} ({s.verificationStatus})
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
                {isMatching ? 'Matching & Notifying...' : 'Match Requirement & Notify Supplier'}
              </button>
            </div>
          </form>

          <div className="border-t border-slate-100 pt-4">
            <h3 className="font-bold text-slate-800 mb-3">
              Requirements Ready for Matching ({data.requirements.filter((r) => !['Delivered', 'Cancelled'].includes(r.status)).length})
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Code & Material</th>
                    <th className="px-4 py-3">Site & Date</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {data.requirements
                    .filter((r) => !['Delivered', 'Cancelled'].includes(r.status))
                    .map((r) => (
                      <tr key={`mr-${r._id}`}>
                        <td className="px-4 py-3">
                          <div className="font-bold text-slate-900">{r.reqCode}</div>
                          <div className="text-xs text-slate-700">{r.materialCategory} • {r.quantity} {r.unit}</div>
                        </td>
                        <td className="px-4 py-3 text-xs text-slate-600">{r.deliveryLocation} • {r.requiredDate}</td>
                        <td className="px-4 py-3"><StatusPill value={r.status} /></td>
                        <td className="px-4 py-3">
                          <button
                            type="button"
                            onClick={() => setSelectedReqId(r._id)}
                            className="px-3 py-1.5 rounded-lg bg-[#F5A623]/15 text-[#b87408] text-xs font-bold"
                          >
                            {selectedReqId === r._id ? 'Selected ✓' : 'Select'}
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

      {/* TAB 5: QUOTATION MANAGEMENT */}
      {activeTab === 'quotations' && (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
          <div className="px-5 py-4 border-b border-slate-100">
            <h2 className="font-bold text-slate-800">Supplier Material Quotations ({filteredQuotations.length})</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Quote & Requirement</th>
                  <th className="px-4 py-3">Supplier</th>
                  <th className="px-4 py-3">Cost Breakdown</th>
                  <th className="px-4 py-3">Total Price</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredQuotations.map((q) => (
                  <tr key={q._id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3.5">
                      <div className="font-bold text-slate-900">{q.quoteCode}</div>
                      <div className="text-xs font-semibold text-slate-700">
                        {q.requirementId?.reqCode || ''} — {q.requirementId?.materialCategory || ''} ({q.requirementId?.quantity || ''} {q.requirementId?.unit || ''})
                      </div>
                      <div className="text-xs text-slate-500">{q.requirementId?.deliveryLocation || ''}</div>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="font-semibold text-slate-800">{q.businessName || q.supplierName}</div>
                      <div className="text-xs font-mono text-slate-600">{q.supplierPhone}</div>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-600">
                      <div>Mat: ₹{q.materialAmount} • GST: ₹{q.gstAmount || 0} • Trans: ₹{q.transportCharge}</div>
                      {q.pumpCharge > 0 && <div>Pump: ₹{q.pumpCharge}</div>}
                    </td>
                    <td className="px-4 py-3.5 font-bold text-[#e0961a]">₹{Number(q.totalPrice || 0).toLocaleString()}</td>
                    <td className="px-4 py-3.5">
                      <select
                        value={q.status}
                        disabled={savingId === q._id}
                        onChange={(e) => handleQuotationStatus(q._id, e.target.value)}
                        className="text-xs border border-slate-200 rounded-lg px-2.5 py-1.5 font-semibold bg-white"
                      >
                        {QUOTE_STATUS_OPTIONS.map((st) => (
                          <option key={st} value={st}>{st}</option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
                {filteredQuotations.length === 0 && (
                  <tr>
                    <td colSpan={5} className="py-10 text-center text-slate-400">
                      No material quotations submitted yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 6: ORDER & PAYMENT RECORDS */}
      {activeTab === 'orders' && (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
          <div className="px-5 py-4 border-b border-slate-100">
            <h2 className="font-bold text-slate-800">Material Orders & Payment Records ({filteredOrders.length})</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Order & Material</th>
                  <th className="px-4 py-3">Customer & Supplier</th>
                  <th className="px-4 py-3">Order Status</th>
                  <th className="px-4 py-3">Payment Record</th>
                  <th className="px-4 py-3">Manage</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredOrders.map((o) => (
                  <tr key={o._id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3.5">
                      <div className="font-bold text-slate-900">{o.orderCode}</div>
                      <div className="font-semibold text-slate-800">{o.materialSummary}</div>
                      <div className="text-xs text-slate-500">{o.quantity} {o.unit} • {o.deliveryLocation}</div>
                    </td>
                    <td className="px-4 py-3.5 text-xs space-y-1">
                      <div><span className="font-semibold">Customer:</span> {o.customerName} ({o.customerPhone})</div>
                      <div><span className="font-semibold">Supplier:</span> {o.supplierName} ({o.supplierPhone})</div>
                    </td>
                    <td className="px-4 py-3.5"><StatusPill value={o.orderStatus} /></td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-2">
                        <StatusPill value={o.paymentStatus} />
                        <span className="font-bold text-slate-800">₹{o.paidAmount || 0} / ₹{o.agreedAmount || 0}</span>
                      </div>
                      {o.paymentMode && <div className="text-xs text-slate-500 mt-0.5">{o.paymentMode} {o.paymentReference ? `• ${o.paymentReference}` : ''}</div>}
                    </td>
                    <td className="px-4 py-3.5">
                      <button
                        onClick={() => openOrderEditor(o)}
                        className="px-3 py-1.5 rounded-lg bg-[#F5A623]/15 text-[#b87408] hover:bg-[#F5A623] hover:text-white text-xs font-bold"
                      >
                        Update Order / Payment
                      </button>
                    </td>
                  </tr>
                ))}
                {filteredOrders.length === 0 && (
                  <tr>
                    <td colSpan={5} className="py-10 text-center text-slate-400">
                      No material orders confirmed yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 7: TRANSPORT COORDINATION & CONTACT MANAGEMENT */}
      {activeTab === 'transport' && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
            <div className="px-5 py-4 border-b border-slate-100 bg-sky-50/50">
              <h2 className="font-bold text-slate-800">Transport Coordination & RMC Dispatch ({filteredOrders.length})</h2>
              <p className="text-xs text-slate-600 mt-0.5">Assign vehicles, transit mixers, concrete pumps and coordinate deliveries via Admin.</p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Order & Delivery Mode</th>
                    <th className="px-4 py-3">Transport Status</th>
                    <th className="px-4 py-3">Assigned Vehicle / RMC Equipment</th>
                    <th className="px-4 py-3">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredOrders.map((o) => (
                    <tr key={`tr-${o._id}`}>
                      <td className="px-4 py-3.5">
                        <div className="font-bold text-slate-900">{o.orderCode} • {o.materialCategory}</div>
                        <div className="text-xs text-slate-600">{o.deliveryMode} • {o.deliveryLocation}</div>
                      </td>
                      <td className="px-4 py-3.5"><StatusPill value={o.transportStatus} /></td>
                      <td className="px-4 py-3.5 text-xs text-slate-600">
                        <div>{o.assignedVehicle || 'Not assigned'} {o.driverDetails ? `• ${o.driverDetails}` : ''}</div>
                        {o.materialCategory === 'RMC Concrete' && (
                          <div className="text-amber-700 font-semibold">
                            Transit Mixer: {o.transitMixerAssigned ? 'Assigned' : 'Pending'} • Pump: {o.pumpAssigned ? 'Assigned' : 'Pending'}
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3.5">
                        <button
                          onClick={() => openOrderEditor(o)}
                          className="px-3 py-1.5 rounded-lg bg-sky-50 text-sky-700 border border-sky-200 text-xs font-bold"
                        >
                          Coordinate Transport
                        </button>
                      </td>
                    </tr>
                  ))}
                  {filteredOrders.length === 0 && (
                    <tr>
                      <td colSpan={4} className="py-8 text-center text-slate-400">No active material orders needing transport coordination yet.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
            <div className="px-5 py-4 border-b border-slate-100 bg-amber-50/50">
              <h2 className="font-bold text-slate-800">Customer & Supplier Contact Management (Admin Mediation)</h2>
              <p className="text-xs text-slate-600 mt-0.5">Phone numbers remain hidden in apps by default. Toggle direct contact only when needed.</p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Type & Code</th>
                    <th className="px-4 py-3">Customer Phone</th>
                    <th className="px-4 py-3">Supplier Phone</th>
                    <th className="px-4 py-3">Privacy Control</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredOrders.map((o) => (
                    <tr key={`c-ord-${o._id}`}>
                      <td className="px-4 py-3"><span className="text-[11px] font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">ORDER</span> <span className="font-bold ml-1">{o.orderCode}</span></td>
                      <td className="px-4 py-3 text-xs"><div className="font-semibold">{o.customerName}</div><button onClick={() => copyPhone(o.customerPhone, 'Customer')} className="text-blue-600 font-mono inline-flex items-center gap-1">{o.customerPhone} <Copy className="w-3 h-3" /></button></td>
                      <td className="px-4 py-3 text-xs"><div className="font-semibold">{o.supplierName}</div><button onClick={() => copyPhone(o.supplierPhone, 'Supplier')} className="text-blue-600 font-mono inline-flex items-center gap-1">{o.supplierPhone} <Copy className="w-3 h-3" /></button></td>
                      <td className="px-4 py-3">
                        <button
                          disabled={savingId === o._id}
                          onClick={async () => {
                            try {
                              setSavingId(o._id)
                              await materialService.updateOrder(o._id, { adminContactAllowed: !o.adminContactAllowed })
                              showToast('Order contact privacy updated')
                              await fetchOverview()
                            } finally { setSavingId('') }
                          }}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border ${
                            o.adminContactAllowed ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-amber-50 text-amber-800 border-amber-200'
                          }`}
                        >
                          {o.adminContactAllowed ? <ShieldCheck className="w-3.5 h-3.5" /> : <ShieldAlert className="w-3.5 h-3.5" />}
                          {o.adminContactAllowed ? 'Direct Contact Allowed' : 'Allow Direct Contact'}
                        </button>
                      </td>
                    </tr>
                  ))}
                  {filteredRequirements.map((r) => (
                    <tr key={`c-req-${r._id}`}>
                      <td className="px-4 py-3"><span className="text-[11px] font-bold px-2 py-0.5 rounded bg-blue-100 text-blue-800">REQ</span> <span className="font-bold ml-1">{r.reqCode}</span></td>
                      <td className="px-4 py-3 text-xs"><div className="font-semibold">{r.customerName}</div><button onClick={() => copyPhone(r.customerPhone, 'Customer')} className="text-blue-600 font-mono inline-flex items-center gap-1">{r.customerPhone} <Copy className="w-3 h-3" /></button></td>
                      <td className="px-4 py-3 text-xs text-slate-400">Matched / Quoted Suppliers</td>
                      <td className="px-4 py-3">
                        <button
                          disabled={savingId === r._id}
                          onClick={() => handleRequirementUpdate(r._id, { adminContactAllowed: !r.adminContactAllowed }, 'Privacy updated')}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border ${
                            r.adminContactAllowed ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-amber-50 text-amber-800 border-amber-200'
                          }`}
                        >
                          {r.adminContactAllowed ? <ShieldCheck className="w-3.5 h-3.5" /> : <ShieldAlert className="w-3.5 h-3.5" />}
                          {r.adminContactAllowed ? 'Direct Contact Allowed' : 'Allow Direct Contact'}
                        </button>
                      </td>
                    </tr>
                  ))}
                  {filteredSuppliers.map((s) => (
                    <tr key={`c-sup-${s._id}`}>
                      <td className="px-4 py-3"><span className="text-[11px] font-bold px-2 py-0.5 rounded bg-amber-100 text-amber-800">SUPPLIER</span> <span className="font-bold ml-1">{s.supplierCode}</span></td>
                      <td className="px-4 py-3 text-xs text-slate-400">—</td>
                      <td className="px-4 py-3 text-xs"><div className="font-semibold">{s.businessName || s.ownerName}</div><button onClick={() => copyPhone(s.ownerPhone, 'Supplier')} className="text-blue-600 font-mono inline-flex items-center gap-1">{s.ownerPhone} <Copy className="w-3 h-3" /></button></td>
                      <td className="px-4 py-3"><StatusPill value={s.verificationStatus} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Stock / Rate Modal */}
      {editingStock && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <form onSubmit={handleSaveStock} className="bg-white w-full max-w-md rounded-2xl p-6 space-y-4 shadow-2xl">
            <div className="flex justify-between items-center border-b pb-3">
              <h3 className="font-bold text-slate-900">Edit Material Rate & Stock ({editingStock.supplierCode})</h3>
              <button type="button" onClick={() => setEditingStock(null)} className="text-slate-400 font-bold text-lg">×</button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1">Rate / {editingStock.unit} (₹)</label>
                <input type="number" value={stockForm.ratePerUnit} onChange={(e) => setStockForm((p) => ({ ...p, ratePerUnit: e.target.value }))} className="w-full border rounded-xl px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Stock Quantity</label>
                <input type="number" value={stockForm.stockQuantity} onChange={(e) => setStockForm((p) => ({ ...p, stockQuantity: e.target.value }))} className="w-full border rounded-xl px-3 py-2 text-sm" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1">Delivery Area (Km)</label>
                <input type="number" value={stockForm.deliveryRadiusKm} onChange={(e) => setStockForm((p) => ({ ...p, deliveryRadiusKm: e.target.value }))} className="w-full border rounded-xl px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Status</label>
                <select value={stockForm.status} onChange={(e) => setStockForm((p) => ({ ...p, status: e.target.value }))} className="w-full border rounded-xl px-3 py-2 text-sm">
                  <option value="Active">Active</option>
                  <option value="Out of Stock">Out of Stock</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setEditingStock(null)} className="px-4 py-2 rounded-xl border text-sm font-semibold">Cancel</button>
              <button type="submit" disabled={savingId === editingStock._id} className="px-5 py-2 rounded-xl bg-[#F5A623] text-white text-sm font-bold">Save</button>
            </div>
          </form>
        </div>
      )}

      {/* Order / Payment / Transport Coordination Modal */}
      {editingOrder && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <form onSubmit={handleSaveOrder} className="bg-white w-full max-w-lg rounded-2xl p-6 space-y-3.5 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center border-b pb-3">
              <div>
                <h3 className="font-bold text-slate-900">Manage Order {editingOrder.orderCode}</h3>
                <p className="text-xs text-slate-500">{editingOrder.materialSummary} • {editingOrder.deliveryLocation}</p>
              </div>
              <button type="button" onClick={() => setEditingOrder(null)} className="text-slate-400 font-bold text-lg">×</button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1">Order Status</label>
                <select value={orderForm.orderStatus} onChange={(e) => setOrderForm((p) => ({ ...p, orderStatus: e.target.value }))} className="w-full border rounded-xl px-3 py-2 text-sm">
                  {ORDER_STATUS_OPTIONS.map((st) => <option key={st} value={st}>{st}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Payment Status</label>
                <select value={orderForm.paymentStatus} onChange={(e) => setOrderForm((p) => ({ ...p, paymentStatus: e.target.value }))} className="w-full border rounded-xl px-3 py-2 text-sm">
                  {PAYMENT_STATUS_OPTIONS.map((st) => <option key={st} value={st}>{st}</option>)}
                </select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1">Agreed Amount (₹)</label>
                <input type="number" value={orderForm.agreedAmount} onChange={(e) => setOrderForm((p) => ({ ...p, agreedAmount: e.target.value }))} className="w-full border rounded-xl px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Paid Amount (₹)</label>
                <input type="number" value={orderForm.paidAmount} onChange={(e) => setOrderForm((p) => ({ ...p, paidAmount: e.target.value }))} className="w-full border rounded-xl px-3 py-2 text-sm" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1">Payment Mode</label>
                <input type="text" placeholder="UPI / Bank / Cash" value={orderForm.paymentMode} onChange={(e) => setOrderForm((p) => ({ ...p, paymentMode: e.target.value }))} className="w-full border rounded-xl px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">UTR / Ref</label>
                <input type="text" value={orderForm.paymentReference} onChange={(e) => setOrderForm((p) => ({ ...p, paymentReference: e.target.value }))} className="w-full border rounded-xl px-3 py-2 text-sm" />
              </div>
            </div>
            <div className="border-t pt-3">
              <p className="text-xs font-bold text-slate-700 uppercase mb-2">Transport Coordination</p>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Transport Status</label>
                  <select value={orderForm.transportStatus} onChange={(e) => setOrderForm((p) => ({ ...p, transportStatus: e.target.value }))} className="w-full border rounded-xl px-3 py-2 text-sm">
                    {TRANSPORT_STATUS_OPTIONS.map((st) => <option key={st} value={st}>{st}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Assigned Vehicle</label>
                  <input type="text" placeholder="UP32 TM 4567" value={orderForm.assignedVehicle} onChange={(e) => setOrderForm((p) => ({ ...p, assignedVehicle: e.target.value }))} className="w-full border rounded-xl px-3 py-2 text-sm" />
                </div>
              </div>
              <div className="mt-2">
                <label className="block text-xs font-semibold mb-1">Driver Details</label>
                <input type="text" placeholder="Driver Name & Notes" value={orderForm.driverDetails} onChange={(e) => setOrderForm((p) => ({ ...p, driverDetails: e.target.value }))} className="w-full border rounded-xl px-3 py-2 text-sm" />
              </div>
              <div className="flex flex-wrap gap-4 mt-2 text-xs font-semibold">
                <label className="flex items-center gap-1.5"><input type="checkbox" checked={orderForm.transitMixerAssigned} onChange={(e) => setOrderForm((p) => ({ ...p, transitMixerAssigned: e.target.checked }))} /> Transit Mixer Assigned</label>
                <label className="flex items-center gap-1.5"><input type="checkbox" checked={orderForm.pumpAssigned} onChange={(e) => setOrderForm((p) => ({ ...p, pumpAssigned: e.target.checked }))} /> Concrete Pump Assigned</label>
                <label className="flex items-center gap-1.5"><input type="checkbox" checked={orderForm.adminContactAllowed} onChange={(e) => setOrderForm((p) => ({ ...p, adminContactAllowed: e.target.checked }))} /> Share Direct Contacts</label>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setEditingOrder(null)} className="px-4 py-2 rounded-xl border text-sm font-semibold">Cancel</button>
              <button type="submit" disabled={savingId === editingOrder._id} className="px-5 py-2 rounded-xl bg-[#F5A623] text-white text-sm font-bold">Save Order Update</button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}
