import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Package, Loader2 } from 'lucide-react'
import { getProducts, collections } from '../data/products'
import ProductCard from '../components/ProductCard'
import { loadPublicStore } from '../lib/sync'

function getTheme() {
  try {
    return JSON.parse(localStorage.getItem('shopyfi_theme') || 'null') || {}
  } catch { return {} }
}

function getPromotions() {
  try {
    return JSON.parse(localStorage.getItem('shopyfi_campaigns') || '[]').filter(c => c.status === 'active')
  } catch { return [] }
}

export default function StoreFront() {
  const [ready, setReady] = useState(() => !!localStorage.getItem('shopyfi_admin_products'))
  const [products, setProducts] = useState(() => getProducts())
  const [t, setT] = useState(() => getTheme())

  useEffect(() => {
    if (!ready) {
      loadPublicStore().then(ok => {
        if (ok) {
          setProducts(getProducts())
          setT(getTheme())
        }
        setReady(true)
      })
    }
  }, [ready])

  if (!ready) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="animate-spin text-gray-400" size={32} />
      </div>
    )
  }

  const hasProducts = products.length > 0
  const promotions = getPromotions()

  const heroTitle = t.heroTitle || ''
  const heroSubtitle = t.heroSubtitle || ''
  const heroLabel = t.heroLabel || ''
  const heroImage = t.heroImage || 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1600&h=900&fit=crop'
  const primaryColor = t.primaryColor || '#008060'
  const btnRadius = t.buttonStyle === 'square' ? 'rounded-none' : 'rounded-lg'
  const bannerTitle = t.bannerTitle || ''
  const bannerSubtitle = t.bannerSubtitle || ''
  const bannerImage = t.bannerImage || ''
  const hasBanner = bannerTitle && bannerImage
  const hasHeroText = heroTitle || heroLabel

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
              {heroLabel && <p className="text-sm font-medium uppercase tracking-widest mb-3 text-white/80">{heroLabel}</p>}
              {heroTitle && <h1 className="text-4xl sm:text-5xl font-bold leading-tight">{heroTitle}</h1>}
              {heroSubtitle && <p className="text-base text-white/80 mt-3">{heroSubtitle}</p>}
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

          {/* Promotions */}
          {promotions.length > 0 && (
            <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-12">
              {promotions.length === 1 ? (
                <Link to="/tienda/catalogo" className="block relative rounded-2xl overflow-hidden h-48 sm:h-64 group">
                  {promotions[0].image ? (
                    <>
                      <img src={promotions[0].image} alt={promotions[0].name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                      <div className="absolute inset-0 bg-black/40 group-hover:bg-black/30 transition-colors" />
                      <div className="absolute inset-0 flex items-center justify-center text-center px-4">
                        <div className="text-white">
                          <h2 className="text-2xl sm:text-3xl font-bold">{promotions[0].name}</h2>
                          {promotions[0].description && <p className="text-white/80 mt-2 text-sm max-w-md">{promotions[0].description}</p>}
                          <span className={`inline-flex items-center gap-2 font-semibold px-5 py-2.5 ${btnRadius} text-sm mt-4 transition-colors`} style={{ backgroundColor: primaryColor, color: 'white' }}>
                            Ver más <ArrowRight size={14} />
                          </span>
                        </div>
                      </div>
                    </>
                  ) : (
                    <div className="w-full h-full flex items-center justify-center rounded-2xl" style={{ backgroundColor: primaryColor }}>
                      <div className="text-white text-center px-4">
                        <h2 className="text-2xl sm:text-3xl font-bold">{promotions[0].name}</h2>
                        {promotions[0].description && <p className="text-white/80 mt-2 text-sm">{promotions[0].description}</p>}
                      </div>
                    </div>
                  )}
                </Link>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {promotions.map(promo => (
                    <Link key={promo.id} to="/tienda/catalogo" className="block relative rounded-2xl overflow-hidden h-44 group">
                      {promo.image ? (
                        <>
                          <img src={promo.image} alt={promo.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                          <div className="absolute inset-0 bg-black/40 group-hover:bg-black/30 transition-colors" />
                          <div className="absolute inset-0 flex items-end p-5">
                            <div className="text-white">
                              <h3 className="text-lg font-bold">{promo.name}</h3>
                              {promo.description && <p className="text-white/80 text-xs mt-1">{promo.description}</p>}
                            </div>
                          </div>
                        </>
                      ) : (
                        <div className="w-full h-full flex items-end p-5 rounded-2xl" style={{ backgroundColor: primaryColor }}>
                          <div className="text-white">
                            <h3 className="text-lg font-bold">{promo.name}</h3>
                            {promo.description && <p className="text-white/80 text-xs mt-1">{promo.description}</p>}
                          </div>
                        </div>
                      )}
                    </Link>
                  ))}
                </div>
              )}
            </section>
          )}

          {/* Products */}
          <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-16">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-2xl font-bold text-gray-900">Productos</h2>
              <Link to="/tienda/catalogo" className="text-sm text-gray-500 hover:text-gray-900 flex items-center gap-1 transition-colors">
                Ver todo <ArrowRight size={14} />
              </Link>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
              {products.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>

          {/* Banner — only if admin configured it */}
          {hasBanner && (
            <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-16">
              <div className="relative rounded-2xl overflow-hidden h-64 sm:h-80">
                <img
                  src={bannerImage}
                  alt="Promo"
                  className="absolute inset-0 w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-black/50" />
                <div className="relative h-full flex items-center justify-center text-center px-4">
                  <div className="text-white">
                    <h2 className="text-3xl sm:text-4xl font-bold mb-2">{bannerTitle}</h2>
                    {bannerSubtitle && <p className="text-white/70 mb-5">{bannerSubtitle}</p>}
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
