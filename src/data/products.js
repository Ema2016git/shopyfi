// Products come from admin panel (localStorage)
export function getProducts() {
  try {
    // Try branch-specific first
    let raw = []
    const bid = localStorage.getItem('shopyfi_active_branch')
    if (bid) {
      const bData = localStorage.getItem(`shopyfi_b_${bid}_admin_products`)
      if (bData) raw = JSON.parse(bData)
    }
    if (raw.length === 0) raw = JSON.parse(localStorage.getItem('shopyfi_admin_products') || '[]')
    return raw.map(p => ({
      id: p.id,
      name: p.name,
      price: Number(p.price),
      comparePrice: p.comparePrice || null,
      images: (p.images && p.images.length > 0) ? p.images : (p.image ? [p.image] : ['https://images.unsplash.com/photo-1582131503261-fca1d1c0589f?w=400&h=400&fit=crop']),
      category: p.category || 'General',
      badge: p.badge || null,
      sizes: p.sizes || [],
      colors: p.colors || [],
      description: p.description || '',
      stock: p.stock !== null && p.stock !== undefined ? Number(p.stock) : null,
      inStock: p.stock === 0 ? false : p.inStock !== false,
      customizable: p.customizable || false,
      customLabel: p.customLabel || 'Escribe tu personalización',
    }))
  } catch {
    return []
  }
}

export const collections = [
  { id: 'ropa', name: 'Ropa', image: 'https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?w=400&h=400&fit=crop' },
  { id: 'accesorios', name: 'Accesorios', image: 'https://images.unsplash.com/photo-1523170335258-f5ed11844a49?w=400&h=400&fit=crop' },
  { id: 'hogar', name: 'Hogar', image: 'https://images.unsplash.com/photo-1616046229478-9901c5536a45?w=400&h=400&fit=crop' },
]
