import { Link } from 'react-router-dom'
import { Check, X, Zap, Star, ArrowRight } from 'lucide-react'
import { useState } from 'react'

const plans = [
  {
    nombre: 'Basic',
    precio: 19,
    precioAnual: 14,
    desc: 'Para emprendedores individuales',
    popular: false,
    features: [
      { text: 'Tienda online', included: true },
      { text: 'Productos ilimitados', included: true },
      { text: '2 cuentas de personal', included: true },
      { text: 'Canales de venta', included: true },
      { text: 'Código de descuento', included: true },
      { text: 'Certificado SSL gratis', included: true },
      { text: 'Recuperación de carrito', included: false },
      { text: 'Reportes avanzados', included: false },
      { text: 'Automatizaciones', included: false },
    ],
    comision: '2.9% + 30¢',
  },
  {
    nombre: 'Shopify',
    precio: 49,
    precioAnual: 39,
    desc: 'Para negocios en crecimiento',
    popular: true,
    features: [
      { text: 'Tienda online', included: true },
      { text: 'Productos ilimitados', included: true },
      { text: '5 cuentas de personal', included: true },
      { text: 'Canales de venta', included: true },
      { text: 'Código de descuento', included: true },
      { text: 'Certificado SSL gratis', included: true },
      { text: 'Recuperación de carrito', included: true },
      { text: 'Reportes estándar', included: true },
      { text: 'Automatizaciones', included: false },
    ],
    comision: '2.6% + 30¢',
  },
  {
    nombre: 'Advanced',
    precio: 299,
    precioAnual: 249,
    desc: 'Para escalar tu negocio',
    popular: false,
    features: [
      { text: 'Tienda online', included: true },
      { text: 'Productos ilimitados', included: true },
      { text: '15 cuentas de personal', included: true },
      { text: 'Canales de venta', included: true },
      { text: 'Código de descuento', included: true },
      { text: 'Certificado SSL gratis', included: true },
      { text: 'Recuperación de carrito', included: true },
      { text: 'Reportes avanzados', included: true },
      { text: 'Automatizaciones', included: true },
    ],
    comision: '2.4% + 30¢',
  },
]

export default function Pricing() {
  const [annual, setAnnual] = useState(true)

  return (
    <div className="py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-sm font-semibold text-shopify-green uppercase tracking-wider">Precios</span>
          <h1 className="text-4xl sm:text-5xl font-bold text-shopify-text mt-3">
            Planes para cada etapa de tu negocio
          </h1>
          <p className="text-gray-500 mt-4 text-lg">
            Comienza gratis por 14 días. Después, elige el plan que mejor se adapte a ti.
          </p>

          {/* Toggle */}
          <div className="flex items-center justify-center gap-3 mt-8">
            <span className={`text-sm font-medium ${!annual ? 'text-shopify-text' : 'text-gray-400'}`}>Mensual</span>
            <button
              onClick={() => setAnnual(!annual)}
              className={`w-12 h-6 rounded-full relative transition-colors ${annual ? 'bg-shopify-green' : 'bg-gray-300'}`}
            >
              <div className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${annual ? 'translate-x-6' : 'translate-x-0.5'}`} />
            </button>
            <span className={`text-sm font-medium ${annual ? 'text-shopify-text' : 'text-gray-400'}`}>
              Anual
              <span className="text-xs text-shopify-green ml-1 font-semibold">Ahorra 25%</span>
            </span>
          </div>
        </div>

        {/* Plans */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
          {plans.map((plan) => (
            <div
              key={plan.nombre}
              className={`rounded-2xl p-8 relative ${
                plan.popular
                  ? 'bg-white border-2 border-shopify-green shadow-xl shadow-shopify-green/10 scale-105'
                  : 'bg-white border border-gray-200'
              }`}
            >
              {plan.popular && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-shopify-green text-white text-xs font-bold px-4 py-1 rounded-full flex items-center gap-1">
                  <Star size={12} className="fill-white" /> Más popular
                </div>
              )}

              <h3 className="text-xl font-bold text-shopify-text">{plan.nombre}</h3>
              <p className="text-sm text-gray-500 mt-1">{plan.desc}</p>

              <div className="mt-5">
                <div className="flex items-baseline gap-1">
                  <span className="text-4xl font-extrabold text-shopify-text">
                    ${annual ? plan.precioAnual : plan.precio}
                  </span>
                  <span className="text-gray-500 text-sm">USD/mes</span>
                </div>
                <p className="text-xs text-gray-400 mt-1">Comisión por transacción: {plan.comision}</p>
              </div>

              <Link
                to="/iniciar"
                className={`block text-center w-full mt-6 py-3 rounded-xl text-sm font-semibold transition-colors ${
                  plan.popular
                    ? 'bg-shopify-green hover:bg-shopify-green-hover text-white'
                    : 'bg-gray-900 hover:bg-gray-800 text-white'
                }`}
              >
                Comenzar prueba gratis
              </Link>

              <div className="mt-6 pt-6 border-t border-gray-100 space-y-3">
                {plan.features.map((f) => (
                  <div key={f.text} className="flex items-center gap-2.5">
                    {f.included ? (
                      <Check size={16} className="text-shopify-green flex-shrink-0" />
                    ) : (
                      <X size={16} className="text-gray-300 flex-shrink-0" />
                    )}
                    <span className={`text-sm ${f.included ? 'text-shopify-text' : 'text-gray-400'}`}>
                      {f.text}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Enterprise */}
        <div className="mt-12 max-w-5xl mx-auto">
          <div className="bg-gradient-to-r from-gray-900 to-gray-800 rounded-2xl p-8 sm:p-10 flex flex-col sm:flex-row items-center justify-between gap-6 text-white">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Zap size={18} className="text-amber-400" />
                <span className="text-sm font-semibold text-amber-400">Shopyfi Plus</span>
              </div>
              <h3 className="text-2xl font-bold">¿Necesitas una solución enterprise?</h3>
              <p className="text-gray-400 mt-2 text-sm max-w-lg">
                Para marcas de alto volumen con necesidades avanzadas. Comisiones más bajas, soporte dedicado y personalización ilimitada.
              </p>
            </div>
            <Link
              to="/iniciar"
              className="bg-white text-gray-900 font-semibold px-8 py-3.5 rounded-xl text-sm hover:bg-gray-100 transition-colors whitespace-nowrap flex items-center gap-2"
            >
              Contactar ventas
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
