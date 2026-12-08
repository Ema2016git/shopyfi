import { useParams, Link } from 'react-router-dom'
import { ArrowLeft, ExternalLink, ShoppingBag, Share2 } from 'lucide-react'

function getPromotions() {
  try {
    const bid = localStorage.getItem('shopyfi_active_branch')
    if (bid) {
      const bData = localStorage.getItem(`shopyfi_b_${bid}_campaigns`)
      if (bData) return JSON.parse(bData).filter(c => c.status === 'active')
    }
    return JSON.parse(localStorage.getItem('shopyfi_campaigns') || '[]').filter(c => c.status === 'active')
  } catch { return [] }
}

function renderMarkdown(text) {
  if (!text) return ''
  return text
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    .replace(/\n/g, '<br/>')
}

export default function PromoPage() {
  const { id } = useParams()
  const promotions = getPromotions()
  const promo = promotions.find(p => String(p.id) === id)

  const storeName = localStorage.getItem('shopyfi_store_name') || 'Tienda'
  const themeRaw = localStorage.getItem('shopyfi_theme')
  const t = themeRaw ? JSON.parse(themeRaw) : {}
  const primaryColor = t.primaryColor || '#008060'

  if (!promo) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center px-4">
        <p className="text-6xl mb-4">🔍</p>
        <h1 className="text-xl font-bold text-gray-900 mb-2">Promoción no encontrada</h1>
        <p className="text-sm text-gray-500 mb-6">Puede que haya terminado o ya no esté disponible.</p>
        <Link to="/tienda" className="text-sm font-medium px-4 py-2 rounded-lg text-white" style={{ backgroundColor: primaryColor }}>
          Volver a la tienda
        </Link>
      </div>
    )
  }

  const handleShare = () => {
    const url = window.location.href
    if (navigator.share) {
      navigator.share({ title: promo.name, text: promo.description || `¡Mira esta promoción de ${storeName}!`, url })
    } else {
      navigator.clipboard.writeText(url)
      alert('¡Link copiado!')
    }
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
      {/* Back */}
      <Link to="/tienda" className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-900 mb-6 transition-colors">
        <ArrowLeft size={16} /> Volver a la tienda
      </Link>

      {/* Hero image */}
      {promo.image && (
        <div className="rounded-2xl overflow-hidden mb-6 shadow-sm">
          <img src={promo.image} alt={promo.name} className="w-full h-56 sm:h-72 object-cover" />
        </div>
      )}

      {/* Title + share */}
      <div className="flex items-start justify-between gap-4 mb-4">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">{promo.name}</h1>
        <button onClick={handleShare} className="flex-shrink-0 p-2 rounded-full hover:bg-gray-100 transition-colors" title="Compartir">
          <Share2 size={18} className="text-gray-500" />
        </button>
      </div>

      {/* Description */}
      {promo.description && (
        <div
          className="text-gray-700 leading-relaxed mb-6"
          dangerouslySetInnerHTML={{ __html: renderMarkdown(promo.description) }}
        />
      )}

      {/* Action button (custom link) */}
      {promo.link && (
        <a
          href={promo.link}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-2 text-white font-semibold px-6 py-3 rounded-xl shadow-md hover:shadow-lg transition-all mb-8 text-sm"
          style={{ backgroundColor: primaryColor }}
        >
          <ExternalLink size={16} />
          {promo.linkLabel || '¡Aprovecha ahora!'}
        </a>
      )}

      {/* Gallery */}
      {promo.images && promo.images.length > 0 && (
        <div className="mb-8">
          <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">Galería</h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {promo.images.map((img, i) => (
              <a key={i} href={img} target="_blank" rel="noreferrer" className="block rounded-xl overflow-hidden group">
                <img src={img} alt="" className="w-full h-44 object-cover group-hover:scale-105 transition-transform duration-300" />
              </a>
            ))}
          </div>
        </div>
      )}

      {/* PDFs */}
      {promo.pdfs && promo.pdfs.length > 0 && (
        <div className="mb-8">
          <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">Archivos</h3>
          <div className="flex flex-wrap gap-2">
            {promo.pdfs.map((pdf, i) => (
              <a
                key={i}
                href={pdf.url}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2 bg-red-50 hover:bg-red-100 border border-red-100 rounded-xl px-4 py-3 transition-colors"
              >
                <span className="text-xl">📕</span>
                <div>
                  <p className="text-sm font-medium text-gray-900">{pdf.name}</p>
                  <p className="text-[10px] text-gray-500">Descargar PDF</p>
                </div>
              </a>
            ))}
          </div>
        </div>
      )}

      {/* CTA */}
      <div className="border-t border-gray-100 pt-8 mt-8 text-center">
        <p className="text-sm text-gray-500 mb-4">¿Te interesa? Visita nuestro catálogo completo</p>
        <Link
          to="/tienda/catalogo"
          className="inline-flex items-center gap-2 text-white font-semibold px-6 py-3 rounded-xl shadow-md hover:shadow-lg transition-all text-sm"
          style={{ backgroundColor: primaryColor }}
        >
          <ShoppingBag size={16} /> Ver catálogo
        </Link>
      </div>
    </div>
  )
}
