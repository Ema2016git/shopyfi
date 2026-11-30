import {
  Store,
  CreditCard,
  Truck,
  Receipt,
  Users,
  Shield,
  Bell,
  Globe,
  FileText,
  Palette,
  Code,
  Gift,
  ChevronRight,
  MapPin,
  Mail,
  Phone,
  Building2,
  LogOut,
} from 'lucide-react'

const settingSections = [
  {
    title: 'Tienda',
    items: [
      { icon: Store, label: 'Detalles de la tienda', desc: 'Nombre, dirección, contacto' },
      { icon: Globe, label: 'Idiomas', desc: 'Español (principal)' },
      { icon: Receipt, label: 'Impuestos y aranceles', desc: 'Configurar reglas de impuestos' },
      { icon: MapPin, label: 'Ubicaciones', desc: '1 ubicación activa' },
    ],
  },
  {
    title: 'Pagos',
    items: [
      { icon: CreditCard, label: 'Proveedores de pago', desc: 'Shopify Payments, PayPal' },
      { icon: Building2, label: 'Cuenta bancaria', desc: 'Configurar depósitos' },
    ],
  },
  {
    title: 'Envío',
    items: [
      { icon: Truck, label: 'Envío y entrega', desc: 'Zonas, tarifas, paquetes' },
      { icon: Gift, label: 'Tarjetas de regalo', desc: 'Gestionar tarjetas de regalo' },
    ],
  },
  {
    title: 'Cuenta',
    items: [
      { icon: Users, label: 'Plan y permisos', desc: 'Plan Shopify Basic' },
      { icon: Shield, label: 'Seguridad', desc: '2FA activado' },
      { icon: Bell, label: 'Notificaciones', desc: 'Email y push' },
    ],
  },
]

export default function SettingsPage({ user, onLogout }) {
  return (
    <div className="p-4 lg:p-6 space-y-6 max-w-[900px] mx-auto">
      <div>
        <h1 className="text-xl font-semibold text-shopify-text">Configuración</h1>
        <p className="text-sm text-shopify-text-subdued">Gestiona las configuraciones de tu tienda</p>
      </div>

      {/* Store Info Card */}
      <div className="shopify-card p-5">
        <div className="flex items-start gap-4">
          <div className="w-14 h-14 bg-gradient-to-br from-shopify-green to-emerald-400 rounded-xl flex items-center justify-center text-white text-xl font-bold flex-shrink-0">
            MT
          </div>
          <div className="flex-1">
            <h2 className="text-lg font-semibold text-shopify-text">Mi Tienda</h2>
            <p className="text-sm text-shopify-text-subdued">mitienda.myshopify.com</p>
            <div className="flex flex-wrap gap-4 mt-3 text-sm text-shopify-text-subdued">
              <span className="flex items-center gap-1"><Mail size={14} /> contacto@mitienda.com</span>
              <span className="flex items-center gap-1"><Phone size={14} /> +52 55 1234 5678</span>
              <span className="flex items-center gap-1"><MapPin size={14} /> CDMX, México</span>
            </div>
          </div>
          <button className="shopify-btn-secondary text-sm">Editar</button>
        </div>
      </div>

      {/* Plan */}
      <div className="shopify-card p-5">
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-semibold text-shopify-text">Prueba Gratuita</h3>
              <span className="shopify-badge bg-emerald-50 text-emerald-700">Activa</span>
            </div>
            <p className="text-sm text-shopify-text-subdued mt-1">$0 USD · 14 días restantes · Sin cargo hasta que elijas un plan</p>
          </div>
          <button className="shopify-btn-primary text-sm">Elegir plan</button>
        </div>
        <div className="mt-4 grid grid-cols-3 gap-4">
          {[
            { label: 'Productos', value: '10/ilimitados' },
            { label: 'Personal', value: '2 cuentas' },
            { label: 'Almacenamiento', value: '2.3 GB' },
          ].map((item) => (
            <div key={item.label} className="text-center p-3 bg-shopify-surface rounded-lg">
              <p className="text-sm font-semibold text-shopify-text">{item.value}</p>
              <p className="text-xs text-shopify-text-subdued">{item.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Logout */}
      <div className="shopify-card overflow-hidden">
        <button
          onClick={onLogout}
          className="w-full flex items-center gap-4 p-4 hover:bg-red-50 transition-colors text-left group"
        >
          <div className="p-2 rounded-lg bg-red-50 group-hover:bg-red-100 transition-colors">
            <LogOut size={18} className="text-red-500" />
          </div>
          <div className="flex-1">
            <p className="text-sm font-medium text-red-600">Cerrar sesión</p>
            <p className="text-xs text-shopify-text-subdued">Salir de tu cuenta de Shopyfi</p>
          </div>
          <ChevronRight size={16} className="text-red-400" />
        </button>
      </div>

      {/* Settings Sections */}
      {settingSections.map((section) => (
        <div key={section.title} className="shopify-card">
          <div className="px-5 pt-5 pb-3">
            <h3 className="text-xs font-semibold text-shopify-text-subdued uppercase tracking-wider">
              {section.title}
            </h3>
          </div>
          <div className="divide-y divide-shopify-border">
            {section.items.map((item) => (
              <button
                key={item.label}
                className="w-full flex items-center gap-4 p-4 hover:bg-shopify-surface/50 transition-colors text-left"
              >
                <div className="p-2 rounded-lg bg-shopify-surface">
                  <item.icon size={18} className="text-shopify-text-subdued" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-shopify-text">{item.label}</p>
                  <p className="text-xs text-shopify-text-subdued">{item.desc}</p>
                </div>
                <ChevronRight size={16} className="text-shopify-text-subdued flex-shrink-0" />
              </button>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}
