import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Package, Loader2 } from 'lucide-react'
import { getProducts, collections } from '../data/products'
import ProductCard from '../components/ProductCard'
import { loadPublicStore } from '../lib/sync'

function getTheme() {
  try {
    const bid = localStorage.getItem('shopyfi_active_branch')
    if (bid) {
      const bData = localStorage.getItem(`shopyfi_b_${bid}_theme`)
      if (bData) return JSON.parse(bData) || {}
    }
    return JSON.parse(localStorage.getItem('shopyfi_theme') || 'null') || {}
  } catch { return {} }
}

function getPromotions() {
  try {
    // Try branch-specific first
    const bid = localStorage.getItem('shopyfi_active_branch')
    if (bid) {
      const bData = localStorage.getItem(`shopyfi_b_${bid}_campaigns`)
      if (bData) return JSON.parse(bData).filter(c => c.status === 'active')
    }
    return JSON.parse(localStorage.getItem('shopyfi_campaigns') || '[]').filter(c => c.status === 'active')
  } catch { return [] }
}

function getDownloads() {
  try {
    // Try active branch first, then legacy
    const branches = JSON.parse(localStorage.getItem('shopyfi_branches') || '[]')
    const activeBranch = localStorage.getItem('shopyfi_active_branch')
    if (activeBranch) {
      const data = localStorage.getItem(`shopyfi_b_${activeBranch}_downloads`)
      if (data) return JSON.parse(data)
    }
    return []
  } catch { return [] }
}

function renderMarkdown(text) {
  if (!text) return ''
  return text
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    .replace(/\n/g, '<br/>')
}

export default function StoreFront() {
  const hasLocal = !!localStorage.getItem('shopyfi_admin_products')
  const [ready, setReady] = useState(hasLocal)
  const [products, setProducts] = useState(() => getProducts())
  const [t, setT] = useState(() => getTheme())
  const [nlEmail, setNlEmail] = useState('')
  const [nlDone, setNlDone] = useState(false)

  useEffect(() => {
    // Always fetch fresh data from cloud, even if we have local data
    loadPublicStore().then(ok => {
      if (ok) {
        setProducts(getProducts())
        setT(getTheme())
      }
      setReady(true)
    })
  }, [])

  if (!ready) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="animate-spin text-gray-400" size={32} />
      </div>
    )
  }

  const hasProducts = products.length > 0
  const promotions = getPromotions()

  const heroTitle = t.heroTitle || ''
  const heroSubtitle = t.heroSubtitle || ''
  const heroLabel = t.heroLabel || ''
  const heroImage = t.heroImage || 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1600&h=900&fit=crop'
  const primaryColor = t.primaryColor || '#008060'
  const btnRadius = t.buttonStyle === 'square' ? 'rounded-none' : 'rounded-lg'
  const bannerTitle = t.bannerTitle || ''
  const bannerSubtitle = t.bannerSubtitle || ''
  const bannerImage = t.bannerImage || ''
  const hasBanner = bannerTitle && bannerImage

  // Builder sections — try branch-specific first
  let sections = null
  try {
    const bid = localStorage.getItem('shopyfi_active_branch')
    if (bid) {
      const bData = localStorage.getItem(`shopyfi_b_${bid}_sections`)
      if (bData) sections = JSON.parse(bData)
    }
    if (!sections) sections = JSON.parse(localStorage.getItem('shopyfi_sections'))
  } catch {}
  // Remove duplicate section types (e.g. products appearing twice)
  if (sections && Array.isArray(sections) && sections.length > 0) {
    const seen = new Set()
    sections = sections.filter(s => {
      const key = s.type || s.id
      if (seen.has(key)) return false
      seen.add(key)
      return true
    })
  }

  const renderHero = () => (
    <section key="hero" className="relative h-[70vh] min-h-[500px] overflow-hidden">
      <img src={heroImage} alt="Hero" className="absolute inset-0 w-full h-full object-cover" />
      <div className="absolute inset-0 bg-black/40" />
      <div className="relative h-full flex items-center">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 w-full">
          <div className="max-w-lg text-white">
            {heroLabel && <p className="text-sm font-medium uppercase tracking-widest mb-3 text-white/80">{heroLabel}</p>}
            {heroTitle && <h1 className="text-4xl sm:text-5xl font-bold leading-tight">{heroTitle}</h1>}
            {heroSubtitle && <p className="text-base text-white/80 mt-3">{heroSubtitle}</p>}
            {hasProducts && (
              <Link to="/tienda/catalogo" className={`inline-flex items-center gap-2 font-semibold px-6 py-3 ${btnRadius} text-sm mt-6 transition-colors`} style={{ backgroundColor: primaryColor, color: 'white' }}>
                Ver catálogo <ArrowRight size={14} />
              </Link>
            )}
          </div>
        </div>
      </div>
    </section>
  )

  const renderCategories = (cfg) => (
    <section key="categories" className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
      <div className="flex items-center justify-between mb-8">
        <h2 className="text-2xl font-bold text-gray-900">{cfg?.title || 'Categorías'}</h2>
        <Link to="/tienda/catalogo" className="text-sm text-gray-500 hover:text-gray-900 flex items-center gap-1 transition-colors">Ver todo <ArrowRight size={14} /></Link>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {collections.map((col) => (
          <Link key={col.id} to={`/tienda/catalogo?cat=${col.name}`} className="relative aspect-[4/3] rounded-xl overflow-hidden group">
            <img src={col.image} alt={col.name} className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
            <div className="absolute inset-0 bg-black/30 group-hover:bg-black/40 transition-colors" />
            <div className="relative h-full flex items-end p-5"><h3 className="text-white text-lg font-semibold">{col.name}</h3></div>
          </Link>
        ))}
      </div>
    </section>
  )

  const renderProducts = (cfg) => {
    const limit = cfg?.limit || 8
    const shown = products.slice(0, limit)
    return (
      <section key="products" className="max-w-7xl mx-auto px-4 sm:px-6 pb-16">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-2xl font-bold text-gray-900">{cfg?.title || 'Productos'}</h2>
          <Link to="/tienda/catalogo" className="text-sm text-gray-500 hover:text-gray-900 flex items-center gap-1 transition-colors">Ver todo <ArrowRight size={14} /></Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
          {shown.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      </section>
    )
  }

  const renderPromotions = () => promotions.length > 0 ? (
    <section key="promotions" className="max-w-7xl mx-auto px-4 sm:px-6 pb-12">
      <div className="space-y-6">
        {promotions.map(promo => (
          <div key={promo.id} className="rounded-2xl overflow-hidden border border-gray-100 shadow-sm">
            {promo.image && (
              <Link to="/tienda/catalogo" className="block relative h-48 sm:h-64 group">
                <img src={promo.image} alt={promo.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                <div className="absolute inset-0 bg-black/40 group-hover:bg-black/30 transition-colors" />
                <div className="absolute inset-0 flex items-end p-5">
                  <div className="text-white">
                    <h3 className="text-xl font-bold">{promo.name}</h3>
                  </div>
                </div>
              </Link>
            )}
            {!promo.image && (
              <div className="p-5 rounded-t-2xl" style={{ backgroundColor: primaryColor }}>
                <h3 className="text-xl font-bold text-white">{promo.name}</h3>
              </div>
            )}
            {(promo.description || (promo.images && promo.images.length > 0)) && (
              <div className="bg-white p-5">
                {promo.description && <div className="text-sm text-gray-700 mb-3 leading-relaxed" dangerouslySetInnerHTML={{ __html: renderMarkdown(promo.description) }} />}
                {promo.images && promo.images.length > 0 && (
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {promo.images.map((img, i) => (
                      <img key={i} src={img} alt="" className="w-full h-40 object-cover rounded-xl" />
                    ))}
                  </div>
                )}
                {promo.pdfs && promo.pdfs.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-3">
                    {promo.pdfs.map((pdf, i) => (
                      <a
                        key={i}
                        href={pdf.url}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center gap-2 bg-red-50 hover:bg-red-100 border border-red-100 rounded-xl px-4 py-2.5 transition-colors group"
                      >
                        <span className="text-xl">📕</span>
                        <div>
                          <p className="text-sm font-medium text-gray-900">{pdf.name}</p>
                          {pdf.size && <p className="text-[10px] text-gray-400">{pdf.size} • PDF</p>}
                        </div>
                        <span className="text-xs font-medium ml-2 px-2 py-1 rounded-lg text-white" style={{ backgroundColor: primaryColor }}>
                          Descargar
                        </span>
                      </a>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  ) : null

  const renderBanner = (cfg) => {
    const bTitle = cfg?.title || bannerTitle
    const bSub = cfg?.subtitle || bannerSubtitle
    const bImg = cfg?.image || bannerImage
    if (!bTitle && !hasBanner) return null
    return (
      <section key="banner" className="max-w-7xl mx-auto px-4 sm:px-6 pb-16">
        <div className="relative rounded-2xl overflow-hidden h-64 sm:h-80">
          {bImg && <img src={bImg} alt="Promo" className="absolute inset-0 w-full h-full object-cover" />}
          <div className="absolute inset-0 bg-black/50" />
          <div className="relative h-full flex items-center justify-center text-center px-4">
            <div className="text-white">
              <h2 className="text-3xl sm:text-4xl font-bold mb-2">{bTitle}</h2>
              {bSub && <p className="text-white/70 mb-5">{bSub}</p>}
              <Link to="/tienda/catalogo" className={`inline-flex items-center gap-2 font-semibold px-6 py-3 ${btnRadius} text-sm transition-colors`} style={{ backgroundColor: primaryColor, color: 'white' }}>
                Comprar ahora <ArrowRight size={14} />
              </Link>
            </div>
          </div>
        </div>
      </section>
    )
  }

  const renderText = (cfg) => (
    <section className="max-w-4xl mx-auto px-4 sm:px-6 py-12">
      <p className="text-gray-700 text-lg leading-relaxed whitespace-pre-wrap">{cfg?.content || ''}</p>
    </section>
  )

  const renderImage = (cfg) => cfg?.url ? (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-12">
      {cfg.link ? (
        <Link to={cfg.link}><img src={cfg.url} alt="" className="w-full object-cover rounded-2xl" style={{ height: cfg.height || 200 }} /></Link>
      ) : (
        <img src={cfg.url} alt="" className="w-full object-cover rounded-2xl" style={{ height: cfg.height || 200 }} />
      )}
    </section>
  ) : null

  const renderSeparator = () => (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4"><hr className="border-gray-200" /></div>
  )

  const handleSubscribe = () => {
    if (!nlEmail || !nlEmail.includes('@')) return
    // Save to shared key
    const subs = JSON.parse(localStorage.getItem('shopyfi_subscribers') || '[]')
    if (!subs.includes(nlEmail)) {
      subs.push(nlEmail)
      localStorage.setItem('shopyfi_subscribers', JSON.stringify(subs))
    }
    // Also save to active branch key
    const bid = localStorage.getItem('shopyfi_active_branch')
    if (bid) {
      const bSubs = JSON.parse(localStorage.getItem(`shopyfi_b_${bid}_subscribers`) || '[]')
      if (!bSubs.includes(nlEmail)) {
        bSubs.push(nlEmail)
        localStorage.setItem(`shopyfi_b_${bid}_subscribers`, JSON.stringify(bSubs))
      }
    }
    setNlDone(true)
    setNlEmail('')
    setTimeout(() => setNlDone(false), 4000)
  }

  const renderNewsletter = (cfg) => (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-16">
      <div className="rounded-2xl p-10 text-center" style={{ backgroundColor: primaryColor + '10' }}>
        <h3 className="text-xl font-bold text-gray-900 mb-2">✉️ Suscríbete a nuestro newsletter</h3>
        <p className="text-gray-500 text-sm mb-4">Recibe ofertas exclusivas y novedades.</p>
        {nlDone ? (
          <div className="flex items-center justify-center gap-2 text-green-600 font-medium">
            <span className="text-lg">✅</span> ¡Gracias por suscribirte!
          </div>
        ) : (
          <div className="flex gap-2 max-w-md mx-auto">
            <input
              type="email"
              value={nlEmail}
              onChange={e => setNlEmail(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSubscribe()}
              placeholder="tu@email.com"
              className="flex-1 px-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-gray-400"
            />
            <button
              onClick={handleSubscribe}
              className={`px-5 py-2.5 ${btnRadius} text-white text-sm font-medium hover:opacity-90 transition-opacity`}
              style={{ backgroundColor: primaryColor }}
            >
              {cfg?.buttonText || 'Suscribirme'}
            </button>
          </div>
        )}
      </div>
    </section>
  )

  const dlFiles = getDownloads()

  const renderDownloads = () => dlFiles.length === 0 ? null : (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-16">
      <h3 className="text-2xl font-bold text-gray-900 mb-2 text-center">📄 Descargas</h3>
      <p className="text-gray-500 text-sm mb-6 text-center">Catálogos, guías y más para descargar.</p>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 max-w-3xl mx-auto">
        {dlFiles.map(d => (
          <a
            key={d.id}
            href={d.url}
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-3 bg-white border border-gray-200 rounded-xl p-4 hover:shadow-md hover:border-gray-300 transition-all group"
          >
            <div className="w-12 h-12 bg-red-50 rounded-xl flex items-center justify-center flex-shrink-0 group-hover:bg-red-100 transition-colors">
              <span className="text-2xl">📕</span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-gray-900 truncate">{d.name}</p>
              <p className="text-xs text-gray-400">{d.size} • PDF</p>
            </div>
            <span className="text-xs font-medium px-3 py-1.5 rounded-lg text-white flex-shrink-0" style={{ backgroundColor: primaryColor }}>
              Descargar
            </span>
          </a>
        ))}
      </div>
    </section>
  )

  const renderTestimonials = (cfg) => {
    let items = []
    try {
      const bid = localStorage.getItem('shopyfi_active_branch')
      const key = bid ? `shopyfi_b_${bid}_testimonials` : 'shopyfi_testimonials'
      const saved = localStorage.getItem(key) || localStorage.getItem('shopyfi_testimonials')
      if (saved) items = JSON.parse(saved)
    } catch {}
    if (items.length === 0) {
      items = (cfg?.items || 'María|Excelente calidad|5\nCarlos|Me encantó|5').split('\n').map(line => {
        const [name, text, stars] = line.split('|')
        return { name, text, stars: Number(stars) || 5 }
      })
    }
    return (
      <section key="testimonials" className="max-w-7xl mx-auto px-4 sm:px-6 pb-16">
        <h3 className="text-2xl font-bold text-gray-900 mb-8 text-center">Lo que dicen nuestros clientes</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {items.map((item, i) => (
            <div key={i} className="bg-gray-50 rounded-xl p-6">
              <div className="flex gap-0.5 mb-2">{Array.from({ length: item.stars }, (_, s) => <span key={s} className="text-yellow-400">★</span>)}</div>
              <p className="text-gray-600 text-sm mb-3">"{item.text}"</p>
              <p className="text-sm font-semibold text-gray-800">{item.name}</p>
            </div>
          ))}
        </div>
      </section>
    )
  }

  const renderSection = (sec) => {
    if (!sec.visible) return null
    const cfg = sec.config || {}
    switch (sec.type) {
      case 'hero': return renderHero()
      case 'categories': return renderCategories(cfg)
      case 'products': return hasProducts ? renderProducts(cfg) : null
      case 'promotions': return renderPromotions()
      case 'banner': return renderBanner(cfg)
      case 'text': return renderText(cfg)
      case 'image': return renderImage(cfg)
      case 'separator': return renderSeparator()
      case 'newsletter': return renderNewsletter(cfg)
      case 'testimonials': return renderTestimonials(cfg)
      default: return null
    }
  }

  // If builder sections exist, use them. Otherwise fall back to default layout.
  if (sections && Array.isArray(sections) && sections.length > 0) {
    const hasPromoSection = sections.some(s => s.type === 'promotions')
    return (
      <div>
        {sections.map((sec, i) => <div key={sec.id || i}>{renderSection(sec)}</div>)}
        {!hasPromoSection && promotions.length > 0 && renderPromotions()}
        {renderDownloads()}
      </div>
    )
  }

  // Default layout (no builder configured)
  return (
    <div>
      {renderHero()}
      {hasProducts ? (
        <>
          {renderCategories()}
          {renderPromotions()}
          {renderProducts()}
          {hasBanner && renderBanner()}
          {renderDownloads()}
          {renderNewsletter()}
        </>
      ) : (
        <section className="max-w-2xl mx-auto px-4 py-20 text-center">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Package size={28} className="text-gray-400" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Próximamente</h2>
          <p className="text-gray-500">Estamos preparando nuestros productos. ¡Vuelve pronto!</p>
        </section>
      )}
    </div>
  )
}
