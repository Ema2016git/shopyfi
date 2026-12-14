import { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { SlidersHorizontal, ChevronDown, X, Loader2, Search } from 'lucide-react'
import { getProducts } from '../data/products'
import ProductCard from '../components/ProductCard'
import { loadPublicStore } from '../lib/sync'

const BASE_CATEGORIES = ['Ropa', 'Accesorios', 'Hogar']
const SORT_OPTIONS = [
  { value: 'featured', label: 'Destacados' },
  { value: 'price-asc', label: 'Precio: menor a mayor' },
  { value: 'price-desc', label: 'Precio: mayor a menor' },
  { value: 'name', label: 'A-Z' },
]

export default function Catalog() {
  const [searchParams, setSearchParams] = useSearchParams()
  const catParam = searchParams.get('cat') || 'Todo'
  const [category, setCategory] = useState(catParam)
  const [sort, setSort] = useState('featured')
  const qParam = searchParams.get('q') || ''
  const [searchQuery, setSearchQuery] = useState(qParam)
  const [ready, setReady] = useState(() => !!localStorage.getItem('shopyfi_admin_products'))
  const [products, setProducts] = useState(() => getProducts())

  useEffect(() => {
    loadPublicStore().then(ok => {
      if (ok) setProducts(getProducts())
      setReady(true)
    })
  }, [])

  useEffect(() => {
    setCategory(catParam)
  }, [catParam])

  // Search coming from the top bar (/tienda/catalogo?q=...)
  useEffect(() => {
    setSearchQuery(qParam)
  }, [qParam])

  // Show every category that actually has products (e.g. "Electrónica", "Otro")
  const CATEGORIES = ['Todo', ...new Set([...BASE_CATEGORIES, ...products.map(p => p.category).filter(Boolean)])]

  const handleCat = (c) => {
    setCategory(c)
    if (c === 'Todo') {
      searchParams.delete('cat')
    } else {
      searchParams.set('cat', c)
    }
    setSearchParams(searchParams)
  }

  let filtered = category === 'Todo' ? products : products.filter(p => p.category === category)
  if (searchQuery.trim()) {
    const q = searchQuery.toLowerCase()
    filtered = filtered.filter(p => p.name.toLowerCase().includes(q) || (p.description && p.description.toLowerCase().includes(q)))
  }

  if (sort === 'price-asc') filtered = [...filtered].sort((a, b) => a.price - b.price)
  if (sort === 'price-desc') filtered = [...filtered].sort((a, b) => b.price - a.price)
  if (sort === 'name') filtered = [...filtered].sort((a, b) => a.name.localeCompare(b.name))

  if (!ready && products.length === 0) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader2 className="animate-spin text-gray-400" size={32} />
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">
          {category === 'Todo' ? 'Todos los productos' : category}
        </h1>
        <p className="text-sm text-gray-500 mt-1">{filtered.length} productos</p>
      </div>

      {/* Search */}
      <div className="relative mb-6">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Buscar productos..."
          className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-shopify-green focus:border-transparent"
        />
        {searchQuery && (
          <button onClick={() => setSearchQuery('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
            <X size={14} />
          </button>
        )}
      </div>

      {/* Filters bar */}
      <div className="flex flex-wrap items-center gap-3 mb-8 pb-4 border-b border-gray-100">
        <div className="flex items-center gap-2 mr-2">
          <SlidersHorizontal size={14} className="text-gray-400" />
          <span className="text-xs text-gray-500 uppercase tracking-wider font-medium">Filtrar:</span>
        </div>
        {CATEGORIES.map((c) => (
          <button
            key={c}
            onClick={() => handleCat(c)}
            className={`text-sm px-3 py-1.5 rounded-full border transition-colors ${
              category === c
                ? 'border-gray-900 bg-gray-900 text-white'
                : 'border-gray-200 text-gray-600 hover:border-gray-400'
            }`}
          >
            {c}
          </button>
        ))}

        <div className="ml-auto relative">
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="appearance-none text-sm text-gray-600 border border-gray-200 rounded-lg px-3 py-1.5 pr-8 cursor-pointer hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-shopify-green"
          >
            {SORT_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
          <ChevronDown size={14} className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-gray-500">{searchQuery.trim() ? 'No se encontraron productos para tu búsqueda.' : 'No hay productos en esta categoría.'}</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
          {filtered.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  )
}
