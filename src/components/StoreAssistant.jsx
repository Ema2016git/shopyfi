import { useState, useRef, useEffect } from 'react'
import { MessageCircle, X, Send, Sparkles } from 'lucide-react'

function getStoreData() {
  try {
    const bid = localStorage.getItem('shopyfi_active_branch')
    const productsRaw = bid
      ? localStorage.getItem(`shopyfi_b_${bid}_admin_products`)
      : localStorage.getItem('shopyfi_admin_products')
    const products = JSON.parse(productsRaw || '[]')
    const paymentsRaw = bid
      ? localStorage.getItem(`shopyfi_b_${bid}_payments`)
      : localStorage.getItem('shopyfi_payments')
    const payments = JSON.parse(paymentsRaw || '[]').filter(p => p.active)
    const storeName = localStorage.getItem('shopyfi_store_name') || 'la tienda'
    const shippingRaw = bid
      ? localStorage.getItem(`shopyfi_b_${bid}_shipping`)
      : localStorage.getItem('shopyfi_shipping')
    const shipping = JSON.parse(shippingRaw || '[]')
    return { products, payments, storeName, shipping }
  } catch {
    return { products: [], payments: [], storeName: 'la tienda', shipping: [] }
  }
}

function findAnswer(input) {
  const q = input.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  const { products, payments, storeName, shipping } = getStoreData()
  // "q" has no accents, so compare against product names without accents too
  const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')

  // Greeting
  if (/^(hola|hi|hey|buenos|buenas|que tal|ola)/.test(q)) {
    return `¡Hola! 👋 Bienvenido/a a ${storeName}. ¿En qué puedo ayudarte?\n\nPuedo ayudarte con:\n• Información de productos\n• Métodos de pago\n• Envíos y entregas\n• Preguntas frecuentes`
  }

  // Products / catalog
  if (/producto|catalogo|que venden|que tienen|que hay/.test(q)) {
    if (products.length === 0) return 'Estamos preparando nuestro catálogo. ¡Vuelve pronto!'
    const list = products.slice(0, 6).map(p => `• ${p.name} — $${p.price}`).join('\n')
    return `🧶 Tenemos ${products.length} productos disponibles:\n\n${list}\n\nPuedes ver todo en nuestro catálogo. ¿Te interesa alguno en particular?`
  }

  // Price / cost
  if (/precio|cuesta|cuanto|costo|vale/.test(q)) {
    const mentioned = products.find(p => p.name && q.includes(norm(p.name)))
    if (mentioned) {
      return `${mentioned.name} tiene un precio de $${mentioned.price} MXN${mentioned.stock !== null && mentioned.stock !== undefined ? ` (quedan ${mentioned.stock})` : ''}. ¿Te gustaría agregarlo a tu carrito?`
    }
    if (products.length > 0) {
      const min = Math.min(...products.map(p => p.price))
      const max = Math.max(...products.map(p => p.price))
      return `Nuestros precios van desde $${min} hasta $${max} MXN. ¿Qué producto te interesa?`
    }
    return 'Puedes ver los precios de todos los productos en nuestro catálogo.'
  }

  // Payment
  if (/pago|pagar|tarjeta|efectivo|transfer|spei|oxxo|metodo/.test(q)) {
    if (payments.length === 0) return 'Estamos configurando los métodos de pago. Por favor contáctanos directamente.'
    const list = payments.map(p => `• ${p.icon} ${p.name}`).join('\n')
    return `💳 Aceptamos estos métodos de pago:\n\n${list}\n\n¿Tienes alguna duda sobre algún método?`
  }

  // Shipping
  if (/envio|enviar|entrega|llega|cuando llega|cuanto tarda|envios/.test(q)) {
    if (shipping.length > 0) {
      const list = shipping.map(s => `• ${s.name}: ${s.time} — $${s.price}`).join('\n')
      return `📦 Opciones de envío:\n\n${list}\n\nHacemos envíos a todo México.`
    }
    return '📦 Hacemos envíos a todo México. El tiempo de entrega es de 3-5 días hábiles. Los costos se calculan al momento del checkout.'
  }

  // Returns
  if (/devolucion|cambio|regres|reembolso|garantia/.test(q)) {
    return '🔄 Aceptamos devoluciones dentro de los primeros 30 días después de la compra. El producto debe estar en su empaque original. Contáctanos para iniciar el proceso.'
  }

  // Stock
  if (/stock|disponib|hay|queda|agotado/.test(q)) {
    const mentioned = products.find(p => p.name && q.includes(norm(p.name)))
    if (mentioned) {
      if (mentioned.stock === 0) return `Lo siento, ${mentioned.name} está agotado por el momento. Te recomendamos suscribirte al newsletter para enterarte cuando vuelva a estar disponible.`
      if (mentioned.stock !== null && mentioned.stock !== undefined) return `${mentioned.name} tiene ${mentioned.stock} unidades disponibles. ¡No te quedes sin el tuyo!`
      return `${mentioned.name} está disponible. ¿Te gustaría agregarlo a tu carrito?`
    }
    return 'Puedes ver la disponibilidad de cada producto en su página. Los que dicen "Agotado" no están disponibles por el momento.'
  }

  // Contact / WhatsApp
  if (/contacto|contactar|whatsapp|telefono|llamar|mensaje/.test(q)) {
    try {
      const socials = JSON.parse(localStorage.getItem('shopyfi_socials') || '{}')
      if (socials.whatsapp) return `📱 ¡Puedes contactarnos por WhatsApp! Haz clic en el botón verde en la esquina de la página. También puedes escribirnos directamente.`
    } catch {}
    return '📱 Puedes contactarnos a través del botón de WhatsApp en la esquina de la página, o suscribirte a nuestro newsletter para recibir novedades.'
  }

  // Size / measure
  if (/talla|medida|tamaño|size|mide/.test(q)) {
    return '📏 Las medidas y tallas disponibles aparecen en la página de cada producto. Si necesitas una medida especial, contáctanos por WhatsApp y vemos cómo ayudarte.'
  }

  // Custom / personalize
  if (/personaliz|custom|nombre|dedicatoria|especial/.test(q)) {
    return '✏️ Algunos de nuestros productos son personalizables. Cuando agregues al carrito, verás la opción de escribir tu personalización si está disponible.'
  }

  // Order status
  if (/pedido|orden|estado|rastreo|tracking|seguimiento/.test(q)) {
    return '📋 Si ya hiciste un pedido, recibirás actualizaciones por email. Si tienes dudas sobre tu pedido, contáctanos por WhatsApp con tu número de orden.'
  }

  // Thanks
  if (/gracias|thank|genial|perfecto|ok |vale/.test(q)) {
    return `¡Con mucho gusto! 😊 Si necesitas algo más, aquí estaré. ¡Que disfrutes tu compra en ${storeName}!`
  }

  // Location
  if (/donde|ubicacion|direccion|tienda fisica|sucursal|merida/.test(q)) {
    return '📍 Estamos en Mérida, Yucatán, México. Por el momento vendemos principalmente en línea con envío a todo México.'
  }

  // Handmade
  if (/hecho a mano|artesanal|crochet|tejido|amigurumi|lana/.test(q)) {
    return '🧶 ¡Sí! Todos nuestros productos son hechos a mano con mucho amor. Usamos técnicas de crochet y tejido para crear piezas únicas. Cada producto tiene un toque especial que lo hace diferente.'
  }

  // Default
  return `No estoy seguro de entender tu pregunta. 🤔\n\nPuedo ayudarte con:\n• 🧶 Productos y precios\n• 💳 Métodos de pago\n• 📦 Envíos y entregas\n• 🔄 Devoluciones\n• 📱 Contacto\n\n¿Sobre qué te gustaría saber?`
}

export default function StoreAssistant() {
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [typing, setTyping] = useState(false)
  const chatEnd = useRef(null)
  const inputRef = useRef(null)
  const storeName = localStorage.getItem('shopyfi_store_name') || 'Lanalú'

  useEffect(() => {
    if (chatEnd.current) chatEnd.current.scrollIntoView({ behavior: 'smooth' })
  }, [messages, typing])

  useEffect(() => {
    if (open && messages.length === 0) {
      setMessages([{
        role: 'bot',
        text: `¡Hola! 👋 Soy el asistente de ${storeName}. ¿En qué puedo ayudarte hoy?\n\nPregúntame sobre productos, precios, envíos, pagos o lo que necesites.`,
      }])
      setTimeout(() => inputRef.current?.focus(), 300)
    }
  }, [open])

  const handleSend = () => {
    if (!input.trim()) return
    const userMsg = input.trim()
    setMessages(prev => [...prev, { role: 'user', text: userMsg }])
    setInput('')
    setTyping(true)

    setTimeout(() => {
      const answer = findAnswer(userMsg)
      setMessages(prev => [...prev, { role: 'bot', text: answer }])
      setTyping(false)
    }, 600 + Math.random() * 800)
  }

  return (
    <>
      {/* Toggle button */}
      {!open && (
        <button
          onClick={() => setOpen(true)}
          className="fixed bottom-24 right-6 z-50 w-12 h-12 bg-indigo-600 hover:bg-indigo-700 rounded-full flex items-center justify-center shadow-lg hover:shadow-xl transition-all hover:scale-110 group"
          title="Asistente de la tienda"
        >
          <Sparkles size={22} className="text-white" />
          <span className="absolute right-full mr-3 bg-white text-gray-800 text-xs font-medium px-3 py-1.5 rounded-lg shadow-md opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
            ¿Necesitas ayuda?
          </span>
        </button>
      )}

      {/* Chat panel */}
      {open && (
        <div className="fixed bottom-6 right-6 z-50 w-[340px] sm:w-[380px] h-[480px] bg-white rounded-2xl shadow-2xl border border-gray-200 flex flex-col overflow-hidden">
          {/* Header */}
          <div className="bg-indigo-600 text-white px-4 py-3 flex items-center justify-between flex-shrink-0">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center">
                <Sparkles size={16} />
              </div>
              <div>
                <p className="text-sm font-semibold">{storeName}</p>
                <p className="text-[10px] text-white/70">Asistente virtual</p>
              </div>
            </div>
            <button onClick={() => setOpen(false)} className="text-white/70 hover:text-white">
              <X size={18} />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3">
            {messages.map((msg, i) => (
              <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[85%] px-3.5 py-2.5 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap ${
                  msg.role === 'user'
                    ? 'bg-indigo-600 text-white rounded-br-md'
                    : 'bg-gray-100 text-gray-800 rounded-bl-md'
                }`}>
                  {msg.text}
                </div>
              </div>
            ))}
            {typing && (
              <div className="flex justify-start">
                <div className="bg-gray-100 px-4 py-2.5 rounded-2xl rounded-bl-md">
                  <div className="flex gap-1">
                    <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                    <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                    <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                </div>
              </div>
            )}
            <div ref={chatEnd} />
          </div>

          {/* Input */}
          <div className="border-t border-gray-100 px-3 py-2.5 flex gap-2 flex-shrink-0">
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSend()}
              placeholder="Escribe tu pregunta..."
              className="flex-1 px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            />
            <button
              onClick={handleSend}
              disabled={!input.trim()}
              className="w-9 h-9 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 rounded-xl flex items-center justify-center transition-colors flex-shrink-0"
            >
              <Send size={14} className="text-white" />
            </button>
          </div>

          {/* Quick replies */}
          {messages.length <= 1 && (
            <div className="px-3 pb-3 flex flex-wrap gap-1.5">
              {['¿Qué productos tienen?', '¿Cómo pago?', '¿Hacen envíos?', 'Precios'].map(q => (
                <button
                  key={q}
                  onClick={() => {
                    setMessages(prev => [...prev, { role: 'user', text: q }])
                    setTyping(true)
                    setTimeout(() => {
                      setMessages(prev => [...prev, { role: 'bot', text: findAnswer(q) }])
                      setTyping(false)
                    }, 600 + Math.random() * 800)
                  }}
                  className="text-[11px] bg-indigo-50 text-indigo-700 px-2.5 py-1 rounded-full hover:bg-indigo-100 transition-colors"
                >
                  {q}
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </>
  )
}
