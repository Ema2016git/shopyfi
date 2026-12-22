import { useState, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Zap, ShieldCheck, ArrowLeft, KeyRound, Check, Copy } from 'lucide-react'
import { loadStoreByPin } from '../lib/sync'
import { getStaff, setSessionRole, findStoreByStaffPin } from '../lib/staff'

export default function AdminPin({ onUnlock }) {
  const navigate = useNavigate()
  const [pin, setPin] = useState(['', '', '', ''])
  const [error, setError] = useState(false)
  const [loading, setLoading] = useState(false)
  const [attempts, setAttempts] = useState(0)
  const inputs = useRef([])
  const [recovering, setRecovering] = useState(false)
  const [recoveryAnswer, setRecoveryAnswer] = useState('')
  const [recoveryError, setRecoveryError] = useState(false)
  const [pinRevealed, setPinRevealed] = useState(false)
  const [pinCopied, setPinCopied] = useState(false)

  const correctPin = localStorage.getItem('shopyfi_admin_pin')
  const securityQ = localStorage.getItem('shopyfi_security_q')
  const securityA = localStorage.getItem('shopyfi_security_a')

  useEffect(() => {
    inputs.current[0]?.focus()
  }, [])

  const checkPin = async (fullPin) => {
    setLoading(true)
    // If we have a local PIN, check against it
    if (correctPin && fullPin === correctPin) {
      setSessionRole('owner')
      setTimeout(() => onUnlock(), 400)
      return
    }
    // A staff member of this store (the panel checks again with the cloud
    // right after opening, in case the owner removed them)
    const localStaff = correctPin ? getStaff().find(s => s.pin === fullPin) : null
    if (localStaff) {
      setSessionRole(localStaff.id)
      setTimeout(() => onUnlock(), 400)
      return
    }
    // Always try cloud — works for new devices AND verifies PIN
    let loaded = false
    try {
      loaded = await loadStoreByPin(fullPin)
      if (loaded) {
        setSessionRole('owner')
      } else {
        // Not a store PIN: maybe the PIN of someone invited to a store
        const storePin = await findStoreByStaffPin(fullPin)
        if (storePin && await loadStoreByPin(storePin)) {
          const member = getStaff().find(s => s.pin === fullPin)
          if (member) { setSessionRole(member.id); loaded = true }
        }
      }
    } catch (e) {
      // Network error: don't leave the screen stuck on "Verificando..."
      console.warn('PIN check failed:', e)
    }
    if (loaded) {
      // The PIN was just verified against the cloud: don't ask for it again after reloading
      sessionStorage.setItem('admin_unlocked', 'true')
      setTimeout(() => { window.location.reload() }, 300)
      return
    }
    setTimeout(() => {
      setError(true)
      setAttempts(a => a + 1)
      setPin(['', '', '', ''])
      setLoading(false)
      inputs.current[0]?.focus()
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

        {securityA && (
          <button onClick={() => setRecovering(true)} className="mt-4 text-xs text-gray-500 hover:text-shopify-green transition-colors">
            ¿Olvidaste tu PIN?
          </button>
        )}

        <div className="mt-8 flex items-center justify-center gap-2 text-xs text-gray-500">
          <ShieldCheck size={14} />
          Acceso protegido
        </div>

        {!correctPin && (
          <div className="mt-4 text-center">
            <p className="text-xs text-gray-500 mb-2">Si ya tienes tienda, ingresa tu PIN para sincronizar.</p>
            <button
              onClick={() => navigate('/iniciar')}
              className="text-xs text-shopify-green hover:underline transition-colors"
            >
              ¿No tienes tienda? Crea una aquí
            </button>
          </div>
        )}

        {/* Recovery modal */}
        {recovering && (
          <>
            <div className="fixed inset-0 bg-black/60 z-50" onClick={() => { setRecovering(false); setRecoveryError(false); setRecoveryAnswer(''); setPinRevealed(false) }} />
            <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
              <div className="bg-[#2a2a3e] rounded-2xl p-6 w-full max-w-sm shadow-2xl" onClick={e => e.stopPropagation()}>
                {pinRevealed ? (
                  <div className="text-center">
                    <div className="w-12 h-12 bg-shopify-green rounded-xl flex items-center justify-center mx-auto mb-4">
                      <Check size={24} className="text-white" />
                    </div>
                    <p className="text-sm text-gray-300 mb-3">Tu PIN es:</p>
                    <div className="flex justify-center gap-2 mb-4">
                      {correctPin.split('').map((d, i) => (
                        <div key={i} className="w-12 h-12 bg-[#1a1a2e] border border-amber-500/50 rounded-lg flex items-center justify-center text-xl font-bold text-amber-400">
                          {d}
                        </div>
                      ))}
                      <button onClick={() => { navigator.clipboard.writeText(correctPin); setPinCopied(true); setTimeout(() => setPinCopied(false), 2000) }} className="ml-1 text-gray-500 hover:text-amber-400 self-center">
                        {pinCopied ? <Check size={16} className="text-shopify-green" /> : <Copy size={16} />}
                      </button>
                    </div>
                    {pinCopied && <p className="text-xs text-shopify-green mb-2">¡Copiado!</p>}
                    <button onClick={() => { setRecovering(false); setPinRevealed(false); setRecoveryAnswer('') }} className="text-sm bg-shopify-green hover:bg-shopify-green-hover text-white font-semibold px-6 py-2.5 rounded-xl transition-colors">
                      Entendido
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="flex items-center gap-2 mb-4">
                      <KeyRound size={18} className="text-amber-400" />
                      <h3 className="text-base font-semibold text-white">Recuperar PIN</h3>
                    </div>
                    <p className="text-sm text-gray-400 mb-1">Responde tu pregunta de seguridad:</p>
                    <p className="text-sm text-amber-400 font-medium mb-4">{securityQ}</p>
                    <input
                      type="text"
                      value={recoveryAnswer}
                      onChange={(e) => { setRecoveryAnswer(e.target.value); setRecoveryError(false) }}
                      placeholder="Tu respuesta"
                      className="w-full px-3 py-2.5 bg-[#1a1a2e] border border-[#3a3a4e] rounded-lg text-sm text-white focus:outline-none focus:border-shopify-green mb-3"
                      autoFocus
                    />
                    {recoveryError && <p className="text-xs text-red-400 mb-3">Respuesta incorrecta. Intenta de nuevo.</p>}
                    <div className="flex gap-2">
                      <button onClick={() => { setRecovering(false); setRecoveryError(false); setRecoveryAnswer('') }} className="flex-1 px-3 py-2.5 border border-[#3a3a4e] rounded-lg text-sm text-gray-400 hover:text-white hover:border-gray-500 transition-colors">
                        Cancelar
                      </button>
                      <button
                        onClick={() => {
                          if (recoveryAnswer.trim().toLowerCase() === securityA) {
                            setPinRevealed(true)
                            setRecoveryError(false)
                          } else {
                            setRecoveryError(true)
                          }
                        }}
                        disabled={!recoveryAnswer.trim()}
                        className="flex-1 px-3 py-2.5 bg-shopify-green hover:bg-shopify-green-hover disabled:opacity-50 text-white rounded-lg text-sm font-semibold transition-colors"
                      >
                        Verificar
                      </button>
                    </div>
                  </>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
