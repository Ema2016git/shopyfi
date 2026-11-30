import { Link } from 'react-router-dom'
import { ArrowRight, Truck, ShieldCheck, RotateCcw, Headphones, Star } from 'lucide-react'
import { products } from '../data/store'
import ProductCard from '../components/ProductCard'

const featuredProducts = products.filter((p) => p.badge).slice(0, 4)
const newArrivals = products.slice(0, 8)

export default function Home() {
  return (
    <div>
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-gray-900 via-gray-800 to-shopify-green-dark overflow-hidden">
        <div className="absolute inset-0 opacity-20">
          <img
            src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1600&h=800&fit=crop"
            alt=""
            className="w-full h-full object-cover"
          />
        </div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-20 sm:py-32">
          <div className="max-w-2xl">
            <span className="inline-block bg-shopify-green/20 text-shopify-green-light text-sm font-medium px-4 py-1.5 rounded-full mb-6 backdrop-blur-sm border border-shopify-green/30">
              🔥 Black Friday — Hasta 30% de descuento
            </span>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white leading-tight">
              Tu estilo,{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-shopify-green-light to-emerald-300">
                tu tienda
              </span>
            </h1>
            <p className="text-lg text-gray-300 mt-5 max-w-lg leading-relaxed">
              Descubre las últimas tendencias en moda, calzado y accesorios. Calidad premium a precios increíbles.
            </p>
            <div className="flex flex-wrap gap-4 mt-8">
              <Link
                to="/tienda"
                className="bg-shopify-green hover:bg-shopify-green-hover text-white font-semibold px-8 py-3.5 rounded-xl text-sm transition-colors flex items-center gap-2"
              >
                Comprar ahora
                <ArrowRight size={16} />
              </Link>
              <Link
                to="/tienda?cat=ropa"
                className="bg-white/10 hover:bg-white/20 backdrop-blur-sm text-white font-medium px-8 py-3.5 rounded-xl text-sm transition-colors border border-white/20"
              >
                Ver colecciones
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Trust Badges */}
      <section className="border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { icon: Truck, label: 'Envío gratis', desc: 'En pedidos +$50' },
              { icon: ShieldCheck, label: 'Pago seguro', desc: 'SSL encriptado' },
              { icon: RotateCcw, label: 'Devoluciones', desc: '30 días gratis' },
              { icon: Headphones, label: 'Soporte 24/7', desc: 'Siempre disponible' },
            ].map((badge) => (
              <div key={badge.label} className="flex items-center gap-3">
                <div className="p-2.5 bg-shopify-green/5 rounded-xl">
                  <badge.icon size={22} className="text-shopify-green" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-shopify-text">{badge.label}</p>
                  <p className="text-xs text-gray-500">{badge.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-14">
        <div className="text-center mb-10">
          <h2 className="text-2xl sm:text-3xl font-bold text-shopify-text">Compra por categoría</h2>
          <p className="text-gray-500 mt-2">Explora nuestras colecciones más populares</p>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { nombre: 'Ropa', imagen: 'https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?w=400&h=500&fit=crop', cat: 'ropa' },
            { nombre: 'Calzado', imagen: 'https://images.unsplash.com/photo-1460353581641-37baddab0fa2?w=400&h=500&fit=crop', cat: 'calzado' },
            { nombre: 'Accesorios', imagen: 'https://images.unsplash.com/photo-1523170335258-f5ed11844a49?w=400&h=500&fit=crop', cat: 'accesorios' },
            { nombre: 'Electrónica', imagen: 'https://images.unsplash.com/photo-1468495244123-6c6c332eeece?w=400&h=500&fit=crop', cat: 'electronica' },
          ].map((cat) => (
            <Link
              key={cat.nombre}
              to={`/tienda?cat=${cat.cat}`}
              className="group relative overflow-hidden rounded-2xl aspect-[4/5]"
            >
              <img
                src={cat.imagen}
                alt={cat.nombre}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-5">
                <h3 className="text-white font-bold text-lg">{cat.nombre}</h3>
                <span className="text-white/80 text-sm flex items-center gap-1 mt-1 group-hover:gap-2 transition-all">
                  Ver productos <ArrowRight size={14} />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Products */}
      <section className="bg-gray-50/50 py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold text-shopify-text">Destacados</h2>
              <p className="text-gray-500 mt-1">Los productos más populares</p>
            </div>
            <Link to="/tienda" className="text-sm font-medium text-shopify-green hover:underline flex items-center gap-1">
              Ver todos <ArrowRight size={14} />
            </Link>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-14">
        <div className="relative bg-gradient-to-r from-shopify-green-dark to-shopify-green rounded-3xl overflow-hidden">
          <div className="absolute right-0 top-0 bottom-0 w-1/2 opacity-10">
            <svg viewBox="0 0 400 400" className="h-full w-full">
              <circle cx="300" cy="200" r="250" fill="white" />
            </svg>
          </div>
          <div className="relative px-8 sm:px-12 py-12 sm:py-16">
            <span className="text-sm font-medium text-white/80 bg-white/15 px-3 py-1 rounded-full">
              Oferta exclusiva
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold text-white mt-4 max-w-md">
              10% de descuento en tu primera compra
            </h2>
            <p className="text-white/80 mt-3 max-w-md">
              Usa el código <span className="font-bold text-white bg-white/20 px-2 py-0.5 rounded">BIENVENIDO10</span> al momento de pagar
            </p>
            <Link
              to="/tienda"
              className="inline-flex items-center gap-2 bg-white text-shopify-green-dark font-semibold px-6 py-3 rounded-xl text-sm mt-6 hover:bg-gray-100 transition-colors"
            >
              Comprar ahora
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      {/* New Arrivals */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-14">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-shopify-text">Novedades</h2>
            <p className="text-gray-500 mt-1">Recién llegados a la tienda</p>
          </div>
          <Link to="/tienda" className="text-sm font-medium text-shopify-green hover:underline flex items-center gap-1">
            Ver todos <ArrowRight size={14} />
          </Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
          {newArrivals.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* Reviews */}
      <section className="bg-gray-50/50 py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-10">
            <h2 className="text-2xl sm:text-3xl font-bold text-shopify-text">Lo que dicen nuestros clientes</h2>
            <div className="flex items-center justify-center gap-1 mt-3">
              {[...Array(5)].map((_, i) => (
                <Star key={i} size={18} className="fill-amber-400 text-amber-400" />
              ))}
              <span className="text-sm font-medium text-shopify-text ml-2">4.8/5</span>
              <span className="text-sm text-gray-500 ml-1">· +2,000 reseñas</span>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { nombre: 'María G.', texto: 'Increíble calidad y el envío fue súper rápido. ¡100% recomendado!', rating: 5, producto: 'Camiseta Premium' },
              { nombre: 'Carlos R.', texto: 'Las zapatillas son comodísimas. Ya es mi segunda compra aquí.', rating: 5, producto: 'Zapatillas Running' },
              { nombre: 'Ana M.', texto: 'Me encanta la mochila, cabe todo lo que necesito. Muy buena calidad.', rating: 4, producto: 'Mochila Urban' },
            ].map((review, i) => (
              <div key={i} className="bg-white p-6 rounded-2xl border border-gray-100">
                <div className="flex items-center gap-0.5 mb-3">
                  {[...Array(review.rating)].map((_, j) => (
                    <Star key={j} size={14} className="fill-amber-400 text-amber-400" />
                  ))}
                </div>
                <p className="text-sm text-shopify-text leading-relaxed">"{review.texto}"</p>
                <div className="mt-4 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold text-shopify-text">{review.nombre}</p>
                    <p className="text-xs text-gray-500">Compró: {review.producto}</p>
                  </div>
                  <span className="text-[10px] font-medium text-shopify-green bg-shopify-green/10 px-2 py-1 rounded-full">
                    Compra verificada
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
