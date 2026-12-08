import { useState, useRef } from 'react'
import { Upload, Image, X, Loader2, Link as LinkIcon, AlertTriangle } from 'lucide-react'
import { uploadImage } from '../lib/upload'

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/svg+xml', 'image/avif']
const ALLOWED_EXTS = ['.jpg', '.jpeg', '.png', '.webp', '.gif', '.svg', '.avif']

function isPdfUrl(url) {
  try {
    const path = new URL(url).pathname.toLowerCase()
    return path.endsWith('.pdf')
  } catch {
    return url.toLowerCase().trim().endsWith('.pdf')
  }
}

function isImageUrl(url) {
  try {
    const path = new URL(url).pathname.toLowerCase()
    return ALLOWED_EXTS.some(ext => path.endsWith(ext))
  } catch {
    return false
  }
}

export default function ImageUploader({ value, onChange, label, className = '' }) {
  const [uploading, setUploading] = useState(false)
  const [mode, setMode] = useState('upload')
  const [urlInput, setUrlInput] = useState('')
  const [error, setError] = useState('')
  const fileRef = useRef(null)

  const handleFile = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return

    setError('')

    if (file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')) {
      setError('⚠️ Los PDFs no se pueden usar como imagen de producto. Sube un archivo JPG, PNG o WebP.')
      if (fileRef.current) fileRef.current.value = ''
      return
    }

    if (!ALLOWED_TYPES.includes(file.type) && !ALLOWED_EXTS.some(ext => file.name.toLowerCase().endsWith(ext))) {
      setError(`⚠️ Formato no soportado (${file.type || file.name.split('.').pop()}). Usa JPG, PNG o WebP.`)
      if (fileRef.current) fileRef.current.value = ''
      return
    }

    if (file.size > 10 * 1024 * 1024) {
      setError('⚠️ La imagen es muy grande (máx 10MB). Reduce el tamaño o usa otra.')
      if (fileRef.current) fileRef.current.value = ''
      return
    }

    setUploading(true)
    try {
      const url = await uploadImage(file)
      onChange(url)
    } catch (err) {
      console.error('Error subiendo imagen:', err)
      setError('❌ Error al subir la imagen. Intenta de nuevo.')
    }
    setUploading(false)
    if (fileRef.current) fileRef.current.value = ''
  }

  const handleUrl = () => {
    const url = urlInput.trim()
    if (!url) return

    setError('')

    if (isPdfUrl(url)) {
      setError('⚠️ Los links de PDF no sirven como imagen. Necesitas un link que termine en .jpg, .png o .webp')
      return
    }

    if (url.includes('drive.google.com') || url.includes('docs.google.com')) {
      setError('⚠️ Los links de Google Drive no funcionan como imagen directa. Sube la imagen a imgur.com y usa ese link.')
      return
    }

    if (url.includes('gemini.google.com') || url.includes('bard.google.com')) {
      setError('⚠️ Los links de Gemini/Bard no sirven como imagen. Descarga la imagen y súbela, o usa imgur.com.')
      return
    }

    onChange(url)
    setUrlInput('')
  }

  return (
    <div className={className}>
      {label && <label className="block text-sm font-medium text-gray-700 mb-1.5">{label}</label>}
      
      {value ? (
        <div className="relative rounded-xl overflow-hidden bg-gray-100 group">
          <img
            src={value}
            alt="Preview"
            className="w-full h-40 object-cover"
            onError={(e) => {
              e.target.onerror = null
              e.target.src = ''
              e.target.style.display = 'none'
              e.target.parentElement.classList.add('broken-preview')
            }}
          />
          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-colors flex items-center justify-center opacity-0 group-hover:opacity-100">
            <button
              onClick={() => { onChange(''); setError('') }}
              className="bg-red-500 hover:bg-red-600 text-white p-2 rounded-full shadow-lg transition-colors"
            >
              <X size={16} />
            </button>
          </div>
          {/* Show broken image fallback */}
          <style>{`.broken-preview { display: flex; align-items: center; justify-content: center; height: 10rem; }
            .broken-preview::after { content: '⚠️ Imagen no válida — haz clic en ✕ para cambiarla'; font-size: 0.75rem; color: #9ca3af; text-align: center; padding: 1rem; }`}</style>
        </div>
      ) : (
        <div className="space-y-2">
          <div className="flex gap-1 bg-gray-100 rounded-lg p-0.5 mb-2">
            <button
              onClick={() => { setMode('upload'); setError('') }}
              className={`flex-1 text-xs py-1.5 rounded-md transition-colors flex items-center justify-center gap-1 ${
                mode === 'upload' ? 'bg-white shadow-sm text-gray-900 font-medium' : 'text-gray-500'
              }`}
            >
              <Upload size={12} /> Subir imagen
            </button>
            <button
              onClick={() => { setMode('url'); setError('') }}
              className={`flex-1 text-xs py-1.5 rounded-md transition-colors flex items-center justify-center gap-1 ${
                mode === 'url' ? 'bg-white shadow-sm text-gray-900 font-medium' : 'text-gray-500'
              }`}
            >
              <LinkIcon size={12} /> Pegar URL
            </button>
          </div>

          {error && (
            <div className="flex items-start gap-2 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
              <AlertTriangle size={14} className="text-amber-500 mt-0.5 flex-shrink-0" />
              <p className="text-xs text-amber-700">{error}</p>
            </div>
          )}

          {mode === 'upload' ? (
            <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-gray-300 rounded-xl cursor-pointer hover:border-shopify-green hover:bg-green-50/30 transition-colors">
              {uploading ? (
                <div className="flex flex-col items-center">
                  <Loader2 size={24} className="text-shopify-green animate-spin mb-1" />
                  <span className="text-xs text-gray-500">Subiendo...</span>
                </div>
              ) : (
                <div className="flex flex-col items-center">
                  <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center mb-2">
                    <Image size={20} className="text-gray-400" />
                  </div>
                  <span className="text-xs text-gray-600 font-medium">Toca para seleccionar imagen</span>
                  <span className="text-[10px] text-gray-400 mt-0.5">JPG, PNG, WebP — no PDF</span>
                </div>
              )}
              <input
                ref={fileRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif,image/svg+xml,image/avif"
                onChange={handleFile}
                className="hidden"
                disabled={uploading}
              />
            </label>
          ) : (
            <div>
              <div className="flex gap-2">
                <input
                  value={urlInput}
                  onChange={e => setUrlInput(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleUrl()}
                  placeholder="https://ejemplo.com/imagen.jpg"
                  className="flex-1 px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-shopify-green"
                />
                <button
                  onClick={handleUrl}
                  disabled={!urlInput.trim()}
                  className="px-3 py-2 bg-shopify-green hover:bg-shopify-green-hover disabled:opacity-50 text-white rounded-lg text-sm transition-colors"
                >
                  OK
                </button>
              </div>
              <p className="text-[10px] text-gray-400 mt-1.5">💡 Sube a imgur.com y pega el link. No uses links de PDF, Google Drive o Gemini.</p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
