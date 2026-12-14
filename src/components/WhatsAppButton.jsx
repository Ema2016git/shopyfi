import { useState, useEffect } from 'react'
import { MessageCircle } from 'lucide-react'

export default function WhatsAppButton() {
  const [phone, setPhone] = useState('')
  const [show, setShow] = useState(false)

  useEffect(() => {
    const checkPhone = () => {
      try {
        const s = JSON.parse(localStorage.getItem('shopyfi_socials') || '{}')
        if (s.whatsapp) {
          // Keep every digit ("+52 999 123 4567" -> "529991234567"), not just the first group
          setPhone(String(s.whatsapp).replace(/\D/g, ''))
          setShow(true)
        } else {
          setShow(false)
        }
      } catch { setShow(false) }
    }
    checkPhone()
    const interval = setInterval(checkPhone, 3000)
    return () => clearInterval(interval)
  }, [])

  if (!show) return null

  const storeName = localStorage.getItem('shopyfi_store_name') || 'la tienda'
  const url = phone
    ? `https://wa.me/${phone}?text=${encodeURIComponent(`¡Hola! Me interesa un producto de ${storeName} 🧶`)}`
    : '#'

  return (
    <a
      href={url}
      target="_blank"
      rel="noreferrer"
      className="fixed bottom-6 right-6 z-50 w-14 h-14 bg-[#25D366] hover:bg-[#20BA5C] rounded-full flex items-center justify-center shadow-lg hover:shadow-xl transition-all hover:scale-110 group"
      title="Escríbenos por WhatsApp"
    >
      <MessageCircle size={26} className="text-white" fill="white" />
      <span className="absolute right-full mr-3 bg-white text-gray-800 text-xs font-medium px-3 py-1.5 rounded-lg shadow-md opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
        ¿Tienes dudas? 💬
      </span>
    </a>
  )
}
