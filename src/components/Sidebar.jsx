import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard,
  ShoppingBag,
  Package,
  Users,
  BarChart3,
  Tag,
  Settings,
  Store,
  Megaphone,
  CreditCard,
  FileText,
  ChevronDown,
  Zap,
  LogOut,
} from 'lucide-react'

const navItems = [
  { to: '/', icon: LayoutDashboard, label: 'Inicio' },
  { to: '/orders', icon: ShoppingBag, label: 'Pedidos' },
  { to: '/products', icon: Package, label: 'Productos' },
  { to: '/customers', icon: Users, label: 'Clientes' },
  { to: '/analytics', icon: BarChart3, label: 'Analíticas' },
  { to: '/marketing', icon: Megaphone, label: 'Marketing' },
  { to: '/discounts', icon: Tag, label: 'Descuentos' },
]

const secondaryItems = [
  { to: '/store', icon: Store, label: 'Tienda online' },
  { to: '/finances', icon: CreditCard, label: 'Finanzas' },
  { to: '/settings', icon: Settings, label: 'Configuración' },
]

export default function Sidebar({ isOpen, onClose, onLogout }) {
  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed top-0 left-0 z-50 h-full w-[240px] bg-[#1a1a1a] text-white transform transition-transform duration-200 ease-in-out lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center gap-3 px-4 py-4 border-b border-white/10">
          <div className="w-8 h-8 bg-shopify-green rounded-lg flex items-center justify-center">
            <Zap size={18} className="text-white" />
          </div>
          <div className="flex-1 min-w-0">
            <h2 className="text-sm font-semibold truncate">Mi Tienda</h2>
            <p className="text-[11px] text-gray-400 truncate">mitienda.myshopify.com</p>
          </div>
          <ChevronDown size={16} className="text-gray-400 flex-shrink-0" />
        </div>

        <nav className="px-2 py-3 flex-1 overflow-y-auto">
          <div className="space-y-0.5">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2 rounded-lg text-[13px] font-medium transition-colors ${
                    isActive
                      ? 'bg-white/15 text-white'
                      : 'text-gray-300 hover:bg-white/10 hover:text-white'
                  }`
                }
                end={item.to === '/'}
              >
                <item.icon size={18} strokeWidth={1.8} />
                <span className="flex-1">{item.label}</span>
                {item.badge && (
                  <span className="bg-shopify-green/90 text-white text-[11px] font-semibold px-1.5 py-0.5 rounded-full min-w-[20px] text-center">
                    {item.badge}
                  </span>
                )}
              </NavLink>
            ))}
          </div>

          <div className="mt-6 pt-4 border-t border-white/10">
            <p className="px-3 mb-2 text-[11px] text-gray-500 uppercase tracking-wider font-semibold">
              Canales de venta
            </p>
            <div className="space-y-0.5">
              {secondaryItems.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={onClose}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3 py-2 rounded-lg text-[13px] font-medium transition-colors ${
                      isActive
                        ? 'bg-white/15 text-white'
                        : 'text-gray-300 hover:bg-white/10 hover:text-white'
                    }`
                  }
                >
                  <item.icon size={18} strokeWidth={1.8} />
                  <span>{item.label}</span>
                </NavLink>
              ))}
            </div>
          </div>
        </nav>

        <div className="absolute bottom-0 left-0 right-0 p-3 border-t border-white/10">
          <div className="flex items-center gap-3 px-2 py-2 rounded-lg hover:bg-white/10 cursor-pointer transition-colors">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-xs font-bold">
              U
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-[13px] font-medium truncate">Mi Cuenta</p>
              <p className="text-[11px] text-gray-400">Propietario</p>
            </div>
            <button
              onClick={(e) => { e.stopPropagation(); onLogout?.() }}
              className="p-1.5 rounded-lg hover:bg-white/15 text-gray-400 hover:text-red-400 transition-colors"
              title="Cerrar sesión"
            >
              <LogOut size={15} />
            </button>
          </div>
        </div>
      </aside>
    </>
  )
}
