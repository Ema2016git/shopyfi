import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Instagram, Facebook, Twitter } from 'lucide-react'
import { saveSubscriber, isValidEmail } from '../lib/subscribers'

export default function StoreFooter() {
  const [storeName, setStoreName] = useState(() => localStorage.getItem('shopyfi_store_name') || 'Mi tienda')
  const [socials, setSocials] = useState({ instagram: '', facebook: '', twitter: '' })
  const [nlEmail, setNlEmail] = useState('')
  const [nlDone, setNlDone] = useState(false)

  const handleSubscribe = (e) => {
    e.preventDefault()
    if (!isValidEmail(nlEmail)) return
    saveSubscriber(nlEmail)
    setNlEmail('')
    setNlDone(true)
    setTimeout(() => setNlDone(false), 4000)
  }

  useEffect(() => {
    const interval = setInterval(() => {
      const name = localStorage.getItem('shopyfi_store_name')
      if (name && name !== storeName) setStoreName(name)
    }, 1000)
    try {
      const s = JSON.parse(localStorage.getItem('shopyfi_socials') || '{}')
      if (s) setSocials(s)
    } catch {}
    return () => clearInterval(interval)
  }, [storeName])

  return (
    <footer className="bg-gray-900 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          <div className="col-span-2 md:col-span-1">
            <p className="text-lg font-bold tracking-tight mb-3 uppercase">{storeName}</p>
            <p className="text-sm text-gray-400 leading-relaxed">Tejidos con amor, detalles únicos.</p>
            <div className="flex gap-3 mt-4">
              {[
                { Icon: Instagram, url: socials.instagram, label: 'Instagram' },
                { Icon: Facebook, url: socials.facebook, label: 'Facebook' },
                { Icon: Twitter, url: socials.twitter, label: 'Twitter/X' },
              ].map(({ Icon, url, label }) => url ? (
                <a key={label} href={url} target="_blank" rel="noreferrer" className="w-8 h-8 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center transition-colors" title={label}>
                  <Icon size={14} />
                </a>
              ) : (
                <span key={label} className="w-8 h-8 bg-white/10 rounded-full flex items-center justify-center opacity-40">
                  <Icon size={14} />
                </span>
              ))}
            </div>
          </div>
          <div>
            <p className="text-sm font-semibold mb-3">Tienda</p>
            <div className="space-y-2 text-sm text-gray-400">
              <Link to="/tienda/catalogo" className="block hover:text-white transition-colors">Catálogo</Link>
              <Link to="/tienda/catalogo?cat=Ropa" className="block hover:text-white transition-colors">Ropa</Link>
              <Link to="/tienda/catalogo?cat=Accesorios" className="block hover:text-white transition-colors">Accesorios</Link>
              <Link to="/tienda/catalogo?cat=Hogar" className="block hover:text-white transition-colors">Hogar</Link>
            </div>
          </div>
          <div>
            <p className="text-sm font-semibold mb-3">Info</p>
            <div className="space-y-2 text-sm text-gray-400">
              <Link to="/tienda/catalogo" className="block hover:text-white transition-colors">Nuevos productos</Link>
              <Link to="/tienda/pedido" className="block hover:text-white transition-colors">Rastrear mi pedido</Link>
              <Link to="/tienda/catalogo?cat=Ropa" className="block hover:text-white transition-colors">Ofertas</Link>
              <span className="block text-gray-500 cursor-default">Envíos: 3-5 días hábiles</span>
              <span className="block text-gray-500 cursor-default">Devoluciones: 30 días</span>
            </div>
          </div>
          <div>
            <p className="text-sm font-semibold mb-3">Newsletter</p>
            <p className="text-xs text-gray-400 mb-3">Recibe ofertas exclusivas</p>
            {nlDone && <p className="text-xs text-green-400 mb-2">¡Gracias por suscribirte!</p>}
            <form className="flex gap-2" onSubmit={handleSubscribe}>
              <input type="email" required value={nlEmail} onChange={e => setNlEmail(e.target.value)} placeholder="tu@email.com" className="flex-1 min-w-0 px-3 py-2 bg-white/10 rounded-lg text-sm placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-white/30" />
              <button type="submit" className="px-3 py-2 bg-white text-gray-900 text-xs font-semibold rounded-lg hover:bg-gray-200 transition-colors">OK</button>
            </form>
          </div>
        </div>
        <div className="mt-10 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs text-gray-500">© 2026 {storeName}. Todos los derechos reservados.</p>
          <p className="text-xs text-gray-600">Powered by <Link to="/" className="text-gray-400 font-medium hover:text-white transition-colors">Shopyfi</Link></p>
        </div>
      </div>
    </footer>
  )
}
