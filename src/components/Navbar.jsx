import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Menu, X, Zap } from 'lucide-react'

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()

  const navLinks = [
    { label: 'Funciones', to: '/funciones' },
    { label: 'Precios', to: '/precios' },
    { label: 'Recursos', to: '/recursos' },
    { label: 'Empresa', to: '/empresa' },
  ]

  return (
    <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-lg border-b border-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center justify-between h-16">
        <div className="flex items-center gap-10">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-shopify-green rounded-lg flex items-center justify-center">
              <Zap size={18} className="text-white" />
            </div>
            <span className="text-xl font-bold text-shopify-text">shopyfi</span>
          </Link>

          <nav className="hidden lg:flex items-center gap-6">
            {navLinks.map(({ label, to }) => (
              <Link
                key={to}
                to={to}
                className={`text-sm font-medium transition-colors ${
                  pathname === to ? 'text-shopify-text' : 'text-gray-600 hover:text-shopify-text'
                }`}
              >
                {label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="hidden lg:flex items-center gap-3">
          <Link to="/login" className="text-sm font-medium text-gray-600 hover:text-shopify-text transition-colors px-3 py-2">
            Iniciar sesión
          </Link>
          <Link
            to="/iniciar"
            className="bg-shopify-green hover:bg-shopify-green-hover text-white text-sm font-semibold px-5 py-2.5 rounded-xl transition-colors"
          >
            Comenzar prueba gratis
          </Link>
        </div>

        <button onClick={() => setOpen(!open)} className="lg:hidden p-2 hover:bg-gray-100 rounded-lg">
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {open && (
        <div className="lg:hidden border-t border-gray-100 bg-white px-4 py-4 space-y-2">
          {navLinks.map(({ label, to }) => (
            <Link key={to} to={to} onClick={() => setOpen(false)} className="block px-3 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 rounded-lg">
              {label}
            </Link>
          ))}
          <hr className="my-2" />
          <Link to="/login" onClick={() => setOpen(false)} className="block px-3 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 rounded-lg">
            Iniciar sesión
          </Link>
          <Link to="/iniciar" onClick={() => setOpen(false)} className="block w-full text-center bg-shopify-green text-white text-sm font-semibold px-5 py-3 rounded-xl">
            Comenzar prueba gratis
          </Link>
        </div>
      )}
    </header>
  )
}
