import { useState, useRef, useCallback, useEffect } from 'react'
import {
  GripVertical, Eye, EyeOff, Trash2, Plus, Save, Monitor, Smartphone,
  Image, Type, LayoutGrid, Tag, Layout, Minus, Settings, ChevronRight,
  Move, Check, X, Undo2, Palette, MousePointer2
} from 'lucide-react'

const BLOCK_CATALOG = [
  { type: 'hero', label: 'Hero Principal', emoji: '🖼️', desc: 'Imagen grande con texto y botón' },
  { type: 'products', label: 'Productos', emoji: '🛍️', desc: 'Grid de productos' },
  { type: 'banner', label: 'Banner', emoji: '📢', desc: 'Banner promocional con imagen' },
  { type: 'categories', label: 'Categorías', emoji: '📂', desc: 'Sección de categorías' },
  { type: 'promotions', label: 'Promociones', emoji: '🏷️', desc: 'Promociones activas' },
  { type: 'text', label: 'Texto', emoji: '📝', desc: 'Bloque de texto libre' },
  { type: 'image', label: 'Imagen', emoji: '🌄', desc: 'Imagen con enlace opcional' },
  { type: 'separator', label: 'Separador', emoji: '➖', desc: 'Línea divisoria' },
  { type: 'newsletter', label: 'Newsletter', emoji: '✉️', desc: 'Formulario de suscripción' },
  { type: 'testimonials', label: 'Testimonios', emoji: '⭐', desc: 'Reseñas de clientes' },
]

function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 6) }

function getDefaultSections() {
  return [
    { id: uid(), type: 'hero', visible: true, config: {} },
    { id: uid(), type: 'categories', visible: true, config: { title: 'Categorías' } },
    { id: uid(), type: 'products', visible: true, config: { title: 'Productos destacados', limit: 8 } },
    { id: uid(), type: 'promotions', visible: true, config: {} },
  ]
}

function loadSections() {
  try {
    const bid = localStorage.getItem('shopyfi_active_branch')
    const raw = (bid && localStorage.getItem(`shopyfi_b_${bid}_sections`)) || localStorage.getItem('shopyfi_sections')
    if (raw) return JSON.parse(raw)
  } catch {}
  return getDefaultSections()
}

function getTheme() {
  try {
    const bid = localStorage.getItem('shopyfi_active_branch')
    const raw = (bid && localStorage.getItem(`shopyfi_b_${bid}_theme`)) || localStorage.getItem('shopyfi_theme') || '{}'
    return JSON.parse(raw) || {}
  } catch { return {} }
}

function SectionPreview({ section, theme }) {
  const pc = theme.primaryColor || '#008060'
  const heroImg = theme.heroImage || 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=800&h=400&fit=crop'

  switch (section.type) {
    case 'hero':
      return (
        <div className="relative h-32 bg-gray-800 rounded overflow-hidden">
          <img src={heroImg} alt="" className="absolute inset-0 w-full h-full object-cover opacity-60" />
          <div className="relative p-4 text-white">
            <p className="text-[10px] uppercase tracking-wider opacity-70">{theme.heroLabel || 'NUEVA COLECCIÓN'}</p>
            <p className="text-sm font-bold mt-1">{theme.heroTitle || 'Tu título aquí'}</p>
            <div className="mt-2 inline-block text-[10px] px-3 py-1 rounded text-white" style={{ backgroundColor: pc }}>
              Ver catálogo →
            </div>
          </div>
        </div>
      )
    case 'products':
      return (
        <div className="p-3">
          <p className="text-xs font-semibold text-gray-700 mb-2">{section.config?.title || 'Productos destacados'}</p>
          <div className="grid grid-cols-4 gap-1.5">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="aspect-square bg-gray-200 rounded animate-pulse" />
            ))}
          </div>
        </div>
      )
    case 'banner':
      return (
        <div className="relative h-20 bg-gradient-to-r from-gray-200 to-gray-300 rounded overflow-hidden flex items-center justify-center">
          <p className="text-xs text-gray-500 font-medium">{section.config?.title || 'Banner promocional'}</p>
        </div>
      )
    case 'categories':
      return (
        <div className="p-3">
          <p className="text-xs font-semibold text-gray-700 mb-2">{section.config?.title || 'Categorías'}</p>
          <div className="flex gap-2">
            {['Ropa', 'Accesorios', 'Hogar'].map(c => (
              <div key={c} className="flex-1 h-12 bg-gray-200 rounded flex items-center justify-center">
                <span className="text-[10px] text-gray-500">{c}</span>
              </div>
            ))}
          </div>
        </div>
      )
    case 'promotions': {
      let promoNames = []
      try {
        const bid = localStorage.getItem('shopyfi_active_branch')
        let raw = []
        if (bid) { const d = localStorage.getItem(`shopyfi_b_${bid}_campaigns`); if (d) raw = JSON.parse(d) }
        if (raw.length === 0) raw = JSON.parse(localStorage.getItem('shopyfi_campaigns') || '[]')
        promoNames = raw.filter(p => p.status === 'active').map(p => p.name)
      } catch {}
      return (
        <div className="p-3">
          <p className="text-xs font-semibold text-gray-700 mb-2">{section.config?.title || '🏷️ Promociones'}</p>
          {promoNames.length > 0 ? (
            <div className="space-y-1.5">
              {promoNames.slice(0, 3).map((name, i) => (
                <div key={i} className="h-10 rounded flex items-center px-3 text-white text-[10px] font-bold cursor-pointer" style={{ backgroundColor: pc }}>
                  🏷️ {name} <span className="ml-auto text-white/70">→</span>
                </div>
              ))}
              {promoNames.length > 3 && <p className="text-[10px] text-gray-400 text-center">+{promoNames.length - 3} más</p>}
            </div>
          ) : (
            <div className="h-10 rounded flex items-center justify-center bg-gray-100 text-[10px] text-gray-400">
              Sin promociones activas
            </div>
          )}
        </div>
      )
    }
    case 'text':
      return (
        <div className="p-3">
          <p className="text-xs text-gray-600">{section.config?.content || 'Haz clic para editar este texto...'}</p>
        </div>
      )
    case 'image':
      return (
        <div className="h-24 bg-gray-100 rounded flex items-center justify-center overflow-hidden">
          {section.config?.url ? (
            <img src={section.config.url} alt="" className="w-full h-full object-cover" />
          ) : (
            <div className="text-center">
              <Image size={20} className="text-gray-300 mx-auto" />
              <p className="text-[10px] text-gray-400 mt-1">Imagen</p>
            </div>
          )}
        </div>
      )
    case 'separator':
      return <div className="py-3"><hr className="border-gray-200" /></div>
    case 'newsletter':
      return (
        <div className="p-3 text-center bg-gray-50 rounded">
          <p className="text-xs font-semibold text-gray-700">✉️ Suscríbete</p>
          <div className="mt-1.5 flex gap-1 max-w-[200px] mx-auto">
            <div className="flex-1 h-6 bg-white border border-gray-200 rounded text-[10px] flex items-center px-2 text-gray-400">email@ejemplo.com</div>
            <div className="h-6 px-2 rounded text-white text-[10px] flex items-center" style={{ backgroundColor: pc }}>OK</div>
          </div>
        </div>
      )
    case 'testimonials':
      return (
        <div className="p-3">
          <p className="text-xs font-semibold text-gray-700 mb-2">⭐ Testimonios</p>
          <div className="flex gap-2">
            {[1, 2].map(i => (
              <div key={i} className="flex-1 bg-gray-50 rounded p-2">
                <div className="flex gap-0.5 mb-1">{[1,2,3,4,5].map(s => <span key={s} className="text-[8px] text-yellow-400">★</span>)}</div>
                <p className="text-[10px] text-gray-500">"Excelente producto..."</p>
              </div>
            ))}
          </div>
        </div>
      )
    default:
      return <div className="p-3 text-xs text-gray-400">Bloque desconocido</div>
  }
}

function SectionEditor({ section, onUpdate, onClose }) {
  const [config, setConfig] = useState(section.config || {})
  const type = section.type
  const update = (key, val) => setConfig(prev => ({ ...prev, [key]: val }))

  return (
    <>
      <div className="fixed inset-0 z-40" onClick={onClose} />
      <div className="bg-white rounded-xl border border-gray-200 shadow-xl p-4 fixed right-6 top-1/2 -translate-y-1/2 w-72 z-50 max-h-[80vh] overflow-y-auto">
      <div className="flex items-center justify-between mb-3">
        <h4 className="text-sm font-semibold text-gray-800">
          {BLOCK_CATALOG.find(b => b.type === type)?.emoji} Editar {BLOCK_CATALOG.find(b => b.type === type)?.label}
        </h4>
        <button onClick={onClose} className="text-gray-400 hover:text-gray-600"><X size={16} /></button>
      </div>

      <div className="space-y-3">
        {(type === 'products' || type === 'categories') && (
          <>
            <label className="block">
              <span className="text-xs text-gray-500">Título</span>
              <input value={config.title || ''} onChange={e => update('title', e.target.value)}
                className="mt-1 w-full px-2 py-1.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-400" />
            </label>
            {type === 'products' && (
              <label className="block">
                <span className="text-xs text-gray-500">Cantidad de productos</span>
                <input type="number" min={2} max={20} value={config.limit || 8} onChange={e => update('limit', +e.target.value)}
                  className="mt-1 w-full px-2 py-1.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-400" />
              </label>
            )}
          </>
        )}

        {type === 'text' && (
          <label className="block">
            <span className="text-xs text-gray-500">Contenido</span>
            <textarea value={config.content || ''} onChange={e => update('content', e.target.value)} rows={4}
              className="mt-1 w-full px-2 py-1.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-400 resize-none"
              placeholder="Escribe tu texto aquí..." />
          </label>
        )}

        {type === 'image' && (
          <>
            <label className="block">
              <span className="text-xs text-gray-500">URL de la imagen</span>
              <input value={config.url || ''} onChange={e => update('url', e.target.value)}
                className="mt-1 w-full px-2 py-1.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-400"
                placeholder="https://..." />
            </label>
            <label className="block">
              <span className="text-xs text-gray-500">Enlace (opcional)</span>
              <input value={config.link || ''} onChange={e => update('link', e.target.value)}
                className="mt-1 w-full px-2 py-1.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-400"
                placeholder="/tienda/catalogo" />
            </label>
            <label className="block">
              <span className="text-xs text-gray-500">Altura (px)</span>
              <input type="number" min={50} max={600} value={config.height || 200} onChange={e => update('height', +e.target.value)}
                className="mt-1 w-full px-2 py-1.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-400" />
            </label>
          </>
        )}

        {type === 'banner' && (
          <>
            <label className="block">
              <span className="text-xs text-gray-500">Título del banner</span>
              <input value={config.title || ''} onChange={e => update('title', e.target.value)}
                className="mt-1 w-full px-2 py-1.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-400" />
            </label>
            <label className="block">
              <span className="text-xs text-gray-500">Subtítulo</span>
              <input value={config.subtitle || ''} onChange={e => update('subtitle', e.target.value)}
                className="mt-1 w-full px-2 py-1.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-400" />
            </label>
            <label className="block">
              <span className="text-xs text-gray-500">Imagen URL</span>
              <input value={config.image || ''} onChange={e => update('image', e.target.value)}
                className="mt-1 w-full px-2 py-1.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-400"
                placeholder="https://..." />
            </label>
          </>
        )}

        {type === 'newsletter' && (
          <label className="block">
            <span className="text-xs text-gray-500">Texto del botón</span>
            <input value={config.buttonText || 'Suscribirme'} onChange={e => update('buttonText', e.target.value)}
              className="mt-1 w-full px-2 py-1.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-400" />
          </label>
        )}

        {type === 'testimonials' && (
          <div>
            <span className="text-xs text-gray-500 block mb-1">Testimonios (uno por línea: nombre|texto|estrellas)</span>
            <textarea value={config.items || 'María|Excelente calidad|5\nCarlos|Me encantó|5'} onChange={e => update('items', e.target.value)} rows={4}
              className="w-full px-2 py-1.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-400 resize-none font-mono"
              placeholder="Nombre|Reseña|5" />
          </div>
        )}

        {type === 'promotions' && (() => {
          let promos = []
          try {
            const bid = localStorage.getItem('shopyfi_active_branch')
            if (bid) {
              const bData = localStorage.getItem(`shopyfi_b_${bid}_campaigns`)
              if (bData) promos = JSON.parse(bData)
            }
            if (promos.length === 0) promos = JSON.parse(localStorage.getItem('shopyfi_campaigns') || '[]')
          } catch {}
          const active = promos.filter(p => p.status === 'active')
          return (
            <>
              <div>
                <span className="text-xs text-gray-500 block mb-2">Promociones activas ({active.length})</span>
                {active.length > 0 ? (
                  <div className="space-y-1.5">
                    {active.map(p => (
                      <div key={p.id} className="flex items-center gap-2 bg-gray-50 rounded-lg px-2.5 py-2 border border-gray-100">
                        {p.image && <img src={p.image} alt="" className="w-8 h-8 rounded object-cover flex-shrink-0" />}
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-medium text-gray-700 truncate">{p.name}</p>
                          {p.link && <p className="text-[10px] text-blue-500 truncate">🔗 {p.link}</p>}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="bg-amber-50 border border-amber-200 rounded-lg p-2.5">
                    <p className="text-xs text-amber-700">No hay promociones activas. Ve a Marketing → Promociones para crear una.</p>
                  </div>
                )}
              </div>
              <label className="block">
                <span className="text-xs text-gray-500">Estilo</span>
                <select value={config.style || 'cards'} onChange={e => update('style', e.target.value)}
                  className="mt-1 w-full px-2 py-1.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-400">
                  <option value="cards">Tarjetas con imagen</option>
                  <option value="compact">Compacto (lista)</option>
                  <option value="banner">Banner destacado</option>
                </select>
              </label>
              <label className="block">
                <span className="text-xs text-gray-500">Título de la sección</span>
                <input value={config.title || ''} onChange={e => update('title', e.target.value)}
                  className="mt-1 w-full px-2 py-1.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-400"
                  placeholder="Ej: Ofertas especiales" />
              </label>
              <p className="text-[10px] text-gray-400">Las promociones se crean en Marketing. Al hacer clic, el cliente ve la página de la promo.</p>
            </>
          )
        })()}

        {(type === 'hero' || type === 'separator') && (
          <p className="text-xs text-gray-400">Este bloque se configura desde el personalizador de tema.</p>
        )}
      </div>

      <button
        onClick={() => { onUpdate({ ...section, config }); onClose() }}
        className="mt-4 w-full flex items-center justify-center gap-1.5 bg-blue-500 hover:bg-blue-600 text-white text-sm font-medium py-2 rounded-lg transition-colors"
      >
        <Check size={14} /> Aplicar
      </button>
      </div>
    </>
  )
}

export default function StoreBuilder({ onSave }) {
  const [sections, setSections] = useState(loadSections)
  const [editing, setEditing] = useState(null)
  const [dragIdx, setDragIdx] = useState(null)
  const [overIdx, setOverIdx] = useState(null)
  const [saved, setSaved] = useState(false)
  const [preview, setPreview] = useState('desktop')
  const [showCatalog, setShowCatalog] = useState(false)
  const theme = getTheme()
  const canvasRef = useRef(null)

  const handleDragStart = (e, idx) => {
    setDragIdx(idx)
    e.dataTransfer.effectAllowed = 'move'
    e.dataTransfer.setData('text/plain', idx)
  }

  const handleDragOver = (e, idx) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
    setOverIdx(idx)
  }

  const handleDrop = (e, dropIdx) => {
    e.preventDefault()
    if (dragIdx === null || dragIdx === dropIdx) { setDragIdx(null); setOverIdx(null); return }
    const updated = [...sections]
    const [moved] = updated.splice(dragIdx, 1)
    updated.splice(dropIdx, 0, moved)
    setSections(updated)
    setDragIdx(null)
    setOverIdx(null)
  }

  const toggleVisible = idx => {
    const updated = [...sections]
    updated[idx] = { ...updated[idx], visible: !updated[idx].visible }
    setSections(updated)
  }

  const removeSection = idx => {
    setSections(prev => prev.filter((_, i) => i !== idx))
  }

  const addSection = type => {
    const block = BLOCK_CATALOG.find(b => b.type === type)
    const defaults = {}
    if (type === 'products') defaults.title = 'Productos destacados'
    if (type === 'categories') defaults.title = 'Categorías'
    if (type === 'text') defaults.content = 'Escribe algo aquí...'
    setSections(prev => [...prev, { id: uid(), type, visible: true, config: defaults }])
    setShowCatalog(false)
  }

  const updateSection = updated => {
    setSections(prev => prev.map(s => s.id === updated.id ? updated : s))
  }

  const handleSave = () => {
    localStorage.setItem('shopyfi_sections', JSON.stringify(sections))
    // The storefront reads the branch copy first: keep it up to date too
    const bid = localStorage.getItem('shopyfi_active_branch')
    if (bid) localStorage.setItem(`shopyfi_b_${bid}_sections`, JSON.stringify(sections))
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
    if (onSave) onSave(sections)
  }

  const handleReset = () => {
    setSections(getDefaultSections())
  }

  return (
    <div className="h-full flex flex-col">
      {/* Toolbar */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100 bg-white">
        <div className="flex items-center gap-2">
          <MousePointer2 size={18} className="text-blue-500" />
          <h2 className="text-sm font-semibold text-gray-800">Editor Visual</h2>
          <span className="text-[10px] bg-gradient-to-r from-blue-500 to-purple-500 text-white px-2 py-0.5 rounded-full font-medium">PRIME</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex bg-gray-100 rounded-lg p-0.5">
            <button
              onClick={() => setPreview('desktop')}
              className={`p-1.5 rounded-md transition-colors ${preview === 'desktop' ? 'bg-white shadow-sm text-blue-500' : 'text-gray-400'}`}
            >
              <Monitor size={14} />
            </button>
            <button
              onClick={() => setPreview('mobile')}
              className={`p-1.5 rounded-md transition-colors ${preview === 'mobile' ? 'bg-white shadow-sm text-blue-500' : 'text-gray-400'}`}
            >
              <Smartphone size={14} />
            </button>
          </div>
          <button onClick={handleReset} className="text-xs text-gray-400 hover:text-gray-600 flex items-center gap-1 px-2 py-1.5 rounded-lg hover:bg-gray-100 transition-colors">
            <Undo2 size={12} /> Reset
          </button>
          <button
            onClick={handleSave}
            className={`flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${
              saved ? 'bg-green-500 text-white' : 'bg-blue-500 hover:bg-blue-600 text-white'
            }`}
          >
            {saved ? <><Check size={14} /> Guardado</> : <><Save size={14} /> Guardar</>}
          </button>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        {/* Left — Block catalog */}
        <div className="w-56 border-r border-gray-100 bg-gray-50/50 overflow-y-auto p-3">
          <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-2">Bloques</p>
          <div className="space-y-1.5">
            {BLOCK_CATALOG.map(block => (
              <button
                key={block.type}
                onClick={() => addSection(block.type)}
                className="w-full flex items-center gap-2.5 p-2 rounded-lg bg-white border border-gray-100 hover:border-blue-300 hover:shadow-sm transition-all text-left group"
              >
                <span className="text-lg">{block.emoji}</span>
                <div className="min-w-0">
                  <p className="text-xs font-medium text-gray-700 group-hover:text-blue-600 transition-colors">{block.label}</p>
                  <p className="text-[10px] text-gray-400 truncate">{block.desc}</p>
                </div>
                <Plus size={12} className="ml-auto text-gray-300 group-hover:text-blue-400 flex-shrink-0" />
              </button>
            ))}
          </div>
        </div>

        {/* Center — Canvas */}
        <div className="flex-1 bg-gray-100/70 overflow-y-auto p-6 flex justify-center" ref={canvasRef}>
          <div
            className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden transition-all duration-300"
            style={{ width: preview === 'mobile' ? 375 : '100%', maxWidth: preview === 'desktop' ? 700 : 375 }}
          >
            {/* Store header preview */}
            <div className="border-b border-gray-100 px-4 py-3 flex items-center justify-between">
              <div className="w-5 h-5 bg-gray-200 rounded" />
              <p className="text-sm font-bold text-gray-800">{localStorage.getItem('shopyfi_store_name') || 'Mi tienda'}</p>
              <div className="flex gap-2">
                <div className="w-4 h-4 bg-gray-200 rounded-full" />
                <div className="w-4 h-4 bg-gray-200 rounded-full" />
              </div>
            </div>

            {/* Sections */}
            <div className="min-h-[400px]">
              {sections.length === 0 && (
                <div className="p-10 text-center">
                  <Plus size={32} className="text-gray-300 mx-auto mb-2" />
                  <p className="text-sm text-gray-400">Agrega bloques desde el panel izquierdo</p>
                </div>
              )}

              {sections.map((section, idx) => (
                <div
                  key={section.id}
                  onDragOver={e => handleDragOver(e, idx)}
                  onDrop={e => handleDrop(e, idx)}
                  className={`relative group transition-all duration-200 ${
                    !section.visible ? 'opacity-40' : ''
                  } ${dragIdx === idx ? 'opacity-30 scale-95' : ''} ${
                    overIdx === idx && dragIdx !== idx ? 'ring-2 ring-blue-400 ring-inset' : ''
                  }`}
                >
                  {/* Hover controls */}
                  <div className="absolute inset-x-0 top-0 z-40 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                    <div className="flex items-center justify-between px-2 py-1 pointer-events-auto">
                      <div
                        draggable
                        onDragStart={e => handleDragStart(e, idx)}
                        onDragEnd={() => { setDragIdx(null); setOverIdx(null) }}
                        className="flex items-center gap-1 bg-blue-500 rounded-md px-2 py-0.5 shadow-lg cursor-grab active:cursor-grabbing"
                      >
                        <GripVertical size={12} className="text-white/70" />
                        <span className="text-[10px] text-white font-medium">
                          {BLOCK_CATALOG.find(b => b.type === section.type)?.emoji}{' '}
                          {BLOCK_CATALOG.find(b => b.type === section.type)?.label}
                        </span>
                      </div>
                      <div className="flex items-center gap-0.5 bg-white rounded-md shadow-lg border border-gray-200 p-0.5">
                        <button
                          onClick={() => setEditing(editing === section.id ? null : section.id)}
                          className="p-1 rounded hover:bg-blue-50 text-gray-500 hover:text-blue-500 transition-colors"
                          title="Editar"
                        >
                          <Settings size={12} />
                        </button>
                        <button
                          onClick={() => toggleVisible(idx)}
                          className="p-1 rounded hover:bg-blue-50 text-gray-500 hover:text-blue-500 transition-colors"
                          title={section.visible ? 'Ocultar' : 'Mostrar'}
                        >
                          {section.visible ? <Eye size={12} /> : <EyeOff size={12} />}
                        </button>
                        <button
                          onClick={() => removeSection(idx)}
                          className="p-1 rounded hover:bg-red-50 text-gray-500 hover:text-red-500 transition-colors"
                          title="Eliminar"
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Section border on hover */}
                  <div className="border-2 border-transparent group-hover:border-blue-400/30 rounded transition-colors relative">
                    <SectionPreview section={section} theme={theme} />
                  </div>

                  {/* Editor panel (fixed position) */}
                  {editing === section.id && (
                    <SectionEditor
                      section={section}
                      onUpdate={updateSection}
                      onClose={() => setEditing(null)}
                    />
                  )}
                </div>
              ))}
            </div>

            {/* Store footer preview */}
            <div className="border-t border-gray-100 px-4 py-3 text-center">
              <p className="text-[10px] text-gray-400">© {new Date().getFullYear()} {localStorage.getItem('shopyfi_store_name') || 'Mi tienda'}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
