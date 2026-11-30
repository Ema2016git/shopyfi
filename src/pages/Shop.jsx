import { useState, useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Search, SlidersHorizontal, ChevronDown, X, Grid3X3, LayoutList } from 'lucide-react'
import { products, categories } from '../data/store'
import ProductCard from '../components/ProductCard'

export default function Shop() {
  const [searchParams, setSearchParams] = useSearchParams()
  const catParam = searchParams.get('cat') || 'todo'
  const queryParam = searchParams.get('q') || ''

  const [search, setSearch] = useState(queryParam)
  const [category, setCategory] = useState(catParam)
  const [sort, setSort] = useState('destacados')
  const [priceRange, setPriceRange] = useState('todos')

  const filtered = useMemo(() => {
    let result = [...products]

    if (category !== 'todo') {
      result = result.filter((p) => p.categoria === category)
    }
    if (search) {
      result = result.filter((p) =>
        p.nombre.toLowerCase().includes(search.toLowerCase()) ||
        p.descripcion.toLowerCase().includes(search.toLowerCase())
      )
    }
    if (priceRange === 'bajo') result = result.filter((p) => p.precio < 30)
    else if (priceRange === 'medio') result = result.filter((p) => p.precio >= 30 && p.precio < 70)
    else if (priceRange === 'alto') result = result.filter((p) => p.precio >= 70)

    if (sort === 'precio-asc') result.sort((a, b) => a.precio - b.precio)
    else if (sort === 'precio-desc') result.sort((a, b) => b.precio - a.precio)
    else if (sort === 'rating') result.sort((a, b) => b.rating - a.rating)
    else if (sort === 'nombre') result.sort((a, b) => a.nombre.localeCompare(b.nombre))

    return result
  }, [category, search, sort, priceRange])

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-shopify-text">
          {category === 'todo' ? 'Todos los productos' : categories.find((c) => c.id === category)?.nombre}
        </h1>
        <p className="text-gray-500 mt-1">{filtered.length} productos</p>
      </div>

      {/* Filters Bar */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar productos..."
            className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-shopify-green focus:border-transparent"
          />
          {search && (
            <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2">
              <X size={16} className="text-gray-400 hover:text-gray-600" />
            </button>
          )}
        </div>
        <div className="flex gap-2">
          <select
            value={priceRange}
            onChange={(e) => setPriceRange(e.target.value)}
            className="px-3 py-2.5 border border-gray-200 rounded-xl text-sm bg-white focus:outline-none focus:ring-2 focus:ring-shopify-green"
          >
            <option value="todos">Precio: Todos</option>
            <option value="bajo">Menos de $30</option>
            <option value="medio">$30 - $70</option>
            <option value="alto">Más de $70</option>
          </select>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="px-3 py-2.5 border border-gray-200 rounded-xl text-sm bg-white focus:outline-none focus:ring-2 focus:ring-shopify-green"
          >
            <option value="destacados">Destacados</option>
            <option value="precio-asc">Precio: menor a mayor</option>
            <option value="precio-desc">Precio: mayor a menor</option>
            <option value="rating">Mejor valorados</option>
            <option value="nombre">Nombre: A-Z</option>
          </select>
        </div>
      </div>

      {/* Category Tabs */}
      <div className="flex gap-2 mb-8 overflow-x-auto pb-2">
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => { setCategory(cat.id); setSearchParams(cat.id === 'todo' ? {} : { cat: cat.id }) }}
            className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
              category === cat.id
                ? 'bg-shopify-green text-white'
                : 'bg-gray-100 text-shopify-text hover:bg-gray-200'
            }`}
          >
            {cat.nombre}
          </button>
        ))}
      </div>

      {/* Products Grid */}
      {filtered.length === 0 ? (
        <div className="text-center py-16">
          <p className="text-lg font-medium text-shopify-text">No se encontraron productos</p>
          <p className="text-sm text-gray-500 mt-1">Intenta con otra búsqueda o filtro</p>
          <button
            onClick={() => { setSearch(''); setCategory('todo'); setPriceRange('todos') }}
            className="mt-4 text-sm text-shopify-green font-medium hover:underline"
          >
            Limpiar filtros
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
          {filtered.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  )
}
