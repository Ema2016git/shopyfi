import {
  Globe,
  Paintbrush,
  FileText,
  Navigation,
  Eye,
  ExternalLink,
  Layout,
  Code,
  Image,
  Settings,
  ChevronRight,
  Layers,
  Palette,
} from 'lucide-react'

export default function StoreOnline() {
  return (
    <div className="p-4 lg:p-6 space-y-6 max-w-[1400px] mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-shopify-text">Tienda online</h1>
          <p className="text-sm text-shopify-text-subdued">Personaliza tu tienda y gestiona tu contenido</p>
        </div>
        <div className="flex gap-2">
          <button className="shopify-btn-secondary text-sm flex items-center gap-1.5">
            <Eye size={15} />
            Vista previa
          </button>
          <button className="shopify-btn-primary text-sm flex items-center gap-1.5">
            <ExternalLink size={15} />
            Ver tienda
          </button>
        </div>
      </div>

      {/* Theme Preview */}
      <div className="shopify-card overflow-hidden">
        <div className="bg-gradient-to-br from-shopify-green-dark to-shopify-green h-48 sm:h-64 flex items-center justify-center relative">
          <div className="text-center text-white">
            <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center mx-auto mb-4 backdrop-blur-sm">
              <Palette size={32} className="text-white" />
            </div>
            <h2 className="text-2xl font-bold">Dawn Theme</h2>
            <p className="text-white/80 mt-1">Tema actual de tu tienda</p>
          </div>
          <div className="absolute top-4 right-4 flex gap-2">
            <button className="bg-white/20 backdrop-blur-sm text-white text-xs px-3 py-1.5 rounded-lg hover:bg-white/30 transition-colors">
              Cambiar tema
            </button>
          </div>
        </div>
        <div className="p-5 flex flex-wrap gap-3">
          <button className="shopify-btn-primary text-sm flex items-center gap-1.5">
            <Paintbrush size={15} />
            Personalizar
          </button>
          <button className="shopify-btn-secondary text-sm flex items-center gap-1.5">
            <Code size={15} />
            Editar código
          </button>
          <button className="shopify-btn-secondary text-sm flex items-center gap-1.5">
            <Layers size={15} />
            Secciones
          </button>
        </div>
      </div>

      {/* Quick Links */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {[
          {
            icon: FileText,
            label: 'Páginas',
            desc: '8 páginas publicadas',
            items: ['Inicio', 'Nosotros', 'Contacto', 'FAQ'],
          },
          {
            icon: Navigation,
            label: 'Navegación',
            desc: '3 menús configurados',
            items: ['Menú principal', 'Menú footer', 'Menú móvil'],
          },
          {
            icon: Layout,
            label: 'Blog',
            desc: '12 artículos publicados',
            items: ['Tendencias 2027', 'Guía de tallas', 'Cuidado de ropa'],
          },
        ].map((section) => (
          <div key={section.label} className="shopify-card p-5">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 rounded-lg bg-shopify-surface">
                <section.icon size={20} className="text-shopify-text-subdued" />
              </div>
              <div>
                <h3 className="font-semibold text-shopify-text">{section.label}</h3>
                <p className="text-xs text-shopify-text-subdued">{section.desc}</p>
              </div>
            </div>
            <div className="space-y-1">
              {section.items.map((item) => (
                <button
                  key={item}
                  className="w-full flex items-center justify-between px-3 py-2 text-sm hover:bg-shopify-surface rounded-lg transition-colors"
                >
                  <span className="text-shopify-text">{item}</span>
                  <ChevronRight size={14} className="text-shopify-text-subdued" />
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Domain & Preferences */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="shopify-card p-5">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 rounded-lg bg-shopify-surface">
              <Globe size={20} className="text-shopify-text-subdued" />
            </div>
            <div>
              <h3 className="font-semibold text-shopify-text">Dominios</h3>
              <p className="text-xs text-shopify-text-subdued">Gestiona los dominios de tu tienda</p>
            </div>
          </div>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-shopify-surface rounded-lg">
              <div>
                <p className="text-sm font-medium text-shopify-text">mitienda.myshopify.com</p>
                <p className="text-xs text-shopify-text-subdued">Dominio principal</p>
              </div>
              <span className="shopify-badge bg-emerald-50 text-emerald-700">Conectado</span>
            </div>
            <button className="w-full text-center text-sm text-shopify-green font-medium hover:underline py-2">
              + Agregar dominio personalizado
            </button>
          </div>
        </div>

        <div className="shopify-card p-5">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 rounded-lg bg-shopify-surface">
              <Settings size={20} className="text-shopify-text-subdued" />
            </div>
            <div>
              <h3 className="font-semibold text-shopify-text">Preferencias</h3>
              <p className="text-xs text-shopify-text-subdued">SEO y configuración de la tienda</p>
            </div>
          </div>
          <div className="space-y-3">
            {[
              { label: 'Título de la tienda', value: 'Mi Tienda - Moda y Estilo' },
              { label: 'Meta descripción', value: 'La mejor tienda de moda online...' },
              { label: 'Contraseña de tienda', value: 'Desactivada' },
            ].map((pref) => (
              <div key={pref.label} className="flex items-center justify-between p-3 bg-shopify-surface rounded-lg">
                <div>
                  <p className="text-xs text-shopify-text-subdued">{pref.label}</p>
                  <p className="text-sm font-medium text-shopify-text truncate">{pref.value}</p>
                </div>
                <button className="text-shopify-green text-sm hover:underline">Editar</button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
