import {
  DollarSign,
  CreditCard,
  TrendingUp,
  ArrowUpRight,
  ArrowDownRight,
  Wallet,
  Receipt,
  Building2,
  ArrowRightLeft,
  Download,
} from 'lucide-react'
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts'

const balanceData = [
  { name: 'Sem 1', balance: 12400 },
  { name: 'Sem 2', balance: 15800 },
  { name: 'Sem 3', balance: 14200 },
  { name: 'Sem 4', balance: 18900 },
]

const transactions = [
  { id: 'TXN-001', tipo: 'Venta', desc: 'Pedido #1032', monto: '+$149.97', fecha: '30 Nov 2026', estado: 'Completado' },
  { id: 'TXN-002', tipo: 'Venta', desc: 'Pedido #1031', monto: '+$99.99', fecha: '30 Nov 2026', estado: 'Completado' },
  { id: 'TXN-003', tipo: 'Reembolso', desc: 'Pedido #1028', monto: '-$189.97', fecha: '28 Nov 2026', estado: 'Procesado' },
  { id: 'TXN-004', tipo: 'Pago', desc: 'Transferencia bancaria', monto: '-$5,000.00', fecha: '27 Nov 2026', estado: 'Completado' },
  { id: 'TXN-005', tipo: 'Venta', desc: 'Pedido #1026', monto: '+$79.99', fecha: '27 Nov 2026', estado: 'Completado' },
  { id: 'TXN-006', tipo: 'Comisión', desc: 'Comisión Shopify', monto: '-$234.56', fecha: '25 Nov 2026', estado: 'Deducido' },
]

export default function Finances() {
  return (
    <div className="p-4 lg:p-6 space-y-6 max-w-[1400px] mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-shopify-text">Finanzas</h1>
          <p className="text-sm text-shopify-text-subdued">Resumen financiero de tu tienda</p>
        </div>
        <button className="shopify-btn-secondary text-sm flex items-center gap-1.5">
          <Download size={15} />
          Descargar reporte
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Balance', value: '$18,945', change: '+$3,245', up: true, icon: Wallet, color: 'bg-emerald-50 text-emerald-600' },
          { label: 'Ventas brutas', value: '$95,400', change: '+18.2%', up: true, icon: DollarSign, color: 'bg-blue-50 text-blue-600' },
          { label: 'Reembolsos', value: '$1,234', change: '-12%', up: true, icon: ArrowRightLeft, color: 'bg-orange-50 text-orange-600' },
          { label: 'Ventas netas', value: '$94,166', change: '+16.8%', up: true, icon: TrendingUp, color: 'bg-purple-50 text-purple-600' },
        ].map((stat) => (
          <div key={stat.label} className="shopify-card p-5">
            <div className="flex items-center justify-between mb-3">
              <div className={`p-2 rounded-lg ${stat.color}`}>
                <stat.icon size={18} />
              </div>
              <div className={`flex items-center gap-0.5 text-xs font-medium ${stat.up ? 'text-emerald-600' : 'text-red-500'}`}>
                {stat.up ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
                {stat.change}
              </div>
            </div>
            <p className="text-2xl font-bold text-shopify-text">{stat.value}</p>
            <p className="text-xs text-shopify-text-subdued mt-1">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Balance Chart */}
      <div className="shopify-card p-5">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="font-semibold text-shopify-text">Balance semanal</h3>
            <p className="text-sm text-shopify-text-subdued">Últimas 4 semanas</p>
          </div>
        </div>
        <ResponsiveContainer width="100%" height={250}>
          <AreaChart data={balanceData}>
            <defs>
              <linearGradient id="colorBalance" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#008060" stopOpacity={0.15} />
                <stop offset="95%" stopColor="#008060" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#6d7175' }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 12, fill: '#6d7175' }} axisLine={false} tickLine={false} tickFormatter={(v) => `$${v / 1000}k`} />
            <Tooltip />
            <Area type="monotone" dataKey="balance" stroke="#008060" strokeWidth={2.5} fill="url(#colorBalance)" />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Payment Methods & Transactions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Payment Methods */}
        <div className="shopify-card">
          <div className="p-5 border-b border-shopify-border">
            <h3 className="font-semibold text-shopify-text">Métodos de pago</h3>
          </div>
          <div className="p-4 space-y-3">
            {[
              { icon: CreditCard, label: 'Tarjeta de crédito', desc: 'Visa, Mastercard, Amex', active: true },
              { icon: Building2, label: 'Transferencia', desc: 'Bancaria directa', active: true },
              { icon: Receipt, label: 'PayPal', desc: 'Pagos con PayPal', active: false },
            ].map((method) => (
              <div key={method.label} className="flex items-center gap-3 p-3 bg-shopify-surface rounded-lg">
                <div className="p-2 rounded-lg bg-white">
                  <method.icon size={18} className="text-shopify-text-subdued" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-shopify-text">{method.label}</p>
                  <p className="text-xs text-shopify-text-subdued">{method.desc}</p>
                </div>
                <span className={`shopify-badge ${method.active ? 'bg-emerald-50 text-emerald-700' : 'bg-gray-100 text-gray-500'}`}>
                  {method.active ? 'Activo' : 'Inactivo'}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Transactions */}
        <div className="shopify-card lg:col-span-2">
          <div className="p-5 border-b border-shopify-border flex items-center justify-between">
            <h3 className="font-semibold text-shopify-text">Transacciones recientes</h3>
            <button className="text-sm text-shopify-green font-medium hover:underline">Ver todas</button>
          </div>
          <div className="divide-y divide-shopify-border">
            {transactions.map((tx) => (
              <div key={tx.id} className="flex items-center justify-between p-4 hover:bg-shopify-surface/50 transition-colors">
                <div className="flex items-center gap-3">
                  <div className={`w-2 h-2 rounded-full ${tx.monto.startsWith('+') ? 'bg-emerald-500' : 'bg-red-400'}`} />
                  <div>
                    <p className="text-sm font-medium text-shopify-text">{tx.desc}</p>
                    <p className="text-xs text-shopify-text-subdued">{tx.tipo} · {tx.fecha}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className={`text-sm font-semibold ${tx.monto.startsWith('+') ? 'text-emerald-600' : 'text-red-500'}`}>
                    {tx.monto}
                  </p>
                  <p className="text-xs text-shopify-text-subdued">{tx.estado}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
