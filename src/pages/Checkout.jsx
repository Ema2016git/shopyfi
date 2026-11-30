import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, Lock, CreditCard, Truck, ShieldCheck, Zap, Check } from 'lucide-react'
import { useCart } from '../context/CartContext'

export default function Checkout() {
  const { items, totalPrice, clearCart } = useCart()
  const [step, setStep] = useState('info')
  const [orderPlaced, setOrderPlaced] = useState(false)
  const shipping = totalPrice >= 50 ? 0 : 4.99

  const handleSubmit = (e) => {
    e.preventDefault()
    if (step === 'info') setStep('payment')
    else {
      setOrderPlaced(true)
      clearCart()
    }
  }

  if (orderPlaced) {
    return (
      <div className="max-w-lg mx-auto px-4 py-20 text-center">
        <div className="w-20 h-20 bg-shopify-green rounded-full flex items-center justify-center mx-auto mb-6">
          <Check size={40} className="text-white" />
        </div>
        <h1 className="text-3xl font-bold text-shopify-text">¡Pedido confirmado!</h1>
        <p className="text-gray-500 mt-3">
          Gracias por tu compra. Te enviaremos un email con los detalles de tu pedido y el seguimiento de envío.
        </p>
        <p className="text-sm text-gray-400 mt-2">Número de pedido: #SHP-{Math.floor(Math.random() * 90000 + 10000)}</p>
        <Link
          to="/"
          className="inline-flex items-center gap-2 bg-shopify-green hover:bg-shopify-green-hover text-white font-semibold px-8 py-3 rounded-xl text-sm mt-8 transition-colors"
        >
          Seguir comprando
        </Link>
      </div>
    )
  }

  if (items.length === 0) {
    return (
      <div className="max-w-lg mx-auto px-4 py-20 text-center">
        <h1 className="text-2xl font-bold text-shopify-text">Tu carrito está vacío</h1>
        <Link to="/tienda" className="text-shopify-green mt-4 inline-block hover:underline font-medium">
          Ir a la tienda
        </Link>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Top bar */}
      <div className="bg-white border-b border-gray-100">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-7 h-7 bg-shopify-green rounded-lg flex items-center justify-center">
              <Zap size={15} className="text-white" />
            </div>
            <span className="font-bold text-shopify-text">shopyfi</span>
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
            <Link to="/tienda" className="text-sm text-shopify-green hover:underline flex items-center gap-1 mb-6">
              <ArrowLeft size={14} /> Volver a la tienda
            </Link>

            {/* Steps */}
            <div className="flex items-center gap-3 mb-8">
              {['Información', 'Pago'].map((s, i) => (
                <div key={s} className="flex items-center gap-3">
                  <div className={`flex items-center gap-2 ${
                    (i === 0 && step === 'info') || (i === 1 && step === 'payment')
                      ? 'text-shopify-green font-medium'
                      : i === 0 && step === 'payment'
                      ? 'text-shopify-green'
                      : 'text-gray-400'
                  }`}>
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                      (i === 0 && step === 'info') || (i === 1 && step === 'payment')
                        ? 'bg-shopify-green text-white'
                        : i === 0 && step === 'payment'
                        ? 'bg-shopify-green text-white'
                        : 'bg-gray-200 text-gray-500'
                    }`}>
                      {i === 0 && step === 'payment' ? <Check size={12} /> : i + 1}
                    </div>
                    <span className="text-sm">{s}</span>
                  </div>
                  {i === 0 && <div className="w-8 h-px bg-gray-300" />}
                </div>
              ))}
            </div>

            <form onSubmit={handleSubmit}>
              {step === 'info' ? (
                <div className="space-y-6">
                  <div className="bg-white p-6 rounded-2xl border border-gray-100">
                    <h2 className="font-semibold text-shopify-text mb-4">Información de contacto</h2>
                    <input type="email" placeholder="Email" required className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-shopify-green mb-3" />
                    <label className="flex items-center gap-2 text-sm text-gray-600">
                      <input type="checkbox" defaultChecked className="rounded text-shopify-green focus:ring-shopify-green" />
                      Recibir ofertas y novedades por email
                    </label>
                  </div>

                  <div className="bg-white p-6 rounded-2xl border border-gray-100">
                    <h2 className="font-semibold text-shopify-text mb-4">Dirección de envío</h2>
                    <div className="grid grid-cols-2 gap-3">
                      <input type="text" placeholder="Nombre" required className="px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-shopify-green" />
                      <input type="text" placeholder="Apellido" required className="px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-shopify-green" />
                    </div>
                    <input type="text" placeholder="Dirección" required className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-shopify-green mt-3" />
                    <div className="grid grid-cols-3 gap-3 mt-3">
                      <input type="text" placeholder="Ciudad" required className="px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-shopify-green" />
                      <input type="text" placeholder="Estado" required className="px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-shopify-green" />
                      <input type="text" placeholder="CP" required className="px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-shopify-green" />
                    </div>
                    <input type="tel" placeholder="Teléfono" className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-shopify-green mt-3" />
                  </div>

                  <button type="submit" className="w-full bg-shopify-green hover:bg-shopify-green-hover text-white font-semibold py-3.5 rounded-xl text-sm transition-colors">
                    Continuar al pago
                  </button>
                </div>
              ) : (
                <div className="space-y-6">
                  <div className="bg-white p-6 rounded-2xl border border-gray-100">
                    <h2 className="font-semibold text-shopify-text mb-4 flex items-center gap-2">
                      <CreditCard size={18} /> Información de pago
                    </h2>
                    <input type="text" placeholder="Número de tarjeta" required className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-shopify-green" />
                    <div className="grid grid-cols-2 gap-3 mt-3">
                      <input type="text" placeholder="MM/AA" required className="px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-shopify-green" />
                      <input type="text" placeholder="CVV" required className="px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-shopify-green" />
                    </div>
                    <input type="text" placeholder="Nombre en la tarjeta" required className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-shopify-green mt-3" />
                  </div>

                  <div className="flex gap-3">
                    <button type="button" onClick={() => setStep('info')} className="flex-1 border border-gray-200 font-medium py-3.5 rounded-xl text-sm hover:bg-gray-50 transition-colors">
                      Volver
                    </button>
                    <button type="submit" className="flex-1 bg-shopify-green hover:bg-shopify-green-hover text-white font-semibold py-3.5 rounded-xl text-sm transition-colors flex items-center justify-center gap-2">
                      <Lock size={15} />
                      Pagar ${(totalPrice + shipping).toFixed(2)}
                    </button>
                  </div>
                </div>
              )}
            </form>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-2">
            <div className="bg-white p-6 rounded-2xl border border-gray-100 sticky top-24">
              <h2 className="font-semibold text-shopify-text mb-4">Resumen del pedido</h2>
              <div className="space-y-4 mb-6">
                {items.map((item) => (
                  <div key={item.key} className="flex gap-3">
                    <div className="relative">
                      <img src={item.product.imagen} alt="" className="w-14 h-14 rounded-lg object-cover" />
                      <span className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-gray-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                        {item.cantidad}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{item.product.nombre}</p>
                      <p className="text-xs text-gray-500">{item.talla} / {item.color}</p>
                    </div>
                    <span className="text-sm font-medium">${(item.product.precio * item.cantidad).toFixed(2)}</span>
                  </div>
                ))}
              </div>

              <div className="border-t border-gray-100 pt-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Subtotal</span>
                  <span>${totalPrice.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Envío</span>
                  <span className={shipping === 0 ? 'text-shopify-green font-medium' : ''}>
                    {shipping === 0 ? 'Gratis' : `$${shipping.toFixed(2)}`}
                  </span>
                </div>
                <hr />
                <div className="flex justify-between font-semibold text-lg pt-1">
                  <span>Total</span>
                  <span>${(totalPrice + shipping).toFixed(2)}</span>
                </div>
              </div>

              <div className="mt-5 flex items-center gap-2 text-xs text-gray-500 justify-center">
                <ShieldCheck size={14} className="text-shopify-green" />
                Transacción segura y encriptada
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
