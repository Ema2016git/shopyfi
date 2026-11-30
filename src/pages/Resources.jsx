import { Link } from 'react-router-dom'
import { BookOpen, Users, Headphones, Code, Palette, FileText, ArrowRight, ExternalLink } from 'lucide-react'

const resources = [
  {
    icon: BookOpen,
    title: 'Centro de ayuda',
    desc: 'Encuentra respuestas a tus preguntas sobre cómo usar Shopyfi, desde configurar tu tienda hasta gestionar pedidos.',
    tag: 'Documentación',
  },
  {
    icon: Users,
    title: 'Comunidad',
    desc: 'Conecta con otros emprendedores, comparte experiencias y aprende de quienes ya están vendiendo.',
    tag: 'Foro',
  },
  {
    icon: Headphones,
    title: 'Soporte 24/7',
    desc: 'Nuestro equipo está disponible por chat, email o teléfono para ayudarte cuando lo necesites.',
    tag: 'Contacto',
  },
  {
    icon: FileText,
    title: 'Guías y tutoriales',
    desc: 'Aprende paso a paso cómo crear tu tienda, agregar productos, configurar pagos y hacer tu primera venta.',
    tag: 'Aprendizaje',
  },
  {
    icon: Code,
    title: 'API para desarrolladores',
    desc: 'Integra Shopyfi con tus propias aplicaciones usando nuestra API REST y GraphQL.',
    tag: 'Desarrollo',
  },
  {
    icon: Palette,
    title: 'Temas',
    desc: 'Explora nuestra colección de temas gratuitos y premium diseñados por profesionales.',
    tag: 'Diseño',
  },
]

const guides = [
  { title: 'Cómo empezar a vender en línea', time: '10 min' },
  { title: 'Guía de SEO para tu tienda', time: '15 min' },
  { title: 'Cómo tomar fotos de productos', time: '8 min' },
  { title: 'Estrategias de envío para tu negocio', time: '12 min' },
  { title: 'Cómo usar redes sociales para vender más', time: '10 min' },
  { title: 'Configurar impuestos en tu tienda', time: '7 min' },
]

export default function Resources() {
  return (
    <div>
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-12 sm:pt-20 pb-16">
        <div className="max-w-2xl">
          <h1 className="text-4xl sm:text-5xl font-extrabold text-shopify-text leading-tight">Recursos</h1>
          <p className="text-lg text-gray-500 mt-4">Todo lo que necesitas para aprender, crecer y sacar el máximo provecho de tu tienda.</p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-20">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {resources.map((r) => (
            <div key={r.title} className="border border-gray-200 rounded-2xl p-6 hover:shadow-md transition-shadow cursor-pointer group">
              <div className="flex items-start justify-between mb-4">
                <div className="w-11 h-11 bg-shopify-green/10 rounded-xl flex items-center justify-center">
                  <r.icon size={20} className="text-shopify-green" />
                </div>
                <span className="text-[11px] font-medium text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">{r.tag}</span>
              </div>
              <h3 className="text-base font-semibold text-shopify-text mb-2 group-hover:text-shopify-green transition-colors">{r.title}</h3>
              <p className="text-sm text-gray-500 leading-relaxed">{r.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-gray-50 py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <h2 className="text-2xl font-bold text-shopify-text mb-2">Guías populares</h2>
          <p className="text-gray-500 text-sm mb-8">Artículos escritos por nuestro equipo para ayudarte a vender más.</p>

          <div className="space-y-2">
            {guides.map((g) => (
              <div key={g.title} className="bg-white rounded-xl border border-gray-200 px-5 py-4 flex items-center justify-between hover:shadow-sm transition-shadow cursor-pointer group">
                <div className="flex items-center gap-3">
                  <FileText size={16} className="text-gray-400" />
                  <span className="text-sm font-medium text-gray-900 group-hover:text-shopify-green transition-colors">{g.title}</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs text-gray-400">{g.time}</span>
                  <ArrowRight size={14} className="text-gray-300 group-hover:text-shopify-green transition-colors" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-20 text-center">
        <h2 className="text-2xl font-bold text-shopify-text">¿No encuentras lo que buscas?</h2>
        <p className="text-gray-500 mt-2 mb-6">Contacta a nuestro equipo de soporte — estamos disponibles 24/7.</p>
        <Link to="/iniciar" className="inline-flex items-center gap-2 bg-shopify-green hover:bg-shopify-green-hover text-white font-semibold px-6 py-3 rounded-lg text-sm transition-colors">
          Comenzar prueba gratis <ArrowRight size={14} />
        </Link>
      </section>
    </div>
  )
}
