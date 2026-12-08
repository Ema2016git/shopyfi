import { useState, useEffect } from 'react'
import { Brain, ChevronRight, CheckCircle2, AlertTriangle, TrendingUp, Package, CreditCard, Mail, Image, Share2, Truck, Star, X } from 'lucide-react'

function analyzeStore() {
  const tips = []
  const bid = localStorage.getItem('shopyfi_active_branch')

  // Products
  let products = []
  try {
    if (bid) { const d = localStorage.getItem(`shopyfi_b_${bid}_admin_products`); if (d) products = JSON.parse(d) }
    if (products.length === 0) products = JSON.parse(localStorage.getItem('shopyfi_admin_products') || '[]')
  } catch {}

  if (products.length === 0) {
    tips.push({ type: 'critical', icon: Package, text: 'No tienes productos. Agrega al menos 3 para que tu tienda se vea profesional.', action: 'Ir a Productos', nav: 'products' })
  } else if (products.length < 5) {
    tips.push({ type: 'warning', icon: Package, text: `Solo tienes ${products.length} productos. Recomendamos al menos 6 para un catálogo atractivo.`, action: 'Agregar productos', nav: 'products' })
  } else {
    tips.push({ type: 'good', icon: Package, text: `Tienes ${products.length} productos. ¡Buen catálogo!` })
  }

  // Products without images
  const noImg = products.filter(p => !p.image || p.image.includes('unsplash.com'))
  if (noImg.length > 0) {
    tips.push({ type: 'warning', icon: Image, text: `${noImg.length} producto(s) sin imagen propia: ${noImg.map(p => p.name).join(', ')}. Sube fotos reales.`, action: 'Editar productos', nav: 'products' })
  }

  // Products without description
  const noDesc = products.filter(p => !p.description || p.description.length < 10)
  if (noDesc.length > 0) {
    tips.push({ type: 'info', icon: Package, text: `${noDesc.length} producto(s) sin descripción: ${noDesc.slice(0, 3).map(p => p.name).join(', ')}${noDesc.length > 3 ? '...' : ''}. Las descripciones mejoran las ventas.`, action: 'Editar', nav: 'products' })
  }

  // Stock alerts
  const lowStock = products.filter(p => p.stock !== null && p.stock !== undefined && p.stock > 0 && p.stock <= 3)
  const outOfStock = products.filter(p => p.stock === 0)
  if (outOfStock.length > 0) {
    tips.push({ type: 'critical', icon: AlertTriangle, text: `${outOfStock.length} producto(s) agotados: ${outOfStock.map(p => p.name).join(', ')}. Repón stock o quítalos.`, action: 'Ver productos', nav: 'products' })
  }
  if (lowStock.length > 0) {
    tips.push({ type: 'warning', icon: AlertTriangle, text: `Stock bajo en: ${lowStock.map(p => `${p.name} (${p.stock})`).join(', ')}.` })
  }

  // Payments
  let payments = []
  try {
    if (bid) { const d = localStorage.getItem(`shopyfi_b_${bid}_payments`); if (d) payments = JSON.parse(d) }
    if (payments.length === 0) payments = JSON.parse(localStorage.getItem('shopyfi_payments') || '[]')
  } catch {}
  const activePayments = payments.filter(p => p.active)
  if (activePayments.length === 0) {
    tips.push({ type: 'critical', icon: CreditCard, text: '¡No tienes métodos de pago activados! Los clientes no pueden pagarte.', action: 'Configurar pagos', nav: 'settings' })
  } else {
    tips.push({ type: 'good', icon: CreditCard, text: `${activePayments.length} método(s) de pago activos: ${activePayments.map(p => p.name).join(', ')}.` })
  }

  // EmailJS
  let emailjs = {}
  try { emailjs = JSON.parse(localStorage.getItem('shopyfi_emailjs') || '{}') } catch {}
  if (!emailjs.publicKey || !emailjs.serviceId || !emailjs.templateId) {
    tips.push({ type: 'warning', icon: Mail, text: 'El email no está configurado. No puedes enviar newsletters ni confirmaciones.', action: 'Configurar', nav: 'settings' })
  } else {
    tips.push({ type: 'good', icon: Mail, text: 'Email configurado correctamente.' })
  }

  // Social media
  let socials = {}
  try { socials = JSON.parse(localStorage.getItem('shopyfi_socials') || '{}') } catch {}
  const activeSocials = Object.values(socials).filter(v => v && v.trim())
  if (activeSocials.length === 0) {
    tips.push({ type: 'warning', icon: Share2, text: 'No tienes redes sociales configuradas. Agrega Instagram, Facebook y WhatsApp.', action: 'Configurar', nav: 'settings' })
  } else if (!socials.whatsapp) {
    tips.push({ type: 'info', icon: Share2, text: 'Agrega tu WhatsApp para que aparezca el botón verde en la tienda.', action: 'Agregar', nav: 'settings' })
  }

  // Shipping
  let shipping = []
  try {
    if (bid) { const d = localStorage.getItem(`shopyfi_b_${bid}_shipping`); if (d) shipping = JSON.parse(d) }
    if (shipping.length === 0) shipping = JSON.parse(localStorage.getItem('shopyfi_shipping') || '[]')
  } catch {}
  if (shipping.length === 0) {
    tips.push({ type: 'warning', icon: Truck, text: 'No tienes tarifas de envío. Configura al menos una opción.', action: 'Configurar envíos', nav: 'settings' })
  }

  // Testimonials
  let testimonials = []
  try { testimonials = JSON.parse(localStorage.getItem('shopyfi_testimonials') || '[]') } catch {}
  if (testimonials.length === 0) {
    tips.push({ type: 'info', icon: Star, text: 'Agrega testimonios de clientes para generar confianza.', action: 'Agregar', nav: 'content' })
  }

  // Orders / sales
  let orders = []
  try {
    if (bid) { const d = localStorage.getItem(`shopyfi_b_${bid}_orders`); if (d) orders = JSON.parse(d) }
    if (orders.length === 0) orders = JSON.parse(localStorage.getItem('shopyfi_orders') || '[]')
  } catch {}
  if (orders.length > 0) {
    const total = orders.reduce((s, o) => s + (o.total || 0), 0)
    const topProducts = {}
    orders.forEach(o => {
      (o.items || o.cart || []).forEach(item => {
        const name = item.name || 'Producto'
        topProducts[name] = (topProducts[name] || 0) + (item.quantity || 1)
      })
    })
    const sorted = Object.entries(topProducts).sort((a, b) => b[1] - a[1])
    if (sorted.length > 0) {
      tips.push({ type: 'trend', icon: TrendingUp, text: `Más vendido: "${sorted[0][0]}" (${sorted[0][1]} unidades). Total ventas: $${total.toLocaleString()}.` })
    }
  }

  // Subscribers
  let subs = []
  try {
    if (bid) { const d = localStorage.getItem(`shopyfi_b_${bid}_subscribers`); if (d) subs = JSON.parse(d) }
    if (subs.length === 0) subs = JSON.parse(localStorage.getItem('shopyfi_subscribers') || '[]')
  } catch {}
  if (subs.length > 0) {
    tips.push({ type: 'good', icon: Mail, text: `Tienes ${subs.length} suscriptor(es) al newsletter.` })
  }

  return tips
}

const TYPE_STYLES = {
  critical: { bg: 'bg-red-50', border: 'border-red-200', text: 'text-red-700', icon: 'text-red-500', label: 'URGENTE', labelBg: 'bg-red-100 text-red-700' },
  warning: { bg: 'bg-amber-50', border: 'border-amber-200', text: 'text-amber-700', icon: 'text-amber-500', label: 'MEJORAR', labelBg: 'bg-amber-100 text-amber-700' },
  info: { bg: 'bg-blue-50', border: 'border-blue-200', text: 'text-blue-700', icon: 'text-blue-500', label: 'TIP', labelBg: 'bg-blue-100 text-blue-700' },
  good: { bg: 'bg-green-50', border: 'border-green-200', text: 'text-green-700', icon: 'text-green-500', label: 'OK', labelBg: 'bg-green-100 text-green-700' },
  trend: { bg: 'bg-purple-50', border: 'border-purple-200', text: 'text-purple-700', icon: 'text-purple-500', label: 'TENDENCIA', labelBg: 'bg-purple-100 text-purple-700' },
}

export default function AdminAIManager({ onNavigate }) {
  const [tips, setTips] = useState([])
  const [dismissed, setDismissed] = useState(new Set())
  const [collapsed, setCollapsed] = useState(false)

  useEffect(() => {
    setTips(analyzeStore())
  }, [])

  const visible = tips.filter(t => !dismissed.has(t.text))
  const criticals = visible.filter(t => t.type === 'critical')
  const warnings = visible.filter(t => t.type === 'warning')
  const goods = visible.filter(t => t.type === 'good')

  const score = Math.round((goods.length / Math.max(tips.length, 1)) * 100)

  if (tips.length === 0) return null

  return (
    <div className="bg-white rounded-xl border border-gray-200/80 shadow-sm overflow-hidden mb-6">
      {/* Header */}
      <button
        onClick={() => setCollapsed(!collapsed)}
        className="w-full px-5 py-4 flex items-center justify-between hover:bg-gray-50 transition-colors"
      >
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg flex items-center justify-center">
            <Brain size={18} className="text-white" />
          </div>
          <div className="text-left">
            <p className="text-sm font-semibold text-gray-900">IA Manager</p>
            <p className="text-[11px] text-gray-500">
              {criticals.length > 0 ? `${criticals.length} urgente(s)` : 'Tu tienda analizada'}
              {' · '}Salud: {score}%
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className={`w-2.5 h-2.5 rounded-full ${criticals.length > 0 ? 'bg-red-500 animate-pulse' : warnings.length > 0 ? 'bg-amber-400' : 'bg-green-500'}`} />
          <ChevronRight size={16} className={`text-gray-400 transition-transform ${collapsed ? '' : 'rotate-90'}`} />
        </div>
      </button>

      {!collapsed && (
        <div className="px-5 pb-4 space-y-2">
          {/* Score bar */}
          <div className="mb-3">
            <div className="flex items-center justify-between mb-1">
              <span className="text-[10px] text-gray-500 font-medium">Salud de tu tienda</span>
              <span className={`text-[10px] font-bold ${score >= 70 ? 'text-green-600' : score >= 40 ? 'text-amber-600' : 'text-red-600'}`}>{score}%</span>
            </div>
            <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all ${score >= 70 ? 'bg-green-500' : score >= 40 ? 'bg-amber-400' : 'bg-red-500'}`}
                style={{ width: `${score}%` }}
              />
            </div>
          </div>

          {visible.map((tip, i) => {
            const s = TYPE_STYLES[tip.type]
            const Icon = tip.icon
            return (
              <div key={i} className={`${s.bg} ${s.border} border rounded-lg px-3 py-2.5 flex items-start gap-2.5`}>
                <Icon size={15} className={`${s.icon} mt-0.5 flex-shrink-0`} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5 mb-0.5">
                    <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${s.labelBg}`}>{s.label}</span>
                  </div>
                  <p className={`text-xs ${s.text} leading-relaxed`}>{tip.text}</p>
                  {tip.action && (
                    <button
                      onClick={() => onNavigate && onNavigate(tip.nav)}
                      className="text-[11px] font-semibold mt-1 hover:underline flex items-center gap-0.5"
                      style={{ color: 'inherit' }}
                    >
                      {tip.action} <ChevronRight size={11} />
                    </button>
                  )}
                </div>
                <button
                  onClick={() => setDismissed(prev => new Set([...prev, tip.text]))}
                  className="text-gray-400 hover:text-gray-600 flex-shrink-0"
                >
                  <X size={12} />
                </button>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
