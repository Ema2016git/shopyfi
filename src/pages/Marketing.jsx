import {
  Megaphone,
  Mail,
  Plus,
  ArrowRight,
  Share2,
  Target,
  Zap,
  TrendingUp,
} from 'lucide-react'

export default function Marketing() {
  return (
    <div className="p-4 lg:p-6 space-y-6 max-w-[1400px] mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-shopify-text">Marketing</h1>
          <p className="text-sm text-shopify-text-subdued">Gestiona tus campañas y automatizaciones</p>
        </div>
        <button className="shopify-btn-primary text-sm flex items-center gap-1.5">
          <Plus size={15} />
          Crear campaña
        </button>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          {
            icon: Mail,
            label: 'Campaña de Email',
            desc: 'Envía emails promocionales a tus suscriptores',
            color: 'text-blue-600 bg-blue-50',
          },
          {
            icon: Share2,
            label: 'Redes Sociales',
            desc: 'Publica tus productos en Instagram y Facebook',
            color: 'text-pink-600 bg-pink-50',
          },
          {
            icon: Zap,
            label: 'Automatización',
            desc: 'Configura flujos automáticos para recuperar carritos',
            color: 'text-purple-600 bg-purple-50',
          },
        ].map((action) => (
          <div key={action.label} className="shopify-card p-5 hover:shadow-md transition-shadow cursor-pointer group">
            <div className={`p-3 rounded-xl w-fit ${action.color} mb-3`}>
              <action.icon size={22} />
            </div>
            <h3 className="font-semibold text-shopify-text group-hover:text-shopify-green transition-colors">
              {action.label}
            </h3>
            <p className="text-sm text-shopify-text-subdued mt-1">{action.desc}</p>
          </div>
        ))}
      </div>

      {/* Empty Campaigns */}
      <div className="shopify-card">
        <div className="p-12 text-center">
          <div className="w-20 h-20 bg-shopify-surface rounded-2xl flex items-center justify-center mx-auto mb-5">
            <Megaphone size={40} className="text-shopify-text-subdued" />
          </div>
          <h2 className="text-lg font-semibold text-shopify-text">Crea tu primera campaña</h2>
          <p className="text-sm text-shopify-text-subdued mt-2 max-w-md mx-auto">
            Las campañas de marketing te ayudan a llegar a más clientes. Empieza creando una campaña de email o publicando en redes sociales.
          </p>
          <button className="shopify-btn-primary text-sm mt-6 inline-flex items-center gap-2">
            <Plus size={15} />
            Crear campaña
          </button>

          <div className="mt-10 grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-2xl mx-auto text-left">
            {[
              {
                icon: Mail,
                titulo: 'Email marketing',
                desc: 'Diseña emails atractivos con plantillas prediseñadas',
              },
              {
                icon: Target,
                titulo: 'Segmentación',
                desc: 'Dirige campañas a grupos específicos de clientes',
              },
              {
                icon: TrendingUp,
                titulo: 'Métricas',
                desc: 'Mide el rendimiento de cada campaña en tiempo real',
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
