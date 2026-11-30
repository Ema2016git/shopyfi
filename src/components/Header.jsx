import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Search, ShoppingBag, User, Menu, X, Heart, Zap } from 'lucide-react'
import { useCart } from '../context/CartContext'

export default function Header({ user, onLogout }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const { totalItems, setIsOpen } = useCart()
  const navigate = useNavigate()

  const handleSearch = (e) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      navigate(`/tienda?q=${encodeURIComponent(searchQuery)}`)
      setSearchOpen(false)
      setSearchQuery('')
    }
  }

  return (
    <>
      {/* Announcement Bar */}
      <div className="bg-shopify-green-dark text-white text-center py-2 px-4">
        <p className="text-xs sm:text-sm font-medium">
          🎉 Envío gratis en pedidos mayores a $50 · Usa el código <span className="font-bold">BIENVENIDO10</span> para 10% de descuento
        </p>
      </div>

      {/* Main Header */}
      <header className="sticky top-0 z-50 bg-white border-b border-gray-100 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between h-16">
            {/* Mobile menu */}
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="lg:hidden p-2 -ml-2 hover:bg-gray-100 rounded-lg"
            >
              {menuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>

            {/* Logo */}
            <Link to="/" className="flex items-center gap-2">
              <div className="w-8 h-8 bg-shopify-green rounded-lg flex items-center justify-center">
                <Zap size={18} className="text-white" />
              </div>
              <span className="text-xl font-bold text-shopify-text hidden sm:block">shopyfi</span>
            </Link>

            {/* Desktop Nav */}
            <nav className="hidden lg:flex items-center gap-8 ml-10">
              <Link to="/" className="text-sm font-medium text-shopify-text hover:text-shopify-green transition-colors">
                Inicio
              </Link>
              <Link to="/tienda" className="text-sm font-medium text-shopify-text hover:text-shopify-green transition-colors">
                Tienda
              </Link>
              <Link to="/tienda?cat=ropa" className="text-sm font-medium text-shopify-text hover:text-shopify-green transition-colors">
                Ropa
              </Link>
              <Link to="/tienda?cat=calzado" className="text-sm font-medium text-shopify-text hover:text-shopify-green transition-colors">
                Calzado
              </Link>
              <Link to="/tienda?cat=accesorios" className="text-sm font-medium text-shopify-text hover:text-shopify-green transition-colors">
                Accesorios
              </Link>
              <Link to="/tienda?cat=electronica" className="text-sm font-medium text-shopify-text hover:text-shopify-green transition-colors">
                Electrónica
              </Link>
            </nav>

            {/* Right Icons */}
            <div className="flex items-center gap-1">
              <button
                onClick={() => setSearchOpen(!searchOpen)}
                className="p-2.5 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <Search size={20} className="text-shopify-text" />
              </button>
              <Link to="/cuenta" className="p-2.5 hover:bg-gray-100 rounded-lg transition-colors hidden sm:flex">
                <User size={20} className="text-shopify-text" />
              </Link>
              <button className="p-2.5 hover:bg-gray-100 rounded-lg transition-colors hidden sm:flex">
                <Heart size={20} className="text-shopify-text" />
              </button>
              <button
                onClick={() => setIsOpen(true)}
                className="p-2.5 hover:bg-gray-100 rounded-lg transition-colors relative"
              >
                <ShoppingBag size={20} className="text-shopify-text" />
                {totalItems > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 w-5 h-5 bg-shopify-green text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                    {totalItems}
                  </span>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Search Bar */}
        {searchOpen && (
          <div className="border-t border-gray-100 p-4">
            <form onSubmit={handleSearch} className="max-w-2xl mx-auto relative">
              <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="¿Qué estás buscando?"
                className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-shopify-green focus:border-transparent"
                autoFocus
              />
            </form>
          </div>
        )}

        {/* Mobile Menu */}
        {menuOpen && (
          <div className="lg:hidden border-t border-gray-100 bg-white">
            <nav className="px-4 py-3 space-y-1">
              {[
                { to: '/', label: 'Inicio' },
                { to: '/tienda', label: 'Tienda' },
                { to: '/tienda?cat=ropa', label: 'Ropa' },
                { to: '/tienda?cat=calzado', label: 'Calzado' },
                { to: '/tienda?cat=accesorios', label: 'Accesorios' },
                { to: '/tienda?cat=electronica', label: 'Electrónica' },
              ].map((item) => (
                <Link
                  key={item.label}
                  to={item.to}
                  onClick={() => setMenuOpen(false)}
                  className="block px-3 py-2.5 text-sm font-medium text-shopify-text hover:bg-gray-50 rounded-lg"
                >
                  {item.label}
                </Link>
              ))}
              <hr className="my-2" />
              <Link
                to="/cuenta"
                onClick={() => setMenuOpen(false)}
                className="block px-3 py-2.5 text-sm font-medium text-shopify-text hover:bg-gray-50 rounded-lg"
              >
                Mi cuenta
              </Link>
            </nav>
          </div>
        )}
      </header>
    </>
  )
}
