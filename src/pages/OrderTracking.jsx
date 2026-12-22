import { useState, useEffect } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Search, Check, Package, Truck, Home, XCircle, ClipboardList } from 'lucide-react'
import { loadPublicStore } from '../lib/sync'
import { fetchOrderForTracking, cleanOrderId } from '../lib/orders'

const STEPS = [
  { key: 'received', label: 'Recibido', icon: ClipboardList },
  { key: 'confirmed', label: 'Confirmado', icon: Check },
  { key: 'shipped', label: 'Enviado', icon: Truck },
  { key: 'completed', label: 'Entregado', icon: Home },
]

// How far along each status is (index in STEPS)
const PROGRESS = { pending: 0, pending_payment: 0, pending_delivery: 1, confirmed: 1, shipped: 2, completed: 3 }

const MESSAGES = {
  pending: 'Recibimos tu pedido y lo estamos revisando.',
  pending_payment: 'Recibimos tu pedido. Estamos esperando tu pago para prepararlo.',
  pending_delivery: 'Tu pedido está confirmado y lo estamos preparando. Pagas al recibirlo.',
  confirmed: 'Tu pago está confirmado y estamos preparando tu pedido.',
  shipped: 'Tu pedido ya fue enviado.',
  completed: 'Tu pedido fue entregado. ¡Gracias por tu compra!',
  cancelled: 'Este pedido fue cancelado. Si crees que es un error, escríbenos.',
}

const formatDate = (iso) => {
  try { return new Date(iso).toLocaleDateString('es-MX', { day: 'numeric', month: 'long', year: 'numeric' }) } catch { return '' }
}

export default function OrderTracking() {
  const [params, setParams] = useSearchParams()
  const [input, setInput] = useState(params.get('n') || '')
  const [state, setState] = useState('idle') // idle | loading | found | notfound | error | invalid
  const [order, setOrder] = useState(null)

  const lookUp = async (raw) => {
    const id = cleanOrderId(raw)
    if (!id) { setState('invalid'); setOrder(null); return }
    setState('loading')
    await loadPublicStore() // so we know which store this visitor is in
    const result = await fetchOrderForTracking(id)
    if (result === null) { setState('error'); return }
    if (result === false) { setState('notfound'); setOrder(null); return }
    setOrder(result)
    setState('found')
  }

  useEffect(() => {
    const fromLink = params.get('n')
    if (fromLink) lookUp(fromLink)
  }, [])

  const handleSubmit = (e) => {
    e.preventDefault()
    const id = cleanOrderId(input)
    if (id) {
      const next = new URLSearchParams(params)
      next.set('n', id)
      setParams(next, { replace: true })
    }
    lookUp(input)
  }

  const status = order?.status || 'pending'
  const cancelled = status === 'cancelled'
  const progress = PROGRESS[status] ?? 0

  return (
    <div className="max-w-xl mx-auto px-4 py-10 min-h-[60vh]">
      <h1 className="text-2xl font-bold text-gray-900 text-center">Seguimiento de pedido</h1>
      <p className="text-sm text-gray-500 text-center mt-1">Escribe tu número de pedido. Viene en el correo de confirmación.</p>

      <form onSubmit={handleSubmit} className="mt-6 flex gap-2">
        <input
          type="text"
          value={input}
          onChange={e => setInput(e.target.value)}
          placeholder="Ej. ORD-MXZ4SL9E0BH"
          autoComplete="off"
          autoCapitalize="characters"
          maxLength={30}
          className="flex-1 px-4 py-3 border border-gray-200 rounded-xl text-sm font-mono uppercase focus:outline-none focus:ring-2 focus:ring-shopify-green"
        />
        <button type="submit" disabled={state === 'loading' || !input.trim()} className="bg-shopify-green hover:bg-shopify-green-hover disabled:opacity-60 text-white font-semibold px-5 rounded-xl text-sm transition-colors flex items-center gap-2">
          <Search size={15} /> {state === 'loading' ? 'Buscando…' : 'Buscar'}
        </button>
      </form>

      {state === 'invalid' && <p className="mt-4 text-sm text-red-600 bg-red-50 rounded-lg px-4 py-3">Ese número no parece de un pedido. Empieza con ORD- seguido de letras y números.</p>}
      {state === 'notfound' && <p className="mt-4 text-sm text-amber-700 bg-amber-50 rounded-lg px-4 py-3">No encontramos un pedido con ese número en esta tienda. Revisa que esté completo.</p>}
      {state === 'error' && <p className="mt-4 text-sm text-red-600 bg-red-50 rounded-lg px-4 py-3">No pudimos consultar tu pedido. Revisa tu conexión e inténtalo de nuevo.</p>}

      {state === 'found' && order && (
        <div className="mt-6 bg-white rounded-2xl border border-gray-200 shadow-sm p-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs text-gray-500">Pedido</p>
              <p className="text-sm font-mono font-semibold text-gray-900">{order.id}</p>
            </div>
            {order.createdAt && <p className="text-xs text-gray-500 text-right">{formatDate(order.createdAt)}</p>}
          </div>

          {cancelled ? (
            <div className="mt-5 flex items-center gap-3 bg-red-50 text-red-700 rounded-xl px-4 py-3">
              <XCircle size={20} className="flex-shrink-0" />
              <p className="text-sm font-medium">Pedido cancelado</p>
            </div>
          ) : (
            <ol className="mt-6 flex items-start">
              {STEPS.map((s, i) => {
                const done = i <= progress
                const Icon = s.icon
                return (
                  <li key={s.key} className="flex-1 flex flex-col items-center relative">
                    {i > 0 && <span className={`absolute top-4 right-1/2 w-full h-0.5 ${done ? 'bg-shopify-green' : 'bg-gray-200'}`} />}
                    <span className={`relative z-10 w-8 h-8 rounded-full flex items-center justify-center ${done ? 'bg-shopify-green text-white' : 'bg-gray-100 text-gray-400'}`}>
                      <Icon size={15} />
                    </span>
                    <span className={`mt-2 text-[11px] text-center ${i === progress ? 'font-semibold text-gray-900' : done ? 'text-gray-700' : 'text-gray-400'}`}>{s.label}</span>
                  </li>
                )
              })}
            </ol>
          )}

          <p className="mt-5 text-sm text-gray-600">{MESSAGES[status] || MESSAGES.pending}</p>

          <div className="mt-5 pt-5 border-t border-gray-100 space-y-2">
            {(order.items || []).map((it, i) => (
              <div key={i} className="flex items-center justify-between gap-3 text-sm">
                <span className="text-gray-700 flex items-center gap-2 min-w-0">
                  <Package size={14} className="text-gray-400 flex-shrink-0" />
                  <span className="truncate">{it.name} × {it.qty}</span>
                </span>
                <span className="text-gray-900 flex-shrink-0">${(Number(it.price) * Number(it.qty)).toLocaleString()}</span>
              </div>
            ))}
            {order.shipping && (
              <div className="flex items-center justify-between text-sm text-gray-600">
                <span>{order.shipping.name}</span>
                <span>{Number(order.shipping.price) > 0 ? `$${Number(order.shipping.price).toLocaleString()}` : 'Gratis'}</span>
              </div>
            )}
            <div className="flex items-center justify-between text-sm font-semibold text-gray-900 pt-2 border-t border-gray-100">
              <span>Total</span>
              <span>${Number(order.total || 0).toLocaleString()} MXN</span>
            </div>
            {order.paymentMethod && <p className="text-xs text-gray-500 pt-1">Pago: {order.paymentMethod}</p>}
          </div>
        </div>
      )}

      <p className="text-center mt-8">
        <Link to="/tienda" className="text-sm text-shopify-green font-medium hover:underline">Volver a la tienda</Link>
      </p>
    </div>
  )
}
