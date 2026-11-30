import { useState } from 'react'
import { X, Minus, Plus, ShoppingBag, Check, Lock } from 'lucide-react'
import { useCart } from '../context/CartContext'

export default function CartDrawer() {
  const { items, removeItem, updateQty, total, isOpen, setIsOpen, clearCart } = useCart()
  const [checkingOut, setCheckingOut] = useState(false)
  const [orderDone, setOrderDone] = useState(false)

  const handleCheckout = () => {
    setCheckingOut(true)
    setTimeout(() => {
      setCheckingOut(false)
      setOrderDone(true)
      clearCart()
    }, 2000)
  }

  const handleCloseOrder = () => {
    setOrderDone(false)
    setIsOpen(false)
  }

  if (!isOpen) return null

  return (
    <>
      <div className="fixed inset-0 bg-black/40 z-50" onClick={() => !checkingOut && setIsOpen(false)} />
      <div className="fixed right-0 top-0 bottom-0 w-full max-w-md bg-white z-50 flex flex-col shadow-2xl">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <h2 className="font-semibold text-gray-900">{orderDone ? 'Pedido confirmado' : `Carrito (${items.length})`}</h2>
          <button onClick={() => orderDone ? handleCloseOrder() : setIsOpen(false)} className="text-gray-400 hover:text-gray-600">
            <X size={20} />
          </button>
        </div>

        {orderDone ? (
          <div className="flex-1 flex flex-col items-center justify-center px-6 text-center">
            <div className="w-16 h-16 bg-shopify-green rounded-full flex items-center justify-center mb-4">
              <Check size={32} className="text-white" />
            </div>
            <p className="text-lg font-semibold text-gray-900 mb-1">¡Gracias por tu compra!</p>
            <p className="text-sm text-gray-500 mb-2">Tu pedido ha sido confirmado.</p>
            <p className="text-xs text-gray-400 mb-6">Recibirás un email con los detalles de seguimiento.</p>
            <button onClick={handleCloseOrder} className="text-sm bg-shopify-green hover:bg-shopify-green-hover text-white font-semibold px-6 py-2.5 rounded-lg transition-colors">
              Seguir comprando
            </button>
          </div>
        ) : items.length === 0 ? (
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
                  <img src={item.product.images[0]} alt={item.product.name} className="w-20 h-20 rounded-lg object-cover flex-shrink-0" />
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
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-500">Subtotal</span>
                <span className="text-base font-semibold text-gray-900">${total.toLocaleString()}</span>
              </div>
              <p className="text-xs text-gray-400">Envío e impuestos calculados en el checkout</p>
              <button
                onClick={handleCheckout}
                disabled={checkingOut}
                className="w-full bg-shopify-green hover:bg-shopify-green-hover disabled:opacity-60 text-white font-semibold py-3 rounded-lg text-sm transition-colors flex items-center justify-center gap-2"
              >
                {checkingOut ? (
                  <>
                    <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                    Procesando...
                  </>
                ) : (
                  <>
                    <Lock size={14} /> Finalizar compra
                  </>
                )}
              </button>
              <button onClick={() => setIsOpen(false)} className="block w-full text-center text-sm text-gray-500 hover:text-gray-700">
                Seguir comprando
              </button>
            </div>
          </>
        )}
      </div>
    </>
  )
}
