import { Link } from 'react-router-dom'
import {
  Store, CreditCard, Truck, BarChart3, Globe, Paintbrush, ShoppingBag,
  Smartphone, Shield, Package, Megaphone, TrendingUp, Users, Mail,
  Tag, Settings, ArrowRight, CheckCircle, Zap, Code, Layers, Search,
} from 'lucide-react'

const mainFeatures = [
  {
    icon: Store,
    title: 'Tienda online completa',
    desc: 'Crea una tienda profesional con temas diseñados por expertos. Personaliza colores, fuentes, imágenes y estructura sin escribir una línea de código. Tu tienda se ve increíble en cualquier dispositivo.',
    highlights: ['70+ temas gratuitos y premium', 'Editor drag & drop', 'Dominio personalizado', 'Blog integrado'],
  },
  {
    icon: CreditCard,
    title: 'Pagos y checkout',
    desc: 'Acepta pagos de todo el mundo con más de 100 proveedores de pago. Checkout seguro y optimizado para convertir visitantes en compradores.',
    highlights: ['Tarjetas de crédito/débito', 'PayPal, Apple Pay, Google Pay', 'Pagos en cuotas', 'Multi-moneda'],
  },
  {
    icon: Package,
    title: 'Gestión de productos',
    desc: 'Administra tu catálogo completo desde un solo lugar. Variantes, inventario, colecciones y más.',
    highlights: ['Productos ilimitados', 'Variantes y opciones', 'Control de inventario', 'Importación masiva'],
  },
  {
    icon: Truck,
    title: 'Envíos y logística',
    desc: 'Configura zonas de envío, calcula tarifas automáticamente e imprime etiquetas directamente desde tu panel.',
    highlights: ['Tarifas en tiempo real', 'Etiquetas de envío', 'Seguimiento automático', 'Envío internacional'],
  },
  {
    icon: Megaphone,
    title: 'Marketing y SEO',
    desc: 'Atrae más clientes con herramientas de marketing integradas. Email, SEO, redes sociales y anuncios.',
    highlights: ['Email marketing', 'SEO automático', 'Integración con Meta/Google Ads', 'Descuentos y promociones'],
  },
  {
    icon: BarChart3,
    title: 'Analíticas y reportes',
    desc: 'Entiende tu negocio con datos en tiempo real. Ventas, tráfico, comportamiento de clientes y más.',
    highlights: ['Dashboard en tiempo real', 'Reportes de ventas', 'Análisis de clientes', 'Informes financieros'],
  },
]

const moreFeatures = [
  { icon: Smartphone, title: 'App móvil', desc: 'Gestiona tu tienda desde tu teléfono' },
  { icon: Users, title: 'Gestión de clientes', desc: 'Perfiles, segmentos y comunicación' },
  { icon: Tag, title: 'Descuentos', desc: 'Códigos, ofertas automáticas y bundles' },
  { icon: Globe, title: 'Venta internacional', desc: 'Multi-idioma y multi-moneda' },
  { icon: Shield, title: 'Seguridad SSL', desc: 'Certificado SSL gratis incluido' },
  { icon: Code, title: 'API y apps', desc: '+8,000 apps en el marketplace' },
  { icon: Mail, title: 'Notificaciones', desc: 'Emails automáticos personalizables' },
  { icon: Layers, title: 'Multi-canal', desc: 'Vende en web, Instagram, TikTok, Amazon' },
  { icon: Search, title: 'SEO avanzado', desc: 'Sitemap, meta tags y URLs optimizadas' },
  { icon: Settings, title: 'Automatizaciones', desc: 'Flujos automáticos para ahorrar tiempo' },
  { icon: ShoppingBag, title: 'Punto de venta', desc: 'Vende en persona con POS' },
  { icon: TrendingUp, title: 'Escalabilidad', desc: 'Crece sin límites de tráfico o productos' },
]

export default function Features() {
  return (
    <div className="py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="text-sm font-semibold text-shopify-green uppercase tracking-wider">Funciones</span>
          <h1 className="text-4xl sm:text-5xl font-bold text-shopify-text mt-3">
            Todo lo que necesitas, en un solo lugar
          </h1>
          <p className="text-gray-500 mt-4 text-lg">
            Shopyfi te da cada herramienta para crear, gestionar y hacer crecer tu negocio online. Sin necesidad de código ni experiencia técnica.
          </p>
          <Link
            to="/iniciar"
            className="inline-flex items-center gap-2 bg-shopify-green hover:bg-shopify-green-hover text-white font-semibold px-8 py-3.5 rounded-xl text-sm transition-colors mt-8"
          >
            Comenzar prueba gratis <ArrowRight size={16} />
          </Link>
        </div>

        {/* Main Features */}
        <div className="space-y-16">
          {mainFeatures.map((f, i) => (
            <div key={f.title} className={`flex flex-col lg:flex-row items-center gap-10 ${i % 2 === 1 ? 'lg:flex-row-reverse' : ''}`}>
              <div className="flex-1">
                <div className="w-14 h-14 bg-shopify-green/10 rounded-2xl flex items-center justify-center mb-5">
                  <f.icon size={28} className="text-shopify-green" />
                </div>
                <h2 className="text-2xl sm:text-3xl font-bold text-shopify-text">{f.title}</h2>
                <p className="text-gray-500 mt-3 leading-relaxed">{f.desc}</p>
                <div className="grid grid-cols-2 gap-2 mt-5">
                  {f.highlights.map((h) => (
                    <div key={h} className="flex items-center gap-2 text-sm text-shopify-text">
                      <CheckCircle size={16} className="text-shopify-green flex-shrink-0" />
                      {h}
                    </div>
                  ))}
                </div>
              </div>
              <div className="flex-1 w-full">
                <div className="bg-gradient-to-br from-shopify-green/5 to-emerald-50 rounded-2xl p-10 flex items-center justify-center aspect-[4/3]">
                  <f.icon size={80} className="text-shopify-green/20" />
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* More Features Grid */}
        <div className="mt-20">
          <h2 className="text-3xl font-bold text-shopify-text text-center mb-10">Y mucho más...</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {moreFeatures.map((f) => (
              <div key={f.title} className="p-5 rounded-xl border border-gray-100 hover:border-shopify-green/30 hover:shadow-md transition-all">
                <f.icon size={22} className="text-shopify-green mb-3" />
                <h3 className="text-sm font-semibold text-shopify-text">{f.title}</h3>
                <p className="text-xs text-gray-500 mt-1">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* CTA */}
        <div className="mt-20 text-center">
          <h2 className="text-3xl font-bold text-shopify-text">¿Listo para empezar?</h2>
          <p className="text-gray-500 mt-3">Prueba Shopyfi gratis por 14 días. Sin tarjeta de crédito.</p>
          <Link
            to="/iniciar"
            className="inline-flex items-center gap-2 bg-shopify-green hover:bg-shopify-green-hover text-white font-semibold px-8 py-3.5 rounded-xl text-sm transition-colors mt-6"
          >
            Comenzar ahora <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    </div>
  )
}
