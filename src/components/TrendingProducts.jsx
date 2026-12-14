import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { TrendingUp, Flame, Eye } from 'lucide-react'

function getOrderData() {
  try {
    const bid = localStorage.getItem('shopyfi_active_branch')
    let orders = []
    if (bid) {
      const d = localStorage.getItem(`shopyfi_b_${bid}_orders`)
      if (d) orders = JSON.parse(d)
    }
    if (orders.length === 0) orders = JSON.parse(localStorage.getItem('shopyfi_orders') || '[]')
    return orders
  } catch { return [] }
}

function getProducts() {
  try {
    const bid = localStorage.getItem('shopyfi_active_branch')
    let products = []
    if (bid) {
      const d = localStorage.getItem(`shopyfi_b_${bid}_admin_products`)
      if (d) products = JSON.parse(d)
    }
    if (products.length === 0) products = JSON.parse(localStorage.getItem('shopyfi_admin_products') || '[]')
    return products
  } catch { return [] }
}

function getViewCounts() {
  try { return JSON.parse(localStorage.getItem('shopyfi_product_views') || '{}') } catch { return {} }
}

export default function TrendingProducts() {
  const [trending, setTrending] = useState([])
  const products = getProducts()
  const primaryColor = (() => {
    try {
      const bid = localStorage.getItem('shopyfi_active_branch')
      const raw = (bid && localStorage.getItem(`shopyfi_b_${bid}_theme`)) || localStorage.getItem('shopyfi_theme') || '{}'
      return (JSON.parse(raw) || {}).primaryColor || '#008060'
    } catch { return '#008060' }
  })()

  useEffect(() => {
    const orders = getOrderData()
    const views = getViewCounts()
    const productScores = {}

    // Count purchases from orders
    orders.forEach(order => {
      const items = order.items || order.cart || []
      if (order.status === 'cancelled') return
      items.forEach(item => {
        // Older orders only stored the product name, so fall back to matching by name
        const id = item.id || item.productId || products.find(p => p.name === item.name)?.id
        if (id) {
          if (!productScores[id]) productScores[id] = { purchases: 0, views: 0 }
          productScores[id].purchases += Number(item.qty || item.quantity) || 1
        }
      })
    })

    // Add view counts
    Object.entries(views).forEach(([id, count]) => {
      if (!productScores[id]) productScores[id] = { purchases: 0, views: 0 }
      productScores[id].views = count
    })

    // Score = purchases * 10 + views
    const scored = products.map(p => ({
      ...p,
      score: (productScores[p.id]?.purchases || 0) * 10 + (productScores[p.id]?.views || 0),
      purchases: productScores[p.id]?.purchases || 0,
      views: productScores[p.id]?.views || 0,
    }))

    // Sort by score, take top products
    const sorted = scored.sort((a, b) => b.score - a.score)

    // If no data, show random products as "popular"
    if (sorted.every(p => p.score === 0)) {
      const shuffled = [...products].sort(() => Math.random() - 0.5)
      setTrending(shuffled.slice(0, 4).map(p => ({ ...p, score: 0, purchases: 0, views: 0, isRandom: true })))
    } else {
      setTrending(sorted.filter(p => p.score > 0).slice(0, 4))
    }
  }, [])

  if (products.length < 2) return null

  const fallbackImg = 'https://images.unsplash.com/photo-1582131503261-fca1d1c0589f?w=400&h=400&fit=crop'

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-12">
      <div className="flex items-center gap-2 mb-6">
        <div className="p-1.5 rounded-lg" style={{ backgroundColor: primaryColor + '15' }}>
          <TrendingUp size={18} style={{ color: primaryColor }} />
        </div>
        <h2 className="text-lg font-bold text-gray-900">Tendencias</h2>
        <Flame size={14} className="text-orange-400" />
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {trending.map((p, i) => (
          <Link
            key={p.id}
            to={`/tienda/producto/${p.id}`}
            className="group block bg-white rounded-xl border border-gray-100 overflow-hidden hover:shadow-md transition-all"
          >
            <div className="relative aspect-square bg-gray-100 overflow-hidden">
              <img
                src={(p.images && p.images.length > 0 ? p.images[0] : p.image) || fallbackImg}
                alt={p.name}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                onError={(e) => { e.target.src = fallbackImg; e.target.onerror = null }}
              />
              {i === 0 && (
                <div className="absolute top-2 left-2 bg-orange-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                  <Flame size={10} /> #1 Popular
                </div>
              )}
              {i > 0 && i < 3 && (
                <div className="absolute top-2 left-2 bg-gray-900/70 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                  #{i + 1}
                </div>
              )}
            </div>
            <div className="p-3">
              <p className="text-sm font-medium text-gray-900 truncate">{p.name}</p>
              <div className="flex items-center justify-between mt-1">
                <p className="text-sm font-bold" style={{ color: primaryColor }}>${p.price}</p>
                {p.purchases > 0 && (
                  <span className="text-[10px] text-gray-400 flex items-center gap-0.5">
                    <TrendingUp size={10} /> {p.purchases} vendidos
                  </span>
                )}
                {p.purchases === 0 && p.views > 0 && (
                  <span className="text-[10px] text-gray-400 flex items-center gap-0.5">
                    <Eye size={10} /> {p.views} vistas
                  </span>
                )}
              </div>
            </div>
          </Link>
        ))}
      </div>
    </section>
  )
}
