import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { Minus, Plus, ShoppingBag, Truck, RotateCcw, Shield, ChevronRight, Star, Loader2, Share2, Copy, Check } from 'lucide-react'
import { getProducts } from '../data/products'
import { useCart } from '../context/CartContext'
import ProductCard from '../components/ProductCard'
import RecentlyViewed, { trackView } from '../components/RecentlyViewed'
import WishlistButton from '../components/WishlistButton'
import { loadPublicStore } from '../lib/sync'

export default function ProductPage() {
  const { id } = useParams()
  const [ready, setReady] = useState(() => !!localStorage.getItem('shopyfi_admin_products'))
  const [products, setProducts] = useState(() => getProducts())

  useEffect(() => {
    loadPublicStore().then(ok => {
      if (ok) setProducts(getProducts())
      setReady(true)
    })
  }, [])

  const product = products.find(p => String(p.id) === id)
  const { addItem } = useCart()

  // Track product views for trending + recently viewed
  useEffect(() => {
    if (!product) return
    try {
      const views = JSON.parse(localStorage.getItem('shopyfi_product_views') || '{}')
      views[product.id] = (views[product.id] || 0) + 1
      localStorage.setItem('shopyfi_product_views', JSON.stringify(views))
    } catch {}
    trackView(product.id)
  }, [product?.id])

  const [mainImage, setMainImage] = useState(0)
  const [selectedSize, setSelectedSize] = useState('')
  const [selectedColor, setSelectedColor] = useState('')
  const [qty, setQty] = useState(1)
  const [added, setAdded] = useState(false)
  const [customText, setCustomText] = useState('')
  const [linkCopied, setLinkCopied] = useState(false)

  // Going from one product to another keeps this component mounted: reset the choices
  useEffect(() => {
    setMainImage(0)
    setSelectedSize('')
    setSelectedColor('')
    setQty(1)
    setCustomText('')
    setAdded(false)
  }, [id])

  // Someone opening a shared product link has no local data yet: wait for the cloud
  if (!product && !ready) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader2 className="animate-spin text-gray-400" size={32} />
      </div>
    )
  }

  if (!product) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-20 text-center">
        <p className="text-gray-500">Producto no encontrado</p>
        <Link to="/tienda/catalogo" className="text-sm text-shopify-green hover:underline mt-2 block">Volver al catálogo</Link>
      </div>
    )
  }

  const soldOut = product.stock === 0 || !product.inStock
  const maxQty = product.stock !== null && product.stock !== undefined ? product.stock : Infinity

  const handleAdd = () => {
    if (soldOut) return
    addItem(product, qty, selectedSize, selectedColor, customText)
    setAdded(true)
    setTimeout(() => setAdded(false), 2000)
  }

  const related = products.filter(p => p.category === product.category && p.id !== product.id).slice(0, 4)

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-1.5 text-xs text-gray-400 mb-6">
        <Link to="/tienda" className="hover:text-gray-600">Inicio</Link>
        <ChevronRight size={12} />
        <Link to="/tienda/catalogo" className="hover:text-gray-600">Catálogo</Link>
        <ChevronRight size={12} />
        <span className="text-gray-600">{product.name}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
        {/* Images */}
        <div>
          <div className="aspect-square bg-gray-100 rounded-xl overflow-hidden mb-3">
            <img
              src={product.images[mainImage] || product.images[0]}
              alt={product.name}
              className="w-full h-full object-cover"
              onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1582131503261-fca1d1c0589f?w=600&h=600&fit=crop'; e.target.onerror = null }}
            />
          </div>
          {product.images.length > 1 && (
            <div className="flex gap-2">
              {product.images.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setMainImage(i)}
                  className={`w-20 h-20 rounded-lg overflow-hidden border-2 transition-colors ${
                    mainImage === i ? 'border-gray-900' : 'border-transparent hover:border-gray-300'
                  }`}
                >
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product info */}
        <div>
          {product.badge && (
            <span className={`inline-block text-xs font-semibold px-2.5 py-1 rounded-full mb-3 ${
              product.badge === 'Oferta' ? 'bg-red-100 text-red-600' :
              product.badge === 'Nuevo' ? 'bg-green-100 text-green-700' :
              'bg-gray-100 text-gray-600'
            }`}>
              {product.badge}
            </span>
          )}

          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">{product.name}</h1>

          <div className="flex items-center gap-2 mt-2">
            <div className="flex gap-0.5">
              {[...Array(5)].map((_, i) => (
                <Star key={i} size={14} className={i < 4 ? 'fill-amber-400 text-amber-400' : 'text-gray-200'} />
              ))}
            </div>
            <span className="text-xs text-gray-400">(12 reseñas)</span>
          </div>

          <div className="flex items-baseline gap-3 mt-4">
            <span className="text-3xl font-bold text-gray-900">${product.price}</span>
            {product.comparePrice && (
              <>
                <span className="text-lg text-gray-400 line-through">${product.comparePrice}</span>
                <span className="text-sm font-medium text-red-600">
                  -{Math.round((1 - product.price / product.comparePrice) * 100)}%
                </span>
              </>
            )}
          </div>

          {/* Stock indicator */}
          {product.stock !== null && product.stock !== undefined && (
            <div className="mt-3">
              {product.stock === 0 ? (
                <span className="inline-flex items-center gap-1 text-xs font-medium text-red-600 bg-red-50 px-2.5 py-1 rounded-full">🔴 Agotado</span>
              ) : product.stock <= 3 ? (
                <span className="inline-flex items-center gap-1 text-xs font-medium text-amber-700 bg-amber-50 px-2.5 py-1 rounded-full">🟡 ¡Solo quedan {product.stock}!</span>
              ) : (
                <span className="inline-flex items-center gap-1 text-xs font-medium text-green-700 bg-green-50 px-2.5 py-1 rounded-full">🟢 {product.stock} disponibles</span>
              )}
            </div>
          )}

          <p className="text-sm text-gray-600 mt-4 leading-relaxed">{product.description}</p>

          {/* Color */}
          {product.colors.length > 0 && (
            <div className="mt-6">
              <p className="text-sm font-medium text-gray-900 mb-2">Color{selectedColor && `: ${selectedColor}`}</p>
              <div className="flex gap-2">
                {product.colors.map((c) => (
                  <button
                    key={c}
                    onClick={() => setSelectedColor(c)}
                    className={`px-3 py-1.5 text-sm rounded-lg border transition-colors ${
                      selectedColor === c
                        ? 'border-gray-900 bg-gray-900 text-white'
                        : 'border-gray-200 text-gray-600 hover:border-gray-400'
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Size */}
          {product.sizes.length > 0 && (
            <div className="mt-5">
              <p className="text-sm font-medium text-gray-900 mb-2">Talla{selectedSize && `: ${selectedSize}`}</p>
              <div className="flex gap-2">
                {product.sizes.map((s) => (
                  <button
                    key={s}
                    onClick={() => setSelectedSize(s)}
                    className={`w-11 h-11 text-sm rounded-lg border transition-colors font-medium ${
                      selectedSize === s
                        ? 'border-gray-900 bg-gray-900 text-white'
                        : 'border-gray-200 text-gray-600 hover:border-gray-400'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Customization */}
          {product.customizable && (
            <div className="mt-5">
              <p className="text-sm font-medium text-gray-900 mb-2">✏️ Personalización</p>
              <textarea
                value={customText}
                onChange={(e) => setCustomText(e.target.value)}
                placeholder={product.customLabel || 'Escribe tu personalización'}
                rows={2}
                className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-shopify-green focus:border-transparent resize-none"
              />
              <p className="text-xs text-gray-400 mt-1">Este texto se aplicará a tu producto.</p>
            </div>
          )}

          {/* Quantity + Add */}
          <div className="flex items-center gap-3 mt-6">
            <div className="flex items-center border border-gray-200 rounded-lg">
              <button onClick={() => setQty(Math.max(1, qty - 1))} className="w-10 h-11 flex items-center justify-center hover:bg-gray-50">
                <Minus size={14} />
              </button>
              <span className="w-10 text-center text-sm font-medium">{qty}</span>
              <button onClick={() => setQty(Math.min(maxQty, qty + 1))} disabled={qty >= maxQty} className="w-10 h-11 flex items-center justify-center hover:bg-gray-50">
                <Plus size={14} />
              </button>
            </div>
            <button
              onClick={handleAdd}
              disabled={soldOut}
              className={`flex-1 font-semibold py-3 rounded-lg text-sm transition-colors flex items-center justify-center gap-2 ${
                soldOut
                  ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  : 'bg-shopify-green hover:bg-shopify-green-hover text-white'
              }`}
            >
              <ShoppingBag size={16} />
              {soldOut ? 'Agotado' : added ? '¡Agregado!' : 'Agregar al carrito'}
            </button>
            <WishlistButton productId={product.id} size={20} className="border border-gray-200 !p-2.5 !rounded-lg" />
          </div>

          {/* Trust badges */}
          <div className="mt-6 pt-6 border-t border-gray-100 space-y-3">
            {[
              { icon: Truck, text: 'Envío a todo México' },
              { icon: RotateCcw, text: 'Devoluciones disponibles' },
              { icon: Shield, text: 'Pago seguro' },
            ].map(({ icon: Icon, text }) => (
              <div key={text} className="flex items-center gap-2.5 text-sm text-gray-500">
                <Icon size={16} className="text-gray-400 flex-shrink-0" /> {text}
              </div>
            ))}
          </div>

          {/* Share */}
          <div className="mt-4 pt-4 border-t border-gray-100">
            <p className="text-xs text-gray-400 mb-2 flex items-center gap-1"><Share2 size={12} /> Compartir</p>
            <div className="flex gap-2">
              <a
                href={`https://wa.me/?text=${encodeURIComponent(`¡Mira esto! ${product.name} — $${product.price} 🧶\n${window.location.href}`)}`}
                target="_blank"
                rel="noreferrer"
                className="text-xs bg-[#25D366] text-white px-3 py-1.5 rounded-lg hover:opacity-90 transition-opacity"
              >
                WhatsApp
              </a>
              <a
                href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(window.location.href)}`}
                target="_blank"
                rel="noreferrer"
                className="text-xs bg-[#1877F2] text-white px-3 py-1.5 rounded-lg hover:opacity-90 transition-opacity"
              >
                Facebook
              </a>
              <button
                onClick={() => {
                  navigator.clipboard.writeText(window.location.href)
                  setLinkCopied(true)
                  setTimeout(() => setLinkCopied(false), 2000)
                }}
                className="text-xs bg-gray-100 text-gray-700 px-3 py-1.5 rounded-lg hover:bg-gray-200 transition-colors flex items-center gap-1"
              >
                {linkCopied ? <><Check size={12} /> Copiado</> : <><Copy size={12} /> Copiar link</>}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Related */}
      {related.length > 0 && (
        <section className="mt-20 mb-8">
          <h2 className="text-xl font-bold text-gray-900 mb-6">También te puede gustar</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* Recently viewed */}
      <RecentlyViewed excludeId={product?.id} />
    </div>
  )
}
