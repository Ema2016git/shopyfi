import { createContext, useContext, useState } from 'react'

const CartContext = createContext()

export function CartProvider({ children }) {
  const [items, setItems] = useState([])
  const [isOpen, setIsOpen] = useState(false)

  // Products with a stock number can't be added beyond it (null = unlimited)
  const maxFor = (product) =>
    product.stock !== null && product.stock !== undefined ? Number(product.stock) : Infinity

  const addItem = (product, qty = 1, size = '', color = '', customText = '') => {
    setItems(prev => {
      const key = `${product.id}-${size}-${color}-${customText}`
      const inCart = prev.filter(i => i.product.id === product.id).reduce((s, i) => s + i.qty, 0)
      const allowed = Math.min(qty, maxFor(product) - inCart)
      if (allowed <= 0) return prev
      const existing = prev.find(i => i.key === key)
      if (existing) {
        return prev.map(i => i.key === key ? { ...i, qty: i.qty + allowed } : i)
      }
      return [...prev, { key, product, qty: allowed, size, color, customText }]
    })
    setIsOpen(true)
  }

  const removeItem = (key) => setItems(prev => prev.filter(i => i.key !== key))

  const updateQty = (key, qty) => {
    if (qty < 1) return removeItem(key)
    setItems(prev => prev.map(i => {
      if (i.key !== key) return i
      const others = prev.filter(o => o.key !== key && o.product.id === i.product.id).reduce((s, o) => s + o.qty, 0)
      return { ...i, qty: Math.max(1, Math.min(qty, maxFor(i.product) - others)) }
    }))
  }

  const clearCart = () => setItems([])

  const total = items.reduce((s, i) => s + i.product.price * i.qty, 0)
  const count = items.reduce((s, i) => s + i.qty, 0)

  return (
    <CartContext.Provider value={{ items, addItem, removeItem, updateQty, clearCart, total, count, isOpen, setIsOpen }}>
      {children}
    </CartContext.Provider>
  )
}

export const useCart = () => useContext(CartContext)
