import { useState } from 'react'
import {
  Plus,
  Download,
  Users,
  UserPlus,
  Mail,
  ArrowRight,
  Heart,
} from 'lucide-react'

export default function Customers() {
  return (
    <div className="p-4 lg:p-6 space-y-4 max-w-[1400px] mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-shopify-text">Clientes</h1>
          <p className="text-sm text-shopify-text-subdued">0 clientes en total</p>
        </div>
        <div className="flex gap-2">
          <button className="shopify-btn-secondary text-sm flex items-center gap-1.5">
            <Download size={15} />
            <span className="hidden sm:inline">Importar</span>
          </button>
          <button className="shopify-btn-primary text-sm flex items-center gap-1.5">
            <Plus size={15} />
            Agregar cliente
          </button>
        </div>
      </div>

      {/* Stats - Zeros */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { label: 'Total clientes', value: '0' },
          { label: 'Nuevos este mes', value: '0' },
          { label: 'Clientes recurrentes', value: '0%' },
          { label: 'Valor promedio', value: '$0.00' },
        ].map((s) => (
          <div key={s.label} className="shopify-card p-4">
            <p className="text-lg font-bold text-shopify-text">{s.value}</p>
            <p className="text-xs text-shopify-text-subdued">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Empty State */}
      <div className="shopify-card">
        <div className="p-12 text-center">
          <div className="w-20 h-20 bg-shopify-surface rounded-2xl flex items-center justify-center mx-auto mb-5">
            <Users size={40} className="text-shopify-text-subdued" />
          </div>
          <h2 className="text-lg font-semibold text-shopify-text">Conoce a tus clientes</h2>
          <p className="text-sm text-shopify-text-subdued mt-2 max-w-md mx-auto">
            Cuando alguien compre en tu tienda o se suscriba, aparecerá aquí. También puedes agregar clientes manualmente o importarlos.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mt-6">
            <button className="shopify-btn-primary text-sm flex items-center gap-2">
              <UserPlus size={15} />
              Agregar cliente
            </button>
            <button className="shopify-btn-secondary text-sm flex items-center gap-2">
              Importar clientes
            </button>
          </div>

          <div className="mt-10 grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-2xl mx-auto text-left">
            {[
              {
                icon: Users,
                titulo: 'Perfiles completos',
                desc: 'Ve el historial de compras y datos de cada cliente',
              },
              {
                icon: Mail,
                titulo: 'Email marketing',
                desc: 'Envía campañas de email a segmentos de clientes',
              },
              {
                icon: Heart,
                titulo: 'Fidelización',
                desc: 'Identifica y premia a tus mejores clientes',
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
