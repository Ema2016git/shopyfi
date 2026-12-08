import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Clock } from 'lucide-react'
import { getProducts } from '../data/products'

export function trackView(productId) {
  try {
    let recent = JSON.parse(localStorage.getItem('shopyfi_recently_viewed') || '[]')
    recent = recent.filter(id => id !== String(productId))
    recent.unshift(String(productId))
    if (recent.length > 10) recent = recent.slice(0, 10)
    localStorage.setItem('shopyfi_recently_viewed', JSON.stringify(recent))
  } catch {}
}

export default function RecentlyViewed({ excludeId }) {
  const [products, setProducts] = useState([])

  useEffect(() => {
    try {
      const ids = JSON.parse(localStorage.getItem('shopyfi_recently_viewed') || '[]')
      const all = getProducts()
      const recent = ids
        .filter(id => String(id) !== String(excludeId))
        .map(id => all.find(p => String(p.id) === String(id)))
        .filter(Boolean)
        .slice(0, 4)
      setProducts(recent)
    } catch {}
  }, [excludeId])

  if (products.length === 0) return null

  const fallbackImg = 'https://images.unsplash.com/photo-1582131503261-fca1d1c0589f?w=400&h=400&fit=crop'

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <div className="flex items-center gap-2 mb-4">
        <Clock size={16} className="text-gray-400" />
        <h3 className="text-sm font-semibold text-gray-700">Vistos recientemente</h3>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {products.map(p => (
          <Link key={p.id} to={`/tienda/producto/${p.id}`} className="group block">
            <div className="aspect-square bg-gray-100 rounded-lg overflow-hidden mb-2">
              <img
                src={(p.images && p.images.length > 0 ? p.images[0] : p.image) || fallbackImg}
                alt={p.name}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                onError={(e) => { e.target.src = fallbackImg; e.target.onerror = null }}
              />
            </div>
            <p className="text-xs font-medium text-gray-900 truncate">{p.name}</p>
            <p className="text-xs font-semibold text-gray-700">${p.price}</p>
          </Link>
        ))}
      </div>
    </section>
  )
}
