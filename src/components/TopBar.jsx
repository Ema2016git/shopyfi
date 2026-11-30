import { Search, Bell, Menu, HelpCircle, ChevronDown } from 'lucide-react'
import { useState } from 'react'

export default function TopBar({ onMenuClick, user }) {
  const initials = user?.nombre
    ? user.nombre.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2)
    : user?.email?.[0]?.toUpperCase() || 'U'
  const [searchOpen, setSearchOpen] = useState(false)
  const [notifOpen, setNotifOpen] = useState(false)

  return (
    <header className="sticky top-0 z-30 bg-white border-b border-shopify-border">
      <div className="flex items-center gap-3 px-4 h-14">
        <button
          onClick={onMenuClick}
          className="lg:hidden p-2 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <Menu size={20} />
        </button>

        <div className="flex-1 max-w-xl">
          <div className="relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Buscar productos, pedidos, clientes..."
              className="w-full pl-10 pr-4 py-2 bg-shopify-surface border border-shopify-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-shopify-green focus:border-transparent focus:bg-white transition-all"
              onFocus={() => setSearchOpen(true)}
              onBlur={() => setTimeout(() => setSearchOpen(false), 200)}
            />
            {searchOpen && (
              <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-shopify-border rounded-xl shadow-lg p-2 z-50">
                <div className="px-3 py-2 text-xs text-shopify-text-subdued font-medium uppercase">
                  Búsquedas recientes
                </div>
                {['Camiseta Premium', 'Pedido #1032', 'María García'].map((item) => (
                  <button
                    key={item}
                    className="flex items-center gap-2 w-full px-3 py-2 text-sm hover:bg-shopify-surface rounded-lg transition-colors text-left"
                  >
                    <Search size={14} className="text-gray-400" />
                    {item}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1">
          <button className="relative p-2 hover:bg-gray-100 rounded-lg transition-colors">
            <HelpCircle size={20} className="text-shopify-text-subdued" />
          </button>

          <div className="relative">
            <button
              onClick={() => setNotifOpen(!notifOpen)}
              className="relative p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <Bell size={20} className="text-shopify-text-subdued" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-shopify-critical rounded-full"></span>
            </button>

            {notifOpen && (
              <div className="absolute right-0 top-full mt-1 w-80 bg-white border border-shopify-border rounded-xl shadow-lg z-50">
                <div className="p-4 border-b border-shopify-border">
                  <h3 className="font-semibold text-sm">Notificaciones</h3>
                </div>
                <div className="max-h-64 overflow-y-auto">
                  {[
                    { title: 'Nuevo pedido #1032', desc: 'María García - $149.97', time: '5 min' },
                    { title: 'Stock bajo', desc: 'Lentes de Sol Aviator', time: '25 min' },
                    { title: 'Reseña nueva', desc: '5⭐ en Zapatillas Running Pro', time: '4 hrs' },
                  ].map((n, i) => (
                    <div
                      key={i}
                      className="px-4 py-3 hover:bg-shopify-surface border-b border-shopify-border/50 cursor-pointer transition-colors"
                    >
                      <div className="flex justify-between items-start">
                        <p className="text-sm font-medium">{n.title}</p>
                        <span className="text-[11px] text-shopify-text-subdued">{n.time}</span>
                      </div>
                      <p className="text-xs text-shopify-text-subdued mt-0.5">{n.desc}</p>
                    </div>
                  ))}
                </div>
                <div className="p-3 text-center">
                  <button className="text-shopify-green text-sm font-medium hover:underline">
                    Ver todas las notificaciones
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="hidden sm:flex items-center gap-2 ml-2 pl-2 border-l border-shopify-border">
            <div className="w-7 h-7 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-[11px] font-bold text-white">
              {initials}
            </div>
            <ChevronDown size={14} className="text-gray-400" />
          </div>
        </div>
      </div>
    </header>
  )
}
