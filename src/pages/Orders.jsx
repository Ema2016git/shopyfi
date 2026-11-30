import { useState } from 'react'
import {
  Search,
  Download,
  ShoppingBag,
  Package,
  Clock,
  Truck,
  RefreshCw,
  ArrowRight,
} from 'lucide-react'

export default function Orders() {
  const [orders] = useState([])

  return (
    <div className="p-4 lg:p-6 space-y-4 max-w-[1400px] mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <h1 className="text-xl font-semibold text-shopify-text">Pedidos</h1>
        <div className="flex gap-2">
          <button className="shopify-btn-primary text-sm flex items-center gap-1.5">
            Crear pedido
          </button>
        </div>
      </div>

      {/* Stats Row - All zeros */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { label: 'Total pedidos', value: '0', icon: Package, color: 'text-blue-600 bg-blue-50' },
          { label: 'En proceso', value: '0', icon: Clock, color: 'text-amber-600 bg-amber-50' },
          { label: 'Enviados hoy', value: '0', icon: Truck, color: 'text-emerald-600 bg-emerald-50' },
          { label: 'Devoluciones', value: '0', icon: RefreshCw, color: 'text-red-600 bg-red-50' },
        ].map((s) => (
          <div key={s.label} className="shopify-card p-4 flex items-center gap-3">
            <div className={`p-2 rounded-lg ${s.color}`}>
              <s.icon size={18} />
            </div>
            <div>
              <p className="text-lg font-bold text-shopify-text">{s.value}</p>
              <p className="text-xs text-shopify-text-subdued">{s.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Empty State */}
      <div className="shopify-card">
        <div className="p-12 text-center">
          <div className="w-20 h-20 bg-shopify-surface rounded-2xl flex items-center justify-center mx-auto mb-5">
            <ShoppingBag size={40} className="text-shopify-text-subdued" />
          </div>
          <h2 className="text-lg font-semibold text-shopify-text">Tus pedidos aparecerán aquí</h2>
          <p className="text-sm text-shopify-text-subdued mt-2 max-w-md mx-auto">
            Cuando tus clientes hagan una compra en tu tienda, los pedidos se mostrarán aquí. También puedes crear pedidos manualmente.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mt-6">
            <button className="shopify-btn-primary text-sm flex items-center gap-2">
              Crear pedido manual
            </button>
            <button className="shopify-btn-secondary text-sm flex items-center gap-2">
              Conocer más
              <ArrowRight size={14} />
            </button>
          </div>

          {/* Info boxes */}
          <div className="mt-10 grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-2xl mx-auto text-left">
            {[
              {
                icon: ShoppingBag,
                titulo: 'Pedidos automáticos',
                desc: 'Los pedidos de tu tienda llegan aquí automáticamente',
              },
              {
                icon: Truck,
                titulo: 'Gestión de envíos',
                desc: 'Administra el envío y seguimiento de cada pedido',
              },
              {
                icon: RefreshCw,
                titulo: 'Reembolsos fáciles',
                desc: 'Procesa devoluciones y reembolsos desde aquí',
              },
            ].map((tip) => (
              <div key={tip.titulo} className="p-4 bg-shopify-surface rounded-xl">
                <tip.icon size={18} className="text-shopify-green mb-2" />
                <p className="text-sm font-medium text-shopify-text">{tip.titulo}</p>
                <p className="text-xs text-shopify-text-subdued mt-0.5">{tip.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
