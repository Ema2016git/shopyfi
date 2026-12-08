import { useState, useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom'
import { CartProvider } from './context/CartContext'

// Platform (shopify.com)
import Navbar from './components/Navbar'
import FooterMain from './components/FooterMain'
import Landing from './pages/Landing'
import Pricing from './pages/Pricing'
import Features from './pages/Features'
import Resources from './pages/Resources'
import Company from './pages/Company'
import Login from './pages/Login'
import StartTrial from './pages/StartTrial'

// Store (the created store)
import StoreNav from './components/StoreNav'
import StoreFooter from './components/StoreFooter'
import CartDrawer from './components/CartDrawer'
import WhatsAppButton from './components/WhatsAppButton'
import BackToTop from './components/BackToTop'
import StoreAssistant from './components/StoreAssistant'
import StoreFront from './pages/StoreFront'
import Catalog from './pages/Catalog'
import ProductPage from './pages/ProductPage'
import PromoPage from './pages/PromoPage'
import Checkout from './pages/Checkout'

// Admin
import AdminPin from './pages/AdminPin'
import Admin from './pages/Admin'

import NotFound from './pages/NotFound'

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => { window.scrollTo(0, 0) }, [pathname])
  return null
}

function PageTitle() {
  const { pathname } = useLocation()
  useEffect(() => {
    const name = localStorage.getItem('shopyfi_store_name') || 'Lanalú'
    const titles = {
      '/tienda': `${name} — Inicio`,
      '/tienda/catalogo': `${name} — Catálogo`,
      '/admin': `${name} — Admin`,
      '/checkout': `${name} — Checkout`,
    }
    if (pathname.startsWith('/tienda/producto/')) {
      document.title = `${name} — Producto`
    } else {
      document.title = titles[pathname] || `${name} — Tejidos con amor`
    }
  }, [pathname])
  return null
}

function AdminGate() {
  const [unlocked, setUnlocked] = useState(
    () => sessionStorage.getItem('admin_unlocked') === 'true'
  )
  const handleUnlock = () => {
    sessionStorage.setItem('admin_unlocked', 'true')
    setUnlocked(true)
  }
  const isUnlocked = unlocked || sessionStorage.getItem('admin_unlocked') === 'true'
  if (!isUnlocked) return <AdminPin onUnlock={handleUnlock} />
  return <Admin />
}

export default function App() {
  return (
    <CartProvider>
      <Router>
        <ScrollToTop />
        <PageTitle />
        <Routes>
          {/* Admin */}
          <Route path="/admin" element={<AdminGate />} />

          {/* Checkout (sin nav/footer) */}
          <Route path="/checkout" element={<Checkout />} />

          {/* Store (tienda creada) */}
          <Route path="/tienda/*" element={
            <div className="min-h-screen bg-white">
              <StoreNav />
              <CartDrawer />
              <Routes>
                <Route path="/" element={<StoreFront />} />
                <Route path="/catalogo" element={<Catalog />} />
                <Route path="/producto/:id" element={<ProductPage />} />
                <Route path="/promo/:id" element={<PromoPage />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
              <StoreFooter />
              <WhatsAppButton />
              <BackToTop />
              <StoreAssistant />
            </div>
          } />

          {/* Platform (shopyfi.com) */}
          <Route path="*" element={
            <div className="min-h-screen bg-white">
              <Navbar />
              <Routes>
                <Route path="/" element={<Landing />} />
                <Route path="/precios" element={<Pricing />} />
                <Route path="/funciones" element={<Features />} />
                <Route path="/recursos" element={<Resources />} />
                <Route path="/empresa" element={<Company />} />
                <Route path="/login" element={<Login />} />
                <Route path="/iniciar" element={<StartTrial />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
              <FooterMain />
            </div>
          } />
        </Routes>
      </Router>
    </CartProvider>
  )
}
