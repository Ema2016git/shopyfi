import { Link } from 'react-router-dom'
import { Zap, Mail, Instagram, Facebook, Twitter } from 'lucide-react'

export default function Footer() {
  return (
    <footer className="bg-shopify-surface-dark text-white mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="col-span-2 md:col-span-1">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 bg-shopify-green rounded-lg flex items-center justify-center">
                <Zap size={18} />
              </div>
              <span className="text-lg font-bold">shopyfi</span>
            </div>
            <p className="text-sm text-gray-400 leading-relaxed">
              Tu tienda de moda y estilo de vida. Productos de calidad con envío rápido.
            </p>
            <div className="flex gap-3 mt-4">
              {[Instagram, Facebook, Twitter].map((Icon, i) => (
                <button key={i} className="w-9 h-9 bg-white/10 hover:bg-white/20 rounded-lg flex items-center justify-center transition-colors">
                  <Icon size={16} />
                </button>
              ))}
            </div>
          </div>

          {/* Links */}
          <div>
            <h4 className="font-semibold text-sm mb-3">Tienda</h4>
            <div className="space-y-2">
              {['Ropa', 'Calzado', 'Accesorios', 'Electrónica', 'Ofertas'].map((item) => (
                <Link key={item} to="/tienda" className="block text-sm text-gray-400 hover:text-white transition-colors">
                  {item}
                </Link>
              ))}
            </div>
          </div>

          <div>
            <h4 className="font-semibold text-sm mb-3">Ayuda</h4>
            <div className="space-y-2">
              {['Contacto', 'Envíos', 'Devoluciones', 'FAQ', 'Tallas'].map((item) => (
                <a key={item} href="#" className="block text-sm text-gray-400 hover:text-white transition-colors">
                  {item}
                </a>
              ))}
            </div>
          </div>

          <div>
            <h4 className="font-semibold text-sm mb-3">Newsletter</h4>
            <p className="text-sm text-gray-400 mb-3">Recibe ofertas exclusivas</p>
            <div className="flex gap-2">
              <input
                type="email"
                placeholder="tu@email.com"
                className="flex-1 px-3 py-2 bg-white/10 border border-white/10 rounded-lg text-sm placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-shopify-green"
              />
              <button className="px-3 py-2 bg-shopify-green hover:bg-shopify-green-hover rounded-lg transition-colors">
                <Mail size={16} />
              </button>
            </div>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs text-gray-500">© 2026 Shopyfi. Todos los derechos reservados.</p>
          <div className="flex gap-4 text-xs text-gray-500">
            <a href="#" className="hover:text-white">Privacidad</a>
            <a href="#" className="hover:text-white">Términos</a>
            <a href="#" className="hover:text-white">Cookies</a>
          </div>
        </div>
      </div>
    </footer>
  )
}
