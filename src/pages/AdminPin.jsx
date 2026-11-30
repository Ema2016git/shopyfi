import { useState, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Zap, ShieldCheck, ArrowLeft } from 'lucide-react'

export default function AdminPin({ onUnlock }) {
  const navigate = useNavigate()
  const [pin, setPin] = useState(['', '', '', ''])
  const [error, setError] = useState(false)
  const [loading, setLoading] = useState(false)
  const [attempts, setAttempts] = useState(0)
  const inputs = useRef([])

  const correctPin = localStorage.getItem('shopyfi_admin_pin')

  useEffect(() => {
    inputs.current[0]?.focus()
  }, [])

  if (!correctPin) {
    return (
      <div className="min-h-screen bg-[#1a1a2e] flex items-center justify-center px-4">
        <div className="w-full max-w-xs text-center">
          <div className="w-16 h-16 bg-shopify-green rounded-2xl flex items-center justify-center mx-auto mb-6">
            <Zap size={32} className="text-white" />
          </div>
          <h1 className="text-xl font-semibold text-white mb-2">No tienes una tienda</h1>
          <p className="text-sm text-gray-400 mb-6">Crea tu cuenta primero para acceder al panel de administración.</p>
          <button
            onClick={() => navigate('/iniciar')}
            className="w-full bg-shopify-green hover:bg-shopify-green-hover text-white font-semibold py-3 rounded-xl text-sm transition-colors"
          >
            Crear mi tienda
          </button>
          <button
            onClick={() => navigate('/')}
            className="mt-3 flex items-center justify-center gap-1 text-sm text-gray-500 hover:text-white transition-colors mx-auto"
          >
            <ArrowLeft size={14} /> Volver al inicio
          </button>
        </div>
      </div>
    )
  }

  const checkPin = (fullPin) => {
    setLoading(true)
    setTimeout(() => {
      if (fullPin === correctPin) {
        onUnlock()
      } else {
        setError(true)
        setAttempts(a => a + 1)
        setPin(['', '', '', ''])
        setLoading(false)
        inputs.current[0]?.focus()
      }
    }, 600)
  }

  const handleChange = (index, value) => {
    if (!/^\d*$/.test(value)) return
    const newPin = [...pin]
    newPin[index] = value.slice(-1)
    setPin(newPin)
    setError(false)

    if (value && index < 3) {
      inputs.current[index + 1]?.focus()
    }

    if (index === 3 && value) {
      const fullPin = [...newPin.slice(0, 3), value.slice(-1)].join('')
      if (fullPin.length === 4) checkPin(fullPin)
    }
  }

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !pin[index] && index > 0) {
      inputs.current[index - 1]?.focus()
    }
  }

  const handlePaste = (e) => {
    e.preventDefault()
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 4)
    if (pasted.length === 4) {
      setPin(pasted.split(''))
      checkPin(pasted)
    }
  }

  return (
    <div className="min-h-screen bg-[#1a1a2e] flex items-center justify-center px-4">
      <div className="w-full max-w-xs text-center">
        <div className="w-16 h-16 bg-shopify-green rounded-2xl flex items-center justify-center mx-auto mb-6">
          <Zap size={32} className="text-white" />
        </div>

        <h1 className="text-xl font-semibold text-white mb-1">Panel de administración</h1>
        <p className="text-sm text-gray-400 mb-8">Ingresa tu PIN de 4 dígitos</p>

        <div className="flex justify-center gap-3 mb-6" onPaste={handlePaste}>
          {pin.map((digit, i) => (
            <input
              key={i}
              ref={el => inputs.current[i] = el}
              type="password"
              inputMode="numeric"
              maxLength={1}
              value={digit}
              onChange={(e) => handleChange(i, e.target.value)}
              onKeyDown={(e) => handleKeyDown(i, e)}
              disabled={loading}
              className={`w-14 h-14 text-center text-2xl font-bold rounded-xl border-2 bg-[#2a2a3e] text-white focus:outline-none transition-colors ${
                error ? 'border-red-500 animate-shake' : 'border-[#3a3a4e] focus:border-shopify-green'
              } ${loading ? 'opacity-50' : ''}`}
            />
          ))}
        </div>

        {error && (
          <p className="text-sm text-red-400 mb-4">
            PIN incorrecto.{attempts >= 3 ? ' Demasiados intentos.' : ' Intenta de nuevo.'}
          </p>
        )}

        {loading && (
          <div className="flex items-center justify-center gap-2 text-sm text-gray-400">
            <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
            </svg>
            Verificando...
          </div>
        )}

        <div className="mt-8 flex items-center justify-center gap-2 text-xs text-gray-500">
          <ShieldCheck size={14} />
          Acceso protegido
        </div>
      </div>
    </div>
  )
}
