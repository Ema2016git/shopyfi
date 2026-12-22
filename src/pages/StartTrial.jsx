import { useState, useEffect } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import { Zap, ArrowRight, Check, Store, Eye, EyeOff, ShieldCheck, Copy } from 'lucide-react'
import { isPinFree } from '../lib/sync'

export default function StartTrial() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const [step, setStep] = useState(1)
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [copied, setCopied] = useState(false)
  const [form, setForm] = useState({
    email: searchParams.get('email') || '',
    password: '',
    storeName: '',
    country: 'México',
    selling: '',
    securityQuestion: '¿Cuál es el nombre de tu mascota?',
    securityAnswer: '',
  })

  const handleNext = (e) => {
    e.preventDefault()
    if (step < 3) {
      setStep(step + 1)
    } else {
      setLoading(true)
      localStorage.setItem('shopyfi_store_name', form.storeName || 'Mi tienda')
      localStorage.setItem('shopyfi_security_q', form.securityQuestion)
      localStorage.setItem('shopyfi_security_a', form.securityAnswer.trim().toLowerCase())
      setTimeout(() => {
        setStep(4)
        setLoading(false)
      }, 2500)
    }
  }

  const storeSlug = (form.storeName || 'mi-tienda').toLowerCase().replace(/\s+/g, '-')
  const storeUrl = `${storeSlug}.myshopyfi.com`

  const [generatedPin, setGeneratedPin] = useState(() => {
    const existing = localStorage.getItem('shopyfi_admin_pin')
    if (existing) return existing
    const pin = String(Math.floor(1000 + Math.random() * 9000))
    localStorage.setItem('shopyfi_admin_pin', pin)
    return pin
  })

  // A brand new store (never synced) must not share its PIN with another store:
  // ask the cloud and pick another PIN until a free one is found.
  useEffect(() => {
    if (localStorage.getItem('shopyfi_cloud_time') || sessionStorage.getItem('shopyfi_pin_checked')) return
    let cancelled = false
    ;(async () => {
      let pin = localStorage.getItem('shopyfi_admin_pin')
      for (let i = 0; i < 20 && pin; i++) {
        if (await isPinFree(pin)) break
        pin = String(Math.floor(1000 + Math.random() * 9000))
      }
      if (cancelled || !pin) return
      sessionStorage.setItem('shopyfi_pin_checked', '1')
      if (pin !== localStorage.getItem('shopyfi_admin_pin')) {
        localStorage.setItem('shopyfi_admin_pin', pin)
        setGeneratedPin(pin)
      }
    })()
    return () => { cancelled = true }
  }, [])
  const [pinCopied, setPinCopied] = useState(false)

  const handleCopyUrl = () => {
    navigator.clipboard.writeText(storeUrl).catch(() => {})
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleCopyPin = () => {
    navigator.clipboard.writeText(generatedPin).catch(() => {})
    setPinCopied(true)
    setTimeout(() => setPinCopied(false), 2000)
  }

  const handleGoToAdmin = () => {
    localStorage.setItem('shopyfi_store_name', form.storeName || 'Mi tienda')
    navigate(`/admin?store=${encodeURIComponent(form.storeName || 'Mi tienda')}`)
  }

  const handleGoToStore = () => {
    localStorage.setItem('shopyfi_store_name', form.storeName || 'Mi tienda')
    navigate('/tienda')
  }

  if (step === 4) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
        <div className="text-center max-w-lg">
          <div className="w-20 h-20 bg-shopify-green rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg shadow-shopify-green/20">
            <Check size={40} className="text-white" />
          </div>
          <h1 className="text-3xl font-bold text-shopify-text">¡Tu tienda está lista!</h1>
          <p className="text-gray-500 mt-3">
            Hemos creado tu tienda. Tu prueba gratuita de 14 días ha comenzado.
          </p>

          {/* URL copiable */}
          <div className="mt-4 inline-flex items-center gap-2 bg-gray-100 rounded-lg px-4 py-2.5">
            <Store size={14} className="text-shopify-green" />
            <span className="text-sm font-medium text-shopify-text">{storeUrl}</span>
            <button onClick={handleCopyUrl} className="ml-1 text-gray-400 hover:text-shopify-green transition-colors" title="Copiar URL">
              {copied ? <Check size={14} className="text-shopify-green" /> : <Copy size={14} />}
            </button>
          </div>
          {copied && <p className="text-xs text-shopify-green mt-1">¡Copiado!</p>}

          {/* PIN del admin */}
          <div className="mt-6 bg-amber-50 border border-amber-200 rounded-2xl p-5">
            <p className="text-sm font-semibold text-amber-800 mb-1">Tu PIN de administrador</p>
            <p className="text-xs text-amber-600 mb-3">Guárdalo — lo necesitarás para entrar al panel de admin.</p>
            <div className="flex items-center justify-center gap-2 mb-2">
              {generatedPin.split('').map((d, i) => (
                <div key={i} className="w-11 h-11 bg-white border border-amber-200 rounded-lg flex items-center justify-center text-xl font-bold text-amber-900">
                  {d}
                </div>
              ))}
              <button onClick={handleCopyPin} className="ml-2 text-amber-500 hover:text-amber-700 transition-colors" title="Copiar PIN">
                {pinCopied ? <Check size={16} /> : <Copy size={16} />}
              </button>
            </div>
            {pinCopied && <p className="text-xs text-shopify-green">¡PIN copiado!</p>}
          </div>

          <div className="mt-8 bg-gray-50 rounded-2xl p-6 text-left space-y-3">
            {[
              'Panel de administración configurado',
              'Tema profesional instalado',
              'Pasarela de pagos lista para configurar',
              'Dominio temporal asignado',
            ].map((item) => (
              <div key={item} className="flex items-center gap-3 text-sm text-shopify-text">
                <Check size={16} className="text-shopify-green flex-shrink-0" />
                {item}
              </div>
            ))}
          </div>
          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
            <button
              onClick={handleGoToStore}
              className="bg-shopify-green hover:bg-shopify-green-hover text-white font-semibold px-8 py-3.5 rounded-xl text-sm transition-colors inline-flex items-center gap-2 shadow-lg shadow-shopify-green/20"
            >
              Ver mi tienda
              <ArrowRight size={16} />
            </button>
            <button
              onClick={handleGoToAdmin}
              className="border border-gray-300 hover:bg-gray-50 text-shopify-text font-semibold px-8 py-3.5 rounded-xl text-sm transition-colors inline-flex items-center gap-2"
            >
              Ir al panel de admin
              <ArrowRight size={16} />
            </button>
          </div>
          <p className="text-xs text-gray-400 mt-4">Puedes agregar productos, personalizar tu tienda y empezar a vender</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        {/* Progress */}
        <div className="flex items-center justify-center gap-2 mb-8">
          {[1, 2, 3].map((s) => (
            <div key={s} className="flex items-center gap-2">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-colors ${
                step > s ? 'bg-shopify-green text-white' :
                step === s ? 'bg-shopify-green text-white' :
                'bg-gray-200 text-gray-500'
              }`}>
                {step > s ? <Check size={14} /> : s}
              </div>
              {s < 3 && <div className={`w-8 h-0.5 ${step > s ? 'bg-shopify-green' : 'bg-gray-200'}`} />}
            </div>
          ))}
        </div>

        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-8">
          <form onSubmit={handleNext}>
            {step === 1 && (
              <>
                <div className="text-center mb-6">
                  <h2 className="text-2xl font-bold text-shopify-text">Crea tu cuenta</h2>
                  <p className="text-sm text-gray-500 mt-1">Empieza tu prueba gratuita de 14 días</p>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-shopify-text mb-1.5">Email</label>
                    <input
                      type="email"
                      required
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      placeholder="tu@email.com"
                      className="shopify-input py-3"
                      autoFocus
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-shopify-text mb-1.5">Contraseña</label>
                    <div className="relative">
                      <input
                        type={showPassword ? 'text' : 'password'}
                        required
                        minLength={6}
                        value={form.password}
                        onChange={(e) => setForm({ ...form, password: e.target.value })}
                        placeholder="Mínimo 6 caracteres"
                        className="shopify-input py-3 pr-10"
                      />
                      <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                        {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                  </div>
                </div>
              </>
            )}

            {step === 2 && (
              <>
                <div className="text-center mb-6">
                  <h2 className="text-2xl font-bold text-shopify-text">Nombra tu tienda</h2>
                  <p className="text-sm text-gray-500 mt-1">Puedes cambiarlo después</p>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-shopify-text mb-1.5">Nombre de tu tienda</label>
                    <input
                      type="text"
                      required
                      value={form.storeName}
                      onChange={(e) => setForm({ ...form, storeName: e.target.value })}
                      placeholder="Mi tienda increíble"
                      className="shopify-input py-3"
                      autoFocus
                    />
                    {form.storeName && (
                      <p className="text-xs text-gray-400 mt-2 flex items-center gap-1">
                        <Store size={12} />
                        Tu URL será: <span className="font-medium text-shopify-green">{form.storeName.toLowerCase().replace(/\s+/g, '-')}.myshopyfi.com</span>
                      </p>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-shopify-text mb-1.5">País</label>
                    <select
                      value={form.country}
                      onChange={(e) => setForm({ ...form, country: e.target.value })}
                      className="shopify-input py-3"
                    >
                      {['México', 'España', 'Colombia', 'Argentina', 'Chile', 'Perú', 'Estados Unidos', 'Otro'].map((c) => (
                        <option key={c}>{c}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-shopify-text mb-1.5">Pregunta de seguridad</label>
                    <p className="text-xs text-gray-400 mb-2">Para recuperar tu PIN si lo pierdes</p>
                    <select
                      value={form.securityQuestion}
                      onChange={(e) => setForm({ ...form, securityQuestion: e.target.value })}
                      className="shopify-input py-3 mb-3"
                    >
                      {[
                        '¿Cuál es el nombre de tu mascota?',
                        '¿En qué ciudad naciste?',
                        '¿Cuál es tu comida favorita?',
                        '¿Cómo se llama tu mejor amigo/a?',
                        '¿Cuál fue tu primer trabajo?',
                      ].map((q) => (
                        <option key={q}>{q}</option>
                      ))}
                    </select>
                    <input
                      type="text"
                      required
                      value={form.securityAnswer}
                      onChange={(e) => setForm({ ...form, securityAnswer: e.target.value })}
                      placeholder="Tu respuesta"
                      className="shopify-input py-3"
                    />
                  </div>
                </div>
              </>
            )}

            {step === 3 && (
              <>
                <div className="text-center mb-6">
                  <h2 className="text-2xl font-bold text-shopify-text">¿Ya estás vendiendo?</h2>
                  <p className="text-sm text-gray-500 mt-1">Esto nos ayuda a personalizar tu experiencia</p>
                </div>

                <div className="space-y-3">
                  {[
                    'Todavía no, estoy empezando',
                    'Sí, vendo en redes sociales',
                    'Sí, vendo en otra plataforma',
                    'Sí, tengo tienda física',
                    'Solo estoy explorando',
                  ].map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setForm({ ...form, selling: opt })}
                      className={`w-full text-left px-4 py-3.5 rounded-xl border text-sm transition-colors ${
                        form.selling === opt
                          ? 'border-shopify-green bg-shopify-green/5 text-shopify-green font-medium'
                          : 'border-gray-200 hover:border-gray-300 text-gray-700'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </>
            )}

            <button
              type="submit"
              disabled={loading || (step === 3 && !form.selling)}
              className="w-full mt-6 bg-shopify-green hover:bg-shopify-green-hover disabled:opacity-60 text-white font-semibold py-3.5 rounded-xl text-sm transition-colors flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  Creando tu tienda...
                </>
              ) : step === 3 ? (
                <>Crear mi tienda</>
              ) : (
                <>
                  Siguiente
                  <ArrowRight size={16} />
                </>
              )}
            </button>
          </form>
        </div>

        <div className="mt-6 flex items-center justify-center gap-2 text-xs text-gray-400">
          <ShieldCheck size={14} />
          Prueba gratis de 14 días · Sin tarjeta de crédito · Cancela cuando quieras
        </div>
      </div>
    </div>
  )
}
