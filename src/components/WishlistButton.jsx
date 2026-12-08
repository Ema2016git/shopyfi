import { useState, useEffect } from 'react'
import { Heart } from 'lucide-react'

function getWishlist() {
  try { return JSON.parse(localStorage.getItem('shopyfi_wishlist') || '[]') } catch { return [] }
}

function saveWishlist(list) {
  localStorage.setItem('shopyfi_wishlist', JSON.stringify(list))
}

export function useWishlist() {
  const [wishlist, setWishlist] = useState(getWishlist)

  const toggle = (productId) => {
    setWishlist(prev => {
      const next = prev.includes(productId)
        ? prev.filter(id => id !== productId)
        : [...prev, productId]
      saveWishlist(next)
      return next
    })
  }

  const isWished = (productId) => wishlist.includes(productId)
  const count = wishlist.length

  return { wishlist, toggle, isWished, count }
}

export default function WishlistButton({ productId, size = 18, className = '' }) {
  const { toggle, isWished } = useWishlist()
  const wished = isWished(productId)

  return (
    <button
      onClick={(e) => { e.preventDefault(); e.stopPropagation(); toggle(productId) }}
      className={`p-1.5 rounded-full transition-all ${wished ? 'bg-red-50 text-red-500' : 'bg-white/80 text-gray-400 hover:text-red-400'} ${className}`}
      title={wished ? 'Quitar de favoritos' : 'Agregar a favoritos'}
    >
      <Heart size={size} fill={wished ? 'currentColor' : 'none'} />
    </button>
  )
}
