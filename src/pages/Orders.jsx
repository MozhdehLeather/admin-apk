import React, { useEffect, useState } from 'react'
import axios from 'axios'
import { backendUrl, currency } from '../App'
import { toast } from 'react-toastify'
import { assets } from '../assets/assets'

const STATUS_STEPS = ['Order Placed', 'Packing', 'Shipped', 'Out for delivery', 'Delivered']

const STATUS_STYLES = {
  'Order Placed': { badge: 'bg-blue-50 text-blue-700 ring-blue-200', dot: 'bg-blue-500' },
  'Packing': { badge: 'bg-amber-50 text-amber-700 ring-amber-200', dot: 'bg-amber-500' },
  'Shipped': { badge: 'bg-violet-50 text-violet-700 ring-violet-200', dot: 'bg-violet-500' },
  'Out for delivery': { badge: 'bg-orange-50 text-orange-700 ring-orange-200', dot: 'bg-orange-500' },
  'Delivered': { badge: 'bg-emerald-50 text-emerald-700 ring-emerald-200', dot: 'bg-emerald-500' },
}

const getStatusStyle = (status) =>
  STATUS_STYLES[status] || { badge: 'bg-gray-50 text-gray-700 ring-gray-200', dot: 'bg-gray-400' }

/* ---------- Icons ---------- */

const Icon = {
  Search: (p) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" {...p}>
      <circle cx="11" cy="11" r="7" /><path d="M21 21l-4.3-4.3" />
    </svg>
  ),
  Chevron: (p) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" {...p}>
      <path d="M6 9l6 6 6-6" />
    </svg>
  ),
  Pin: (p) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" {...p}>
      <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0116 0z" /><circle cx="12" cy="10" r="3" />
    </svg>
  ),
  Phone: (p) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" {...p}>
      <path d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
    </svg>
  ),
  Box: (p) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" {...p}>
      <path d="M21 8l-9-4.5L3 8m18 0l-9 4.5M21 8v8l-9 4.5M3 8l9 4.5M3 8v8l9 4.5m0-8.5V21" />
    </svg>
  ),
  Card: (p) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" {...p}>
      <rect x="2" y="5" width="20" height="14" rx="2" /><path d="M2 10h20" />
    </svg>
  ),
  Check: (p) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" {...p}>
      <path d="M20 6L9 17l-5-5" />
    </svg>
  ),
  Close: (p) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" {...p}>
      <path d="M18 6L6 18M6 6l12 12" />
    </svg>
  ),
  Empty: (p) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" {...p}>
      <path d="M21 8l-9-4.5L3 8m18 0l-9 4.5M21 8v8l-9 4.5M3 8l9 4.5M3 8v8l9 4.5m0-8.5V21" />
      <path d="M3 3l18 18" strokeDasharray="2 2" />
    </svg>
  ),
}

/* ---------- Status action sheet ---------- */

const StatusSheet = ({ order, onClose, onSelect }) => {
  if (!order) return null
  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center sm:justify-center">
      <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-[2px]" onClick={onClose} />
      <div className="relative w-full sm:max-w-sm bg-white rounded-t-2xl sm:rounded-2xl shadow-xl p-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] animate-sheetUp">
        <div className="flex items-center justify-between px-3 py-3">
          <div>
            <p className="text-[11px] font-medium text-slate-400 uppercase tracking-wide">Order #{order._id.slice(-6).toUpperCase()}</p>
            <h3 className="text-sm font-semibold text-slate-900">Update status</h3>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-full text-slate-400 hover:bg-slate-100 active:scale-95 transition">
            <Icon.Close className="w-4 h-4" />
          </button>
        </div>
        <div className="px-1 pb-1">
          {STATUS_STEPS.map((step) => {
            const style = getStatusStyle(step)
            const active = step === order.status
            return (
              <button
                key={step}
                onClick={() => onSelect(step)}
                className={`w-full flex items-center gap-3 px-3 py-3.5 rounded-xl text-left transition active:bg-slate-100 ${
                  active ? 'bg-slate-50' : ''
                }`}
              >
                <span className={`w-2.5 h-2.5 rounded-full ${style.dot} shrink-0`} />
                <span className={`flex-1 text-sm ${active ? 'font-semibold text-slate-900' : 'text-slate-600'}`}>
                  {step}
                </span>
                {active && <Icon.Check className="w-4 h-4 text-indigo-600 shrink-0" />}
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}

/* ---------- Main component ---------- */

const Orders = ({ token }) => {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [filterStatus, setFilterStatus] = useState('all')
  const [searchTerm, setSearchTerm] = useState('')
  const [expandedOrder, setExpandedOrder] = useState(null)
  const [sheetOrder, setSheetOrder] = useState(null)
  const [updatingId, setUpdatingId] = useState(null)

  const fetchAllOrders = async () => {
    if (!token) {
      setLoading(false)
      return null
    }
    setLoading(true)
    try {
      const response = await axios.post(backendUrl + '/api/order/list', {}, { headers: { token } })
      if (response.data.success) {
        setOrders(response.data.orders.reverse())
      } else {
        toast.error(response.data.message)
      }
    } catch (error) {
      toast.error(error.message)
    } finally {
      setLoading(false)
    }
  }

  const updateStatus = async (orderId, newStatus) => {
    setSheetOrder(null)
    setUpdatingId(orderId)
    const prevOrders = orders
    // optimistic update
    setOrders((curr) => curr.map((o) => (o._id === orderId ? { ...o, status: newStatus } : o)))
    try {
      const response = await axios.post(
        backendUrl + '/api/order/status',
        { orderId, status: newStatus },
        { headers: { token } }
      )
      if (response.data.success) {
        toast.success(`Order status updated to ${newStatus}`)
      } else {
        setOrders(prevOrders)
        toast.error(response.data.message)
      }
    } catch (error) {
      setOrders(prevOrders)
      toast.error(error.response?.data?.message || error.message)
    } finally {
      setUpdatingId(null)
    }
  }

  const getStatusProgress = (status) => {
    const currentIndex = STATUS_STEPS.indexOf(status)
    return ((currentIndex + 1) / STATUS_STEPS.length) * 100
  }

  const filteredOrders = orders.filter((order) => {
    const matchesStatus = filterStatus === 'all' || order.status === filterStatus
    const q = searchTerm.trim().toLowerCase()
    const matchesSearch =
      q === '' ||
      order.address.firstName.toLowerCase().includes(q) ||
      order.address.lastName.toLowerCase().includes(q) ||
      order.address.phone.includes(searchTerm) ||
      order._id.toLowerCase().includes(q)
    return matchesStatus && matchesSearch
  })

  const toggleOrderExpansion = (orderId) => {
    setExpandedOrder(expandedOrder === orderId ? null : orderId)
  }

  useEffect(() => {
    fetchAllOrders()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token])

  if (loading) {
    return (
      <div className="flex flex-col justify-center items-center min-h-[60vh] px-4">
        <div className="relative w-10 h-10">
          <div className="absolute inset-0 rounded-full border-2 border-slate-200" />
          <div className="absolute inset-0 rounded-full border-2 border-indigo-600 border-t-transparent animate-spin" />
        </div>
        <p className="text-center text-slate-400 mt-4 text-sm">Loading orders…</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Sticky header */}
      <div className="sticky top-0 z-20 bg-white/95 backdrop-blur border-b border-slate-100 px-4 pt-3 pb-2.5">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h1 className="text-[19px] font-bold text-slate-900 tracking-tight">Orders</h1>
            <p className="text-xs text-slate-400 mt-0.5">
              {filteredOrders.length} of {orders.length} {orders.length === 1 ? 'order' : 'orders'}
            </p>
          </div>
        </div>

        <div className="relative">
          <Icon.Search className="w-4 h-4 text-slate-350 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            inputMode="search"
            placeholder="Search name, phone, or order ID"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-8 py-2.5 text-sm rounded-xl bg-slate-100 focus:bg-white border border-transparent focus:border-indigo-300 focus:ring-4 focus:ring-indigo-50 outline-none transition placeholder:text-slate-400"
          />
          {searchTerm && (
            <button
              onClick={() => setSearchTerm('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-full text-slate-400 hover:bg-slate-200 active:scale-95 transition"
            >
              <Icon.Close className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="mt-2.5 flex gap-1.5 overflow-x-auto pb-0.5 -mx-4 px-4 scrollbar-hide">
          {['all', ...STATUS_STEPS].map((status) => {
            const active = filterStatus === status
            const style = status !== 'all' ? getStatusStyle(status) : null
            return (
              <button
                key={status}
                onClick={() => setFilterStatus(status)}
                className={`shrink-0 flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-full whitespace-nowrap transition ${
                  active ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-500 active:bg-slate-200'
                }`}
              >
                {style && <span className={`w-1.5 h-1.5 rounded-full ${active ? 'bg-white' : style.dot}`} />}
                {status === 'all' ? 'All' : status}
              </button>
            )
          })}
        </div>
      </div>

      {/* Orders list */}
      <div className="px-3 py-3 space-y-2.5 max-w-2xl mx-auto">
        {filteredOrders.length === 0 ? (
          <div className="text-center py-16 px-6">
            <Icon.Empty className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <h3 className="text-sm font-semibold text-slate-700">No orders match</h3>
            <p className="text-xs text-slate-400 mt-1">Try a different search term or status filter.</p>
          </div>
        ) : (
          filteredOrders.map((order) => {
            const isOpen = expandedOrder === order._id
            const style = getStatusStyle(order.status)
            const isUpdating = updatingId === order._id
            return (
              <div
                key={order._id}
                className={`bg-white rounded-2xl border overflow-hidden transition-shadow ${
                  isOpen ? 'border-slate-200 shadow-sm' : 'border-slate-100'
                }`}
              >
                {/* Card header: tap to expand */}
                <button
                  onClick={() => toggleOrderExpansion(order._id)}
                  className="w-full text-left p-4 pb-3 active:bg-slate-50/70 transition"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center shrink-0">
                        <img className="w-5 h-5 object-contain opacity-70" src={assets.parcel_icon} alt="" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-slate-900 truncate">
                          {order.address.firstName} {order.address.lastName}
                        </p>
                        <p className="text-xs text-slate-400 flex items-center gap-1 mt-0.5 truncate">
                          <Icon.Pin className="w-3 h-3 shrink-0" />
                          {order.address.city}, {order.address.state}
                        </p>
                        <p className="text-[11px] text-slate-300 font-mono mt-0.5">
                          #{order._id.slice(-6).toUpperCase()} · {new Date(order.date).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })}
                        </p>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-sm font-bold text-slate-900">{currency}{order.amount}</p>
                      <p className="text-[11px] text-slate-400 mt-0.5">{order.items.length} item{order.items.length > 1 ? 's' : ''}</p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between mt-3">
                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium ring-1 ring-inset ${style.badge} ${isUpdating ? 'opacity-60' : ''}`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${style.dot}`} />
                      {isUpdating ? 'Updating…' : order.status}
                    </span>
                    <span className="flex items-center gap-1 text-xs text-slate-400">
                      {isOpen ? 'Hide' : 'Details'}
                      <Icon.Chevron className={`w-3.5 h-3.5 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                    </span>
                  </div>

                  <div className="mt-2.5 h-1 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      style={{ width: `${getStatusProgress(order.status)}%` }}
                      className={`h-full rounded-full transition-all duration-500 ${style.dot}`}
                    />
                  </div>
                </button>

                {/* Expanded detail */}
                {isOpen && (
                  <div className="border-t border-slate-100 px-4 pt-3.5 pb-4 space-y-4">
                    {/* Timeline */}
                    <div>
                      <h4 className="text-[11px] font-semibold text-slate-400 uppercase tracking-wide mb-2.5">Progress</h4>
                      <div className="flex">
                        {STATUS_STEPS.map((step, i) => {
                          const stepIndex = STATUS_STEPS.indexOf(order.status)
                          const done = i <= stepIndex
                          const stepStyle = getStatusStyle(step)
                          return (
                            <div key={step} className="flex-1 flex flex-col items-center relative">
                              {i > 0 && (
                                <div
                                  className={`absolute top-[7px] right-1/2 w-full h-[2px] -z-0 ${
                                    i <= stepIndex ? stepStyle.dot : 'bg-slate-100'
                                  }`}
                                />
                              )}
                              <span
                                className={`w-3.5 h-3.5 rounded-full z-10 ring-4 ring-white ${
                                  done ? stepStyle.dot : 'bg-slate-200'
                                }`}
                              />
                              <span className={`text-[9.5px] leading-tight text-center mt-1.5 px-0.5 ${done ? 'text-slate-600 font-medium' : 'text-slate-300'}`}>
                                {step}
                              </span>
                            </div>
                          )
                        })}
                      </div>
                    </div>

                    {/* Items */}
                    <div>
                      <h4 className="text-[11px] font-semibold text-slate-400 uppercase tracking-wide mb-2 flex items-center gap-1.5">
                        <Icon.Box className="w-3.5 h-3.5" /> Items
                      </h4>
                      <div className="space-y-1.5">
                        {order.items.map((item, idx) => (
                          <div key={idx} className="flex justify-between items-center bg-slate-50 px-3 py-2 rounded-lg">
                            <div className="min-w-0 pr-2">
                              <p className="text-sm font-medium text-slate-700 truncate">{item.name}</p>
                              <p className="text-[11px] text-slate-400">Size {item.size}</p>
                            </div>
                            <span className="text-sm font-semibold text-slate-600 shrink-0">×{item.quantity}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Address */}
                    <div>
                      <h4 className="text-[11px] font-semibold text-slate-400 uppercase tracking-wide mb-2 flex items-center gap-1.5">
                        <Icon.Pin className="w-3.5 h-3.5" /> Delivery address
                      </h4>
                      <div className="bg-slate-50 p-3 rounded-lg text-sm">
                        <p className="font-medium text-slate-700">{order.address.firstName} {order.address.lastName}</p>
                        <p className="text-slate-500 text-xs mt-1 leading-relaxed">
                          {order.address.street}<br />
                          {order.address.city}, {order.address.state}<br />
                          {order.address.country} – {order.address.zipcode}
                        </p>
                        <p className="text-slate-500 text-xs mt-2 flex items-center gap-1.5">
                          <Icon.Phone className="w-3 h-3" /> {order.address.phone}
                        </p>
                      </div>
                    </div>

                    {/* Payment */}
                    <div className="flex items-center justify-between bg-slate-50 px-3 py-2.5 rounded-lg">
                      <span className="flex items-center gap-1.5 text-xs text-slate-500">
                        <Icon.Card className="w-3.5 h-3.5" /> {order.paymentMethod}
                      </span>
                      <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${order.payment ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-500'}`}>
                        {order.payment ? 'Paid' : 'Payment pending'}
                      </span>
                    </div>

                    {/* Total + update button */}
                    <div className="flex items-center justify-between pt-1">
                      <div>
                        <p className="text-[11px] text-slate-400">Total amount</p>
                        <p className="text-lg font-bold text-slate-900">{currency}{order.amount}</p>
                      </div>
                      <button
                        onClick={() => setSheetOrder(order)}
                        disabled={isUpdating}
                        className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-900 text-white text-sm font-medium active:scale-[0.97] disabled:opacity-50 transition"
                      >
                        <span className={`w-1.5 h-1.5 rounded-full ${style.dot}`} />
                        Update status
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )
          })
        )}
      </div>

      <StatusSheet
        order={sheetOrder}
        onClose={() => setSheetOrder(null)}
        onSelect={(status) => updateStatus(sheetOrder._id, status)}
      />

      <style>{`
        @keyframes sheetUp {
          from { transform: translateY(16px); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }
        .animate-sheetUp { animation: sheetUp 0.18s ease-out; }
        .scrollbar-hide::-webkit-scrollbar { display: none; }
        .scrollbar-hide { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
    </div>
  )
}

export default Orders