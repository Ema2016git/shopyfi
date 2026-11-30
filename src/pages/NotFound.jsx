import { Link, useLocation } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'

export default function NotFound() {
  const { pathname } = useLocation()
  const isStore = pathname.startsWith('/tienda')
  const backTo = isStore ? '/tienda' : '/'
  const backLabel = isStore ? 'Volver a la tienda' : 'Volver al inicio'

  return (
    <div className="min-h-[60vh] flex items-center justify-center px-4">
      <div className="text-center">
        <p className="text-6xl font-bold text-gray-200 mb-4">404</p>
        <h1 className="text-xl font-semibold text-gray-900 mb-2">Página no encontrada</h1>
        <p className="text-sm text-gray-500 mb-6">La página que buscas no existe o fue movida.</p>
        <Link to={backTo} className="inline-flex items-center gap-2 text-sm font-medium text-shopify-green hover:underline">
          <ArrowLeft size={14} /> {backLabel}
        </Link>
      </div>
    </div>
  )
}
