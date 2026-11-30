import { useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { Star, Heart, Minus, Plus, ShoppingBag, Truck, RotateCcw, ShieldCheck, ChevronRight, Check } from 'lucide-react'
import { products } from '../data/store'
import { useCart } from '../context/CartContext'
import ProductCard from '../components/ProductCard'

export default function ProductDetail() {
  const { id } = useParams()
  const product = products.find((p) => p.id === parseInt(id))
  const { addItem } = useCart()

  const [selectedImage, setSelectedImage] = useState(0)
  const [selectedTalla, setSelectedTalla] = useState('')
  const [selectedColor, setSelectedColor] = useState('')
  const [cantidad, setCantidad] = useState(1)
  const [added, setAdded] = useState(false)

  if (!product) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <h1 className="text-2xl font-bold">Producto no encontrado</h1>
        <Link to="/tienda" className="text-shopify-green mt-4 inline-block hover:underline">
          Volver a la tienda
        </Link>
      </div>
    )
  }

  const related = products.filter((p) => p.categoria === product.categoria && p.id !== product.id).slice(0, 4)

  const handleAdd = () => {
    addItem(product, selectedTalla || product.tallas[0], selectedColor || product.colores[0], cantidad)
    setAdded(true)
    setTimeout(() => setAdded(false), 2000)
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-1.5 text-sm text-gray-500 mb-6">
        <Link to="/" className="hover:text-shopify-green">Inicio</Link>
        <ChevronRight size={14} />
        <Link to="/tienda" className="hover:text-shopify-green">Tienda</Link>
        <ChevronRight size={14} />
        <Link to={`/tienda?cat=${product.categoria}`} className="hover:text-shopify-green capitalize">
          {product.categoria}
        </Link>
        <ChevronRight size={14} />
        <span className="text-shopify-text font-medium truncate">{product.nombre}</span>
      </nav>

      {/* Product */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
        {/* Images */}
        <div className="space-y-3">
          <div className="relative aspect-square bg-gray-50 rounded-2xl overflow-hidden">
            <img
              src={product.imagenes[selectedImage]}
              alt={product.nombre}
              className="w-full h-full object-cover"
            />
            {product.badge && (
              <span className={`absolute top-4 left-4 ${
                product.badge === 'Oferta' ? 'bg-red-500' : product.badge === 'Nuevo' ? 'bg-shopify-green' : 'bg-blue-500'
              } text-white text-xs font-semibold px-3 py-1.5 rounded-full`}>
                {product.badge}
              </span>
            )}
          </div>
          {product.imagenes.length > 1 && (
            <div className="flex gap-3">
              {product.imagenes.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setSelectedImage(i)}
                  className={`w-20 h-20 rounded-xl overflow-hidden border-2 transition-colors ${
                    selectedImage === i ? 'border-shopify-green' : 'border-transparent hover:border-gray-300'
                  }`}
                >
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Info */}
        <div>
          <div className="flex items-center gap-2 mb-2">
            <div className="flex items-center gap-0.5">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  size={15}
                  className={i < Math.round(product.rating) ? 'fill-amber-400 text-amber-400' : 'text-gray-200'}
                />
              ))}
            </div>
            <span className="text-sm font-medium">{product.rating}</span>
            <span className="text-sm text-gray-500">({product.reviews} reseñas)</span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-bold text-shopify-text">{product.nombre}</h1>

          <div className="flex items-center gap-3 mt-3">
            <span className="text-3xl font-bold text-shopify-text">${product.precio.toFixed(2)}</span>
            {product.precioOriginal && (
              <>
                <span className="text-xl text-gray-400 line-through">${product.precioOriginal.toFixed(2)}</span>
                <span className="text-sm font-semibold text-red-500 bg-red-50 px-2 py-0.5 rounded-full">
                  -{Math.round((1 - product.precio / product.precioOriginal) * 100)}%
                </span>
              </>
            )}
          </div>

          <p className="text-gray-600 mt-4 leading-relaxed">{product.descripcion}</p>

          {/* Color */}
          <div className="mt-6">
            <p className="text-sm font-semibold text-shopify-text mb-2">
              Color: <span className="font-normal text-gray-500">{selectedColor || product.colores[0]}</span>
            </p>
            <div className="flex flex-wrap gap-2">
              {product.colores.map((color) => (
                <button
                  key={color}
                  onClick={() => setSelectedColor(color)}
                  className={`px-4 py-2 rounded-xl text-sm border transition-colors ${
                    (selectedColor || product.colores[0]) === color
                      ? 'border-shopify-green bg-shopify-green/5 text-shopify-green font-medium'
                      : 'border-gray-200 hover:border-gray-400'
                  }`}
                >
                  {color}
                </button>
              ))}
            </div>
          </div>

          {/* Talla */}
          <div className="mt-5">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm font-semibold text-shopify-text">
                Talla: <span className="font-normal text-gray-500">{selectedTalla || product.tallas[0]}</span>
              </p>
              <button className="text-xs text-shopify-green hover:underline font-medium">Guía de tallas</button>
            </div>
            <div className="flex flex-wrap gap-2">
              {product.tallas.map((talla) => (
                <button
                  key={talla}
                  onClick={() => setSelectedTalla(talla)}
                  className={`min-w-[48px] px-3 py-2 rounded-xl text-sm border text-center transition-colors ${
                    (selectedTalla || product.tallas[0]) === talla
                      ? 'border-shopify-green bg-shopify-green/5 text-shopify-green font-medium'
                      : 'border-gray-200 hover:border-gray-400'
                  }`}
                >
                  {talla}
                </button>
              ))}
            </div>
          </div>

          {/* Quantity + Add to Cart */}
          <div className="mt-6 flex flex-col sm:flex-row gap-3">
            <div className="flex items-center border border-gray-200 rounded-xl">
              <button
                onClick={() => setCantidad(Math.max(1, cantidad - 1))}
                className="p-3 hover:bg-gray-50 rounded-l-xl"
              >
                <Minus size={16} />
              </button>
              <span className="w-12 text-center font-medium">{cantidad}</span>
              <button
                onClick={() => setCantidad(cantidad + 1)}
                className="p-3 hover:bg-gray-50 rounded-r-xl"
              >
                <Plus size={16} />
              </button>
            </div>
            <button
              onClick={handleAdd}
              className={`flex-1 font-semibold py-3.5 rounded-xl text-sm transition-all flex items-center justify-center gap-2 ${
                added
                  ? 'bg-emerald-500 text-white'
                  : 'bg-shopify-green hover:bg-shopify-green-hover text-white'
              }`}
            >
              {added ? (
                <>
                  <Check size={18} />
                  ¡Agregado al carrito!
                </>
              ) : (
                <>
                  <ShoppingBag size={18} />
                  Agregar al carrito
                </>
              )}
            </button>
            <button className="p-3.5 border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors">
              <Heart size={18} />
            </button>
          </div>

          {/* Trust */}
          <div className="mt-6 p-4 bg-gray-50 rounded-xl space-y-3">
            {[
              { icon: Truck, text: 'Envío gratis en pedidos +$50' },
              { icon: RotateCcw, text: 'Devolución gratis en 30 días' },
              { icon: ShieldCheck, text: 'Pago seguro con encriptación SSL' },
            ].map((item) => (
              <div key={item.text} className="flex items-center gap-3 text-sm text-gray-600">
                <item.icon size={16} className="text-shopify-green flex-shrink-0" />
                {item.text}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Related Products */}
      {related.length > 0 && (
        <section className="mt-16">
          <h2 className="text-2xl font-bold text-shopify-text mb-6">También te puede gustar</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
