import { Link } from 'react-router-dom'
import WishlistButton from './WishlistButton'

export default function ProductCard({ product }) {
  return (
    <Link to={`/tienda/producto/${product.id}`} className="group">
      <div className="relative aspect-square bg-gray-100 rounded-lg overflow-hidden mb-3">
        <img
          src={product.images[0]}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1582131503261-fca1d1c0589f?w=400&h=400&fit=crop'; e.target.onerror = null }}
        />
        <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity z-10">
          <WishlistButton productId={product.id} size={16} className="shadow-sm" />
        </div>
        {product.badge && (
          <span className={`absolute top-2 left-2 text-[10px] font-semibold px-2 py-0.5 rounded-full ${
            product.badge === 'Oferta' ? 'bg-red-500 text-white' :
            product.badge === 'Nuevo' ? 'bg-shopify-green text-white' :
            'bg-gray-900 text-white'
          }`}>
            {product.badge}
          </span>
        )}
        {product.stock === 0 && (
          <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
            <span className="bg-white text-gray-900 text-xs font-bold px-3 py-1 rounded-full">Agotado</span>
          </div>
        )}
        {product.stock !== null && product.stock > 0 && product.stock <= 3 && (
          <span className="absolute top-2 right-2 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-amber-500 text-white">
            ¡Quedan {product.stock}!
          </span>
        )}
      </div>
      <h3 className="text-sm font-medium text-gray-900 group-hover:underline">{product.name}</h3>
      <div className="flex items-center gap-2 mt-1">
        <span className="text-sm font-semibold text-gray-900">${product.price}</span>
        {product.comparePrice && (
          <span className="text-sm text-gray-400 line-through">${product.comparePrice}</span>
        )}
      </div>
    </Link>
  )
}
