import { useState, useEffect } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Search, ShoppingBag, Menu, X, User } from 'lucide-react'
import { useCart } from '../context/CartContext'
import { getProducts } from '../data/products'
import { loadPublicStore } from '../lib/sync'

export default function StoreNav() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const { count, setIsOpen } = useCart()
  const { pathname, search } = useLocation()
  const navigate = useNavigate()

  const [storeName, setStoreName] = useState(() => localStorage.getItem('shopyfi_store_name') || 'Mi tienda')
  const [themeData, setThemeData] = useState(() => {
    try {
      const bid = localStorage.getItem('shopyfi_active_branch')
      if (bid) { const d = localStorage.getItem(`shopyfi_b_${bid}_theme`); if (d) return JSON.parse(d) }
      return JSON.parse(localStorage.getItem('shopyfi_theme') || '{}')
    } catch { return {} }
  })

  useEffect(() => {
    loadPublicStore().then(ok => {
      if (ok) {
        setStoreName(localStorage.getItem('shopyfi_store_name') || 'Mi tienda')
        try {
          const bid = localStorage.getItem('shopyfi_active_branch')
          if (bid) { const d = localStorage.getItem(`shopyfi_b_${bid}_theme`); if (d) { setThemeData(JSON.parse(d)); return } }
          setThemeData(JSON.parse(localStorage.getItem('shopyfi_theme') || '{}'))
        } catch {}
      }
    })
  }, [])

  const themeColor = themeData.primaryColor || '#008060'
  const announcementBar = themeData.announcementBar || ''

  const links = [
    { label: 'Inicio', to: '/tienda' },
    { label: 'Catálogo', to: '/tienda/catalogo' },
    { label: 'Ropa', to: '/tienda/catalogo?cat=Ropa' },
    { label: 'Accesorios', to: '/tienda/catalogo?cat=Accesorios' },
    { label: 'Hogar', to: '/tienda/catalogo?cat=Hogar' },
  ]

  const products = getProducts()
  const searchResults = searchQuery.trim().length > 1
    ? products.filter(p => p.name.toLowerCase().includes(searchQuery.toLowerCase())).slice(0, 5)
    : []

  const handleSearchSubmit = (e) => {
    e.preventDefault()
    const q = searchQuery.trim()
    if (q) {
      setSearchOpen(false)
      setSearchQuery('')
      navigate(`/tienda/catalogo?q=${encodeURIComponent(q)}`)
    }
  }

  const handleUserClick = () => {
    const hasPin = localStorage.getItem('shopyfi_admin_pin')
    if (hasPin) {
      navigate('/admin')
    } else {
      navigate('/login')
    }
  }

  return (
    <>
      {announcementBar && (
        <div className="text-white text-center text-xs py-2 font-medium tracking-wide" style={{ backgroundColor: themeColor }}>
          {announcementBar}
        </div>
      )}
      <header className="sticky top-0 z-50 bg-white border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center justify-between h-14">
          <button onClick={() => setMenuOpen(!menuOpen)} className="lg:hidden text-gray-700">
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>

          <Link to="/tienda" className="text-xl font-bold text-gray-900 tracking-tight uppercase">
            {storeName}
          </Link>

          <nav className="hidden lg:flex items-center gap-6 absolute left-1/2 -translate-x-1/2">
            {links.map(({ label, to }) => (
              <Link
                key={label}
                to={to}
                className={`text-[13px] font-medium transition-colors ${
                  (to.includes('?')
                    ? pathname + decodeURIComponent(search) === to
                    : pathname === to && !(to === '/tienda/catalogo' && search.includes('cat='))) ? 'text-gray-900' : 'text-gray-500 hover:text-gray-900'
                }`}
              >
                {label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <button onClick={() => { setSearchOpen(!searchOpen); setSearchQuery('') }} className="text-gray-700 hover:text-gray-900">
              <Search size={18} />
            </button>
            <button onClick={handleUserClick} className="text-gray-700 hover:text-gray-900 hidden sm:block">
              <User size={18} />
            </button>
            <button onClick={() => setIsOpen(true)} className="relative text-gray-700 hover:text-gray-900">
              <ShoppingBag size={18} />
              {count > 0 && (
                <span className="absolute -top-1.5 -right-1.5 w-4 h-4 text-white text-[10px] font-bold rounded-full flex items-center justify-center" style={{ backgroundColor: themeColor }}>
                  {count}
                </span>
              )}
            </button>
          </div>
        </div>

        {searchOpen && (
          <div className="border-t border-gray-100 px-4 sm:px-6 py-3">
            <div className="max-w-xl mx-auto relative">
              <form onSubmit={handleSearchSubmit}>
                <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  autoFocus
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Buscar productos..."
                  className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-shopify-green focus:border-transparent"
                />
              </form>
              {searchResults.length > 0 && (
                <div className="absolute top-full left-0 right-0 bg-white border border-gray-200 rounded-lg mt-1 shadow-lg z-50 overflow-hidden">
                  {searchResults.map((p) => (
                    <Link
                      key={p.id}
                      to={`/tienda/producto/${p.id}`}
                      onClick={() => { setSearchOpen(false); setSearchQuery('') }}
                      className="flex items-center gap-3 px-4 py-2.5 hover:bg-gray-50 transition-colors"
                    >
                      <img src={p.images[0]} alt={p.name} className="w-10 h-10 rounded object-cover" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 truncate">{p.name}</p>
                        <p className="text-xs text-gray-500">${p.price}</p>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
              {searchQuery.trim().length > 1 && searchResults.length === 0 && (
                <div className="absolute top-full left-0 right-0 bg-white border border-gray-200 rounded-lg mt-1 shadow-lg z-50 p-4 text-center">
                  <p className="text-sm text-gray-500">No se encontraron productos</p>
                </div>
              )}
            </div>
          </div>
        )}

        {menuOpen && (
          <div className="lg:hidden border-t border-gray-100 bg-white px-4 py-3 space-y-1">
            {links.map(({ label, to }) => (
              <Link key={label} to={to} onClick={() => setMenuOpen(false)} className="block px-3 py-2.5 text-sm text-gray-700 hover:bg-gray-50 rounded-lg">
                {label}
              </Link>
            ))}
          </div>
        )}
      </header>
    </>
  )
}
