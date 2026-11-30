import { useState } from 'react'
import {
  Plus,
  Search,
  Filter,
  MoreHorizontal,
  ChevronDown,
  ArrowUpDown,
  Download,
  Upload,
  Edit2,
  Trash2,
  Eye,
  Copy,
  Archive,
  Package,
  Image,
  ArrowRight,
} from 'lucide-react'

export default function Products() {
  const [products] = useState([])

  return (
    <div className="p-4 lg:p-6 space-y-4 max-w-[1400px] mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <h1 className="text-xl font-semibold text-shopify-text">Productos</h1>
        <div className="flex gap-2">
          <button className="shopify-btn-secondary text-sm flex items-center gap-1.5">
            <Download size={15} />
            <span className="hidden sm:inline">Importar</span>
          </button>
          <button className="shopify-btn-primary text-sm flex items-center gap-1.5">
            <Plus size={15} />
            Agregar producto
          </button>
        </div>
      </div>

      {/* Empty State */}
      <div className="shopify-card">
        <div className="p-12 text-center">
          <div className="w-20 h-20 bg-shopify-surface rounded-2xl flex items-center justify-center mx-auto mb-5">
            <Package size={40} className="text-shopify-text-subdued" />
          </div>
          <h2 className="text-lg font-semibold text-shopify-text">Agrega tus productos</h2>
          <p className="text-sm text-shopify-text-subdued mt-2 max-w-md mx-auto">
            Empieza agregando los productos que quieres vender. Puedes agregar fotos, precios, variantes e inventario.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mt-6">
            <button className="shopify-btn-primary text-sm flex items-center gap-2">
              <Plus size={15} />
              Agregar producto
            </button>
            <button className="shopify-btn-secondary text-sm flex items-center gap-2">
              <Upload size={15} />
              Importar productos
            </button>
          </div>

          {/* Quick tips */}
          <div className="mt-10 grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-2xl mx-auto text-left">
            {[
              {
                icon: Image,
                titulo: 'Agrega fotos',
                desc: 'Las fotos de alta calidad ayudan a vender más',
              },
              {
                icon: Package,
                titulo: 'Gestiona inventario',
                desc: 'Controla el stock de cada variante',
              },
              {
                icon: ArrowRight,
                titulo: 'Publica',
                desc: 'Publica en tu tienda online y redes sociales',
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
