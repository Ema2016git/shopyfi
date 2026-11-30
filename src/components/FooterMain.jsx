import { Link } from 'react-router-dom'
import { Zap, Instagram, Facebook, Twitter, Youtube } from 'lucide-react'

const cols = [
  {
    title: 'Shopyfi',
    links: [
      { label: 'Acerca de', to: '/empresa' },
      { label: 'Carreras', to: '/empresa' },
      { label: 'Prensa', to: '/empresa' },
      { label: 'Blog', to: '/recursos' },
      { label: 'Partners', to: '/recursos' },
    ],
  },
  {
    title: 'Funciones',
    links: [
      { label: 'Tienda online', to: '/funciones' },
      { label: 'Punto de venta', to: '/funciones' },
      { label: 'Pagos', to: '/funciones' },
      { label: 'Envíos', to: '/funciones' },
      { label: 'Marketing', to: '/funciones' },
      { label: 'Analíticas', to: '/funciones' },
    ],
  },
  {
    title: 'Recursos',
    links: [
      { label: 'Centro de ayuda', to: '/recursos' },
      { label: 'Comunidad', to: '/recursos' },
      { label: 'Guías', to: '/recursos' },
      { label: 'API para desarrolladores', to: '/recursos' },
      { label: 'Temas', to: '/recursos' },
    ],
  },
  {
    title: 'Planes',
    links: [
      { label: 'Starter', to: '/precios' },
      { label: 'Basic', to: '/precios' },
      { label: 'Shopify', to: '/precios' },
      { label: 'Advanced', to: '/precios' },
      { label: 'Plus', to: '/precios' },
    ],
  },
]

export default function FooterMain() {
  return (
    <footer className="bg-shopify-surface-dark text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-8">
          <div className="col-span-2 md:col-span-1">
            <Link to="/" className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 bg-shopify-green rounded-lg flex items-center justify-center">
                <Zap size={18} />
              </div>
              <span className="text-lg font-bold">shopyfi</span>
            </Link>
            <p className="text-sm text-gray-400 leading-relaxed mb-4">
              La plataforma de comercio que te da todo lo que necesitas para vender.
            </p>
            <div className="flex gap-3">
              {[Instagram, Facebook, Twitter, Youtube].map((Icon, i) => (
                <button key={i} className="w-9 h-9 bg-white/10 hover:bg-white/20 rounded-lg flex items-center justify-center transition-colors">
                  <Icon size={16} />
                </button>
              ))}
            </div>
          </div>

          {cols.map((col) => (
            <div key={col.title}>
              <h4 className="font-semibold text-sm mb-3">{col.title}</h4>
              <div className="space-y-2">
                {col.links.map((link) => (
                  <Link key={link.label} to={link.to} className="block text-sm text-gray-400 hover:text-white transition-colors">
                    {link.label}
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-12 pt-8 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-gray-500">© 2026 Shopyfi, Inc. Todos los derechos reservados.</p>
          <div className="flex gap-6 text-xs text-gray-500">
            <Link to="/empresa" className="hover:text-white">Privacidad</Link>
            <Link to="/empresa" className="hover:text-white">Términos</Link>
            <Link to="/" className="hover:text-white">Sitemap</Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
