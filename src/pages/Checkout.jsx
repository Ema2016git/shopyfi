import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, Lock, CreditCard, Truck, ShieldCheck, Zap, Check, Copy, Building2, Clock } from 'lucide-react'
import { useCart } from '../context/CartContext'

export default function Checkout() {
  const { items, total, count, clearCart } = useCart()
  const navigate = useNavigate()
  const [step, setStep] = useState('info')
  const [orderPlaced, setOrderPlaced] = useState(false)
  const [orderNumber, setOrderNumber] = useState('')
  const [copied, setCopied] = useState('')
  const [processing, setProcessing] = useState(false)

  // Read payment methods and shipping from admin settings
  const [paymentMethods, setPaymentMethods] = useState([])
  const [shippingRates, setShippingRates] = useState([])
  const [selectedShipping, setSelectedShipping] = useState(null)
  const [selectedPayment, setSelectedPayment] = useState(null)

  // Form data
  const [form, setForm] = useState({
    email: '', firstName: '', lastName: '', address: '', city: '', state: '', zip: '', phone: '', notes: ''
  })

  // Load theme
  const [theme, setTheme] = useState({ primaryColor: '#008060' })

  useEffect(() => {
    try {
      const t = JSON.parse(localStorage.getItem('shopyfi_theme') || '{}')
      if (t.primaryColor) setTheme(t)
    } catch {}

    // Load active payment methods
    try {
      let allMethods = JSON.parse(localStorage.getItem('shopyfi_payments') || '[]')
      if (allMethods.length === 0) {
        const branchId = localStorage.getItem('shopyfi_active_branch')
        if (branchId) {
          allMethods = JSON.parse(localStorage.getItem(`shopyfi_b_${branchId}_payments`) || '[]')
        }
      }
      const active = allMethods.filter(m => m.active)
      setPaymentMethods(active)
      if (active.length === 1) setSelectedPayment(active[0].id)
    } catch {}

    // Load shipping rates (try global key first, then branch key)
    try {
      let rates = JSON.parse(localStorage.getItem('shopyfi_shipping') || '[]')
      if (rates.length === 0) {
        const branchId = localStorage.getItem('shopyfi_active_branch')
        if (branchId) {
          rates = JSON.parse(localStorage.getItem(`shopyfi_b_${branchId}_shipping`) || '[]')
        }
      }
      setShippingRates(rates)
      if (rates.length > 0) setSelectedShipping(rates[0].id)
    } catch {}
  }, [])

  const shippingCost = shippingRates.find(r => r.id === selectedShipping)?.price || 0
  const grandTotal = total + shippingCost

  const handleCopy = (text, label) => {
    navigator.clipboard.writeText(text)
    setCopied(label)
    setTimeout(() => setCopied(''), 2000)
  }

  const saveOrder = () => {
    const num = 'SHP-' + Date.now().toString(36).toUpperCase().slice(-6)
    setOrderNumber(num)

    const order = {
      id: num,
      date: new Date().toISOString(),
      customer: { ...form },
      items: items.map(i => ({
        name: i.product.name,
        price: i.product.price,
        qty: i.qty,
        size: i.size,
        color: i.color,
        customText: i.customText,
        image: i.product.images?.[0] || '',
      })),
      subtotal: total,
      shipping: shippingCost,
      shippingMethod: shippingRates.find(r => r.id === selectedShipping)?.name || 'N/A',
      total: grandTotal,
      paymentMethod: selectedPayment,
      status: selectedPayment === 'cash' ? 'confirmed' : 'pending',
      paymentStatus: selectedPayment === 'cash' ? 'pending_delivery' : 'pending',
    }

    try {
      const existing = JSON.parse(localStorage.getItem('shopyfi_orders') || '[]')
      existing.unshift(order)
      localStorage.setItem('shopyfi_orders', JSON.stringify(existing))
    } catch {}

    return num
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (step === 'info') {
      setStep('shipping')
    } else if (step === 'shipping') {
      setStep('payment')
    } else {
      setProcessing(true)
      setTimeout(() => {
        saveOrder()
        setOrderPlaced(true)
        setProcessing(false)
        clearCart()
      }, 1500)
    }
  }

  const transferInfo = paymentMethods.find(m => m.id === 'transfer')
  const cashInfo = paymentMethods.find(m => m.id === 'cash')

  if (orderPlaced) {
    const isTransfer = selectedPayment === 'transfer'
    const isCash = selectedPayment === 'cash'

    return (
      <div className="min-h-screen bg-gray-50">
        <div className="bg-white border-b border-gray-100">
          <div className="max-w-2xl mx-auto px-4 py-4 flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ backgroundColor: theme.primaryColor }}>
              <Zap size={15} className="text-white" />
            </div>
            <span className="font-bold text-gray-900">shopyfi</span>
          </div>
        </div>

        <div className="max-w-lg mx-auto px-4 py-12 text-center">
          <div className="w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6" style={{ backgroundColor: theme.primaryColor }}>
            <Check size={40} className="text-white" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900">¡Pedido confirmado!</h1>
          <p className="text-gray-500 mt-2">Número de pedido: <span className="font-mono font-bold">{orderNumber}</span></p>

          {isTransfer && transferInfo && (
            <div className="mt-8 bg-white rounded-2xl border border-gray-200 p-6 text-left">
              <div className="flex items-center gap-2 mb-4">
                <Building2 size={20} style={{ color: theme.primaryColor }} />
                <h2 className="text-lg font-semibold text-gray-900">Datos para transferencia</h2>
              </div>
              <p className="text-sm text-gray-500 mb-4">Realiza la transferencia y envía tu comprobante por WhatsApp o email. Tu pedido se procesará una vez confirmado el pago.</p>

              <div className="space-y-3">
                {transferInfo.config.bank && (
                  <div className="flex items-center justify-between bg-gray-50 rounded-xl p-3">
                    <div>
                      <p className="text-xs text-gray-500">Banco</p>
                      <p className="text-sm font-semibold text-gray-900">{transferInfo.config.bank}</p>
                    </div>
                  </div>
                )}
                {transferInfo.config.holder && (
                  <div className="flex items-center justify-between bg-gray-50 rounded-xl p-3">
                    <div>
                      <p className="text-xs text-gray-500">Titular</p>
                      <p className="text-sm font-semibold text-gray-900">{transferInfo.config.holder}</p>
                    </div>
                  </div>
                )}
                {transferInfo.config.clabe && (
                  <div className="flex items-center justify-between bg-gray-50 rounded-xl p-3">
                    <div>
                      <p className="text-xs text-gray-500">CLABE interbancaria</p>
                      <p className="text-sm font-mono font-semibold text-gray-900">{transferInfo.config.clabe}</p>
                    </div>
                    <button
                      onClick={() => handleCopy(transferInfo.config.clabe, 'clabe')}
                      className="text-xs px-3 py-1.5 rounded-lg border border-gray-200 hover:bg-gray-100 transition-colors flex items-center gap-1"
                    >
                      {copied === 'clabe' ? <><Check size={12} className="text-green-500" /> Copiado</> : <><Copy size={12} /> Copiar</>}
                    </button>
                  </div>
                )}
                <div className="flex items-center justify-between bg-blue-50 rounded-xl p-3">
                  <div>
                    <p className="text-xs text-blue-600">Monto a transferir</p>
                    <p className="text-lg font-bold text-blue-700">${grandTotal.toFixed(2)} MXN</p>
                  </div>
                  <button
                    onClick={() => handleCopy(grandTotal.toFixed(2), 'amount')}
                    className="text-xs px-3 py-1.5 rounded-lg border border-blue-200 hover:bg-blue-100 transition-colors flex items-center gap-1 text-blue-600"
                  >
                    {copied === 'amount' ? <><Check size={12} /> Copiado</> : <><Copy size={12} /> Copiar</>}
                  </button>
                </div>
              </div>

              <div className="mt-4 bg-yellow-50 border border-yellow-100 rounded-xl p-3 flex items-start gap-2">
                <Clock size={16} className="text-yellow-600 mt-0.5 flex-shrink-0" />
                <p className="text-xs text-yellow-700">Tienes <strong>24 horas</strong> para realizar la transferencia. Si no se confirma el pago, el pedido será cancelado.</p>
              </div>
            </div>
          )}

          {isCash && (
            <div className="mt-8 bg-white rounded-2xl border border-gray-200 p-6 text-left">
              <div className="flex items-center gap-2 mb-3">
                <span className="text-2xl">💵</span>
                <h2 className="text-lg font-semibold text-gray-900">Pago contra entrega</h2>
              </div>
              <p className="text-sm text-gray-500">Prepara <strong>${grandTotal.toFixed(2)} MXN</strong> en efectivo. Pagarás al momento de recibir tu pedido.</p>
            </div>
          )}

          <Link
            to="/tienda"
            className="inline-flex items-center gap-2 text-white font-semibold px-8 py-3 rounded-xl text-sm mt-8 transition-colors"
            style={{ backgroundColor: theme.primaryColor }}
          >
            Seguir comprando
          </Link>
        </div>
      </div>
    )
  }

  if (items.length === 0 && !orderPlaced) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center px-4">
          <h1 className="text-2xl font-bold text-gray-900">Tu carrito está vacío</h1>
          <Link to="/tienda" className="mt-4 inline-block font-medium hover:underline" style={{ color: theme.primaryColor }}>
            Ir a la tienda
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Top bar */}
      <div className="bg-white border-b border-gray-100">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link to="/tienda" className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ backgroundColor: theme.primaryColor }}>
              <Zap size={15} className="text-white" />
            </div>
            <span className="font-bold text-gray-900">shopyfi</span>
          </Link>
          <div className="flex items-center gap-1 text-xs text-gray-500">
            <Lock size={12} />
            Pago seguro
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
          {/* Form */}
          <div className="lg:col-span-3">
            <Link to="/tienda" className="text-sm hover:underline flex items-center gap-1 mb-6" style={{ color: theme.primaryColor }}>
              <ArrowLeft size={14} /> Volver a la tienda
            </Link>

            {/* Steps */}
            <div className="flex items-center gap-3 mb-8">
              {['Información', 'Envío', 'Pago'].map((s, i) => {
                const stepMap = ['info', 'shipping', 'payment']
                const currentIdx = stepMap.indexOf(step)
                const isActive = i === currentIdx
                const isDone = i < currentIdx
                return (
                  <div key={s} className="flex items-center gap-3">
                    <div className={`flex items-center gap-2 ${isActive || isDone ? '' : 'text-gray-400'}`} style={isActive || isDone ? { color: theme.primaryColor } : {}}>
                      <div
                        className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${isActive || isDone ? 'text-white' : 'bg-gray-200 text-gray-500'}`}
                        style={isActive || isDone ? { backgroundColor: theme.primaryColor } : {}}
                      >
                        {isDone ? <Check size={12} /> : i + 1}
                      </div>
                      <span className="text-sm">{s}</span>
                    </div>
                    {i < 2 && <div className="w-8 h-px bg-gray-300" />}
                  </div>
                )
              })}
            </div>

            <form onSubmit={handleSubmit}>
              {step === 'info' && (
                <div className="space-y-6">
                  <div className="bg-white p-6 rounded-2xl border border-gray-100">
                    <h2 className="font-semibold text-gray-900 mb-4">Información de contacto</h2>
                    <input
                      type="email" placeholder="Email" required value={form.email}
                      onChange={e => setForm({ ...form, email: e.target.value })}
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                    />
                  </div>

                  <div className="bg-white p-6 rounded-2xl border border-gray-100">
                    <h2 className="font-semibold text-gray-900 mb-4">Dirección de envío</h2>
                    <div className="grid grid-cols-2 gap-3">
                      <input type="text" placeholder="Nombre" required value={form.firstName}
                        onChange={e => setForm({ ...form, firstName: e.target.value })}
                        className="px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-500" />
                      <input type="text" placeholder="Apellido" required value={form.lastName}
                        onChange={e => setForm({ ...form, lastName: e.target.value })}
                        className="px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-500" />
                    </div>
                    <input type="text" placeholder="Dirección" required value={form.address}
                      onChange={e => setForm({ ...form, address: e.target.value })}
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-500 mt-3" />
                    <div className="grid grid-cols-3 gap-3 mt-3">
                      <input type="text" placeholder="Ciudad" required value={form.city}
                        onChange={e => setForm({ ...form, city: e.target.value })}
                        className="px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-500" />
                      <input type="text" placeholder="Estado" required value={form.state}
                        onChange={e => setForm({ ...form, state: e.target.value })}
                        className="px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-500" />
                      <input type="text" placeholder="CP" required value={form.zip}
                        onChange={e => setForm({ ...form, zip: e.target.value })}
                        className="px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-500" />
                    </div>
                    <input type="tel" placeholder="Teléfono (WhatsApp)" value={form.phone}
                      onChange={e => setForm({ ...form, phone: e.target.value })}
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-500 mt-3" />
                  </div>

                  <div className="bg-white p-6 rounded-2xl border border-gray-100">
                    <h2 className="font-semibold text-gray-900 mb-4">Notas del pedido <span className="text-gray-400 font-normal">(opcional)</span></h2>
                    <textarea
                      placeholder="Instrucciones especiales para tu pedido..."
                      value={form.notes}
                      onChange={e => setForm({ ...form, notes: e.target.value })}
                      rows={3}
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-500 resize-none"
                    />
                  </div>

                  <button type="submit" className="w-full text-white font-semibold py-3.5 rounded-xl text-sm transition-opacity hover:opacity-90" style={{ backgroundColor: theme.primaryColor }}>
                    Continuar al envío
                  </button>
                </div>
              )}

              {step === 'shipping' && (
                <div className="space-y-6">
                  <div className="bg-white p-6 rounded-2xl border border-gray-100">
                    <h2 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                      <Truck size={18} /> Método de envío
                    </h2>
                    {shippingRates.length > 0 ? (
                      <div className="space-y-2">
                        {shippingRates.map(rate => (
                          <label key={rate.id} className={`flex items-center gap-3 p-4 rounded-xl border-2 cursor-pointer transition-colors ${selectedShipping === rate.id ? 'border-green-500 bg-green-50' : 'border-gray-100 hover:border-gray-200'}`}
                            style={selectedShipping === rate.id ? { borderColor: theme.primaryColor, backgroundColor: theme.primaryColor + '10' } : {}}
                          >
                            <input
                              type="radio" name="shipping" value={rate.id}
                              checked={selectedShipping === rate.id}
                              onChange={() => setSelectedShipping(rate.id)}
                              className="accent-green-600"
                            />
                            <div className="flex-1">
                              <p className="text-sm font-medium text-gray-900">{rate.name}</p>
                              <p className="text-xs text-gray-500">{rate.time}</p>
                            </div>
                            <span className="text-sm font-semibold" style={{ color: rate.price === 0 ? theme.primaryColor : '#111' }}>
                              {rate.price === 0 ? 'Gratis' : `$${rate.price.toFixed(2)}`}
                            </span>
                          </label>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-6">
                        <Truck size={24} className="text-gray-300 mx-auto mb-2" />
                        <p className="text-sm text-gray-500">El envío será coordinado por el vendedor.</p>
                        <p className="text-xs text-gray-400 mt-1">Te contactaremos para los detalles de envío.</p>
                      </div>
                    )}
                  </div>

                  <div className="flex gap-3">
                    <button type="button" onClick={() => setStep('info')} className="flex-1 border border-gray-200 font-medium py-3.5 rounded-xl text-sm hover:bg-gray-50 transition-colors">
                      Volver
                    </button>
                    <button type="submit" className="flex-1 text-white font-semibold py-3.5 rounded-xl text-sm transition-opacity hover:opacity-90" style={{ backgroundColor: theme.primaryColor }}>
                      Continuar al pago
                    </button>
                  </div>
                </div>
              )}

              {step === 'payment' && (
                <div className="space-y-6">
                  <div className="bg-white p-6 rounded-2xl border border-gray-100">
                    <h2 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                      <CreditCard size={18} /> Método de pago
                    </h2>

                    {paymentMethods.length === 0 ? (
                      <div className="text-center py-6">
                        <CreditCard size={24} className="text-gray-300 mx-auto mb-2" />
                        <p className="text-sm text-gray-500">No hay métodos de pago disponibles.</p>
                        <p className="text-xs text-gray-400 mt-1">Contacta al vendedor para coordinar el pago.</p>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {paymentMethods.map(pm => (
                          <label key={pm.id} className={`flex items-center gap-3 p-4 rounded-xl border-2 cursor-pointer transition-colors ${selectedPayment === pm.id ? 'border-green-500 bg-green-50' : 'border-gray-100 hover:border-gray-200'}`}
                            style={selectedPayment === pm.id ? { borderColor: theme.primaryColor, backgroundColor: theme.primaryColor + '10' } : {}}
                          >
                            <input
                              type="radio" name="payment" value={pm.id}
                              checked={selectedPayment === pm.id}
                              onChange={() => setSelectedPayment(pm.id)}
                              className="accent-green-600"
                            />
                            <div className="flex-1">
                              <p className="text-sm font-medium text-gray-900">{pm.icon} {pm.name}</p>
                              <p className="text-xs text-gray-500">{pm.desc}</p>
                            </div>
                          </label>
                        ))}
                      </div>
                    )}

                    {/* Transfer info preview */}
                    {selectedPayment === 'transfer' && transferInfo?.config?.bank && (
                      <div className="mt-4 bg-blue-50 rounded-xl p-4 border border-blue-100">
                        <p className="text-xs text-blue-700 font-medium mb-1">💡 Después de confirmar, verás los datos bancarios para hacer tu transferencia.</p>
                        <p className="text-xs text-blue-600">Banco: {transferInfo.config.bank} · Titular: {transferInfo.config.holder}</p>
                      </div>
                    )}

                    {selectedPayment === 'cash' && (
                      <div className="mt-4 bg-yellow-50 rounded-xl p-4 border border-yellow-100">
                        <p className="text-xs text-yellow-700">💵 Pagarás <strong>${grandTotal.toFixed(2)} MXN</strong> en efectivo al recibir tu pedido.</p>
                      </div>
                    )}
                  </div>

                  <div className="flex gap-3">
                    <button type="button" onClick={() => setStep('shipping')} className="flex-1 border border-gray-200 font-medium py-3.5 rounded-xl text-sm hover:bg-gray-50 transition-colors">
                      Volver
                    </button>
                    <button
                      type="submit"
                      disabled={!selectedPayment || processing}
                      className="flex-1 text-white font-semibold py-3.5 rounded-xl text-sm transition-opacity hover:opacity-90 disabled:opacity-50 flex items-center justify-center gap-2"
                      style={{ backgroundColor: theme.primaryColor }}
                    >
                      {processing ? (
                        <>
                          <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" /></svg>
                          Procesando...
                        </>
                      ) : (
                        <>
                          <Lock size={14} />
                          Confirmar pedido · ${grandTotal.toFixed(2)}
                        </>
                      )}
                    </button>
                  </div>
                </div>
              )}
            </form>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-2">
            <div className="bg-white p-6 rounded-2xl border border-gray-100 sticky top-24">
              <h2 className="font-semibold text-gray-900 mb-4">Resumen del pedido</h2>
              <div className="space-y-4 mb-6">
                {items.map((item) => (
                  <div key={item.key} className="flex gap-3">
                    <div className="relative">
                      <img src={item.product.images?.[0]} alt="" className="w-14 h-14 rounded-lg object-cover" />
                      <span className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-gray-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                        {item.qty}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{item.product.name}</p>
                      {(item.size || item.color) && <p className="text-xs text-gray-500">{[item.size, item.color].filter(Boolean).join(' / ')}</p>}
                      {item.customText && <p className="text-xs text-purple-500">✏️ {item.customText}</p>}
                    </div>
                    <span className="text-sm font-medium">${(item.product.price * item.qty).toFixed(2)}</span>
                  </div>
                ))}
              </div>

              <div className="border-t border-gray-100 pt-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Subtotal</span>
                  <span>${total.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Envío</span>
                  <span style={shippingCost === 0 ? { color: theme.primaryColor, fontWeight: 500 } : {}}>
                    {shippingCost === 0 ? 'Gratis' : `$${shippingCost.toFixed(2)}`}
                  </span>
                </div>
                <hr />
                <div className="flex justify-between font-semibold text-lg pt-1">
                  <span>Total</span>
                  <span>${grandTotal.toFixed(2)}</span>
                </div>
              </div>

              <div className="mt-5 flex items-center gap-2 text-xs text-gray-500 justify-center">
                <ShieldCheck size={14} style={{ color: theme.primaryColor }} />
                Transacción segura y encriptada
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
