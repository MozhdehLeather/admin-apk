import axios from 'axios'
import React, { useEffect, useState, useRef } from 'react'
import { backendUrl, currency } from '../App'
import { toast } from 'react-toastify'
import {
  FiEdit2, FiTrash2, FiSearch, FiGrid, FiList,
  FiCheckCircle, FiXCircle, FiArrowLeft, FiImage, FiX, FiChevronRight
} from 'react-icons/fi'

/* ---------- Image with graceful fallback (no external placeholder dependency) ---------- */

const ProductImage = ({ src, alt, className }) => {
  const [errored, setErrored] = useState(false)
  return (
    <div className={`relative bg-slate-50 flex items-center justify-center overflow-hidden ${className}`}>
      {(!src || errored) ? (
        <FiImage className="text-slate-300" size="30%" />
      ) : (
        <img
          className="w-full h-full object-cover"
          src={src}
          alt={alt}
          loading="lazy"
          onError={() => setErrored(true)}
        />
      )}
    </div>
  )
}

/* ---------- Bottom-sheet confirm dialog (replaces window.confirm) ---------- */

const ConfirmSheet = ({ open, title, description, confirmLabel = 'Confirm', onConfirm, onCancel, danger, loading }) => {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center sm:justify-center">
      <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-[2px]" onClick={!loading ? onCancel : undefined} />
      <div className="relative w-full sm:max-w-sm bg-white rounded-t-2xl sm:rounded-2xl shadow-xl p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] animate-sheetUp">
        <h3 className="text-base font-semibold text-slate-900">{title}</h3>
        {description && <p className="text-sm text-slate-500 mt-1.5 leading-relaxed">{description}</p>}
        <div className="flex gap-2.5 mt-5">
          <button
            onClick={onCancel}
            disabled={loading}
            className="flex-1 py-3 rounded-xl bg-slate-100 text-slate-700 text-sm font-semibold active:bg-slate-200 disabled:opacity-50 transition"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            disabled={loading}
            className={`flex-1 py-3 rounded-xl text-white text-sm font-semibold active:scale-[0.98] disabled:opacity-60 transition flex items-center justify-center gap-2 ${
              danger ? 'bg-red-600' : 'bg-emerald-600'
            }`}
          >
            {loading ? <span className="w-4 h-4 rounded-full border-2 border-white/40 border-t-white animate-spin" /> : null}
            {loading ? 'Deleting…' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}

/* ---------- Skeleton loader ---------- */

const SkeletonCard = () => (
  <div className="bg-white rounded-2xl border border-slate-100 p-3 sm:p-4 flex items-center gap-3 sm:gap-4 animate-pulse">
    <div className="w-16 h-16 sm:w-24 sm:h-24 rounded-xl bg-slate-100 shrink-0" />
    <div className="flex-1 space-y-2">
      <div className="h-3.5 bg-slate-100 rounded w-3/4" />
      <div className="h-3 bg-slate-100 rounded w-1/3" />
      <div className="h-4 bg-slate-100 rounded w-1/4" />
    </div>
  </div>
)

const List = ({ token }) => {
  const [list, setList] = useState([])
  const [editingPrice, setEditingPrice] = useState({ id: null, value: '' })
  const [loading, setLoading] = useState(false)
  const [deletingId, setDeletingId] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [viewMode, setViewMode] = useState('list')
  const [selectedProduct, setSelectedProduct] = useState(null)
  const [isDetailView, setIsDetailView] = useState(false)
  const [confirmDeleteId, setConfirmDeleteId] = useState(null)
  const inputRef = useRef(null)

  const fetchList = async () => {
    setLoading(true)
    try {
      const response = await axios.get(backendUrl + '/api/product/list')
      if (response.data.success) {
        setList(response.data.products.reverse())
      } else {
        toast.error(response.data.message)
      }
    } catch (error) {
      console.log(error)
      toast.error(error.message)
    } finally {
      setLoading(false)
    }
  }

  const requestRemoveProduct = (id) => setConfirmDeleteId(id)

  const removeProduct = async () => {
    const id = confirmDeleteId
    if (!id) return
    setDeletingId(id)
    try {
      const response = await axios.post(
        backendUrl + '/api/product/remove',
        { id },
        { headers: { token } }
      )

      if (response.data.success) {
        toast.success(response.data.message)
        await fetchList()
        if (isDetailView) {
          setIsDetailView(false)
          setSelectedProduct(null)
        }
      } else {
        toast.error(response.data.message)
      }
    } catch (error) {
      console.log(error)
      toast.error(error.message)
    } finally {
      setDeletingId(null)
      setConfirmDeleteId(null)
    }
  }

  const updatePrice = async (id, newPrice) => {
    try {
      const response = await axios.post(
        backendUrl + '/api/product/update-price',
        { id, price: newPrice },
        { headers: { token } }
      )

      if (response.data.success) {
        toast.success('Price updated successfully')
        const updatedList = list.map(item =>
          item._id === id ? { ...item, price: newPrice } : item
        )
        setList(updatedList)

        if (selectedProduct && selectedProduct._id === id) {
          setSelectedProduct({ ...selectedProduct, price: newPrice })
        }

        setEditingPrice({ id: null, value: '' })
        return true
      } else {
        toast.error(response.data.message)
        return false
      }
    } catch (error) {
      console.log(error)
      toast.error(error.message)
      return false
    }
  }

  const handlePriceEdit = (item) => {
    setEditingPrice({ id: item._id, value: item.price.toString() })
    setTimeout(() => {
      if (inputRef.current) {
        inputRef.current.focus()
        inputRef.current.select()
      }
    }, 100)
  }

  const handlePriceChange = (e) => {
    const value = e.target.value
    if (value === '' || /^\d*\.?\d*$/.test(value)) {
      setEditingPrice({ ...editingPrice, value })
    }
  }

  const handlePriceSave = async () => {
    if (!editingPrice.id || editingPrice.value === '') {
      setEditingPrice({ id: null, value: '' })
      return
    }

    const newPrice = parseFloat(editingPrice.value)
    if (!isNaN(newPrice) && newPrice >= 0) {
      await updatePrice(editingPrice.id, newPrice)
    } else {
      toast.error('Please enter a valid price')
    }
  }

  const handlePriceCancel = () => {
    setEditingPrice({ id: null, value: '' })
  }

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      handlePriceSave()
    }
    if (e.key === 'Escape') {
      handlePriceCancel()
    }
  }

  const handleProductClick = (item) => {
    setSelectedProduct(item)
    setIsDetailView(true)
    setEditingPrice({ id: null, value: '' })
  }

  const handleBack = () => {
    setIsDetailView(false)
    setSelectedProduct(null)
    setEditingPrice({ id: null, value: '' })
  }

  const filteredList = list.filter(item => {
    const searchLower = searchTerm.toLowerCase()
    return item.name.toLowerCase().includes(searchLower) ||
           item.category.toLowerCase().includes(searchLower)
  })

  useEffect(() => {
    fetchList()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  /* ---------- Detail view ---------- */

  if (isDetailView && selectedProduct) {
    const item = selectedProduct
    const isEditing = editingPrice.id === item._id

    return (
      <div className="min-h-screen bg-slate-50 py-4 sm:py-8">
        <div className="max-w-5xl mx-auto px-3 sm:px-6 lg:px-8">
          <button
            onClick={handleBack}
            className="flex items-center gap-1.5 text-sm font-medium text-slate-500 active:text-slate-800 mb-3 sm:mb-5 -ml-1 px-1 py-2 touch-manipulation transition"
          >
            <FiArrowLeft size={18} />
            Back to products
          </button>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6 items-start">
            {/* Image */}
            <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden lg:sticky lg:top-8">
              <ProductImage src={item.image?.[0]} alt={item.name} className="w-full aspect-square" />
            </div>

            {/* Info */}
            <div className="bg-white rounded-2xl border border-slate-100 p-4 sm:p-7 space-y-5">
              <div>
                <span className="inline-block text-[11px] font-semibold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full uppercase tracking-wide">
                  {item.category || 'Uncategorized'}
                </span>
                <h2 className="text-xl sm:text-2xl font-bold text-slate-900 mt-2.5 break-words leading-snug">
                  {item.name}
                </h2>
              </div>

              {item.description && (
                <div className="border-t border-slate-100 pt-4">
                  <h3 className="text-[11px] font-semibold text-slate-400 uppercase tracking-wide mb-1.5">Description</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{item.description}</p>
                </div>
              )}

              {/* Price */}
              <div className="border-t border-slate-100 pt-5">
                {isEditing ? (
                  <div className="space-y-3">
                    <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide block">
                      Edit price
                    </label>
                    <div className="flex items-center gap-2.5 bg-slate-50 rounded-xl p-3.5 border-2 border-emerald-500">
                      <span className="text-2xl font-bold text-slate-400">{currency}</span>
                      <input
                        ref={inputRef}
                        type="text"
                        inputMode="decimal"
                        value={editingPrice.value}
                        onChange={handlePriceChange}
                        onKeyDown={handleKeyPress}
                        className="flex-1 text-2xl font-bold bg-transparent outline-none min-w-0 text-slate-900"
                        placeholder="0.00"
                        autoFocus
                      />
                    </div>
                    <div className="flex gap-2.5">
                      <button
                        onClick={handlePriceSave}
                        className="flex-1 py-3 bg-emerald-600 text-white text-sm font-semibold rounded-xl active:bg-emerald-700 transition-colors flex items-center justify-center gap-2 touch-manipulation"
                      >
                        <FiCheckCircle size={18} />
                        Save
                      </button>
                      <button
                        onClick={handlePriceCancel}
                        className="flex-1 py-3 bg-slate-100 text-slate-700 text-sm font-semibold rounded-xl active:bg-slate-200 transition-colors flex items-center justify-center gap-2 touch-manipulation"
                      >
                        <FiXCircle size={18} />
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-slate-400 uppercase tracking-wide">Price</span>
                      <span className="text-3xl font-bold text-emerald-600">
                        {currency}{item.price?.toFixed(2) || '0.00'}
                      </span>
                    </div>
                    <button
                      onClick={() => handlePriceEdit(item)}
                      className="w-full py-3 bg-slate-900 text-white text-sm font-semibold rounded-xl active:scale-[0.98] transition flex items-center justify-center gap-2 touch-manipulation"
                    >
                      <FiEdit2 size={16} />
                      Edit price
                    </button>
                  </div>
                )}
              </div>

              <button
                onClick={() => requestRemoveProduct(item._id)}
                disabled={deletingId === item._id}
                className="w-full py-3 bg-red-50 text-red-600 text-sm font-semibold rounded-xl active:bg-red-100 transition-colors flex items-center justify-center gap-2 touch-manipulation disabled:opacity-50"
              >
                <FiTrash2 size={16} />
                Delete product
              </button>
            </div>
          </div>
        </div>

        <ConfirmSheet
          open={!!confirmDeleteId}
          title="Delete this product?"
          description="This can't be undone. The product will be permanently removed from your catalog."
          confirmLabel="Delete"
          danger
          loading={!!deletingId}
          onConfirm={removeProduct}
          onCancel={() => setConfirmDeleteId(null)}
        />

        <style>{`
          @keyframes sheetUp { from { transform: translateY(16px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
          .animate-sheetUp { animation: sheetUp 0.18s ease-out; }
        `}</style>
      </div>
    )
  }

  /* ---------- List / grid view ---------- */

  return (
    <div className="min-h-screen bg-slate-50 pb-16">
      {/* Sticky header */}
      <div className="sticky top-0 z-10 bg-white/95 backdrop-blur border-b border-slate-100 px-3 sm:px-6 lg:px-8 py-3 sm:py-4">
        <div className="max-w-5xl mx-auto">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <h1 className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight">Products</h1>
              <span className="text-xs font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
                {searchTerm ? `${filteredList.length}/${list.length}` : list.length}
              </span>
            </div>

            <div className="flex bg-slate-100 rounded-lg p-1">
              <button
                onClick={() => setViewMode('list')}
                className={`p-1.5 rounded-md transition touch-manipulation ${
                  viewMode === 'list' ? 'bg-white shadow-sm text-emerald-600' : 'text-slate-400'
                }`}
                aria-label="List view"
              >
                <FiList size={16} />
              </button>
              <button
                onClick={() => setViewMode('grid')}
                className={`p-1.5 rounded-md transition touch-manipulation ${
                  viewMode === 'grid' ? 'bg-white shadow-sm text-emerald-600' : 'text-slate-400'
                }`}
                aria-label="Grid view"
              >
                <FiGrid size={16} />
              </button>
            </div>
          </div>

          <div className="relative">
            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <input
              type="text"
              inputMode="search"
              placeholder="Search by name or category"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-8 py-2.5 text-sm rounded-xl bg-slate-100 focus:bg-white border border-transparent focus:border-emerald-300 focus:ring-4 focus:ring-emerald-50 outline-none transition placeholder:text-slate-400"
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-full text-slate-400 active:bg-slate-200 transition"
              >
                <FiX size={14} />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Products */}
      <div className="max-w-5xl mx-auto px-3 sm:px-6 lg:px-8 py-3 sm:py-6">
        {loading && list.length === 0 ? (
          <div className={viewMode === 'list'
            ? 'grid grid-cols-1 lg:grid-cols-2 gap-2.5 sm:gap-4'
            : 'grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4'}>
            {Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)}
          </div>
        ) : filteredList.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 px-6 bg-white rounded-2xl border border-slate-100">
            <FiImage className="text-slate-300 mb-3" size={32} />
            <p className="text-sm font-semibold text-slate-700">
              {searchTerm ? 'No products match' : 'No products yet'}
            </p>
            <p className="text-xs text-slate-400 mt-1 text-center">
              {searchTerm ? 'Try a different search term.' : 'Products you add will show up here.'}
            </p>
          </div>
        ) : viewMode === 'list' ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-2.5 sm:gap-4">
            {filteredList.map((item) => (
              <div
                key={item._id}
                onClick={() => handleProductClick(item)}
                className="bg-white rounded-2xl border border-slate-100 active:bg-slate-50 active:scale-[0.99] transition cursor-pointer touch-manipulation"
              >
                <div className="flex items-center p-3 gap-3">
                  <ProductImage src={item.image?.[0]} alt={item.name} className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl shrink-0" />
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-slate-800 text-sm truncate">{item.name}</h3>
                    <span className="text-[11px] text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full inline-block mt-1">
                      {item.category || 'Uncategorized'}
                    </span>
                    <div className="mt-1.5">
                      <span className="font-bold text-emerald-600 text-base">
                        {currency}{item.price?.toFixed(2) || '0.00'}
                      </span>
                    </div>
                  </div>
                  <FiChevronRight className="text-slate-300 shrink-0" size={18} />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-2.5 sm:gap-4">
            {filteredList.map((item) => (
              <div
                key={item._id}
                onClick={() => handleProductClick(item)}
                className="bg-white rounded-2xl border border-slate-100 active:bg-slate-50 active:scale-[0.98] transition cursor-pointer touch-manipulation overflow-hidden"
              >
                <ProductImage src={item.image?.[0]} alt={item.name} className="w-full aspect-square" />
                <div className="p-2.5 sm:p-3.5">
                  <h3 className="font-semibold text-slate-800 text-xs sm:text-sm truncate">{item.name}</h3>
                  <span className="text-[10px] sm:text-[11px] text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full inline-block mt-1 truncate max-w-full">
                    {item.category || 'Uncategorized'}
                  </span>
                  <div className="mt-1.5 sm:mt-2">
                    <span className="font-bold text-emerald-600 text-sm sm:text-base">
                      {currency}{item.price?.toFixed(2) || '0.00'}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <ConfirmSheet
        open={!!confirmDeleteId}
        title="Delete this product?"
        description="This can't be undone. The product will be permanently removed from your catalog."
        confirmLabel="Delete"
        danger
        loading={!!deletingId}
        onConfirm={removeProduct}
        onCancel={() => setConfirmDeleteId(null)}
      />

      <style>{`
        @keyframes sheetUp { from { transform: translateY(16px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
        .animate-sheetUp { animation: sheetUp 0.18s ease-out; }
      `}</style>
    </div>
  )
}

export default List