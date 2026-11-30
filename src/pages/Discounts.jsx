import {
  Tag,
  Plus,
  Percent,
  Truck,
  Gift,
  ArrowRight,
} from 'lucide-react'

export default function Discounts() {
  return (
    <div className="p-4 lg:p-6 space-y-4 max-w-[1400px] mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-shopify-text">Descuentos</h1>
          <p className="text-sm text-shopify-text-subdued">Gestiona códigos de descuento y promociones</p>
        </div>
        <button className="shopify-btn-primary text-sm flex items-center gap-1.5">
          <Plus size={15} />
          Crear descuento
        </button>
      </div>

      {/* Discount Types */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { icon: Percent, label: 'Descuento porcentual', desc: 'Porcentaje de descuento en productos', color: 'text-emerald-600 bg-emerald-50' },
          { icon: Tag, label: 'Monto fijo', desc: 'Cantidad fija de descuento', color: 'text-blue-600 bg-blue-50' },
          { icon: Truck, label: 'Envío gratis', desc: 'Eliminar costo de envío', color: 'text-purple-600 bg-purple-50' },
        ].map((type) => (
          <div key={type.label} className="shopify-card p-5 hover:shadow-md transition-shadow cursor-pointer group">
            <div className={`p-3 rounded-xl w-fit ${type.color} mb-3`}>
              <type.icon size={22} />
            </div>
            <h3 className="font-semibold text-shopify-text group-hover:text-shopify-green transition-colors">
              {type.label}
            </h3>
            <p className="text-sm text-shopify-text-subdued mt-1">{type.desc}</p>
          </div>
        ))}
      </div>

      {/* Empty State */}
      <div className="shopify-card">
        <div className="p-12 text-center">
          <div className="w-20 h-20 bg-shopify-surface rounded-2xl flex items-center justify-center mx-auto mb-5">
            <Tag size={40} className="text-shopify-text-subdued" />
          </div>
          <h2 className="text-lg font-semibold text-shopify-text">Crea tu primer código de descuento</h2>
          <p className="text-sm text-shopify-text-subdued mt-2 max-w-md mx-auto">
            Los descuentos te ayudan a atraer clientes y aumentar las ventas. Crea códigos de descuento, ofertas automáticas y promociones especiales.
          </p>

          <button className="shopify-btn-primary text-sm mt-6 inline-flex items-center gap-2">
            <Plus size={15} />
            Crear descuento
          </button>

          <div className="mt-10 grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-2xl mx-auto text-left">
            {[
              {
                icon: Percent,
                titulo: 'Códigos de descuento',
                desc: 'Crea códigos que tus clientes pueden ingresar al pagar',
              },
              {
                icon: Gift,
                titulo: 'Descuentos automáticos',
                desc: 'Se aplican automáticamente en el carrito',
              },
              {
                icon: Tag,
                titulo: 'Promociones',
                desc: 'Compra X lleva Y, envío gratis y más',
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
