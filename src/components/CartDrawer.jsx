import { useState } from 'react'
import { X, Minus, Plus, ShoppingBag, Check, Lock, ArrowLeft, Copy, Tag } from 'lucide-react'
import { useCart } from '../context/CartContext'
import { saveOrderToCloud, trackingUrl } from '../lib/orders'
import { sendStoreEmail, lowStockLimit } from '../lib/email'
import { getShippingRates, getDeliveryOptions } from '../lib/shipping'

function getDiscounts() {
  try {
    const bid = localStorage.getItem('shopyfi_active_branch')
    if (bid) {
      const d = localStorage.getItem(`shopyfi_b_${bid}_discounts`)
      if (d) return JSON.parse(d)
    }
    return JSON.parse(localStorage.getItem('shopyfi_discounts') || '[]')
  } catch { return [] }
}

function getPaymentMethods() {
  try {
    // Try branch-specific first, then legacy
    const bid = localStorage.getItem('shopyfi_active_branch')
    if (bid) {
      const bData = localStorage.getItem(`shopyfi_b_${bid}_payments`)
      if (bData) return JSON.parse(bData).filter(p => p.active)
    }
    return JSON.parse(localStorage.getItem('shopyfi_payments') || '[]').filter(p => p.active)
  } catch { return [] }
}

// Shipping options the customer can choose: the rates saved in the admin
// plus pickup / local delivery when they are switched on.
function getShippingOptions() {
  const rates = getShippingRates().map(r => ({
    id: `rate-${r.id}`, name: r.name, time: r.time || '', price: r.price, minPurchase: r.minPurchase, needsAddress: true,
  }))
  const delivery = getDeliveryOptions()
  if (delivery.pickup) rates.push({ id: 'pickup', name: 'Recoger en tienda', time: 'Te avisamos cuando esté listo', price: 0, minPurchase: 0, needsAddress: false })
  if (delivery.local) rates.push({ id: 'local', name: 'Entrega local', time: 'Costo a coordinar con la tienda', price: 0, minPurchase: 0, needsAddress: true })
  return rates
}

export default function CartDrawer() {
  const { items, removeItem, updateQty, total, isOpen, setIsOpen, clearCart } = useCart()
  const [step, setStep] = useState('cart') // cart | checkout | processing | done
  const [selectedPayment, setSelectedPayment] = useState(null)
  const [customerInfo, setCustomerInfo] = useState({ name: '', email: '', phone: '', address: '' })
  const [copied, setCopied] = useState(false)
  const [couponInput, setCouponInput] = useState('')
  const [appliedCoupon, setAppliedCoupon] = useState(null)
  const [couponError, setCouponError] = useState('')
  const [placedTotal, setPlacedTotal] = useState(0) // total of the confirmed order (cart is cleared afterwards)
  const [placedOrderId, setPlacedOrderId] = useState('')

  const payments = getPaymentMethods()
  const shippingOptions = getShippingOptions()
  // A rate with a minimum purchase can only be chosen once the cart reaches it
  const availableShipping = shippingOptions.filter(o => total >= o.minPurchase)
  const [shippingId, setShippingId] = useState(null)
  const [orderError, setOrderError] = useState('')
  const shipping = availableShipping.find(o => o.id === shippingId) || availableShipping[0] || null
  const addressMissing = !!shipping?.needsAddress && !customerInfo.address.trim()
  const storeName = localStorage.getItem('shopyfi_store_name') || 'Mi tienda'

  const applyCoupon = () => {
    setCouponError('')
    const code = couponInput.trim().toUpperCase()
    if (!code) return
    const discounts = getDiscounts()
    const found = discounts.find(d => String(d.code || '').toUpperCase() === code && d.active !== false)
    if (!found) { setCouponError('Código no válido'); return }
    if (found.minPurchase && total < Number(found.minPurchase)) {
      setCouponError(`Compra mínima: $${Number(found.minPurchase).toLocaleString()}`)
      return
    }
    setAppliedCoupon(found)
    setCouponInput('')
  }

  // The coupon only counts while the cart still reaches its minimum purchase
  const couponValid = !!appliedCoupon && total >= (Number(appliedCoupon.minPurchase) || 0)
  // An "Envío gratis" coupon takes the shipping cost off, not a part of the products
  const freeShippingCoupon = couponValid && appliedCoupon.type === 'shipping'
  const shippingCost = shipping && !freeShippingCoupon ? shipping.price : 0
  const discountAmount = couponValid && !freeShippingCoupon
    ? Math.min(
        total,
        appliedCoupon.type === 'percent'
          ? Math.round(total * Number(appliedCoupon.value) / 100)
          : Number(appliedCoupon.value) || 0
      )
    : 0
  const finalTotal = Math.max(0, total - discountAmount) + shippingCost
  // On the "done" screen the cart is already empty, so show the saved total
  const shownTotal = step === 'done' ? placedTotal : finalTotal

  const handleStartCheckout = () => {
    if (payments.length === 0) {
      alert('La tienda aún no tiene métodos de pago configurados.')
      return
    }
    setStep('checkout')
  }

  const handleConfirmOrder = () => {
    if (!customerInfo.name || !customerInfo.email) return
    if (!selectedPayment || addressMissing) return

    setStep('processing')
    setOrderError('')
    setPlacedTotal(finalTotal)
    // Units each product is left with (only those with a stock number)
    const stockLeft = items
      .filter(i => i.product.stock !== null && i.product.stock !== undefined)
      .map(i => ({ name: i.product.name, left: Math.max(0, Number(i.product.stock) - i.qty) }))

    // Save order to cloud + local
    const order = {
      id: 'ORD-' + Date.now().toString(36).toUpperCase() + Math.random().toString(36).slice(2, 5).toUpperCase(),
      items: items.map(i => ({ id: i.product.id, name: i.product.name, qty: i.qty, price: i.product.price, size: i.size, color: i.color, customText: i.customText })),
      total: finalTotal,
      subtotal: total,
      shipping: shipping ? { name: shipping.name, price: shippingCost } : null,
      branchId: localStorage.getItem('shopyfi_active_branch') || null,
      storeUid: localStorage.getItem('shopyfi_store_uid') || null,
      stockPending: true, // the admin panel discounts the stock when it sees the order
      discount: discountAmount > 0 ? { code: appliedCoupon?.code, amount: discountAmount } : null,
      freeShippingCode: freeShippingCoupon ? appliedCoupon.code : null,
      customer: customerInfo,
      paymentMethod: { id: selectedPayment.id, name: selectedPayment.name, icon: selectedPayment.icon, config: selectedPayment.config },
      status: selectedPayment.id === 'cash' ? 'pending_delivery' : 'pending_payment',
      store: storeName,
      createdAt: new Date().toISOString(),
    }

    saveOrderToCloud(order).then(saved => {
      if (!saved) {
        // The store never received it: keep the cart and let the customer retry
        setOrderError('No pudimos registrar tu pedido. Revisa tu conexión e inténtalo de nuevo.')
        setStep('checkout')
        return
      }
      clearCart()
      setPlacedOrderId(order.id)
      setStep('done')
      // Send confirmation email to customer
      try {
        const emailjs = JSON.parse(localStorage.getItem('shopyfi_emailjs') || '{}')
        if (emailjs.publicKey && emailjs.serviceId && emailjs.templateId && customerInfo.email) {
          const itemsList = order.items.map(i => `• ${i.name} x${i.qty} — $${(i.price * i.qty).toLocaleString()}`).join('\n')
          fetch('https://api.emailjs.com/api/v1.0/email/send', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              service_id: emailjs.serviceId,
              template_id: emailjs.templateId,
              user_id: emailjs.publicKey,
              template_params: {
                to_email: customerInfo.email,
                to_name: customerInfo.name,
                subject: `✅ Pedido confirmado — ${storeName}`,
                message: `¡Hola ${customerInfo.name}!\n\nTu pedido #${order.id} ha sido recibido.\n\n📦 Productos:\n${itemsList}${discountAmount > 0 ? `\n\n🏷️ Descuento (${appliedCoupon?.code}): -$${discountAmount.toLocaleString()}` : ''}${shipping ? `\n\n🚚 ${shipping.name}: ${shippingCost > 0 ? '$' + shippingCost.toLocaleString() : 'Gratis'}` : ''}\n\n💰 Total: $${finalTotal.toLocaleString()} MXN\n💳 Método de pago: ${selectedPayment.name}\n\n🔎 Sigue tu pedido aquí:\n${trackingUrl(order.id)}\n\n¡Gracias por tu compra!\n${storeName}`,
              },
            }),
          }).catch(() => {})
        }
        // Tell the store owner too, when they asked for it in Notificaciones
        const notif = JSON.parse(localStorage.getItem('shopyfi_notifications') || '{}')
        // Products this order leaves with few units, when the owner asked to be told
        const limit = lowStockLimit(notif)
        const low = notif.adminLowStock ? stockLeft.filter(p => p.left <= limit) : []
        const lowText = low.length > 0
          ? `⚠️ Inventario bajo:\n${low.map(p => `• ${p.name}: ${p.left === 0 ? 'agotado' : `quedan ${p.left}`}`).join('\n')}`
          : ''
        if (lowText && notif.adminNewOrder === false && notif.adminEmail) {
          sendStoreEmail({
            to: notif.adminEmail,
            name: storeName,
            subject: `⚠️ Inventario bajo — ${storeName}`,
            message: `El pedido #${order.id} dejó estos productos con pocas unidades.\n\n${lowText}\n\nRevísalos en tu panel, en Productos.`,
          })
        }
        if (emailjs.publicKey && emailjs.serviceId && emailjs.templateId && notif.adminNewOrder !== false && notif.adminEmail) {
          const lines = order.items.map(i => `• ${i.name} x${i.qty} — $${(i.price * i.qty).toLocaleString()}`).join('\n')
          fetch('https://api.emailjs.com/api/v1.0/email/send', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              service_id: emailjs.serviceId,
              template_id: emailjs.templateId,
              user_id: emailjs.publicKey,
              template_params: {
                to_email: notif.adminEmail,
                to_name: storeName,
                subject: `🛒 Nuevo pedido #${order.id} — $${order.total.toLocaleString()}`,
                message: `Tienes un pedido nuevo en ${storeName}.\n\n👤 ${customerInfo.name} — ${customerInfo.email}${customerInfo.phone ? `\n📱 ${customerInfo.phone}` : ''}${customerInfo.address ? `\n📍 ${customerInfo.address}` : ''}\n\n📦 Productos:\n${lines}${order.shipping ? `\n\n🚚 ${order.shipping.name}` : ''}\n\n💰 Total: $${order.total.toLocaleString()} MXN\n💳 ${order.paymentMethod.name}${lowText ? `\n\n${lowText}` : ''}\n\nÁbrelo en tu panel, en Pedidos.`,
              },
            }),
          }).catch(() => {})
        }
      } catch {}
    })
  }

  const handleClose = () => {
    if (step === 'processing') return // the order is being saved: wait for the result
    setOrderError('')
    setStep('cart')
    setSelectedPayment(null)
    setCustomerInfo({ name: '', email: '', phone: '', address: '' })
    if (step === 'done') { setAppliedCoupon(null); setCouponInput(''); setCouponError('') }
    setIsOpen(false)
  }

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  if (!isOpen) return null

  return (
    <>
      <div className="fixed inset-0 bg-black/40 z-[60]" onClick={() => step === 'cart' && setIsOpen(false)} />
      <div className="fixed right-0 top-0 bottom-0 w-full max-w-md bg-white z-[60] flex flex-col shadow-2xl">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          {step === 'checkout' ? (
            <button onClick={() => setStep('cart')} className="flex items-center gap-2 text-gray-600 hover:text-gray-900">
              <ArrowLeft size={18} />
              <span className="font-semibold text-gray-900">Finalizar compra</span>
            </button>
          ) : (
            <h2 className="font-semibold text-gray-900">
              {step === 'done' ? 'Pedido confirmado' : step === 'processing' ? 'Procesando...' : `Carrito (${items.length})`}
            </h2>
          )}
          <button onClick={handleClose} className="text-gray-400 hover:text-gray-600">
            <X size={20} />
          </button>
        </div>

        {/* ===== ORDER DONE ===== */}
        {step === 'done' && (
          <div className="flex-1 flex flex-col items-center justify-center px-6 text-center">
            <div className="w-16 h-16 bg-shopify-green rounded-full flex items-center justify-center mb-4">
              <Check size={32} className="text-white" />
            </div>
            <p className="text-lg font-semibold text-gray-900 mb-1">¡Gracias por tu compra!</p>
            <p className="text-sm text-gray-500 mb-2">Tu pedido ha sido registrado.</p>
            {placedOrderId && (
              <p className="text-xs text-gray-500 mb-2">
                Número de pedido: <span className="font-mono font-semibold text-gray-800">{placedOrderId}</span>
                {' · '}
                <a href={trackingUrl(placedOrderId)} className="text-shopify-green font-medium hover:underline">Ver estado</a>
              </p>
            )}

            {selectedPayment?.id === 'transfer' && selectedPayment.config?.clabe && (
              <div className="w-full bg-blue-50 rounded-xl p-4 mt-3 text-left">
                <p className="text-xs font-semibold text-blue-800 mb-2">🏦 Datos para transferencia:</p>
                <div className="space-y-1.5">
                  {selectedPayment.config.bank && <p className="text-xs text-blue-700"><strong>Banco:</strong> {selectedPayment.config.bank}</p>}
                  <div className="flex items-center gap-2">
                    <p className="text-xs text-blue-700 font-mono"><strong>CLABE:</strong> {selectedPayment.config.clabe}</p>
                    <button onClick={() => copyToClipboard(selectedPayment.config.clabe)} className="text-blue-500 hover:text-blue-700">
                      <Copy size={12} />
                    </button>
                  </div>
                  {selectedPayment.config.holder && <p className="text-xs text-blue-700"><strong>Titular:</strong> {selectedPayment.config.holder}</p>}
                  <p className="text-xs text-blue-700"><strong>Monto:</strong> ${shownTotal.toLocaleString()} MXN</p>
                </div>
                {copied && <p className="text-[10px] text-green-600 mt-1">✅ CLABE copiada</p>}
              </div>
            )}

            {selectedPayment?.id === 'paypal' && selectedPayment.config?.email && (
              <div className="w-full bg-blue-50 rounded-xl p-4 mt-3 text-left">
                <p className="text-xs font-semibold text-blue-800 mb-2">💳 Envía tu pago por PayPal a:</p>
                <p className="text-sm text-blue-700 font-medium">{selectedPayment.config.email}</p>
                <p className="text-xs text-blue-700 mt-1"><strong>Monto:</strong> ${shownTotal.toLocaleString()} MXN</p>
              </div>
            )}

            {selectedPayment?.id === 'cash' && (
              <div className="w-full bg-amber-50 rounded-xl p-4 mt-3 text-left">
                <p className="text-xs font-semibold text-amber-800">💵 Pago en efectivo al recibir</p>
                <p className="text-xs text-amber-700 mt-1">Ten listo el monto exacto: <strong>${shownTotal.toLocaleString()} MXN</strong></p>
              </div>
            )}

            <p className="text-xs text-gray-400 mt-4">Te contactaremos al email proporcionado.</p>
            <button onClick={handleClose} className="mt-4 text-sm bg-shopify-green hover:bg-shopify-green-hover text-white font-semibold px-6 py-2.5 rounded-lg transition-colors">
              Seguir comprando
            </button>
          </div>
        )}

        {/* ===== PROCESSING ===== */}
        {step === 'processing' && (
          <div className="flex-1 flex flex-col items-center justify-center px-6 text-center">
            <svg className="animate-spin h-10 w-10 text-shopify-green mb-4" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
            </svg>
            <p className="text-sm font-medium text-gray-700">Procesando tu pedido...</p>
          </div>
        )}

        {/* ===== CHECKOUT ===== */}
        {step === 'checkout' && (
          <>
            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
              {/* Order summary */}
              <div>
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Resumen</p>
                <div className="bg-gray-50 rounded-xl p-3 space-y-2">
                  {items.map(item => (
                    <div key={item.key} className="flex justify-between text-xs">
                      <span className="text-gray-600">{item.product.name} × {item.qty}</span>
                      <span className="text-gray-900 font-medium">${(item.product.price * item.qty).toLocaleString()}</span>
                    </div>
                  ))}
                  {discountAmount > 0 && (
                    <div className="flex justify-between text-xs text-green-600">
                      <span>Descuento ({appliedCoupon.code})</span>
                      <span className="font-medium">-${discountAmount.toLocaleString()}</span>
                    </div>
                  )}
                  {shipping && (
                    <div className="flex justify-between text-xs">
                      <span className="text-gray-600">Envío ({shipping.name})</span>
                      <span className="text-gray-900 font-medium">{shippingCost > 0 ? `$${shippingCost.toLocaleString()}` : 'Gratis'}</span>
                    </div>
                  )}
                  <div className="border-t border-gray-200 pt-2 flex justify-between">
                    <span className="text-sm font-semibold text-gray-900">Total</span>
                    <span className="text-sm font-bold text-gray-900">${finalTotal.toLocaleString()} MXN</span>
                  </div>
                </div>
              </div>

              {/* Customer info */}
              <div>
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Tus datos</p>
                <div className="space-y-2.5">
                  <input
                    value={customerInfo.name}
                    onChange={e => setCustomerInfo({ ...customerInfo, name: e.target.value })}
                    placeholder="Nombre completo *"
                    className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-shopify-green"
                  />
                  <input
                    type="email"
                    value={customerInfo.email}
                    onChange={e => setCustomerInfo({ ...customerInfo, email: e.target.value })}
                    placeholder="Email *"
                    className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-shopify-green"
                  />
                  <input
                    type="tel"
                    value={customerInfo.phone}
                    onChange={e => setCustomerInfo({ ...customerInfo, phone: e.target.value })}
                    placeholder="WhatsApp / Teléfono"
                    className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-shopify-green"
                  />
                  <textarea
                    value={customerInfo.address}
                    onChange={e => setCustomerInfo({ ...customerInfo, address: e.target.value })}
                    placeholder={shipping?.needsAddress ? 'Dirección de envío *' : 'Dirección de envío'}
                    rows={2}
                    className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-shopify-green resize-none"
                  />
                </div>
              </div>

              {/* Shipping method */}
              {shippingOptions.length > 0 && (
                <div>
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Envío</p>
                  <div className="space-y-2">
                    {shippingOptions.map(opt => {
                      const locked = total < opt.minPurchase
                      return (
                      <button
                        key={opt.id}
                        onClick={() => setShippingId(opt.id)}
                        disabled={locked}
                        className={`w-full flex items-center gap-3 p-3 rounded-xl border-2 transition-all text-left disabled:opacity-50 disabled:cursor-not-allowed ${
                          shipping?.id === opt.id
                            ? 'border-shopify-green bg-green-50/50'
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        <div className="flex-1">
                          <p className="text-sm font-medium text-gray-900">{opt.name}</p>
                          {opt.time && <p className="text-[10px] text-gray-500">{opt.time}</p>}
                          {locked && <p className="text-[10px] text-amber-600">Disponible en compras desde ${opt.minPurchase.toLocaleString()}</p>}
                        </div>
                        <span className="text-sm font-semibold text-gray-900">{opt.price > 0 ? `$${opt.price.toLocaleString()}` : 'Gratis'}</span>
                      </button>
                      )
                    })}
                  </div>
                </div>
              )}

              {/* Payment method selection */}
              <div>
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Método de pago</p>
                <div className="space-y-2">
                  {payments.map(pm => (
                    <button
                      key={pm.id}
                      onClick={() => setSelectedPayment(pm)}
                      className={`w-full flex items-center gap-3 p-3 rounded-xl border-2 transition-all text-left ${
                        selectedPayment?.id === pm.id
                          ? 'border-shopify-green bg-green-50/50'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <span className="text-xl">{pm.icon}</span>
                      <div className="flex-1">
                        <p className="text-sm font-medium text-gray-900">{pm.name}</p>
                        <p className="text-[10px] text-gray-500">{pm.desc}</p>
                      </div>
                      {selectedPayment?.id === pm.id && (
                        <div className="w-5 h-5 bg-shopify-green rounded-full flex items-center justify-center">
                          <Check size={12} className="text-white" />
                        </div>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="border-t border-gray-100 px-5 py-4 space-y-2">
              {orderError && <p className="text-xs text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">{orderError}</p>}
              <button
                onClick={handleConfirmOrder}
                disabled={!customerInfo.name || !customerInfo.email || !selectedPayment || addressMissing}
                className="w-full bg-shopify-green hover:bg-shopify-green-hover disabled:opacity-50 text-white font-semibold py-3 rounded-lg text-sm transition-colors flex items-center justify-center gap-2"
              >
                <Lock size={14} /> Confirmar pedido — ${finalTotal.toLocaleString()}
              </button>
              <button onClick={() => setStep('cart')} className="block w-full text-center text-sm text-gray-500 hover:text-gray-700">
                Volver al carrito
              </button>
            </div>
          </>
        )}

        {/* ===== CART ===== */}
        {step === 'cart' && (
          <>
            {items.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center px-6 text-center">
                <ShoppingBag size={40} className="text-gray-200 mb-4" />
                <p className="text-sm font-medium text-gray-900 mb-1">Tu carrito está vacío</p>
                <p className="text-xs text-gray-500 mb-6">Agrega productos para comenzar</p>
                <button onClick={() => setIsOpen(false)} className="text-sm text-shopify-green font-medium hover:underline">
                  Seguir comprando
                </button>
              </div>
            ) : (
              <>
                <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
                  {items.map((item) => (
                    <div key={item.key} className="flex gap-3">
                      <img src={item.product.images?.[0]} alt={item.product.name} className="w-20 h-20 rounded-lg object-cover flex-shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 truncate">{item.product.name}</p>
                        {(item.size || item.color) && (
                          <p className="text-xs text-gray-400 mt-0.5">
                            {[item.size, item.color].filter(Boolean).join(' / ')}
                          </p>
                        )}
                        {item.customText && (
                          <p className="text-xs text-purple-500 mt-0.5">✏️ {item.customText}</p>
                        )}
                        <p className="text-sm font-semibold text-gray-900 mt-1">${item.product.price}</p>
                        <div className="flex items-center gap-2 mt-2">
                          <button onClick={() => updateQty(item.key, item.qty - 1)} className="w-7 h-7 border border-gray-200 rounded flex items-center justify-center hover:bg-gray-50">
                            <Minus size={12} />
                          </button>
                          <span className="text-sm w-6 text-center">{item.qty}</span>
                          <button onClick={() => updateQty(item.key, item.qty + 1)} className="w-7 h-7 border border-gray-200 rounded flex items-center justify-center hover:bg-gray-50">
                            <Plus size={12} />
                          </button>
                          <button onClick={() => removeItem(item.key)} className="ml-auto text-xs text-gray-400 hover:text-red-500">
                            Eliminar
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="border-t border-gray-100 px-5 py-4 space-y-3">
                  {/* Coupon */}
                  {!appliedCoupon ? (
                    <div>
                      <div className="flex gap-2">
                        <div className="flex-1 relative">
                          <Tag size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400" />
                          <input
                            value={couponInput}
                            onChange={e => { setCouponInput(e.target.value.toUpperCase()); setCouponError('') }}
                            onKeyDown={e => e.key === 'Enter' && applyCoupon()}
                            placeholder="Código de descuento"
                            className="w-full pl-8 pr-3 py-2 border border-gray-200 rounded-lg text-sm font-mono uppercase focus:outline-none focus:ring-2 focus:ring-shopify-green focus:border-transparent"
                          />
                        </div>
                        <button onClick={applyCoupon} disabled={!couponInput.trim()} className="px-3 py-2 bg-gray-100 hover:bg-gray-200 disabled:opacity-40 rounded-lg text-xs font-medium transition-colors">
                          Aplicar
                        </button>
                      </div>
                      {couponError && <p className="text-xs text-red-500 mt-1">{couponError}</p>}
                    </div>
                  ) : !couponValid ? (
                    <div className="flex items-center justify-between bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
                      <span className="text-xs text-amber-700">
                        {appliedCoupon.code}: compra mínima ${Number(appliedCoupon.minPurchase).toLocaleString()}
                      </span>
                      <button onClick={() => setAppliedCoupon(null)} className="text-amber-500 hover:text-amber-700">
                        <X size={14} />
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between bg-green-50 border border-green-200 rounded-lg px-3 py-2">
                      <div className="flex items-center gap-2">
                        <Tag size={13} className="text-green-600" />
                        <span className="text-xs font-medium text-green-700">{appliedCoupon.code}</span>
                        <span className="text-xs text-green-600">
                          {appliedCoupon.type === 'shipping' ? 'Envío gratis' : `-${appliedCoupon.type === 'percent' ? `${appliedCoupon.value}%` : `$${Number(appliedCoupon.value).toLocaleString()}`}`}
                        </span>
                      </div>
                      <button onClick={() => setAppliedCoupon(null)} className="text-green-500 hover:text-green-700">
                        <X size={14} />
                      </button>
                    </div>
                  )}

                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-500">Subtotal</span>
                    <span className="text-sm text-gray-900">${total.toLocaleString()}</span>
                  </div>
                  {discountAmount > 0 && (
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-green-600">Descuento</span>
                      <span className="text-sm font-medium text-green-600">-${discountAmount.toLocaleString()}</span>
                    </div>
                  )}
                  <div className="flex items-center justify-between border-t border-gray-100 pt-2">
                    <span className="text-sm font-semibold text-gray-900">Total</span>
                    <span className="text-base font-bold text-gray-900">${(finalTotal - shippingCost).toLocaleString()}</span>
                  </div>
                  {shippingOptions.length > 0 && <p className="text-xs text-gray-400">Envío calculado en el siguiente paso</p>}
                  <button
                    onClick={handleStartCheckout}
                    className="w-full bg-shopify-green hover:bg-shopify-green-hover text-white font-semibold py-3 rounded-lg text-sm transition-colors flex items-center justify-center gap-2"
                  >
                    <Lock size={14} /> Finalizar compra
                  </button>
                  <button onClick={() => setIsOpen(false)} className="block w-full text-center text-sm text-gray-500 hover:text-gray-700">
                    Seguir comprando
                  </button>
                </div>
              </>
            )}
          </>
        )}
      </div>
    </>
  )
}
