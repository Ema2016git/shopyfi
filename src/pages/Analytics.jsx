import {
  DollarSign,
  TrendingUp,
  Eye,
  ShoppingCart,
  BarChart3,
  ArrowRight,
  Lock,
} from 'lucide-react'

export default function Analytics() {
  return (
    <div className="p-4 lg:p-6 space-y-6 max-w-[1400px] mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-shopify-text">Analíticas</h1>
          <p className="text-sm text-shopify-text-subdued">Resumen del rendimiento de tu tienda</p>
        </div>
        <div className="flex gap-2">
          <select className="shopify-input text-sm w-auto">
            <option>Últimos 30 días</option>
            <option>Últimos 7 días</option>
            <option>Este mes</option>
          </select>
        </div>
      </div>

      {/* KPIs - Zeros */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Ingresos', value: '$0.00', icon: DollarSign, color: 'bg-emerald-50 text-emerald-600' },
          { label: 'Sesiones', value: '0', icon: Eye, color: 'bg-blue-50 text-blue-600' },
          { label: 'Conversión', value: '0%', icon: TrendingUp, color: 'bg-purple-50 text-purple-600' },
          { label: 'Valor medio', value: '$0.00', icon: ShoppingCart, color: 'bg-orange-50 text-orange-600' },
        ].map((kpi) => (
          <div key={kpi.label} className="shopify-card p-5">
            <div className="flex items-center justify-between mb-3">
              <div className={`p-2 rounded-lg ${kpi.color}`}>
                <kpi.icon size={18} />
              </div>
            </div>
            <p className="text-2xl font-bold text-shopify-text">{kpi.value}</p>
            <p className="text-xs text-shopify-text-subdued mt-1">{kpi.label}</p>
          </div>
        ))}
      </div>

      {/* Empty Chart Placeholder */}
      <div className="shopify-card p-5">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="font-semibold text-shopify-text">Ventas totales</h3>
            <p className="text-sm text-shopify-text-subdued">Últimos 30 días</p>
          </div>
        </div>
        <div className="h-[250px] flex items-center justify-center border-2 border-dashed border-shopify-border rounded-xl">
          <div className="text-center">
            <BarChart3 size={40} className="text-shopify-border mx-auto mb-3" />
            <p className="text-sm text-shopify-text-subdued">Las gráficas aparecerán cuando tengas ventas</p>
          </div>
        </div>
      </div>

      {/* More empty sections */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="shopify-card p-5">
          <h3 className="font-semibold text-shopify-text mb-2">Tasa de conversión</h3>
          <p className="text-sm text-shopify-text-subdued mb-4">Últimos 7 días</p>
          <div className="h-[180px] flex items-center justify-center border-2 border-dashed border-shopify-border rounded-xl">
            <div className="text-center">
              <TrendingUp size={32} className="text-shopify-border mx-auto mb-2" />
              <p className="text-xs text-shopify-text-subdued">Sin datos aún</p>
            </div>
          </div>
        </div>

        <div className="shopify-card p-5">
          <h3 className="font-semibold text-shopify-text mb-2">Fuentes de tráfico</h3>
          <p className="text-sm text-shopify-text-subdued mb-4">Distribución de sesiones</p>
          <div className="h-[180px] flex items-center justify-center border-2 border-dashed border-shopify-border rounded-xl">
            <div className="text-center">
              <Eye size={32} className="text-shopify-border mx-auto mb-2" />
              <p className="text-xs text-shopify-text-subdued">Sin tráfico registrado</p>
            </div>
          </div>
        </div>
      </div>

      {/* Locked features */}
      <div className="shopify-card p-5">
        <div className="flex items-center gap-4">
          <div className="p-3 rounded-xl bg-amber-50">
            <Lock size={22} className="text-amber-600" />
          </div>
          <div className="flex-1">
            <h3 className="font-semibold text-shopify-text">Reportes avanzados</h3>
            <p className="text-sm text-shopify-text-subdued">
              Accede a reportes detallados de finanzas, productos y comportamiento de clientes con un plan superior.
            </p>
          </div>
          <button className="shopify-btn-secondary text-sm whitespace-nowrap flex items-center gap-1.5">
            Ver planes
            <ArrowRight size={14} />
          </button>
        </div>
      </div>
    </div>
  )
}
