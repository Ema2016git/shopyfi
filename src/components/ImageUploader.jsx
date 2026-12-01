import { useState, useRef } from 'react'
import { Upload, Image, X, Loader2, Link as LinkIcon } from 'lucide-react'
import { uploadImage } from '../lib/upload'

export default function ImageUploader({ value, onChange, label, className = '' }) {
  const [uploading, setUploading] = useState(false)
  const [mode, setMode] = useState('upload')
  const [urlInput, setUrlInput] = useState('')
  const fileRef = useRef(null)

  const handleFile = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    try {
      const url = await uploadImage(file)
      onChange(url)
    } catch (err) {
      console.error('Error subiendo imagen:', err)
    }
    setUploading(false)
    if (fileRef.current) fileRef.current.value = ''
  }

  const handleUrl = () => {
    if (urlInput.trim()) {
      onChange(urlInput.trim())
      setUrlInput('')
    }
  }

  return (
    <div className={className}>
      {label && <label className="block text-sm font-medium text-gray-700 mb-1.5">{label}</label>}
      
      {value ? (
        <div className="relative rounded-xl overflow-hidden bg-gray-100 group">
          <img src={value} alt="Preview" className="w-full h-40 object-cover" />
          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-colors flex items-center justify-center opacity-0 group-hover:opacity-100">
            <button
              onClick={() => onChange('')}
              className="bg-red-500 hover:bg-red-600 text-white p-2 rounded-full shadow-lg transition-colors"
            >
              <X size={16} />
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-2">
          <div className="flex gap-1 bg-gray-100 rounded-lg p-0.5 mb-2">
            <button
              onClick={() => setMode('upload')}
              className={`flex-1 text-xs py-1.5 rounded-md transition-colors flex items-center justify-center gap-1 ${
                mode === 'upload' ? 'bg-white shadow-sm text-gray-900 font-medium' : 'text-gray-500'
              }`}
            >
              <Upload size={12} /> Subir imagen
            </button>
            <button
              onClick={() => setMode('url')}
              className={`flex-1 text-xs py-1.5 rounded-md transition-colors flex items-center justify-center gap-1 ${
                mode === 'url' ? 'bg-white shadow-sm text-gray-900 font-medium' : 'text-gray-500'
              }`}
            >
              <LinkIcon size={12} /> Pegar URL
            </button>
          </div>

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
                  <span className="text-[10px] text-gray-400 mt-0.5">JPG, PNG, WebP</span>
                </div>
              )}
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                onChange={handleFile}
                className="hidden"
                disabled={uploading}
              />
            </label>
          ) : (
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
          )}
        </div>
      )}
    </div>
  )
}
