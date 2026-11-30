import { Link } from 'react-router-dom'
import { ArrowRight, Package } from 'lucide-react'
import { getProducts, collections } from '../data/products'
import ProductCard from '../components/ProductCard'

function getTheme() {
  try {
    return JSON.parse(localStorage.getItem('shopyfi_theme') || 'null') || {}
  } catch { return {} }
}

export default function StoreFront() {
  const products = getProducts()
  const hasProducts = products.length > 0
  const t = getTheme()

  const heroTitle = t.heroTitle || 'Estilo que habla por ti'
  const heroSubtitle = t.heroSubtitle || 'Descubre las últimas tendencias en ropa y accesorios.'
  const heroLabel = t.heroLabel || 'Nueva colección'
  const heroImage = t.heroImage || 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1600&h=900&fit=crop'
  const primaryColor = t.primaryColor || '#008060'
  const btnRadius = t.buttonStyle === 'square' ? 'rounded-none' : 'rounded-lg'
  const bannerTitle = t.bannerTitle || 'Hasta 30% de descuento'
  const bannerSubtitle = t.bannerSubtitle || 'En productos seleccionados. Por tiempo limitado.'
  const bannerImage = t.bannerImage || 'https://images.unsplash.com/photo-1483985988355-763728e1935b?w=1200&h=500&fit=crop'

  return (
    <div>
      {/* Hero */}
      <section className="relative h-[70vh] min-h-[500px] overflow-hidden">
        <img
          src={heroImage}
          alt="Hero"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-black/40" />
        <div className="relative h-full flex items-center">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 w-full">
            <div className="max-w-lg text-white">
              <p className="text-sm font-medium uppercase tracking-widest mb-3 text-white/80">{heroLabel}</p>
              <h1 className="text-4xl sm:text-5xl font-bold leading-tight">{heroTitle}</h1>
              <p className="text-base text-white/80 mt-3">{heroSubtitle}</p>
              {hasProducts && (
                <Link
                  to="/tienda/catalogo"
                  className={`inline-flex items-center gap-2 font-semibold px-6 py-3 ${btnRadius} text-sm mt-6 transition-colors`}
                  style={{ backgroundColor: primaryColor, color: 'white' }}
                >
                  Ver catálogo <ArrowRight size={14} />
                </Link>
              )}
            </div>
          </div>
        </div>
      </section>

      {hasProducts ? (
        <>
          {/* Collections */}
          <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-2xl font-bold text-gray-900">Categorías</h2>
              <Link to="/tienda/catalogo" className="text-sm text-gray-500 hover:text-gray-900 flex items-center gap-1 transition-colors">
                Ver todo <ArrowRight size={14} />
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {collections.map((col) => (
                <Link key={col.id} to={`/tienda/catalogo?cat=${col.name}`} className="relative aspect-[4/3] rounded-xl overflow-hidden group">
                  <img src={col.image} alt={col.name} className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  <div className="absolute inset-0 bg-black/30 group-hover:bg-black/40 transition-colors" />
                  <div className="relative h-full flex items-end p-5">
                    <h3 className="text-white text-lg font-semibold">{col.name}</h3>
                  </div>
                </Link>
              ))}
            </div>
          </section>

          {/* Featured products */}
          <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-16">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-2xl font-bold text-gray-900">Productos destacados</h2>
              <Link to="/tienda/catalogo" className="text-sm text-gray-500 hover:text-gray-900 flex items-center gap-1 transition-colors">
                Ver todo <ArrowRight size={14} />
              </Link>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
              {products.slice(0, 4).map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>

          {/* Banner */}
          <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-16">
            <div className="relative rounded-2xl overflow-hidden h-64 sm:h-80">
              <img
                src={bannerImage}
                alt="Oferta"
                className="absolute inset-0 w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-black/50" />
              <div className="relative h-full flex items-center justify-center text-center px-4">
                <div className="text-white">
                  <p className="text-sm uppercase tracking-widest text-white/70 mb-2">Oferta especial</p>
                  <h2 className="text-3xl sm:text-4xl font-bold mb-2">{bannerTitle}</h2>
                  <p className="text-white/70 mb-5">{bannerSubtitle}</p>
                  <Link
                    to="/tienda/catalogo"
                    className={`inline-flex items-center gap-2 font-semibold px-6 py-3 ${btnRadius} text-sm transition-colors`}
                    style={{ backgroundColor: primaryColor, color: 'white' }}
                  >
                    Comprar ahora <ArrowRight size={14} />
                  </Link>
                </div>
              </div>
            </div>
          </section>

          {/* More products */}
          {products.length > 4 && (
            <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-20">
              <h2 className="text-2xl font-bold text-gray-900 mb-8">Lo más nuevo</h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
                {products.slice(4).map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
            </section>
          )}
        </>
      ) : (
        <section className="max-w-2xl mx-auto px-4 py-20 text-center">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Package size={28} className="text-gray-400" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Próximamente</h2>
          <p className="text-gray-500">Estamos preparando nuestros productos. ¡Vuelve pronto!</p>
        </section>
      )}
    </div>
  )
}
