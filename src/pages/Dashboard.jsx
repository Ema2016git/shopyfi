import {
  DollarSign,
  ShoppingCart,
  Users,
  TrendingUp,
  Eye,
  Package,
  Paintbrush,
  Globe,
  CreditCard,
  Truck,
  CheckCircle,
  Circle,
  ArrowRight,
  Rocket,
  Store,
  Image,
  Tag,
  Share2,
  Zap,
} from 'lucide-react'

const setupSteps = [
  {
    id: 1,
    titulo: 'Agrega tu primer producto',
    desc: 'Escribe una descripción, agrega fotos y establece el precio de tus productos.',
    icon: Package,
    color: 'bg-blue-50 text-blue-600',
    link: '/products',
    done: false,
  },
  {
    id: 2,
    titulo: 'Personaliza tu tienda online',
    desc: 'Elige un tema y personaliza los colores, fuentes e imágenes de tu tienda.',
    icon: Paintbrush,
    color: 'bg-purple-50 text-purple-600',
    link: '/store',
    done: false,
  },
  {
    id: 3,
    titulo: 'Agrega un dominio personalizado',
    desc: 'Conecta un dominio que ya tienes o compra uno nuevo para tu tienda.',
    icon: Globe,
    color: 'bg-cyan-50 text-cyan-600',
    link: '/store',
    done: false,
  },
  {
    id: 4,
    titulo: 'Configura los pagos',
    desc: 'Selecciona un proveedor de pagos para empezar a aceptar pagos.',
    icon: CreditCard,
    color: 'bg-emerald-50 text-emerald-600',
    link: '/settings',
    done: false,
  },
  {
    id: 5,
    titulo: 'Configura el envío',
    desc: 'Establece las tarifas y zonas de envío para tus productos.',
    icon: Truck,
    color: 'bg-orange-50 text-orange-600',
    link: '/settings',
    done: false,
  },
]

const stats = [
  { label: 'Ventas totales', value: '$0.00', icon: DollarSign, color: 'bg-emerald-50 text-emerald-600' },
  { label: 'Pedidos', value: '0', icon: ShoppingCart, color: 'bg-blue-50 text-blue-600' },
  { label: 'Visitantes', value: '0', icon: Eye, color: 'bg-purple-50 text-purple-600' },
  { label: 'Tasa de conversión', value: '0%', icon: TrendingUp, color: 'bg-orange-50 text-orange-600' },
]

export default function Dashboard({ user }) {
  const completedSteps = 0
  const totalSteps = setupSteps.length

  return (
    <div className="p-4 lg:p-6 space-y-6 max-w-[1400px] mx-auto">
      {/* Free Trial Banner */}
      <div className="bg-gradient-to-r from-shopify-green-dark to-shopify-green rounded-xl p-5 text-white relative overflow-hidden">
        <div className="absolute right-0 top-0 bottom-0 w-1/3 opacity-10">
          <svg viewBox="0 0 200 200" className="h-full w-full">
            <circle cx="150" cy="100" r="120" fill="white" />
            <circle cx="180" cy="60" r="80" fill="white" />
          </svg>
        </div>
        <div className="relative">
          <div className="flex items-center gap-2 mb-2">
            <Zap size={18} />
            <span className="text-sm font-semibold bg-white/20 px-2.5 py-0.5 rounded-full">
              Prueba gratuita
            </span>
          </div>
          <h2 className="text-xl font-bold">¡Bienvenido a Shopyfi, {user?.nombre || 'Usuario'}! 🎉</h2>
          <p className="text-white/80 text-sm mt-1 max-w-xl">
            Tu prueba gratuita de 14 días ha comenzado. Configura tu tienda para empezar a vender.
          </p>
          <div className="flex items-center gap-4 mt-4">
            <div className="flex-1 max-w-xs">
              <div className="flex justify-between text-xs mb-1">
                <span>Progreso de configuración</span>
                <span>{completedSteps}/{totalSteps} pasos</span>
              </div>
              <div className="w-full bg-white/20 rounded-full h-2">
                <div
                  className="bg-white rounded-full h-2 transition-all"
                  style={{ width: `${(completedSteps / totalSteps) * 100}%` }}
                />
              </div>
            </div>
            <span className="text-xs bg-white/20 px-3 py-1 rounded-full">
              14 días restantes
            </span>
          </div>
        </div>
      </div>

      {/* Stats Cards - All zeros */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <div key={stat.label} className="shopify-card p-5">
            <div className="flex items-center justify-between mb-3">
              <div className={`p-2 rounded-lg ${stat.color}`}>
                <stat.icon size={18} />
              </div>
            </div>
            <p className="text-2xl font-bold text-shopify-text">{stat.value}</p>
            <p className="text-xs text-shopify-text-subdued mt-1">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Setup Guide */}
      <div className="shopify-card">
        <div className="p-5 border-b border-shopify-border">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-semibold text-shopify-text flex items-center gap-2">
                <Rocket size={18} className="text-shopify-green" />
                Guía de configuración
              </h3>
              <p className="text-sm text-shopify-text-subdued mt-0.5">
                Completa estos pasos para lanzar tu tienda
              </p>
            </div>
            <span className="text-sm text-shopify-text-subdued">
              {completedSteps} de {totalSteps} completados
            </span>
          </div>
        </div>

        <div className="divide-y divide-shopify-border">
          {setupSteps.map((step) => (
            <div
              key={step.id}
              className="flex items-start gap-4 p-5 hover:bg-shopify-surface/50 transition-colors cursor-pointer group"
            >
              <div className="mt-0.5">
                {step.done ? (
                  <CheckCircle size={22} className="text-shopify-green" />
                ) : (
                  <Circle size={22} className="text-shopify-border group-hover:text-shopify-green transition-colors" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <h4 className={`text-sm font-medium ${step.done ? 'text-shopify-text-subdued line-through' : 'text-shopify-text'}`}>
                  {step.titulo}
                </h4>
                <p className="text-sm text-shopify-text-subdued mt-0.5">{step.desc}</p>
              </div>
              <div className={`p-2.5 rounded-xl ${step.color} flex-shrink-0`}>
                <step.icon size={20} />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {[
          {
            icon: Package,
            label: 'Agregar producto',
            desc: 'Sube tu primer producto para empezar a vender',
            color: 'text-blue-600 bg-blue-50',
            cta: 'Agregar producto',
          },
          {
            icon: Paintbrush,
            label: 'Personalizar tema',
            desc: 'Dale estilo a tu tienda con colores y fuentes',
            color: 'text-purple-600 bg-purple-50',
            cta: 'Personalizar',
          },
          {
            icon: Share2,
            label: 'Compartir tienda',
            desc: 'Comparte tu tienda en redes sociales',
            color: 'text-cyan-600 bg-cyan-50',
            cta: 'Compartir',
          },
        ].map((action) => (
          <div key={action.label} className="shopify-card p-5 hover:shadow-md transition-shadow cursor-pointer group">
            <div className={`p-3 rounded-xl w-fit ${action.color} mb-4`}>
              <action.icon size={22} />
            </div>
            <h3 className="font-semibold text-shopify-text group-hover:text-shopify-green transition-colors">
              {action.label}
            </h3>
            <p className="text-sm text-shopify-text-subdued mt-1 mb-4">{action.desc}</p>
            <span className="text-sm text-shopify-green font-medium flex items-center gap-1 group-hover:gap-2 transition-all">
              {action.cta}
              <ArrowRight size={14} />
            </span>
          </div>
        ))}
      </div>

      {/* Empty Sales Section */}
      <div className="shopify-card p-8">
        <div className="text-center max-w-md mx-auto">
          <div className="w-16 h-16 bg-shopify-surface rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Store size={32} className="text-shopify-text-subdued" />
          </div>
          <h3 className="font-semibold text-shopify-text text-lg">Aún no tienes ventas</h3>
          <p className="text-sm text-shopify-text-subdued mt-2">
            Una vez que agregues productos y recibas tu primer pedido, verás aquí tus estadísticas de ventas y gráficas en tiempo real.
          </p>
          <button className="shopify-btn-primary text-sm mt-5 inline-flex items-center gap-2">
            <Package size={15} />
            Agregar tu primer producto
          </button>
        </div>
      </div>

      {/* Plan Info */}
      <div className="shopify-card p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="p-3 rounded-xl bg-gradient-to-br from-shopify-green/10 to-emerald-100">
              <Zap size={22} className="text-shopify-green" />
            </div>
            <div>
              <h3 className="font-semibold text-shopify-text">Plan Gratuito</h3>
              <p className="text-sm text-shopify-text-subdued">
                Tu prueba gratuita termina el 14 Dic 2026 · Sin cargo hasta entonces
              </p>
            </div>
          </div>
          <button className="shopify-btn-secondary text-sm whitespace-nowrap">
            Ver planes
          </button>
        </div>
      </div>
    </div>
  )
}
