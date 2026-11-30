import { useState } from 'react'
import { useSearchParams, Link, useNavigate } from 'react-router-dom'
import {
  Home, Package, ShoppingCart, Users, BarChart3, Megaphone,
  Settings, ChevronRight, ChevronDown, Plus, ArrowUpRight, TrendingUp,
  Eye, DollarSign, Store, Search, Bell, Menu, X, Tag, FileText,
  CreditCard, Globe, Paintbrush, CircleDot, ChevronUp, ExternalLink, LogOut
} from 'lucide-react'

const NAV_ITEMS = [
  { icon: Home, label: 'Inicio', id: 'home' },
  { icon: ShoppingCart, label: 'Pedidos', id: 'orders', badge: '0' },
  { icon: Package, label: 'Productos', id: 'products' },
  { icon: Users, label: 'Clientes', id: 'customers' },
  { icon: FileText, label: 'Contenido', id: 'content' },
  { icon: CreditCard, label: 'Finanzas', id: 'finances' },
  { icon: BarChart3, label: 'Analíticas', id: 'analytics' },
  { icon: Megaphone, label: 'Marketing', id: 'marketing' },
  { icon: Tag, label: 'Descuentos', id: 'discounts' },
]

const SALES_CHANNELS = [
  { icon: Globe, label: 'Tienda online', id: 'online-store' },
]

export default function Admin() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const storeName = searchParams.get('store') || localStorage.getItem('shopyfi_store_name') || 'Mi tienda'
  const storeSlug = storeName.toLowerCase().replace(/\s+/g, '-')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [activeNav, setActiveNav] = useState('home')
  const [channelsOpen, setChannelsOpen] = useState(true)
  const [setupOpen, setSetupOpen] = useState(true)
  const [setupDone, setSetupDone] = useState([])

  const handleLogout = () => {
    sessionStorage.removeItem('admin_unlocked')
    navigate('/')
  }

  const setupSteps = [
    { id: 'product', title: 'Agrega tu primer producto', desc: 'Escribe una descripción, agrega fotos y establece el precio de lo que vendes.', action: 'Agregar producto', nav: 'products' },
    { id: 'theme', title: 'Personaliza tu tema', desc: 'Elige un tema y personaliza los colores, la tipografía y más.', action: 'Personalizar', nav: 'online-store' },
    { id: 'domain', title: 'Agrega un nombre de dominio personalizado', desc: `Tu dominio actual es ${storeSlug}.myshopyfi.com, pero puedes agregar uno personalizado.`, action: 'Configurar', nav: 'settings' },
    { id: 'payments', title: 'Configura un proveedor de pago', desc: 'Elige cómo aceptar pagos en tu tienda.', action: 'Configurar', nav: 'settings' },
    { id: 'name', title: 'Nombra tu tienda', desc: 'Tu tienda necesita un nombre para aparecer en los motores de búsqueda y redes sociales.', action: 'Configurar', nav: 'settings' },
  ]

  const toggleSetupStep = (id) => {
    setSetupDone(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id])
  }

  return (
    <div className="min-h-screen bg-[#f1f1f1] flex">
      {sidebarOpen && (
        <div className="fixed inset-0 bg-black/50 z-40 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Sidebar */}
      <aside className={`fixed lg:static inset-y-0 left-0 z-50 w-[240px] bg-[#1a1a2e] text-[#b5b5c0] flex flex-col text-[13px] transform transition-transform lg:transform-none ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}>
        {/* Store name */}
        <div className="flex items-center gap-2.5 px-3 pt-3.5 pb-2">
          <div className="w-7 h-7 rounded-lg bg-[#2a2a3e] flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
            {storeName.charAt(0).toUpperCase()}
          </div>
          <span className="font-semibold text-white text-sm truncate">{storeName}</span>
          <button onClick={() => setSidebarOpen(false)} className="lg:hidden ml-auto text-[#b5b5c0] hover:text-white">
            <X size={16} />
          </button>
        </div>

        {/* Search */}
        <div className="px-2.5 py-1.5">
          <div className="flex items-center gap-2 bg-[#2a2a3e] rounded-lg px-2.5 py-[7px] text-[#8c8c9a]">
            <Search size={14} />
            <span className="text-xs">Buscar</span>
            <span className="ml-auto text-[10px] bg-[#3a3a4e] px-1.5 py-0.5 rounded text-[#8c8c9a]">⌘K</span>
          </div>
        </div>

        {/* Main nav */}
        <nav className="flex-1 overflow-y-auto px-1.5 py-1">
          {NAV_ITEMS.map(({ icon: Icon, label, id, badge }) => (
            <button
              key={id}
              onClick={() => setActiveNav(id)}
              className={`w-full flex items-center gap-2.5 px-2.5 py-[6px] rounded-lg transition-colors mb-[1px] ${
                activeNav === id
                  ? 'bg-[#2a2a3e] text-white'
                  : 'hover:bg-[#2a2a3e]/50 hover:text-white'
              }`}
            >
              <Icon size={16} strokeWidth={1.8} />
              <span className="flex-1 text-left">{label}</span>
              {badge !== undefined && (
                <span className="bg-[#3a3a4e] text-[10px] px-1.5 py-[1px] rounded-full text-[#8c8c9a]">{badge}</span>
              )}
            </button>
          ))}

          {/* Sales channels */}
          <div className="mt-3 mb-1">
            <button
              onClick={() => setChannelsOpen(!channelsOpen)}
              className="flex items-center gap-1 px-2.5 py-1 text-[11px] text-[#8c8c9a] uppercase tracking-wider hover:text-white transition-colors w-full"
            >
              {channelsOpen ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
              Canales de venta
            </button>
          </div>
          {channelsOpen && SALES_CHANNELS.map(({ icon: Icon, label, id }) => (
            <button
              key={id}
              onClick={() => setActiveNav(id)}
              className={`w-full flex items-center gap-2.5 px-2.5 py-[6px] rounded-lg transition-colors mb-[1px] ${
                activeNav === id
                  ? 'bg-[#2a2a3e] text-white'
                  : 'hover:bg-[#2a2a3e]/50 hover:text-white'
              }`}
            >
              <Icon size={16} strokeWidth={1.8} />
              <span className="flex-1 text-left">{label}</span>
            </button>
          ))}
        </nav>

        {/* Settings + Logout at bottom */}
        <div className="px-1.5 pb-2 space-y-[1px]">
          <button
            onClick={() => setActiveNav('settings')}
            className={`w-full flex items-center gap-2.5 px-2.5 py-[6px] rounded-lg transition-colors ${
              activeNav === 'settings'
                ? 'bg-[#2a2a3e] text-white'
                : 'hover:bg-[#2a2a3e]/50 hover:text-white'
            }`}
          >
            <Settings size={16} strokeWidth={1.8} />
            <span>Configuración</span>
          </button>
          <Link
            to="/tienda"
            className="w-full flex items-center gap-2.5 px-2.5 py-[6px] rounded-lg transition-colors hover:bg-[#2a2a3e]/50 hover:text-white"
          >
            <ExternalLink size={16} strokeWidth={1.8} />
            <span>Ver tienda</span>
          </Link>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-2.5 px-2.5 py-[6px] rounded-lg transition-colors hover:bg-red-500/20 hover:text-red-400 text-[#8c8c9a]"
          >
            <LogOut size={16} strokeWidth={1.8} />
            <span>Cerrar sesión</span>
          </button>
        </div>

        {/* Trial banner */}
        <div className="mx-2.5 mb-2.5 bg-[#2a2a3e] rounded-lg p-3">
          <p className="text-xs text-white font-medium">Prueba gratuita</p>
          <p className="text-[11px] text-[#8c8c9a] mt-0.5">Te quedan 14 días de prueba. Elige un plan.</p>
          <Link to="/precios" className="mt-2 block text-center text-xs font-medium text-white bg-[#404056] hover:bg-[#4a4a60] rounded-lg py-1.5 transition-colors">
            Elegir un plan
          </Link>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top bar */}
        <header className="bg-[#f1f1f1] px-4 sm:px-8 py-3 flex items-center gap-3 sticky top-0 z-10">
          <button onClick={() => setSidebarOpen(true)} className="lg:hidden text-gray-600">
            <Menu size={20} />
          </button>
          <div className="flex-1" />
          <button className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-200 transition-colors text-gray-500">
            <Bell size={18} />
          </button>
          <div className="w-7 h-7 bg-shopify-green rounded-full flex items-center justify-center text-white text-[11px] font-bold">
            {storeName.charAt(0).toUpperCase()}
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 px-4 sm:px-8 pb-8 overflow-auto">
          {activeNav === 'home' && (
            <>
              {/* Setup guide */}
              <div className="bg-white rounded-xl border border-gray-200/80 shadow-sm overflow-hidden mb-4 max-w-[800px]">
                <button
                  onClick={() => setSetupOpen(!setupOpen)}
                  className="w-full px-5 py-4 flex items-center justify-between hover:bg-gray-50/50 transition-colors"
                >
                  <div>
                    <h2 className="text-sm font-semibold text-gray-900 text-left">Guía de configuración</h2>
                    <p className="text-xs text-gray-500 mt-0.5 text-left">{setupDone.length} de {setupSteps.length} completados</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-24 bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-shopify-green h-2 rounded-full transition-all"
                        style={{ width: `${(setupDone.length / setupSteps.length) * 100}%` }}
                      />
                    </div>
                    {setupOpen ? <ChevronUp size={16} className="text-gray-400" /> : <ChevronDown size={16} className="text-gray-400" />}
                  </div>
                </button>

                {setupOpen && (
                  <div className="border-t border-gray-100">
                    {setupSteps.map((step, i) => {
                      const done = setupDone.includes(step.id)
                      return (
                        <div key={step.id} className={`flex gap-3 px-5 py-3.5 ${i > 0 ? 'border-t border-gray-50' : ''} hover:bg-gray-50/50 transition-colors`}>
                          <button
                            onClick={() => toggleSetupStep(step.id)}
                            className="mt-0.5 flex-shrink-0"
                          >
                            {done ? (
                              <div className="w-5 h-5 rounded-full bg-shopify-green flex items-center justify-center">
                                <svg width="10" height="8" viewBox="0 0 10 8" fill="none"><path d="M1 4L3.5 6.5L9 1" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
                              </div>
                            ) : (
                              <div className="w-5 h-5 rounded-full border-2 border-gray-300 hover:border-shopify-green transition-colors" />
                            )}
                          </button>
                          <div className="flex-1 min-w-0">
                            <p className={`text-sm font-medium ${done ? 'text-gray-400 line-through' : 'text-gray-900'}`}>{step.title}</p>
                            {!done && <p className="text-xs text-gray-500 mt-0.5">{step.desc}</p>}
                          </div>
                          {!done && (
                            <button
                              onClick={() => setActiveNav(step.nav)}
                              className="flex-shrink-0 text-xs font-medium text-shopify-green hover:text-shopify-green-hover transition-colors"
                            >
                              {step.action}
                            </button>
                          )}
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>

              {/* Analytics cards */}
              <div className="max-w-[800px]">
                <div className="flex items-center justify-between mb-3">
                  <h2 className="text-sm font-semibold text-gray-900">Hoy</h2>
                  <button onClick={() => setActiveNav('analytics')} className="text-xs text-shopify-green font-medium hover:underline">Ver reportes</button>
                </div>

                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
                  {[
                    { label: 'Ventas totales', value: '$0.00' },
                    { label: 'Sesiones de tienda', value: '0' },
                    { label: 'Pedidos', value: '0' },
                    { label: 'Tasa de conversión', value: '0%' },
                  ].map((stat) => (
                    <div key={stat.label} className="bg-white rounded-xl border border-gray-200/80 shadow-sm p-4">
                      <p className="text-xs text-gray-500 mb-1">{stat.label}</p>
                      <p className="text-2xl font-semibold text-gray-900">{stat.value}</p>
                    </div>
                  ))}
                </div>

                {/* Activity */}
                <div className="bg-white rounded-xl border border-gray-200/80 shadow-sm p-5 mb-4">
                  <h3 className="text-sm font-semibold text-gray-900 mb-4">Actividad reciente</h3>
                  <div className="text-center py-8">
                    <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
                      <ShoppingCart size={20} className="text-gray-400" />
                    </div>
                    <p className="text-sm text-gray-500">No hay actividad para mostrar</p>
                    <p className="text-xs text-gray-400 mt-1">Cuando recibas pedidos, aparecerán aquí.</p>
                  </div>
                </div>

                {/* Product & marketing row */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="bg-white rounded-xl border border-gray-200/80 shadow-sm p-5">
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="text-sm font-semibold text-gray-900">Productos populares</h3>
                    </div>
                    <div className="text-center py-6">
                      <Package size={20} className="text-gray-300 mx-auto mb-2" />
                      <p className="text-xs text-gray-500">Todavía no tienes productos</p>
                      <button onClick={() => setActiveNav('products')} className="mt-3 text-xs font-medium text-shopify-green hover:underline flex items-center gap-1 mx-auto">
                        <Plus size={12} /> Agregar producto
                      </button>
                    </div>
                  </div>

                  <div className="bg-white rounded-xl border border-gray-200/80 shadow-sm p-5">
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="text-sm font-semibold text-gray-900">Marketing</h3>
                    </div>
                    <div className="text-center py-6">
                      <Megaphone size={20} className="text-gray-300 mx-auto mb-2" />
                      <p className="text-xs text-gray-500">Crea tu primera campaña</p>
                      <button onClick={() => setActiveNav('marketing')} className="mt-3 text-xs font-medium text-shopify-green hover:underline flex items-center gap-1 mx-auto">
                        <Plus size={12} /> Crear campaña
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}

          {activeNav === 'orders' && (
            <div className="max-w-[800px]">
              <div className="flex items-center justify-between mb-4">
                <h1 className="text-xl font-semibold text-gray-900">Pedidos</h1>
              </div>
              <div className="bg-white rounded-xl border border-gray-200/80 shadow-sm">
                <div className="p-5 border-b border-gray-100">
                  <div className="flex items-center gap-2">
                    <div className="flex-1 relative">
                      <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                      <input type="text" placeholder="Buscar pedidos" className="w-full pl-9 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-shopify-green focus:bg-white" />
                    </div>
                  </div>
                </div>
                <div className="text-center py-16">
                  <ShoppingCart size={32} className="text-gray-300 mx-auto mb-3" />
                  <p className="text-sm font-medium text-gray-900 mb-1">Tus pedidos aparecerán aquí</p>
                  <p className="text-xs text-gray-500 max-w-xs mx-auto">Cuando tus clientes hagan una compra, podrás administrar todo desde esta sección.</p>
                </div>
              </div>
            </div>
          )}

          {activeNav === 'products' && (
            <div className="max-w-[800px]">
              <div className="flex items-center justify-between mb-4">
                <h1 className="text-xl font-semibold text-gray-900">Productos</h1>
                <div className="flex items-center gap-2">
                  <button className="text-sm border border-gray-200 px-3 py-1.5 rounded-lg hover:bg-gray-50 transition-colors">Importar</button>
                  <button className="text-sm bg-shopify-green hover:bg-shopify-green-hover text-white px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1">
                    <Plus size={14} /> Agregar producto
                  </button>
                </div>
              </div>
              <div className="bg-white rounded-xl border border-gray-200/80 shadow-sm">
                <div className="p-5 border-b border-gray-100">
                  <div className="flex items-center gap-2">
                    <div className="flex-1 relative">
                      <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                      <input type="text" placeholder="Buscar productos" className="w-full pl-9 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-shopify-green focus:bg-white" />
                    </div>
                  </div>
                </div>
                <div className="text-center py-16">
                  <Package size={32} className="text-gray-300 mx-auto mb-3" />
                  <p className="text-sm font-medium text-gray-900 mb-1">Agrega tus productos</p>
                  <p className="text-xs text-gray-500 max-w-xs mx-auto mb-4">Empieza agregando los productos que quieres vender. Usa la opción "Importar" si tienes un archivo CSV.</p>
                  <button className="text-sm bg-shopify-green hover:bg-shopify-green-hover text-white px-4 py-2 rounded-lg transition-colors inline-flex items-center gap-1">
                    <Plus size={14} /> Agregar producto
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeNav === 'customers' && (
            <div className="max-w-[800px]">
              <div className="flex items-center justify-between mb-4">
                <h1 className="text-xl font-semibold text-gray-900">Clientes</h1>
                <button className="text-sm bg-shopify-green hover:bg-shopify-green-hover text-white px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1">
                  <Plus size={14} /> Agregar cliente
                </button>
              </div>
              <div className="bg-white rounded-xl border border-gray-200/80 shadow-sm text-center py-16">
                <Users size={32} className="text-gray-300 mx-auto mb-3" />
                <p className="text-sm font-medium text-gray-900 mb-1">Todo sobre tus clientes en un solo lugar</p>
                <p className="text-xs text-gray-500 max-w-xs mx-auto">Administra la información de contacto, el historial de pedidos y más.</p>
              </div>
            </div>
          )}

          {activeNav === 'analytics' && (
            <div className="max-w-[800px]">
              <div className="flex items-center justify-between mb-4">
                <h1 className="text-xl font-semibold text-gray-900">Analíticas</h1>
              </div>
              <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 mb-4">
                {[
                  { label: 'Ventas totales', value: '$0.00' },
                  { label: 'Sesiones', value: '0' },
                  { label: 'Visitantes que regresan', value: '0%' },
                  { label: 'Valor promedio del pedido', value: '$0.00' },
                  { label: 'Tasa de conversión', value: '0%' },
                  { label: 'Pedidos totales', value: '0' },
                ].map((stat) => (
                  <div key={stat.label} className="bg-white rounded-xl border border-gray-200/80 shadow-sm p-4">
                    <p className="text-xs text-gray-500 mb-1">{stat.label}</p>
                    <p className="text-2xl font-semibold text-gray-900">{stat.value}</p>
                    <p className="text-[11px] text-gray-400 mt-1">Sin datos suficientes</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {(activeNav === 'content' || activeNav === 'finances' || activeNav === 'marketing' || activeNav === 'discounts' || activeNav === 'settings' || activeNav === 'online-store') && (
            <div className="max-w-[800px]">
              <div className="flex items-center justify-between mb-4">
                <h1 className="text-xl font-semibold text-gray-900">
                  {activeNav === 'content' && 'Contenido'}
                  {activeNav === 'finances' && 'Finanzas'}
                  {activeNav === 'marketing' && 'Marketing'}
                  {activeNav === 'discounts' && 'Descuentos'}
                  {activeNav === 'settings' && 'Configuración'}
                  {activeNav === 'online-store' && 'Tienda online'}
                </h1>
                {(activeNav === 'discounts' || activeNav === 'marketing') && (
                  <button className="text-sm bg-shopify-green hover:bg-shopify-green-hover text-white px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1">
                    <Plus size={14} /> {activeNav === 'discounts' ? 'Crear descuento' : 'Crear campaña'}
                  </button>
                )}
              </div>

              {activeNav === 'settings' ? (
                <div className="space-y-2">
                  {[
                    { icon: Store, title: 'Detalles de la tienda', desc: 'Nombre, dirección, moneda y más' },
                    { icon: CreditCard, title: 'Pagos', desc: 'Proveedores de pago aceptados' },
                    { icon: Package, title: 'Envío y entrega', desc: 'Tarifas y zonas de envío' },
                    { icon: Globe, title: 'Dominios', desc: 'Administra los dominios de tu tienda' },
                    { icon: Bell, title: 'Notificaciones', desc: 'Emails automáticos a clientes y staff' },
                    { icon: Users, title: 'Usuarios y permisos', desc: 'Administra quién puede acceder a tu tienda' },
                  ].map(({ icon: Icon, title, desc }) => (
                    <button key={title} className="w-full flex items-center gap-4 bg-white rounded-xl border border-gray-200/80 shadow-sm p-4 hover:bg-gray-50 transition-colors text-left">
                      <div className="w-9 h-9 rounded-lg bg-gray-100 flex items-center justify-center flex-shrink-0">
                        <Icon size={18} className="text-gray-500" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900">{title}</p>
                        <p className="text-xs text-gray-500">{desc}</p>
                      </div>
                      <ChevronRight size={16} className="text-gray-400 flex-shrink-0" />
                    </button>
                  ))}
                </div>
              ) : activeNav === 'online-store' ? (
                <div className="space-y-4">
                  <div className="bg-white rounded-xl border border-gray-200/80 shadow-sm p-5">
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <h3 className="text-sm font-semibold text-gray-900">Tema actual</h3>
                        <p className="text-xs text-gray-500 mt-0.5">Dawn (predeterminado)</p>
                      </div>
                      <div className="flex gap-2">
                        <button className="text-xs border border-gray-200 px-3 py-1.5 rounded-lg hover:bg-gray-50">Vista previa</button>
                        <button className="text-xs bg-shopify-green hover:bg-shopify-green-hover text-white px-3 py-1.5 rounded-lg flex items-center gap-1">
                          <Paintbrush size={12} /> Personalizar
                        </button>
                      </div>
                    </div>
                    <div className="bg-gray-100 rounded-lg h-48 flex items-center justify-center">
                      <div className="text-center">
                        <Store size={28} className="text-gray-300 mx-auto mb-2" />
                        <p className="text-xs text-gray-400">Vista previa del tema</p>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="bg-white rounded-xl border border-gray-200/80 shadow-sm text-center py-16">
                  {activeNav === 'discounts' && <Tag size={32} className="text-gray-300 mx-auto mb-3" />}
                  {activeNav === 'marketing' && <Megaphone size={32} className="text-gray-300 mx-auto mb-3" />}
                  {activeNav === 'finances' && <CreditCard size={32} className="text-gray-300 mx-auto mb-3" />}
                  {activeNav === 'content' && <FileText size={32} className="text-gray-300 mx-auto mb-3" />}
                  <p className="text-sm font-medium text-gray-900 mb-1">Próximamente</p>
                  <p className="text-xs text-gray-500">Esta sección estará disponible pronto.</p>
                </div>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  )
}
