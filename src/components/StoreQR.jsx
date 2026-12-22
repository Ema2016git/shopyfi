import { useState } from 'react'
import { QrCode, Download, Copy, Check } from 'lucide-react'
import { getStoreUrl } from '../lib/sync'

function generateQRUrl(text, size = 300) {
  return `https://api.qrserver.com/v1/create-qr-code/?size=${size}x${size}&data=${encodeURIComponent(text)}&format=png&margin=10`
}

export default function StoreQR() {
  const [copied, setCopied] = useState(false)
  const storeUrl = getStoreUrl()
  const qrUrl = generateQRUrl(storeUrl, 400)

  const handleCopy = () => {
    navigator.clipboard.writeText(storeUrl)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="bg-white rounded-xl border border-gray-200/80 shadow-sm p-5">
      <div className="flex items-center gap-2 mb-4">
        <QrCode size={18} className="text-gray-500" />
        <h3 className="text-sm font-semibold text-gray-900">QR de tu tienda</h3>
      </div>
      <div className="flex flex-col sm:flex-row items-center gap-5">
        <div className="bg-white p-3 rounded-xl border border-gray-200 shadow-sm">
          <img src={qrUrl} alt="QR Code" className="w-40 h-40" />
        </div>
        <div className="flex-1 space-y-3">
          <p className="text-xs text-gray-500">Imprime este QR y ponlo en tu local, tarjetas de presentación o empaque para que tus clientes visiten tu tienda.</p>
          <div className="flex items-center gap-2 bg-gray-50 rounded-lg px-3 py-2 border border-gray-200">
            <span className="text-xs text-gray-600 truncate flex-1 font-mono">{storeUrl}</span>
            <button onClick={handleCopy} className="text-gray-400 hover:text-gray-700 flex-shrink-0">
              {copied ? <Check size={14} className="text-green-500" /> : <Copy size={14} />}
            </button>
          </div>
          <a
            href={qrUrl}
            download="lanalu-qr.png"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-white bg-shopify-green hover:bg-shopify-green-hover px-3 py-2 rounded-lg transition-colors"
          >
            <Download size={13} /> Descargar QR
          </a>
        </div>
      </div>
    </div>
  )
}
