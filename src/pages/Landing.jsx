import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, Play, Check, Star } from 'lucide-react'

export default function Landing() {
  const [email, setEmail] = useState('')
  const navigate = useNavigate()

  const handleStart = (e) => {
    e.preventDefault()
    navigate(`/iniciar${email ? `?email=${encodeURIComponent(email)}` : ''}`)
  }

  return (
    <div>
      {/* Hero — simple, directo */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-12 sm:pt-20 pb-16">
        <div className="max-w-3xl">
          <h1 className="text-4xl sm:text-6xl font-extrabold text-shopify-text leading-[1.08] tracking-tight">
            Haz que tu idea se convierta en negocio
          </h1>
          <p className="text-lg text-gray-500 mt-5 max-w-xl leading-relaxed">
            Crea tu propia tienda online con Shopyfi. Millones de negocios en más de 175 países confían en nosotros para vender online, en redes sociales y en persona.
          </p>

          <form onSubmit={handleStart} className="flex flex-col sm:flex-row gap-3 mt-8 max-w-lg">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Ingresa tu email"
              className="flex-1 px-4 py-3.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-shopify-green focus:border-transparent"
            />
            <button type="submit" className="bg-shopify-green hover:bg-shopify-green-hover text-white font-semibold px-6 py-3.5 rounded-lg text-sm transition-colors whitespace-nowrap">
              Comenzar prueba gratis
            </button>
          </form>
          <p className="text-xs text-gray-400 mt-3">Prueba gratis, sin tarjeta de crédito.</p>
        </div>

        {/* Store mockup con imagen real */}
        <div className="mt-12 rounded-xl overflow-hidden shadow-2xl shadow-gray-300/30 border border-gray-200">
          <img
            src="https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=1400&h=700&fit=crop"
            alt="Panel de administración"
            className="w-full h-auto object-cover"
          />
        </div>
      </section>

      {/* Logos — sin texto exagerado */}
      <section className="border-y border-gray-100 py-8">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <p className="text-center text-xs text-gray-400 uppercase tracking-widest mb-6">Marcas que usan Shopyfi</p>
          <div className="flex flex-wrap items-center justify-center gap-x-10 gap-y-4 opacity-30 grayscale">
            {['Allbirds', 'Gymshark', 'Kylie Cosmetics', 'Red Bull', 'Heinz', 'Staples'].map((b) => (
              <span key={b} className="text-lg sm:text-xl font-bold text-gray-900">{b}</span>
            ))}
          </div>
        </div>
      </section>

      {/* Por qué Shopyfi — sin íconos genéricos, con imágenes */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-20">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div>
            <p className="text-sm font-semibold text-shopify-green mb-2">Tu tienda, tu marca</p>
            <h2 className="text-3xl sm:text-4xl font-bold text-shopify-text leading-tight">
              Diseña tu tienda sin saber programar
            </h2>
            <p className="text-gray-500 mt-4 leading-relaxed">
              Elige entre más de 70 temas diseñados por profesionales. Cambia colores, fuentes y layout arrastrando elementos. Se ve bien en celular, tablet y computadora.
            </p>
            <ul className="mt-6 space-y-3">
              {['Editor visual drag & drop', 'Dominio propio incluido', 'Optimizado para móviles', 'SSL gratis'].map((item) => (
                <li key={item} className="flex items-center gap-2 text-sm text-gray-700">
                  <Check size={16} className="text-shopify-green flex-shrink-0" /> {item}
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-2xl overflow-hidden">
            <img
              src="https://images.unsplash.com/photo-1522204523234-8729aa6e3d5f?w=700&h=500&fit=crop"
              alt="Diseño de tienda"
              className="w-full h-auto object-cover rounded-2xl"
            />
          </div>
        </div>
      </section>

      <section className="bg-gray-50 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="order-2 lg:order-1 rounded-2xl overflow-hidden">
              <img
                src="https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=700&h=500&fit=crop"
                alt="Pagos en línea"
                className="w-full h-auto object-cover rounded-2xl"
              />
            </div>
            <div className="order-1 lg:order-2">
              <p className="text-sm font-semibold text-shopify-green mb-2">Pagos simples</p>
              <h2 className="text-3xl sm:text-4xl font-bold text-shopify-text leading-tight">
                Acepta pagos de cualquier parte del mundo
              </h2>
              <p className="text-gray-500 mt-4 leading-relaxed">
                Tarjetas, PayPal, transferencias, pagos en cuotas y hasta contra entrega. Tú decides cómo te pagan tus clientes. Todo con seguridad de nivel bancario.
              </p>
              <ul className="mt-6 space-y-3">
                {['Más de 100 pasarelas de pago', 'Checkout optimizado para vender más', 'Multi-moneda automático', 'Pagos a meses sin intereses'].map((item) => (
                  <li key={item} className="flex items-center gap-2 text-sm text-gray-700">
                    <Check size={16} className="text-shopify-green flex-shrink-0" /> {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-20">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div>
            <p className="text-sm font-semibold text-shopify-green mb-2">Vende en todos lados</p>
            <h2 className="text-3xl sm:text-4xl font-bold text-shopify-text leading-tight">
              No solo una tienda web — vende donde estén tus clientes
            </h2>
            <p className="text-gray-500 mt-4 leading-relaxed">
              Conecta tu tienda con Instagram, Facebook, TikTok, Amazon y más. Vende en persona con nuestro punto de venta. Todo sincronizado en un solo inventario.
            </p>
          </div>
          <div className="rounded-2xl overflow-hidden">
            <img
              src="https://images.unsplash.com/photo-1563013544-824ae1b704d3?w=700&h=500&fit=crop"
              alt="Venta multicanal"
              className="w-full h-auto object-cover rounded-2xl"
            />
          </div>
        </div>
      </section>

      {/* Números — sin exagerar */}
      <section className="bg-shopify-green-dark py-16">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center text-white">
            {[
              { n: '4.2M', l: 'negocios activos' },
              { n: '175+', l: 'países' },
              { n: '$200B+', l: 'en ventas' },
              { n: '99.9%', l: 'uptime' },
            ].map((s) => (
              <div key={s.l}>
                <p className="text-3xl sm:text-4xl font-extrabold">{s.n}</p>
                <p className="text-sm text-white/70 mt-1">{s.l}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonios — más reales, menos perfecto */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-20">
        <h2 className="text-3xl font-bold text-shopify-text text-center mb-4">Historias reales de emprendedores</h2>
        <p className="text-gray-500 text-center mb-12 max-w-lg mx-auto">Negocios que empezaron desde cero y hoy venden con Shopyfi.</p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            {
              nombre: 'Andrea M.',
              negocio: 'Moda Bella',
              foto: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop',
              texto: 'Empecé vendiendo ropa por WhatsApp. Con Shopyfi pude armar mi tienda en un fin de semana y ahora tengo clientes en 4 países.',
            },
            {
              nombre: 'Ricardo L.',
              negocio: 'TechStore',
              foto: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop',
              texto: 'Lo que más me gustó es que no necesité contratar a nadie. Yo solo armé todo: productos, pagos, envíos. Y funciona.',
            },
            {
              nombre: 'Sofía H.',
              negocio: 'Artesanías Sol',
              foto: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop',
              texto: 'Vendo artesanías que hago con mis manos. Shopyfi me dio la tienda, yo puse el producto. Simple así.',
            },
          ].map((t) => (
            <div key={t.nombre} className="p-6 rounded-2xl border border-gray-100">
              <div className="flex gap-1 mb-4">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} size={14} className="fill-amber-400 text-amber-400" />
                ))}
              </div>
              <p className="text-gray-600 text-sm leading-relaxed">{t.texto}</p>
              <div className="flex items-center gap-3 mt-5">
                <img src={t.foto} alt={t.nombre} className="w-10 h-10 rounded-full object-cover" />
                <div>
                  <p className="text-sm font-semibold text-shopify-text">{t.nombre}</p>
                  <p className="text-xs text-gray-400">{t.negocio}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Precios rápido */}
      <section className="bg-gray-50 py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center">
          <h2 className="text-3xl font-bold text-shopify-text">Empieza gratis, crece a tu ritmo</h2>
          <p className="text-gray-500 mt-3">Prueba gratis 14 días. Después, planes desde <span className="font-semibold text-shopify-text">$19 USD/mes</span>.</p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mt-8">
            <Link to="/iniciar" className="bg-shopify-green hover:bg-shopify-green-hover text-white font-semibold px-8 py-3.5 rounded-lg text-sm transition-colors">
              Comenzar prueba gratis
            </Link>
            <Link to="/precios" className="text-sm font-medium text-shopify-green hover:underline flex items-center gap-1">
              Ver todos los planes <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </section>

      {/* CTA final — simple */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-20">
        <div className="bg-shopify-green-dark rounded-2xl px-8 sm:px-14 py-14 text-center text-white">
          <h2 className="text-3xl sm:text-4xl font-bold">¿Listo para abrir tu tienda?</h2>
          <p className="text-white/70 mt-3 max-w-md mx-auto">
            No importa si vendes camisetas, software o café artesanal. Si se puede vender, se puede vender con Shopyfi.
          </p>
          <form onSubmit={handleStart} className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto mt-8">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Ingresa tu email"
              className="flex-1 px-4 py-3.5 rounded-lg text-sm text-gray-900 focus:outline-none"
            />
            <button type="submit" className="bg-white text-shopify-green-dark font-semibold px-6 py-3.5 rounded-lg text-sm hover:bg-gray-100 transition-colors whitespace-nowrap">
              Empezar gratis
            </button>
          </form>
        </div>
      </section>
    </div>
  )
}
