import { useState, useRef, useEffect } from 'react'
import { Sparkles, X, Send } from 'lucide-react'

function findAdminAnswer(input) {
  const q = input.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')

  // Greeting
  if (/^(hola|hi|hey|buenos|buenas|que tal|ola)/.test(q)) {
    return `¡Hola! 👋 Soy tu asistente de administración. Puedo ayudarte con:\n\n• Cómo agregar o editar productos\n• Configurar pagos y cobrar con tarjeta\n• Crear promociones\n• Enviar emails\n• Configurar envíos\n• Manejar pedidos\n• Personalizar tu tienda\n\n¿Qué necesitas hacer?`
  }

  // ========== PAYMENTS (must come BEFORE products so "agregar tarjeta" matches here) ==========
  if (/tarjeta|pago|cobrar|mercado.?pago|stripe|paypal|transferencia|spei|clabe|banco|cobro|visa|mastercard|debito|credito/.test(q)) {
    return `💳 Para configurar pagos con tarjeta:\n\n1. Ve a ⚙️ Configuración (menú izquierdo)\n2. Baja a la sección "Pagos"\n3. Activa los métodos que quieras:\n\n🔵 Mercado Pago (tarjeta de crédito/débito):\n   • Crea cuenta en mercadopago.com.mx\n   • Genera un "Link de cobro" por cada pedido\n   • Envía el link al cliente por WhatsApp\n   • Acepta Visa, Mastercard, AMEX y más\n\n🏦 Transferencia bancaria (SPEI):\n   • Pon tu CLABE, nombre del banco y titular\n   • El cliente transfiere y te manda comprobante\n\n💚 PayPal:\n   • Pon tu email de PayPal\n\n💵 Efectivo / Pago en entrega\n\n💡 Recomendado: Mercado Pago es la forma más fácil de aceptar tarjetas sin necesitar terminal.`
  }

  // ========== PRODUCTS ==========
  // Add product
  if (/agregar producto|crear producto|nuevo producto|como agrego.*(producto|articulo)|anadir producto/.test(q)) {
    return `📦 Para agregar un producto:\n\n1. Ve a "Productos" en el menú izquierdo\n2. Clic en "+ Agregar producto"\n3. Llena: nombre, precio, stock, categoría\n4. Para la imagen: sube a imgur.com y pega el link\n5. Clic en "Guardar producto"\n\n💡 Tip: Si dejas el stock vacío, se muestra como ilimitado.`
  }

  // Edit product
  if (/editar producto|cambiar producto|modificar producto|actualizar producto/.test(q)) {
    return `✏️ Para editar un producto:\n\n1. Ve a "Productos"\n2. Busca el producto en la tabla\n3. Clic en el ícono de lápiz ✏️ a la derecha\n4. Modifica lo que necesites\n5. Clic en "Guardar cambios"\n\n💡 También puedes cambiar el stock rápido con los botones + y − en la tabla.`
  }

  // Delete product
  if (/eliminar producto|borrar producto|quitar producto/.test(q)) {
    return `🗑️ Para eliminar un producto:\n\n1. Ve a "Productos"\n2. Busca el producto\n3. Clic en el ícono de basura 🗑️\n\n⚠️ Esto es permanente. No se puede deshacer.`
  }

  // Stock
  if (/stock|inventario|existencias|cuantos quedan/.test(q)) {
    return `📊 Para manejar el stock:\n\n• En la tabla de Productos, usa los botones + y − para ajustar rápido\n• Para editar el stock exacto, clic en ✏️ y cambia el número\n• Stock vacío = ilimitado (∞)\n• Stock 0 = aparece "Agotado" en la tienda\n• Stock 1-3 = aparece "¡Quedan X!" en naranja`
  }

  // ========== MARKETING ==========
  // Promotions
  if (/promocion|campana|oferta|descuento|marketing/.test(q)) {
    return `📢 Para crear una promoción:\n\n1. Ve a "Marketing" en el menú\n2. Clic en "+ Nueva promoción"\n3. Pon nombre, descripción (puedes usar **negritas**)\n4. Agrega imágenes y PDFs si quieres\n5. Clic en "Crear promoción"\n\nLa promoción aparecerá automáticamente en tu tienda.\n\n💡 Para descuentos: ve a "Descuentos" y crea códigos.`
  }

  // Email
  if (/email|correo|emailjs|enviar email|newsletter/.test(q)) {
    return `📧 Para enviar emails:\n\n1. Ve a Marketing → pestaña "Email"\n2. Escribe asunto y mensaje\n3. Puedes agregar una imagen (URL, no base64)\n4. Clic en "Enviar"\n\n⚠️ Tienes 200 emails/mes en el plan gratuito de EmailJS.\n\n💡 Si te da error, ve a emailjs.com → Services → Desconecta Gmail → Reconecta dando permiso de envío.`
  }

  // ========== SHIPPING ==========
  if (/envio|enviar|entrega|tarifa|shipping|paqueteria/.test(q)) {
    return `📦 Para configurar envíos:\n\n1. Ve a Configuración → Envío y entrega\n2. Clic en "Agregar tarifa"\n3. Pon nombre (ej: "Estándar"), tiempo y precio\n4. Puedes agregar varias opciones\n\n💡 También puedes activar "Recoger en tienda" y "Entrega local".`
  }

  // ========== CUSTOMIZATION ==========
  // Theme
  if (/tema|color|diseno|personalizar|logo|hero|imagen principal/.test(q)) {
    return `🎨 Para personalizar tu tienda:\n\n1. Ve a "Tienda online" en el menú\n2. Clic en "Personalizar"\n3. Puedes cambiar:\n   • Color principal\n   • Título y subtítulo del hero\n   • Imagen principal del hero\n   • Estilo de botones\n   • Barra de anuncio\n\n💡 Para cambios más avanzados, usa el "Editor Visual" (PRIME).`
  }

  // Builder
  if (/editor visual|builder|secciones|diseno pagina/.test(q)) {
    return `🎨 Editor Visual:\n\n1. Ve a "Editor Visual" en Canales de venta\n2. Puedes arrastrar secciones: hero, productos, testimonios, newsletter, banner, texto, imagen\n3. Activa/desactiva secciones con el toggle\n4. Clic en "Guardar" cuando termines\n\n💡 Las promociones activas aparecen automáticamente aunque no las pongas en el editor.`
  }

  // ========== DATA ==========
  // Orders
  if (/pedido|orden|venta|compra|cliente compro/.test(q)) {
    return `🛒 Para ver pedidos:\n\n1. Ve a "Pedidos" en el menú\n2. Verás todos los pedidos con estado y monto\n3. Los pedidos se sincronizan automáticamente desde la nube\n4. Clic en "Refrescar" para ver los más recientes\n\n💡 Los pedidos llegan cuando un cliente completa el checkout en tu tienda.`
  }

  // Testimonials
  if (/testimonio|resena|opinion|cliente dice|comentario/.test(q)) {
    return `⭐ Para manejar testimonios:\n\n1. Ve a "Contenido" en el menú\n2. Baja hasta "Testimonios de clientes"\n3. Clic en "+ Agregar"\n4. Pon nombre, opinión y estrellas\n5. Los testimonios aparecen en la tienda automáticamente\n\n💡 Puedes eliminar testimonios con el ícono de basura.`
  }

  // Social media
  if (/redes sociales|instagram|facebook|whatsapp|tiktok/.test(q)) {
    return `📱 Para configurar redes sociales:\n\n1. Ve a Configuración → Redes sociales\n2. Pon los links de tus redes:\n   • Instagram: https://instagram.com/tu_cuenta\n   • Facebook: https://facebook.com/tu_pagina\n   • WhatsApp: https://wa.me/52XXXXXXXXXX\n3. Clic en "Guardar"\n\n💡 Al poner WhatsApp, aparece un botón verde flotante en la tienda.`
  }

  // Branches / sucursales
  if (/sucursal|branch|ubicacion|tienda fisica/.test(q)) {
    return `🏢 Para manejar sucursales:\n\n1. Arriba en el admin verás el nombre de tu sucursal\n2. Clic para ver el menú de sucursales\n3. Puedes crear nuevas o cambiar entre ellas\n4. Cada sucursal tiene sus propios productos, precios y configuración\n\n💡 Los cambios en una sucursal no afectan a las demás.`
  }

  // Sync / cloud
  if (/sincronizar|sync|nube|otra pc|otro dispositivo|no aparece/.test(q)) {
    return `☁️ Sincronización:\n\n• Los cambios se suben automáticamente a la nube\n• En otra PC: entra al admin con tu PIN (5146)\n• Los datos se descargan al entrar\n• Si algo no aparece, haz Ctrl+Shift+R para forzar recarga\n\n⚠️ Siempre haz cambios en UNA PC a la vez. Si editas en dos PCs al mismo tiempo, puede haber conflictos.`
  }

  // Domain
  if (/dominio|url|direccion web|\.com|vercel/.test(q)) {
    return `🌐 Tu tienda está en:\nshopyfy-zeta.vercel.app/tienda\n\nPara un dominio propio (ej: lanalu.com):\n1. Compra en namecheap.com (~$200 MXN/año)\n2. Ve a vercel.com → tu proyecto → Settings → Domains\n3. Agrega el dominio\n4. Configura los DNS que Vercel te dé\n\n💡 Vercel da SSL gratis (https) automáticamente.`
  }

  // PDF
  if (/pdf|archivo|descarg|catalogo|documento/.test(q)) {
    return `📄 Para subir PDFs descargables:\n\n1. Ve a "Contenido" en el menú\n2. Baja hasta "Archivos descargables"\n3. Arrastra un PDF o haz clic para seleccionarlo\n4. Se sube automáticamente y aparece en la tienda\n\n💡 Los clientes pueden descargarlos desde la tienda.`
  }

  // Images
  if (/imagen|foto|subir imagen|url imagen/.test(q)) {
    return `🖼️ Para imágenes de productos:\n\n1. Sube tu imagen a imgur.com (gratis, sin cuenta)\n2. Clic derecho → "Copiar dirección de imagen"\n3. Pega la URL en el campo "Imagen" del producto\n\n⚠️ NO uses links de Google Drive, Gemini o WhatsApp — no funcionan como imágenes directas.\n\n✅ Formatos que funcionan: URLs que terminan en .jpg, .png, .webp`
  }

  // Export / backup
  if (/exportar|backup|respaldo|descargar datos/.test(q)) {
    return `💾 Para exportar tus datos:\n\nVe a Configuración → hay un botón de exportar que descarga un archivo JSON con todos tus productos, configuración y datos.\n\n💡 Tu datos también están respaldados automáticamente en Supabase (la nube).`
  }

  // ========== GENERAL ==========
  // "como agrego" without specific context → show options
  if (/como agrego|como (pongo|configuro|activo|hago)/.test(q)) {
    return `¿Qué quieres agregar o configurar? 🤔\n\n• "agregar producto" — nuevo producto a la tienda\n• "agregar tarjeta" — aceptar pagos con tarjeta\n• "agregar envío" — configurar tarifas de envío\n• "agregar testimonio" — opinión de cliente\n• "agregar promoción" — campaña de marketing\n• "agregar redes sociales" — Instagram, Facebook, etc.\n\nEscribe lo que necesitas y te guío paso a paso.`
  }

  // Help / what can you do
  if (/ayuda|help|que puedes|que sabes|opciones/.test(q)) {
    return `Puedo ayudarte con:\n\n📦 Productos: agregar, editar, eliminar, stock\n💳 Pagos: configurar tarjeta, transferencia, PayPal\n📢 Marketing: promociones, email, descuentos\n🎨 Diseño: personalizar tema, editor visual\n📦 Envíos: tarifas, entregas\n🛒 Pedidos: ver, manejar\n⭐ Testimonios: agregar, eliminar\n📱 Redes sociales: configurar links\n☁️ Sync: sincronización entre PCs\n🌐 Dominio: configurar URL propia\n📄 PDFs: subir archivos\n🖼️ Imágenes: cómo subir correctamente\n\n¡Pregúntame lo que necesites!`
  }

  // Default
  return `No entendí tu pregunta exacta. 🤔\n\nIntenta preguntar sobre:\n• Productos (agregar, editar, stock)\n• Pagos y tarjeta (cómo cobrar)\n• Promociones y email\n• Diseño y personalización\n• Envíos y pedidos\n• Redes sociales\n• Sincronización\n\nO escribe "ayuda" para ver todo lo que puedo hacer.`
}

export default function AdminAssistant() {
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [typing, setTyping] = useState(false)
  const chatEnd = useRef(null)
  const inputRef = useRef(null)

  useEffect(() => {
    if (chatEnd.current) chatEnd.current.scrollIntoView({ behavior: 'smooth' })
  }, [messages, typing])

  useEffect(() => {
    if (open && messages.length === 0) {
      setMessages([{
        role: 'bot',
        text: '¡Hola! 👋 Soy tu asistente de administración.\n\n¿Necesitas ayuda con algo? Puedo guiarte paso a paso.',
      }])
      setTimeout(() => inputRef.current?.focus(), 300)
    }
  }, [open])

  const handleSend = (text) => {
    const msg = text || input.trim()
    if (!msg) return
    setMessages(prev => [...prev, { role: 'user', text: msg }])
    setInput('')
    setTyping(true)
    setTimeout(() => {
      setMessages(prev => [...prev, { role: 'bot', text: findAdminAnswer(msg) }])
      setTyping(false)
    }, 400 + Math.random() * 600)
  }

  return (
    <>
      {!open && (
        <button
          onClick={() => setOpen(true)}
          className="fixed bottom-6 right-6 z-50 flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white pl-3 pr-4 py-2.5 rounded-full shadow-lg hover:shadow-xl transition-all text-sm font-medium"
        >
          <Sparkles size={16} /> ¿Necesitas ayuda?
        </button>
      )}

      {open && (
        <div className="fixed bottom-6 right-6 z-50 w-[360px] h-[500px] bg-white rounded-2xl shadow-2xl border border-gray-200 flex flex-col overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-indigo-600 to-indigo-700 text-white px-4 py-3 flex items-center justify-between flex-shrink-0">
            <div className="flex items-center gap-2">
              <Sparkles size={18} />
              <div>
                <p className="text-sm font-semibold">Asistente Admin</p>
                <p className="text-[10px] text-white/70">Te ayudo a manejar tu tienda</p>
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
                <div className={`max-w-[85%] px-3.5 py-2.5 rounded-2xl text-[13px] leading-relaxed whitespace-pre-wrap ${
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

          {/* Quick replies */}
          {messages.length <= 1 && (
            <div className="px-3 pb-2 flex flex-wrap gap-1.5">
              {[
                '¿Cómo agrego un producto?',
                'Configurar pagos',
                'Crear promoción',
                'Subir imágenes',
                '¿Qué más puedes hacer?',
              ].map(q => (
                <button
                  key={q}
                  onClick={() => handleSend(q)}
                  className="text-[11px] bg-indigo-50 text-indigo-700 px-2.5 py-1 rounded-full hover:bg-indigo-100 transition-colors"
                >
                  {q}
                </button>
              ))}
            </div>
          )}

          {/* Input */}
          <div className="border-t border-gray-100 px-3 py-2.5 flex gap-2 flex-shrink-0">
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSend()}
              placeholder="Pregúntame algo..."
              className="flex-1 px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            />
            <button
              onClick={() => handleSend()}
              disabled={!input.trim()}
              className="w-9 h-9 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 rounded-xl flex items-center justify-center transition-colors flex-shrink-0"
            >
              <Send size={14} className="text-white" />
            </button>
          </div>
        </div>
      )}
    </>
  )
}
