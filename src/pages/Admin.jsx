import { useState, useEffect, useCallback, useRef } from 'react'
import { useSearchParams, Link, useNavigate } from 'react-router-dom'
import { syncToCloud, pullFromCloud, getSyncError, getStoreUrl, changeStorePin, wasStoreMoved } from '../lib/sync'
import { loadOrdersFromCloud, updateOrderInCloud, deleteOrderFromCloud, trackingUrl } from '../lib/orders'
import { sendStoreEmail, lowStockLimit, emailReady } from '../lib/email'
import { loadSubscribers, deleteSubscriber } from '../lib/subscribers'
import { getShippingRates, getDeliveryOptions } from '../lib/shipping'
import { logActivity, loadActivity, actorName } from '../lib/activity'
import { getStaff, inviteStaff, removeStaff, isOwnerSession, getSessionStaff, clearSessionRole, sessionSections, updateStaffRole, STAFF_ROLES, roleOf } from '../lib/staff'
import {
  Home, Package, ShoppingCart, Users, BarChart3, Megaphone,
  Settings, ChevronRight, ChevronDown, Plus, ArrowUpRight, TrendingUp,
  Eye, DollarSign, Store, Search, Bell, Menu, X, Tag, FileText,
  CreditCard, Globe, Paintbrush, CircleDot, ChevronUp, ExternalLink, LogOut,
  Upload, ArrowLeft, Trash2, Edit2, Check, Image, Download, MousePointer2,
  MapPin, Building2
} from 'lucide-react'
import StoreBuilder from '../components/StoreBuilder'
import ImageUploader from '../components/ImageUploader'
import AdminAssistant from '../components/AdminAssistant'
import AdminAIManager from '../components/AdminAIManager'
import StoreQR from '../components/StoreQR'
import { uploadFile } from '../lib/upload'
import {
  getBranches, saveBranches, getActiveBranchId, setActiveBranchId,
  getActiveBranch, createBranch, updateBranch, deleteBranch,
  migrateToFirstBranch, branchKey, branchGet, branchSet, BRANCH_KEYS,
} from '../lib/branches'

const NAV_ITEMS = [
  { icon: Home, label: 'Inicio', id: 'home' },
  { icon: ShoppingCart, label: 'Pedidos', id: 'orders' },
  { icon: Package, label: 'Productos', id: 'products' },
  { icon: Users, label: 'Clientes', id: 'customers' },
  { icon: FileText, label: 'Contenido', id: 'content' },
  { icon: CreditCard, label: 'Finanzas', id: 'finances' },
  { icon: BarChart3, label: 'Analíticas', id: 'analytics' },
  { icon: Megaphone, label: 'Marketing', id: 'marketing' },
  { icon: Tag, label: 'Descuentos', id: 'discounts' },
]

const SALES_CHANNELS = [
  { icon: Globe, label: 'Tienda online', id: 'online-store' },
  { icon: MousePointer2, label: 'Editor Visual', id: 'builder', badge: 'PRIME' },
]

export default function Admin() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const [adminReady, setAdminReady] = useState(false)

  const [storeName, setStoreName] = useState(
    searchParams.get('store') || localStorage.getItem('shopyfi_store_name') || 'Mi tienda'
  )
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [activeNav, setActiveNav] = useState(() => {
    const allowed = sessionSections()
    return !allowed || allowed.includes('home') ? 'home' : allowed[0]
  })
  const [channelsOpen, setChannelsOpen] = useState(true)
  const [setupOpen, setSetupOpen] = useState(true)

  // ── Branches (Sucursales) ──
  const [branches, setBranches] = useState(() => {
    const existing = getBranches()
    if (existing.length > 0) return existing
    return migrateToFirstBranch(storeName || 'Principal')
  })
  const [activeBranchId, _setActiveBranchId] = useState(() => getActiveBranchId())
  const [showBranchMenu, setShowBranchMenu] = useState(false)
  const [showNewBranch, setShowNewBranch] = useState(false)
  const [newBranchForm, setNewBranchForm] = useState({ name: '', location: '' })
  const [editingBranch, setEditingBranch] = useState(null)

  const switchBranch = (id) => {
    setActiveBranchId(id)
    _setActiveBranchId(id)
    setShowBranchMenu(false)
    // Reload branch-specific state
    setAdminProducts(branchGetFor(id, 'admin_products', []))
    setSetupDone(branchGetFor(id, 'setup_done', []))
    setTheme(branchGetFor(id, 'theme', null) || defaultTheme)
    setShippingRates(getShippingRates(id))
    setDeliveryOptions(getDeliveryOptions(id))
    setDiscounts(branchGetFor(id, 'discounts', []))
    setCampaigns(branchGetFor(id, 'campaigns', []))
    setSubscribers(mergeCloudSubscribers(id) || branchGetFor(id, 'subscribers', []))
    setDownloads(branchGetFor(id, 'downloads', []))
    setPaymentMethods(branchGetFor(id, 'payments', null) || defaultPayments)
    setTestimonials(branchGetFor(id, 'testimonials', []))
    setAdminOrders(reserveStockForOrders(adminOrders))
    // The active branch is what visitors see: publish the change
    cloudSync()
  }

  function branchGetFor(bId, baseName, fallback) {
    try {
      const raw = localStorage.getItem(`shopyfi_b_${bId}_${baseName}`)
      return raw ? JSON.parse(raw) : fallback
    } catch { return fallback }
  }

  const handleCreateBranch = () => {
    if (!newBranchForm.name.trim()) return
    const b = createBranch(newBranchForm.name.trim(), newBranchForm.location.trim())
    setBranches(getBranches())
    setNewBranchForm({ name: '', location: '' })
    setShowNewBranch(false)
    logAct(`Creó la sucursal ${b.name}`)
    switchBranch(b.id)
  }

  const handleUpdateBranch = () => {
    if (!editingBranch) return
    updateBranch(editingBranch.id, { name: editingBranch.name, location: editingBranch.location })
    setBranches(getBranches())
    setEditingBranch(null)
    cloudSync()
  }

  const handleDeleteBranch = (id) => {
    if (branches.length <= 1) return
    if (!confirm('¿Eliminar esta sucursal y todos sus datos?')) return
    logAct(`Eliminó la sucursal ${branches.find(b => b.id === id)?.name || ''}`.trim())
    deleteBranch(id)
    setBranches(getBranches())
    const newActive = getActiveBranchId()
    _setActiveBranchId(newActive)
    switchBranch(newActive)
  }

  const activeBranch = branches.find(b => b.id === activeBranchId) || branches[0]

  const [setupDone, setSetupDone] = useState(() => branchGet('setup_done', []))

  // Products state
  const [adminProducts, setAdminProducts] = useState(() => branchGet('admin_products', []))
  const [showProductForm, setShowProductForm] = useState(false)
  const [productForm, setProductForm] = useState({ name: '', price: '', stock: '', description: '', category: 'Ropa', image: '', customizable: false, customLabel: '' })
  const [productSaved, setProductSaved] = useState(false)
  const [editingProductId, setEditingProductId] = useState(null)

  // Settings state
  const [settingsView, setSettingsView] = useState(null)
  const [editName, setEditName] = useState(storeName)
  const [nameSaved, setNameSaved] = useState(false)
  const [socials, setSocials] = useState(() => {
    try { return JSON.parse(localStorage.getItem('shopyfi_socials') || '{}') } catch { return {} }
  })

  // Theme state
  const [themeCustomizing, setThemeCustomizing] = useState(false)
  const defaultTheme = {
    primaryColor: '#008060',
    heroTitle: 'Estilo que habla por ti',
    heroSubtitle: 'Descubre las últimas tendencias en ropa y accesorios.',
    heroLabel: 'Nueva colección',
    heroImage: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1600&h=900&fit=crop',
    buttonStyle: 'rounded',
    bannerTitle: 'Hasta 30% de descuento',
    bannerSubtitle: 'En productos seleccionados. Por tiempo limitado.',
    bannerImage: 'https://images.unsplash.com/photo-1483985988355-763728e1935b?w=1200&h=500&fit=crop',
  }
  const [theme, setTheme] = useState(() => branchGet('theme', null) || defaultTheme)
  const [themeSaved, setThemeSaved] = useState(false)

  // Shipping state
  // Same source as the checkout (lib/shipping), so both always agree
  const [shippingRates, setShippingRates] = useState(() => getShippingRates(getActiveBranchId()))
  const [showShippingForm, setShowShippingForm] = useState(false)
  const [shippingForm, setShippingForm] = useState({ name: '', time: '', price: '' })
  const [shippingSaved, setShippingSaved] = useState(false)
  const [deliveryOptions, setDeliveryOptions] = useState(() => getDeliveryOptions(getActiveBranchId()))

  // Notifications state
  const [notifications, setNotifications] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('shopyfi_notifications') || 'null') || {
        orderConfirm: true, orderShipped: true, orderDelivered: true, abandoned: false, accountCreated: true,
        adminNewOrder: true, adminLowStock: false,
      }
    } catch {
      return { orderConfirm: true, orderShipped: true, orderDelivered: true, abandoned: false, accountCreated: true, adminNewOrder: true, adminLowStock: false }
    }
  })

  // Discounts state
  const [discounts, setDiscounts] = useState(() => branchGet('discounts', []))
  const [showDiscountForm, setShowDiscountForm] = useState(false)
  const [discountForm, setDiscountForm] = useState({ code: '', type: 'percent', value: '', minPurchase: '' })

  // Marketing campaigns
  const [campaigns, setCampaigns] = useState(() => branchGet('campaigns', []))
  const [showCampaignForm, setShowCampaignForm] = useState(false)
  const [campaignForm, setCampaignForm] = useState({ name: '', type: 'social', description: '', status: 'active', image: '', images: [], pdfs: [], link: '', linkLabel: '' })
  const [marketingTab, setMarketingTab] = useState('promos')
  const [subscribers, setSubscribers] = useState(() => branchGet('subscribers', []))
  const [emailjsKeys, setEmailjsKeys] = useState(() => {
    try { return JSON.parse(localStorage.getItem('shopyfi_emailjs') || '{}') } catch { return {} }
  })
  const [emailjsConfigured, setEmailjsConfigured] = useState(() => {
    try { const k = JSON.parse(localStorage.getItem('shopyfi_emailjs') || '{}'); return !!(k.publicKey && k.serviceId && k.templateId) } catch { return false }
  })
  const [emailDraft, setEmailDraft] = useState({ subject: '', message: '', image: '', images: [] })
  const [sendingEmails, setSendingEmails] = useState(false)
  const [emailsSent, setEmailsSent] = useState(false)
  // Downloads / PDFs
  const [downloads, setDownloads] = useState(() => branchGet('downloads', []))
  const [uploadingPdf, setUploadingPdf] = useState(false)
  const [dragOverPdf, setDragOverPdf] = useState(false)

  // Testimonials
  const [testimonials, setTestimonials] = useState(() => branchGet('testimonials', [
    { id: 1, name: 'María', text: 'Excelente calidad', stars: 5 },
    { id: 2, name: 'Carlos', text: 'Me encantó', stars: 5 },
  ]))
  const [showTestimonialForm, setShowTestimonialForm] = useState(false)
  const [testimonialForm, setTestimonialForm] = useState({ name: '', text: '', stars: 5 })

  // Orders
  const [adminOrders, setAdminOrders] = useState(() => {
    try { return JSON.parse(localStorage.getItem('shopyfi_orders') || '[]') } catch { return [] }
  })

  // Payment methods
  const defaultPayments = [
    { id: 'paypal', name: 'PayPal', icon: '💳', desc: 'Acepta pagos con PayPal', active: false, config: { email: '' } },
    { id: 'stripe', name: 'Tarjeta de crédito/débito', icon: '💎', desc: 'Visa, Mastercard, AMEX (Stripe)', active: false, config: { publishableKey: '' } },
    { id: 'mercadopago', name: 'Mercado Pago', icon: '🤝', desc: 'Popular en México — tarjeta, OXXO, SPEI', active: false, config: { publicKey: '' } },
    { id: 'transfer', name: 'Transferencia / SPEI', icon: '🏦', desc: 'El cliente transfiere a tu cuenta', active: false, config: { bank: '', clabe: '', holder: '' } },
    { id: 'cash', name: 'Pago en efectivo al recibir', icon: '💵', desc: 'El cliente paga al recibir su pedido', active: false, config: {} },
  ]
  const [paymentMethods, setPaymentMethods] = useState(() => branchGet('payments', null) || defaultPayments)
  const [editingPayment, setEditingPayment] = useState(null)
  const [paymentsSaved, setPaymentsSaved] = useState(false)

  // Email counter (200/month free plan)
  const [emailCount, setEmailCount] = useState(() => {
    try {
      const ec = JSON.parse(localStorage.getItem('shopyfi_email_count') || '{}')
      const thisMonth = new Date().toISOString().slice(0, 7)
      return ec.month === thisMonth ? ec.count : 0
    } catch { return 0 }
  })
  const [qrCopied, setQrCopied] = useState(false)

  // Shown as a red banner: otherwise a failed sync goes unnoticed and
  // each device ends up showing different products
  const [syncError, setSyncError] = useState('')
  const cloudSync = useCallback(() => {
    syncToCloud().catch(() => {}).finally(() => setSyncError(getSyncError()))
  }, [])

  // ── Stock ──
  // Add (sign = 1) or remove (sign = -1) the units of an order from the inventory.
  // Products without a stock number are unlimited and stay untouched.
  const adjustStock = (products, items, sign) => products.map(p => {
    const qty = (items || [])
      .filter(it => it.id ? String(it.id) === String(p.id) : it.name === p.name)
      .reduce((s, it) => s + (Number(it.qty) || 1), 0)
    if (!qty || p.stock === null || p.stock === undefined) return p
    return { ...p, stock: Math.max(0, Number(p.stock) + sign * qty) }
  })
  // branchId = the branch the order was placed in. When it is not the branch on
  // screen, its inventory is changed directly in storage.
  const applyStock = (items, sign, branchId) => {
    if (branchId && branchId !== getActiveBranchId() && getBranches().some(b => b.id === branchId)) {
      const key = `shopyfi_b_${branchId}_admin_products`
      try {
        const list = JSON.parse(localStorage.getItem(key) || '[]')
        localStorage.setItem(key, JSON.stringify(adjustStock(list, items, sign)))
        cloudSync()
      } catch {}
      return
    }
    setAdminProducts(prev => adjustStock(prev, items, sign))
  }

  // New orders arrive flagged "stockPending". The first time the panel sees one
  // it marks the order in the cloud and, only once that worked, discounts the
  // stock — so it is never counted twice and never marked without discounting.
  const stockInFlight = useRef(new Set())  // orders being marked right now
  const stockDone = useRef(new Map())      // order id -> was the stock discounted
  const withStockDone = (orders) => orders.map(o =>
    o.stockPending && stockDone.current.has(o.id)
      ? { ...o, stockPending: false, stockApplied: stockDone.current.get(o.id) }
      : o
  )
  const reserveStockForOrders = (orders) => {
    if (getSyncError()) return withStockDone(orders) // products can't be published right now
    const bid = getActiveBranchId()
    orders
      .filter(o => o.stockPending && (!o.branchId || o.branchId === bid) && !stockInFlight.current.has(o.id) && !stockDone.current.has(o.id))
      .forEach(o => {
        stockInFlight.current.add(o.id)
        const applied = o.status !== 'cancelled'
        updateOrderInCloud(o, { stockPending: false, stockApplied: applied }).then(ok => {
          stockInFlight.current.delete(o.id)
          if (!ok) return // still pending: the next refresh tries again
          stockDone.current.set(o.id, applied)
          if (applied) applyStock(o.items, -1, o.branchId)
          setAdminOrders(prev => withStockDone(prev))
        })
      })
    return withStockDone(orders)
  }

  // Newsletter subscribers that visitors saved in the cloud, merged into the
  // list of the branch they subscribed in.
  const cloudSubs = useRef([])
  const mergeCloudSubscribers = (bid) => {
    const known = getBranches().map(b => b.id)
    const mine = cloudSubs.current
      .filter(s => !s.branchId || s.branchId === bid || !known.includes(s.branchId))
      .map(s => s.email)
    if (mine.length === 0) return null
    const merged = [...new Set([...branchGetFor(bid, 'subscribers', []), ...mine].map(e => String(e).trim().toLowerCase()))]
    localStorage.setItem(bid ? `shopyfi_b_${bid}_subscribers` : 'shopyfi_subscribers', JSON.stringify(merged))
    return merged
  }

  // ── Actividad: qué se hizo en el panel y quién lo hizo ──
  const [activity, setActivity] = useState([])
  const [activityLoading, setActivityLoading] = useState(false)
  const logAct = (text) => {
    const entry = logActivity(text)
    setActivity(prev => [entry, ...prev])
  }
  const refreshActivity = () => {
    setActivityLoading(true)
    loadActivity().then(list => { setActivity(list); setActivityLoading(false) })
  }

  // ── Cambiar el PIN del propietario ──
  const [showPinForm, setShowPinForm] = useState(false)
  const [newPin, setNewPin] = useState('')
  const [pinChanging, setPinChanging] = useState(false)
  const [pinMessage, setPinMessage] = useState(null) // { ok, text }
  const handleChangePin = async () => {
    if (pinChanging || newPin.length !== 4) return
    if (!confirm(`¿Cambiar el PIN de la tienda a ${newPin}? El PIN anterior dejará de funcionar en todos los dispositivos.`)) return
    setPinChanging(true)
    const problem = await changeStorePin(newPin)
    setPinChanging(false)
    setSyncError(getSyncError())
    if (problem) { setPinMessage({ ok: false, text: problem }); return }
    setPinMessage({ ok: true, text: `Listo. Tu PIN nuevo es ${newPin}. Anótalo: el anterior ya no funciona.` })
    setNewPin('')
    setShowPinForm(false)
    logAct('Cambió el PIN de la tienda')
  }

  // ── Personal (staff) ──
  const isOwner = isOwnerSession()
  // Sections this person may open (their role). null = all
  const allowedSections = sessionSections()
  const canSee = (id) => !allowedSections || allowedSections.includes(id)
  useEffect(() => {
    if (!canSee(activeNav)) setActiveNav(allowedSections[0])
  }, [activeNav])
  const [inviteRole, setInviteRole] = useState('full')
  const handleStaffRole = (member, role) => {
    updateStaffRole(member.id, role)
    setStaff(getStaff())
    logAct(`Cambió el acceso de ${member.name} a "${STAFF_ROLES[role].label}"`)
    cloudSync()
  }
  const [staff, setStaff] = useState(() => getStaff())
  const [showInviteForm, setShowInviteForm] = useState(false)
  const [inviteName, setInviteName] = useState('')
  const [inviting, setInviting] = useState(false)
  const [newStaffId, setNewStaffId] = useState(null) // just invited: show how to share the PIN
  const [shownPins, setShownPins] = useState([])
  const [copiedStaffId, setCopiedStaffId] = useState(null)

  const staffMessage = (m) =>
    `Hola ${m.name}, te invité a administrar ${storeName}. Entra a ${window.location.origin}/admin y escribe tu PIN: ${m.pin}`

  const handleInviteStaff = async () => {
    const name = inviteName.trim()
    if (!name || inviting) return
    setInviting(true)
    const member = await inviteStaff(name, inviteRole)
    setInviting(false)
    if (!member) {
      alert('No se pudo crear la invitación. Revisa tu conexión e inténtalo de nuevo.')
      return
    }
    setStaff(getStaff())
    logAct(`Invitó a ${member.name} como personal (${STAFF_ROLES[roleOf(member)].label})`)
    setInviteRole('full')
    setNewStaffId(member.id)
    setShownPins(prev => [...prev, member.id])
    setInviteName('')
    setShowInviteForm(false)
    cloudSync()
  }

  const handleRemoveStaff = async (member) => {
    if (!confirm(`¿Quitar el acceso de ${member.name}? Su PIN dejará de funcionar.`)) return
    const ok = await removeStaff(member.id)
    if (!ok) {
      alert('No se pudo quitar el acceso. Revisa tu conexión e inténtalo de nuevo.')
      return
    }
    setStaff(getStaff())
    logAct(`Quitó el acceso de ${member.name}`)
    cloudSync()
  }

  const copyStaffInvite = (member) => {
    navigator.clipboard?.writeText(staffMessage(member)).catch(() => {})
    setCopiedStaffId(member.id)
    setTimeout(() => setCopiedStaffId(null), 2000)
  }

  // On mount: pull latest data from cloud, then reload all states
  useEffect(() => {
    pullFromCloud().then(pulled => {
      // The owner changed the PIN on another device: this one must sign in again
      if (wasStoreMoved()) {
        sessionStorage.removeItem('admin_unlocked')
        clearSessionRole()
        localStorage.removeItem('shopyfi_admin_pin')
        alert('El PIN de esta tienda cambió. Vuelve a entrar con tu PIN.')
        window.location.href = '/admin'
        return
      }
      // Someone from the staff whose access the owner removed: close the panel
      if (pulled && !isOwnerSession() && !getSessionStaff()) {
        sessionStorage.removeItem('admin_unlocked')
        clearSessionRole()
        alert('Tu acceso a esta tienda fue retirado.')
        window.location.href = '/'
        return
      }
      if (pulled) {
        setStaff(getStaff())
        setStoreName(localStorage.getItem('shopyfi_store_name') || 'Mi tienda')
        // Reload branch-specific data
        const bid = getActiveBranchId()
        const bg = (name, fb) => { try { const r = localStorage.getItem(`shopyfi_b_${bid}_${name}`); return r ? JSON.parse(r) : fb } catch { return fb } }
        setAdminProducts(bg('admin_products', []))
        setSetupDone(bg('setup_done', []))
        setTheme(bg('theme', null) || defaultTheme)
        setShippingRates(getShippingRates(bid))
        setDeliveryOptions(getDeliveryOptions(bid))
        setDiscounts(bg('discounts', []))
        setCampaigns(bg('campaigns', []))
        setSubscribers(bg('subscribers', []))
        setDownloads(bg('downloads', []))
        setPaymentMethods(bg('payments', null) || defaultPayments)
        setTestimonials(prev => bg('testimonials', prev))
        setBranches(getBranches())
        _setActiveBranchId(bid)
        try { setSocials(JSON.parse(localStorage.getItem('shopyfi_socials') || '{}')) } catch {}
      }
      // Load orders from cloud
      loadOrdersFromCloud().then(orders => {
        noteOrdersRef.current(orders)
        setAdminOrders(reserveStockForOrders(orders))
      })
      // Newsletter subscribers are saved by visitors in the cloud: bring them in
      loadSubscribers().then(list => {
        cloudSubs.current = list
        const merged = mergeCloudSubscribers(getActiveBranchId())
        if (merged) setSubscribers(merged)
      })
      setSyncError(getSyncError())
      setAdminReady(true)
      // One "entró al panel" per session
      if (!sessionStorage.getItem('admin_login_logged')) {
        sessionStorage.setItem('admin_login_logged', '1')
        logAct('Entró al panel')
      }
    })
  }, [])

  useEffect(() => {
    if (settingsView === 'users') refreshActivity()
  }, [settingsView])

  // ── Pedidos nuevos: se revisa la nube cada minuto y se avisa en pantalla ──
  const reserveRef = useRef(null)
  reserveRef.current = reserveStockForOrders
  const knownOrders = useRef(null) // ids already seen (null = nothing loaded yet)
  const [newOrderNotice, setNewOrderNotice] = useState(null) // { count, name, total }
  const noteOrders = (orders) => {
    if (knownOrders.current) {
      const fresh = orders.filter(o => !knownOrders.current.has(o.id))
      if (fresh.length > 0) {
        setNewOrderNotice(prev => ({
          count: (prev?.count || 0) + fresh.length,
          name: fresh[0].customer?.name || 'Cliente',
          total: Number(fresh[0].total) || 0,
        }))
      }
    }
    knownOrders.current = new Set([...(knownOrders.current || []), ...orders.map(o => o.id)])
  }
  const noteOrdersRef = useRef(noteOrders)
  noteOrdersRef.current = noteOrders
  useEffect(() => {
    if (!adminReady) return
    const timer = setInterval(() => {
      loadOrdersFromCloud().then(orders => {
        noteOrdersRef.current(orders)
        setAdminOrders(reserveRef.current(orders))
      })
    }, 60000)
    return () => clearInterval(timer)
  }, [adminReady])
  useEffect(() => {
    document.title = newOrderNotice
      ? `(${newOrderNotice.count}) Pedido nuevo — ${storeName}`
      : `${storeName} — Admin`
  }, [newOrderNotice, storeName])

  useEffect(() => {
    branchSet('setup_done', setupDone)
    cloudSync()
  }, [setupDone, cloudSync])

  useEffect(() => {
    branchSet('admin_products', adminProducts)
    // Also keep the legacy key for backward compat with StoreFront
    localStorage.setItem('shopyfi_admin_products', JSON.stringify(adminProducts))
    cloudSync()
  }, [adminProducts])

  const handleLogout = () => {
    sessionStorage.removeItem('admin_unlocked')
    clearSessionRole()
    sessionStorage.removeItem('admin_login_logged')
    navigate('/')
  }

  const handleExportData = () => {
    const data = {}
    const keys = ['shopyfi_store_name', 'shopyfi_admin_pin', 'shopyfi_admin_products', 'shopyfi_theme', 'shopyfi_setup_done', 'shopyfi_shipping', 'shopyfi_delivery', 'shopyfi_notifications', 'shopyfi_discounts', 'shopyfi_campaigns', 'shopyfi_security_q', 'shopyfi_security_a', 'shopyfi_branches', 'shopyfi_active_branch', 'shopyfi_sections', 'shopyfi_payments', 'shopyfi_socials', 'shopyfi_testimonials', 'shopyfi_subscribers', 'shopyfi_emailjs', 'shopyfi_orders']
    keys.forEach(k => { const v = localStorage.getItem(k); if (v) data[k] = v })
    // Include branch-specific data
    branches.forEach(b => {
      BRANCH_KEYS.forEach(baseName => {
        const key = `shopyfi_b_${b.id}_${baseName}`
        const v = localStorage.getItem(key)
        if (v) data[key] = v
      })
    })
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `shopyfi-backup-${new Date().toISOString().slice(0,10)}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  const handleImportData = () => {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = '.json'
    input.onchange = (e) => {
      const file = e.target.files[0]
      if (!file) return
      const reader = new FileReader()
      reader.onload = (ev) => {
        try {
          const data = JSON.parse(ev.target.result)
          Object.entries(data).forEach(([k, v]) => localStorage.setItem(k, v))
          window.location.reload()
        } catch { alert('Archivo inválido') }
      }
      reader.readAsText(file)
    }
    input.click()
  }

  const markDone = (id) => {
    if (!setupDone.includes(id)) setSetupDone(prev => [...prev, id])
  }

  const setupSteps = [
    { id: 'product', title: 'Agrega tu primer producto', desc: 'Escribe una descripción, agrega fotos y establece el precio de lo que vendes.', action: 'Agregar producto', nav: 'products' },
    { id: 'theme', title: 'Personaliza tu tema', desc: 'Elige un tema y personaliza los colores, la tipografía y más.', action: 'Personalizar', nav: 'online-store' },
    { id: 'domain', title: 'Agrega un nombre de dominio personalizado', desc: `Tu dominio actual es ${window.location.host}, pero puedes agregar uno personalizado.`, action: 'Configurar', nav: 'settings' },
    { id: 'payments', title: 'Configura un proveedor de pago', desc: 'Elige cómo aceptar pagos en tu tienda.', action: 'Configurar', nav: 'settings' },
    { id: 'name', title: 'Nombra tu tienda', desc: 'Tu tienda necesita un nombre para aparecer en los motores de búsqueda y redes sociales.', action: 'Configurar', nav: 'settings' },
  ]

  const toggleSetupStep = (id) => {
    setSetupDone(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id])
  }

  const handleSaveProduct = () => {
    if (!productForm.name || !productForm.price) return
    if (editingProductId) {
      // Update existing product
      setAdminProducts(prev => prev.map(p => p.id === editingProductId ? {
        ...p,
        name: productForm.name,
        price: Number(productForm.price),
        stock: productForm.stock !== '' ? Number(productForm.stock) : null,
        description: productForm.description,
        category: productForm.category,
        image: productForm.image || p.image,
        customizable: productForm.customizable,
        customLabel: productForm.customLabel || 'Escribe tu personalización',
      } : p))
      logAct(`Editó el producto ${productForm.name}`)
      setEditingProductId(null)
    } else {
      // Create new product
      const newProduct = {
        id: Date.now() + Math.random().toString(36).slice(2, 6),
        name: productForm.name,
        price: Number(productForm.price),
        stock: productForm.stock !== '' ? Number(productForm.stock) : null,
        description: productForm.description,
        category: productForm.category,
        image: productForm.image || `https://images.unsplash.com/photo-1582131503261-fca1d1c0589f?w=400&h=400&fit=crop`,
        customizable: productForm.customizable,
        customLabel: productForm.customLabel || 'Escribe tu personalización',
        createdAt: new Date().toISOString(),
      }
      setAdminProducts(prev => [...prev, newProduct])
      logAct(`Agregó el producto ${newProduct.name}`)
    }
    setProductForm({ name: '', price: '', stock: '', description: '', category: 'Ropa', image: '', customizable: false, customLabel: '' })
    setShowProductForm(false)
    setProductSaved(true)
    markDone('product')
    setTimeout(() => setProductSaved(false), 2000)
  }

  const handleEditProduct = (p) => {
    setEditingProductId(p.id)
    setProductForm({
      name: p.name,
      price: p.price,
      stock: p.stock !== null && p.stock !== undefined ? String(p.stock) : '',
      description: p.description || '',
      category: p.category || 'Ropa',
      image: p.image || '',
      customizable: p.customizable || false,
      customLabel: p.customLabel || '',
    })
    setShowProductForm(true)
  }

  const handleDeleteProduct = (id) => {
    const gone = adminProducts.find(p => p.id === id)
    if (gone) logAct(`Eliminó el producto ${gone.name}`)
    setAdminProducts(prev => prev.filter(p => p.id !== id))
  }

  const handleSaveName = () => {
    localStorage.setItem('shopyfi_store_name', editName)
    setStoreName(editName)
    setNameSaved(true)
    markDone('name')
    logAct(`Cambió el nombre de la tienda a ${editName}`)
    cloudSync()
    setTimeout(() => setNameSaved(false), 2000)
  }

  const handleSaveTheme = () => {
    branchSet('theme', theme)
    localStorage.setItem('shopyfi_theme', JSON.stringify(theme))
    setThemeSaved(true)
    markDone('theme')
    logAct('Cambió el diseño de la tienda')
    cloudSync()
    setTimeout(() => setThemeSaved(false), 2000)
  }

  const handleAddShippingRate = () => {
    if (!shippingForm.name) return
    const newRate = { id: Date.now(), name: shippingForm.name, time: shippingForm.time || 'Sin especificar', price: Math.max(0, Number(shippingForm.price) || 0), minPurchase: Math.max(0, Number(shippingForm.minPurchase) || 0) }
    const updated = [...shippingRates, newRate]
    setShippingRates(updated)
    branchSet('shipping', updated)
    localStorage.setItem('shopyfi_shipping', JSON.stringify(updated))
    logAct(`Agregó la tarifa de envío ${newRate.name}`)
    cloudSync()
    setShippingForm({ name: '', time: '', price: '' })
    setShowShippingForm(false)
    setShippingSaved(true)
    setTimeout(() => setShippingSaved(false), 2000)
  }

  const handleDeleteShippingRate = (id) => {
    const updated = shippingRates.filter(r => r.id !== id)
    logAct(`Eliminó la tarifa de envío ${shippingRates.find(r => r.id === id)?.name || ''}`.trim())
    setShippingRates(updated)
    branchSet('shipping', updated)
    localStorage.setItem('shopyfi_shipping', JSON.stringify(updated))
    cloudSync()
  }

  const handleToggleDelivery = (key) => {
    const updated = { ...deliveryOptions, [key]: !deliveryOptions[key] }
    setDeliveryOptions(updated)
    branchSet('delivery', updated)
    logAct(`${updated[key] ? 'Activó' : 'Desactivó'} ${key === 'pickup' ? 'recoger en tienda' : 'entrega local'}`)
    cloudSync()
  }

  // Tell the customer by email when the order is shipped or delivered
  const notifyCustomer = (order, status) => {
    const kind = { shipped: 'orderShipped', completed: 'orderDelivered' }[status]
    const to = order.customer?.email
    if (!kind || !to || notifications[kind] === false || !emailReady()) return
    const name = order.customer?.name || ''
    const shipped = status === 'shipped'
    sendStoreEmail({
      to,
      name,
      subject: shipped ? `🚚 Tu pedido va en camino — ${storeName}` : `📦 Pedido entregado — ${storeName}`,
      message: shipped
        ? `¡Hola ${name}!\n\nTu pedido #${order.id} ya fue enviado.${order.shipping?.name ? `\n\n🚚 ${order.shipping.name}` : ''}\n\n🔎 Sigue tu pedido aquí:\n${trackingUrl(order.id)}\n\n¡Gracias por tu compra!\n${storeName}`
        : `¡Hola ${name}!\n\nTu pedido #${order.id} fue entregado. Esperamos que lo disfrutes.\n\nSi algo no llegó como esperabas, responde a este correo y lo resolvemos.\n\n¡Gracias por tu compra!\n${storeName}`,
    }).then(sent => {
      logAct(sent
        ? `Se envió al cliente el aviso de pedido ${shipped ? 'enviado' : 'entregado'} (${order.id})`
        : `No se pudo enviar al cliente el aviso de pedido ${shipped ? 'enviado' : 'entregado'} (${order.id})`)
    })
  }

  // Products with few units left
  const lowStockAt = lowStockLimit(notifications)
  const lowStockProducts = adminProducts.filter(p => p.stock !== null && p.stock !== undefined && Number(p.stock) <= lowStockAt)

  const handleToggleNotification = (key) => {
    const updated = { ...notifications, [key]: !notifications[key] }
    setNotifications(updated)
    localStorage.setItem('shopyfi_notifications', JSON.stringify(updated))
    logAct(`${updated[key] ? 'Activó' : 'Desactivó'} una notificación`)
    cloudSync()
  }

  const handleSaveDiscount = () => {
    if (!discountForm.code || !discountForm.value) return
    const newDiscount = { id: Date.now(), code: discountForm.code.trim().toUpperCase(), type: discountForm.type, value: Number(discountForm.value), minPurchase: Number(discountForm.minPurchase) || 0, active: true, createdAt: new Date().toISOString() }
    const updated = [...discounts, newDiscount]
    logAct(`Creó el cupón ${newDiscount.code}`)
    setDiscounts(updated)
    branchSet('discounts', updated)
    cloudSync()
    setDiscountForm({ code: '', type: 'percent', value: '', minPurchase: '' })
    setShowDiscountForm(false)
  }

  const handleDeleteDiscount = (id) => {
    const updated = discounts.filter(d => d.id !== id)
    logAct(`Eliminó el cupón ${discounts.find(d => d.id === id)?.code || ''}`.trim())
    setDiscounts(updated)
    branchSet('discounts', updated)
    cloudSync()
  }

  const handleToggleDiscount = (id) => {
    const updated = discounts.map(d => d.id === id ? { ...d, active: !d.active } : d)
    const toggled = updated.find(d => d.id === id)
    if (toggled) logAct(`${toggled.active ? 'Activó' : 'Desactivó'} el cupón ${toggled.code}`)
    setDiscounts(updated)
    branchSet('discounts', updated)
    cloudSync()
  }

  const handleSaveCampaign = () => {
    if (!campaignForm.name) return
    const newCampaign = { id: Date.now(), name: campaignForm.name, type: campaignForm.type, description: campaignForm.description, image: campaignForm.image, images: campaignForm.images || [], pdfs: campaignForm.pdfs || [], link: campaignForm.link || '', linkLabel: campaignForm.linkLabel || '', status: campaignForm.status, createdAt: new Date().toISOString() }
    const updated = [...campaigns, newCampaign]
    logAct(`Creó la promoción ${newCampaign.name}`)
    setCampaigns(updated)
    branchSet('campaigns', updated)
    localStorage.setItem('shopyfi_campaigns', JSON.stringify(updated))
    setCampaignForm({ name: '', type: 'social', description: '', status: 'active', image: '', images: [], pdfs: [], link: '', linkLabel: '' })
    setShowCampaignForm(false)
    cloudSync()
    alert('✅ Promoción creada')
  }

  const handleDeleteCampaign = (id) => {
    const updated = campaigns.filter(c => c.id !== id)
    logAct(`Eliminó la promoción ${campaigns.find(c => c.id === id)?.name || ''}`.trim())
    setCampaigns(updated)
    branchSet('campaigns', updated)
    localStorage.setItem('shopyfi_campaigns', JSON.stringify(updated))
    cloudSync()
  }

  const handleUploadPdf = async (file) => {
    if (!file || !file.name.toLowerCase().endsWith('.pdf')) {
      alert('Solo se aceptan archivos PDF')
      return
    }
    setUploadingPdf(true)
    const url = await uploadFile(file)
    if (url) {
      const newDownload = {
        id: Date.now().toString(),
        name: file.name.replace('.pdf', '').replace('.PDF', ''),
        fileName: file.name,
        url,
        size: (file.size / 1024).toFixed(0) + ' KB',
        uploadedAt: new Date().toISOString(),
      }
      const updated = [...downloads, newDownload]
      logAct(`Subió el PDF ${newDownload.name}`)
      setDownloads(updated)
      branchSet('downloads', updated)
      cloudSync()
    } else {
      alert('Error al subir el PDF. Verifica que Supabase Storage esté configurado.')
    }
    setUploadingPdf(false)
  }

  const handleDeleteDownload = (id) => {
    const updated = downloads.filter(d => d.id !== id)
    logAct(`Eliminó el PDF ${downloads.find(d => d.id === id)?.name || ''}`.trim())
    setDownloads(updated)
    branchSet('downloads', updated)
    cloudSync()
  }

  const updateEmailCount = (sentCount) => {
    const thisMonth = new Date().toISOString().slice(0, 7)
    const newCount = emailCount + sentCount
    setEmailCount(newCount)
    localStorage.setItem('shopyfi_email_count', JSON.stringify({ month: thisMonth, count: newCount }))
  }

  const handleSendEmails = async () => {
    if (!emailjsKeys.publicKey || subscribers.length === 0) return
    if (emailCount + subscribers.length > 200) {
      alert(`⚠️ Solo te quedan ${200 - emailCount} emails este mes. Tienes ${subscribers.length} suscriptores.`)
      return
    }
    const hasBase64 = emailDraft.images.some(img => img.startsWith('data:'))
    if (hasBase64) {
      alert('⚠️ Alguna imagen es muy pesada. Usa URLs de internet (clic derecho en imagen → "Copiar dirección de imagen").')
      return
    }
    setSendingEmails(true)
    let sent = 0
    let errors = []
    for (const sub of subscribers) {
      try {
        const res = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            service_id: emailjsKeys.serviceId,
            template_id: emailjsKeys.templateId,
            user_id: emailjsKeys.publicKey,
            template_params: {
              to_email: sub,
              subject: emailDraft.subject,
              message: emailDraft.message,
              image_url: emailDraft.images.length > 0 ? emailDraft.images[0] : '',
              images_html: emailDraft.images.map(img => `<img src="${img}" style="max-width:100%;border-radius:12px;margin-bottom:12px;" />`).join(''),
              store_name: localStorage.getItem('shopyfi_store_name') || 'Mi tienda',
            },
          }),
        })
        if (res.ok) {
          sent++
        } else {
          const txt = await res.text()
          errors.push(sub + ': ' + txt)
        }
      } catch (e) {
        errors.push(sub + ': ' + (e?.message || 'Error de red'))
      }
    }
    if (sent > 0) {
      logAct(`Envió un email a ${sent} suscriptor${sent !== 1 ? 'es' : ''}`)
      updateEmailCount(sent)
      setEmailsSent(true)
      setTimeout(() => { setEmailsSent(false); setEmailDraft({ subject: '', message: '', image: '', images: [] }) }, 3000)
      if (errors.length > 0) alert(`✅ ${sent} enviados, ❌ ${errors.length} fallaron.`)
    } else {
      alert('❌ No se enviaron emails.\n\n' + errors.join('\n'))
    }
    setSendingEmails(false)
  }

  // ── Numbers derived from the orders (Clientes / Analíticas) ──
  const validOrders = adminOrders.filter(o => o.status !== 'cancelled')
  const salesTotal = validOrders.reduce((s, o) => s + (Number(o.total) || 0), 0)
  const customerList = Object.values(validOrders.reduce((acc, o) => {
    const c = o.customer || {}
    const name = c.name || [c.firstName, c.lastName].filter(Boolean).join(' ')
    const key = (c.email || c.phone || name || o.id).toString().trim().toLowerCase()
    if (!acc[key]) acc[key] = { key, name, email: c.email || '', phone: c.phone || '', orders: 0, total: 0 }
    acc[key].orders += 1
    acc[key].total += Number(o.total) || 0
    if (!acc[key].phone && c.phone) acc[key].phone = c.phone
    return acc
  }, {})).sort((a, b) => b.total - a.total)

  if (!adminReady) {
    return (
      <div className="min-h-screen bg-[#f1f1f1] flex items-center justify-center">
        <div className="text-center">
          <svg className="animate-spin h-8 w-8 text-shopify-green mx-auto mb-3" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" /></svg>
          <p className="text-sm text-gray-500">Sincronizando datos...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#f1f1f1] flex">
      {newOrderNotice && canSee('orders') && (
        <div className="fixed top-3 right-3 z-[70] bg-white border border-green-200 shadow-lg rounded-xl px-4 py-3 flex items-center gap-3 max-w-sm">
          <span className="text-xl">🛒</span>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-gray-900">
              {newOrderNotice.count === 1 ? 'Pedido nuevo' : `${newOrderNotice.count} pedidos nuevos`}
            </p>
            <p className="text-xs text-gray-500 truncate">{newOrderNotice.name} — ${newOrderNotice.total.toLocaleString()}</p>
          </div>
          <button
            onClick={() => { setActiveNav('orders'); setSettingsView(null); setNewOrderNotice(null) }}
            className="text-xs bg-shopify-green hover:bg-shopify-green-hover text-white px-3 py-1.5 rounded-lg font-medium transition-colors flex-shrink-0"
          >
            Ver
          </button>
          <button onClick={() => setNewOrderNotice(null)} className="text-gray-400 hover:text-gray-600 flex-shrink-0" title="Cerrar"><X size={14} /></button>
        </div>
      )}
      {sidebarOpen && (
        <div className="fixed inset-0 bg-black/50 z-40 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Sidebar */}
      <aside className={`fixed lg:static inset-y-0 left-0 z-50 w-[240px] bg-[#1a1a2e] text-[#b5b5c0] flex flex-col text-[13px] transform transition-transform lg:transform-none ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}>
        <div className="flex items-center gap-2.5 px-3 pt-3.5 pb-1">
          <div className="w-7 h-7 rounded-lg bg-[#2a2a3e] flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
            {storeName.charAt(0).toUpperCase()}
          </div>
          <span className="font-semibold text-white text-sm truncate">{storeName}</span>
          <button onClick={() => setSidebarOpen(false)} className="lg:hidden ml-auto text-[#b5b5c0] hover:text-white">
            <X size={16} />
          </button>
        </div>

        {/* Branch (Sucursal) selector */}
        <div className="px-2.5 pb-1.5 relative">
          <button
            onClick={() => canSee('settings') && setShowBranchMenu(!showBranchMenu)}
            className="w-full flex items-center gap-2 bg-[#2a2a3e] hover:bg-[#3a3a4e] rounded-lg px-2.5 py-[6px] text-[12px] transition-colors"
          >
            <MapPin size={13} className="text-shopify-green flex-shrink-0" />
            <span className="truncate flex-1 text-left text-white">{activeBranch?.name || 'Sucursal'}</span>
            {activeBranch?.location && <span className="text-[10px] text-[#8c8c9a] truncate max-w-[70px]">{activeBranch.location}</span>}
            <ChevronDown size={12} className={`text-[#8c8c9a] flex-shrink-0 transition-transform ${showBranchMenu ? 'rotate-180' : ''}`} />
          </button>

          {showBranchMenu && (
            <>
              <div className="fixed inset-0 z-50" onClick={() => { setShowBranchMenu(false); setShowNewBranch(false); setEditingBranch(null) }} />
              <div className="absolute left-2.5 right-2.5 top-full mt-1 bg-[#2a2a3e] rounded-xl shadow-xl border border-[#3a3a4e] z-50 overflow-hidden">
                <div className="px-3 py-2 border-b border-[#3a3a4e]">
                  <p className="text-[10px] text-[#8c8c9a] uppercase tracking-wider font-medium">Sucursales</p>
                </div>

                <div className="max-h-[200px] overflow-y-auto">
                  {branches.map(b => (
                    <div
                      key={b.id}
                      className={`flex items-center gap-2 px-3 py-2 cursor-pointer transition-colors ${
                        b.id === activeBranchId ? 'bg-shopify-green/20' : 'hover:bg-[#3a3a4e]'
                      }`}
                    >
                      <button onClick={() => switchBranch(b.id)} className="flex items-center gap-2 flex-1 min-w-0">
                        <div className={`w-2 h-2 rounded-full flex-shrink-0 ${b.id === activeBranchId ? 'bg-shopify-green' : 'bg-[#4a4a5e]'}`} />
                        <div className="flex-1 min-w-0 text-left">
                          <p className="text-xs text-white truncate">{b.name}</p>
                          {b.location && <p className="text-[10px] text-[#8c8c9a] truncate">{b.location}</p>}
                        </div>
                      </button>
                      <div className="flex items-center gap-1 flex-shrink-0">
                        <button
                          onClick={(e) => { e.stopPropagation(); setEditingBranch({ ...b }) }}
                          className="text-[#8c8c9a] hover:text-white p-0.5"
                        >
                          <Edit2 size={11} />
                        </button>
                        {branches.length > 1 && (
                          <button
                            onClick={(e) => { e.stopPropagation(); handleDeleteBranch(b.id) }}
                            className="text-[#8c8c9a] hover:text-red-400 p-0.5"
                          >
                            <Trash2 size={11} />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Edit branch inline */}
                {editingBranch && (
                  <div className="px-3 py-2.5 border-t border-[#3a3a4e] space-y-2">
                    <p className="text-[10px] text-[#8c8c9a] uppercase tracking-wider font-medium">Editar sucursal</p>
                    <input
                      value={editingBranch.name}
                      onChange={e => setEditingBranch({ ...editingBranch, name: e.target.value })}
                      placeholder="Nombre"
                      className="w-full bg-[#1a1a2e] text-white text-xs px-2.5 py-1.5 rounded-lg border border-[#3a3a4e] focus:border-shopify-green focus:outline-none"
                    />
                    <input
                      value={editingBranch.location}
                      onChange={e => setEditingBranch({ ...editingBranch, location: e.target.value })}
                      placeholder="Ubicación (ej: Centro, Mérida)"
                      className="w-full bg-[#1a1a2e] text-white text-xs px-2.5 py-1.5 rounded-lg border border-[#3a3a4e] focus:border-shopify-green focus:outline-none"
                    />
                    <div className="flex gap-2">
                      <button onClick={handleUpdateBranch} className="flex-1 text-xs bg-shopify-green text-white py-1.5 rounded-lg hover:bg-shopify-green-hover transition-colors">Guardar</button>
                      <button onClick={() => setEditingBranch(null)} className="text-xs text-[#8c8c9a] hover:text-white px-3 py-1.5">Cancelar</button>
                    </div>
                  </div>
                )}

                {/* New branch form */}
                {showNewBranch ? (
                  <div className="px-3 py-2.5 border-t border-[#3a3a4e] space-y-2">
                    <p className="text-[10px] text-[#8c8c9a] uppercase tracking-wider font-medium">Nueva sucursal</p>
                    <input
                      value={newBranchForm.name}
                      onChange={e => setNewBranchForm({ ...newBranchForm, name: e.target.value })}
                      placeholder="Nombre (ej: LANALÚ Plaza Norte)"
                      className="w-full bg-[#1a1a2e] text-white text-xs px-2.5 py-1.5 rounded-lg border border-[#3a3a4e] focus:border-shopify-green focus:outline-none"
                      autoFocus
                    />
                    <input
                      value={newBranchForm.location}
                      onChange={e => setNewBranchForm({ ...newBranchForm, location: e.target.value })}
                      placeholder="Ubicación (ej: Av. Principal #123)"
                      className="w-full bg-[#1a1a2e] text-white text-xs px-2.5 py-1.5 rounded-lg border border-[#3a3a4e] focus:border-shopify-green focus:outline-none"
                    />
                    <div className="flex gap-2">
                      <button onClick={handleCreateBranch} className="flex-1 text-xs bg-shopify-green text-white py-1.5 rounded-lg hover:bg-shopify-green-hover transition-colors">Crear</button>
                      <button onClick={() => { setShowNewBranch(false); setNewBranchForm({ name: '', location: '' }) }} className="text-xs text-[#8c8c9a] hover:text-white px-3 py-1.5">Cancelar</button>
                    </div>
                  </div>
                ) : (
                  <button
                    onClick={() => setShowNewBranch(true)}
                    className="w-full flex items-center gap-2 px-3 py-2.5 text-xs text-shopify-green hover:bg-[#3a3a4e] transition-colors border-t border-[#3a3a4e]"
                  >
                    <Plus size={13} />
                    Agregar sucursal
                  </button>
                )}
              </div>
            </>
          )}
        </div>

        <div className="px-2.5 py-1.5">
          <div className="flex items-center gap-2 bg-[#2a2a3e] rounded-lg px-2.5 py-[7px] text-[#8c8c9a]">
            <Search size={14} />
            <span className="text-xs">Buscar</span>
            <span className="ml-auto text-[10px] bg-[#3a3a4e] px-1.5 py-0.5 rounded text-[#8c8c9a]">⌘K</span>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto px-1.5 py-1">
          {NAV_ITEMS.filter(n => canSee(n.id)).map(({ icon: Icon, label, id, badge }) => {
            const pendingOrders = id === 'orders' ? (() => { try { return JSON.parse(localStorage.getItem('shopyfi_orders') || '[]').filter(o => o.status === 'pending_payment' || o.status === 'pending').length } catch { return 0 } })() : 0
            return (
            <button
              key={id}
              onClick={() => { setActiveNav(id); setSettingsView(null); setShowProductForm(false) }}
              className={`w-full flex items-center gap-2.5 px-2.5 py-[6px] rounded-lg transition-colors mb-[1px] ${
                activeNav === id ? 'bg-[#2a2a3e] text-white' : 'hover:bg-[#2a2a3e]/50 hover:text-white'
              }`}
            >
              <Icon size={16} strokeWidth={1.8} />
              <span className="flex-1 text-left">{label}</span>
              {id === 'orders' && pendingOrders > 0 && (
                <span className="bg-amber-500 text-[10px] px-1.5 py-[1px] rounded-full text-white font-bold">{pendingOrders}</span>
              )}
              {badge !== undefined && (
                <span className="bg-[#3a3a4e] text-[10px] px-1.5 py-[1px] rounded-full text-[#8c8c9a]">{badge}</span>
              )}
            </button>
            )
          })}

          <div className={`mt-3 mb-1 ${SALES_CHANNELS.some(c => canSee(c.id)) ? '' : 'hidden'}`}>
            <button
              onClick={() => setChannelsOpen(!channelsOpen)}
              className="flex items-center gap-1 px-2.5 py-1 text-[11px] text-[#8c8c9a] uppercase tracking-wider hover:text-white transition-colors w-full"
            >
              {channelsOpen ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
              Canales de venta
            </button>
          </div>
          {channelsOpen && SALES_CHANNELS.filter(c => canSee(c.id)).map(({ icon: Icon, label, id, badge }) => (
            <button
              key={id}
              onClick={() => { setActiveNav(id); setSettingsView(null) }}
              className={`w-full flex items-center gap-2.5 px-2.5 py-[6px] rounded-lg transition-colors mb-[1px] ${
                activeNav === id ? 'bg-[#2a2a3e] text-white' : 'hover:bg-[#2a2a3e]/50 hover:text-white'
              }`}
            >
              <Icon size={16} strokeWidth={1.8} />
              <span className="flex-1 text-left">{label}</span>
              {badge && <span className="text-[9px] bg-gradient-to-r from-blue-500 to-purple-500 text-white px-1.5 py-0.5 rounded-full font-bold">{badge}</span>}
            </button>
          ))}
        </nav>

        <div className="px-1.5 pb-2 space-y-[1px]">
          <button
            onClick={() => { setActiveNav('settings'); setSettingsView(null) }}
            style={canSee('settings') ? undefined : { display: 'none' }}
            className={`w-full flex items-center gap-2.5 px-2.5 py-[6px] rounded-lg transition-colors ${
              activeNav === 'settings' ? 'bg-[#2a2a3e] text-white' : 'hover:bg-[#2a2a3e]/50 hover:text-white'
            }`}
          >
            <Settings size={16} strokeWidth={1.8} />
            <span>Configuración</span>
          </button>
          <Link to="/tienda" className="w-full flex items-center gap-2.5 px-2.5 py-[6px] rounded-lg transition-colors hover:bg-[#2a2a3e]/50 hover:text-white">
            <ExternalLink size={16} strokeWidth={1.8} />
            <span>Ver tienda</span>
          </Link>
          <button onClick={handleExportData} style={canSee('settings') ? undefined : { display: 'none' }} className="w-full flex items-center gap-2.5 px-2.5 py-[6px] rounded-lg transition-colors hover:bg-[#2a2a3e]/50 hover:text-white">
            <Download size={16} strokeWidth={1.8} />
            <span>Exportar datos</span>
          </button>
          <button onClick={handleImportData} style={canSee('settings') ? undefined : { display: 'none' }} className="w-full flex items-center gap-2.5 px-2.5 py-[6px] rounded-lg transition-colors hover:bg-[#2a2a3e]/50 hover:text-white">
            <Upload size={16} strokeWidth={1.8} />
            <span>Importar datos</span>
          </button>
          <button onClick={handleLogout} className="w-full flex items-center gap-2.5 px-2.5 py-[6px] rounded-lg transition-colors hover:bg-red-500/20 hover:text-red-400 text-[#8c8c9a]">
            <LogOut size={16} strokeWidth={1.8} />
            <span>Cerrar sesión</span>
          </button>
        </div>

        <div className="mx-2.5 mb-2.5 bg-[#2a2a3e] rounded-lg p-3">
          <p className="text-xs text-white font-medium">Prueba gratuita</p>
          <p className="text-[11px] text-[#8c8c9a] mt-0.5">Te quedan 14 días de prueba. Elige un plan.</p>
          <Link to="/precios" className="mt-2 block text-center text-xs font-medium text-white bg-[#404056] hover:bg-[#4a4a60] rounded-lg py-1.5 transition-colors">
            Elegir un plan
          </Link>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-[#f1f1f1] px-4 sm:px-8 py-3 flex items-center gap-3 sticky top-0 z-10">
          <button onClick={() => setSidebarOpen(true)} className="lg:hidden text-gray-600">
            <Menu size={20} />
          </button>
          {activeBranch && (
            <button onClick={() => setShowBranchMenu(true)} className="flex items-center gap-1.5 bg-white border border-gray-200 rounded-full px-3 py-1 hover:bg-gray-50 transition-colors">
              <MapPin size={12} className="text-shopify-green" />
              <span className="text-xs font-medium text-gray-700">{activeBranch.name}</span>
            </button>
          )}
          <div className="flex-1" />
          {productSaved && <span className="text-xs text-shopify-green font-medium bg-green-50 px-3 py-1 rounded-full">✓ Producto guardado</span>}
          {nameSaved && <span className="text-xs text-shopify-green font-medium bg-green-50 px-3 py-1 rounded-full">✓ Guardado</span>}
          {themeSaved && <span className="text-xs text-shopify-green font-medium bg-green-50 px-3 py-1 rounded-full">✓ Tema guardado</span>}
          {shippingSaved && <span className="text-xs text-shopify-green font-medium bg-green-50 px-3 py-1 rounded-full">✓ Envío guardado</span>}
          <button className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-200 transition-colors text-gray-500">
            <Bell size={18} />
          </button>
          <div className="w-7 h-7 bg-shopify-green rounded-full flex items-center justify-center text-white text-[11px] font-bold">
            {storeName.charAt(0).toUpperCase()}
          </div>
        </header>

        <main className="flex-1 px-4 sm:px-8 pb-8 overflow-auto">
          {syncError && (
            <div className="max-w-[800px] mb-4 bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 flex items-start gap-3">
              <span className="text-lg leading-none">⚠️</span>
              <p className="text-sm flex-1">{syncError}</p>
              <button onClick={() => window.location.reload()} className="text-xs font-semibold bg-red-600 hover:bg-red-700 text-white px-3 py-1.5 rounded-lg flex-shrink-0">
                Recargar
              </button>
            </div>
          )}

          {/* ===== HOME ===== */}
          {activeNav === 'home' && (
            <>
              <div className="max-w-[800px]">
                <AdminAIManager onNavigate={(nav) => setActiveNav(nav)} />
              </div>
              {lowStockProducts.length > 0 && canSee('products') && (
                <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-4 max-w-[800px]">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-amber-900">
                        ⚠️ {lowStockProducts.length === 1 ? '1 producto con inventario bajo' : `${lowStockProducts.length} productos con inventario bajo`}
                      </p>
                      <ul className="mt-2 space-y-1">
                        {lowStockProducts.slice(0, 6).map(p => (
                          <li key={p.id} className="text-xs text-amber-800 flex items-center gap-2">
                            <span className="truncate">{p.name}</span>
                            <span className={`flex-shrink-0 px-1.5 py-0.5 rounded-full font-medium ${Number(p.stock) === 0 ? 'bg-red-100 text-red-600' : 'bg-amber-100 text-amber-700'}`}>
                              {Number(p.stock) === 0 ? 'Agotado' : `Quedan ${p.stock}`}
                            </span>
                          </li>
                        ))}
                        {lowStockProducts.length > 6 && <li className="text-xs text-amber-700">y {lowStockProducts.length - 6} más…</li>}
                      </ul>
                    </div>
                    <button onClick={() => setActiveNav('products')} className="flex-shrink-0 text-xs bg-white border border-amber-300 hover:bg-amber-100 text-amber-900 px-3 py-1.5 rounded-lg font-medium transition-colors">
                      Ver productos
                    </button>
                  </div>
                </div>
              )}
              <div className="bg-white rounded-xl border border-gray-200/80 shadow-sm overflow-hidden mb-4 max-w-[800px]">
                <button onClick={() => setSetupOpen(!setupOpen)} className="w-full px-5 py-4 flex items-center justify-between hover:bg-gray-50/50 transition-colors">
                  <div>
                    <h2 className="text-sm font-semibold text-gray-900 text-left">Guía de configuración</h2>
                    <p className="text-xs text-gray-500 mt-0.5 text-left">{setupDone.length} de {setupSteps.length} completados</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-24 bg-gray-200 rounded-full h-2">
                      <div className="bg-shopify-green h-2 rounded-full transition-all" style={{ width: `${(setupDone.length / setupSteps.length) * 100}%` }} />
                    </div>
                    {setupOpen ? <ChevronUp size={16} className="text-gray-400" /> : <ChevronDown size={16} className="text-gray-400" />}
                  </div>
                </button>
                {setupOpen && (
                  <div className="border-t border-gray-100">
                    {setupSteps.map((step, i) => {
                      const done = setupDone.includes(step.id)
                      return (
                        <div key={step.id} className={`flex gap-3 px-5 py-3.5 ${i > 0 ? 'border-t border-gray-50' : ''} hover:bg-gray-50/50 transition-colors`}>
                          <button onClick={() => toggleSetupStep(step.id)} className="mt-0.5 flex-shrink-0">
                            {done ? (
                              <div className="w-5 h-5 rounded-full bg-shopify-green flex items-center justify-center">
                                <svg width="10" height="8" viewBox="0 0 10 8" fill="none"><path d="M1 4L3.5 6.5L9 1" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
                              </div>
                            ) : (
                              <div className="w-5 h-5 rounded-full border-2 border-gray-300 hover:border-shopify-green transition-colors" />
                            )}
                          </button>
                          <div className="flex-1 min-w-0">
                            <p className={`text-sm font-medium ${done ? 'text-gray-400 line-through' : 'text-gray-900'}`}>{step.title}</p>
                            {!done && <p className="text-xs text-gray-500 mt-0.5">{step.desc}</p>}
                          </div>
                          {!done && (
                            <button onClick={() => setActiveNav(step.nav)} className="flex-shrink-0 text-xs font-medium text-shopify-green hover:text-shopify-green-hover transition-colors">
                              {step.action}
                            </button>
                          )}
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>

              <div className="max-w-[800px]">
                <div className="flex items-center justify-between mb-3">
                  <h2 className="text-sm font-semibold text-gray-900">Hoy</h2>
                  <button onClick={() => setActiveNav('analytics')} className="text-xs text-shopify-green font-medium hover:underline">Ver reportes</button>
                </div>
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
                  {[
                    { label: 'Ventas totales', value: `$${adminOrders.filter(o => o.status !== 'cancelled').reduce((s, o) => s + (Number(o.total) || 0), 0).toLocaleString()}` },
                    { label: 'Productos', value: String(adminProducts.length) },
                    { label: 'Pedidos', value: String(adminOrders.length) },
                    { label: 'Suscriptores', value: String(subscribers.length) },
                  ].map((stat) => (
                    <div key={stat.label} className="bg-white rounded-xl border border-gray-200/80 shadow-sm p-4">
                      <p className="text-xs text-gray-500 mb-1">{stat.label}</p>
                      <p className="text-2xl font-semibold text-gray-900">{stat.value}</p>
                    </div>
                  ))}
                </div>

                <div className="bg-white rounded-xl border border-gray-200/80 shadow-sm p-5 mb-4">
                  <h3 className="text-sm font-semibold text-gray-900 mb-4">Actividad reciente</h3>
                  {adminOrders.length > 0 ? (
                    <div className="space-y-3">
                      {adminOrders.slice(0, 5).map(o => (
                        <div key={o.id} className="flex items-center gap-3 py-2 border-b border-gray-50 last:border-0">
                          <div className="w-8 h-8 bg-shopify-green/10 rounded-lg flex items-center justify-center text-shopify-green">
                            <ShoppingCart size={14} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-medium text-gray-900">{o.customer?.name || 'Cliente'} — #{o.id}</p>
                            <p className="text-[10px] text-gray-400">{o.items?.map(i => i.name).join(', ')}</p>
                          </div>
                          <span className="text-xs font-semibold text-gray-900">${(o.total || 0).toLocaleString()}</span>
                        </div>
                      ))}
                      <button onClick={() => setActiveNav('orders')} className="text-xs text-shopify-green font-medium hover:underline">Ver todos los pedidos →</button>
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <ShoppingCart size={20} className="text-gray-400 mx-auto mb-3" />
                      <p className="text-sm text-gray-500">No hay actividad para mostrar</p>
                      <p className="text-xs text-gray-400 mt-1">Cuando recibas pedidos, aparecerán aquí.</p>
                    </div>
                  )}
                </div>

                {/* QR Code de la tienda */}
                <div className="bg-white rounded-xl border border-gray-200/80 shadow-sm p-5 mb-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="text-sm font-semibold text-gray-900 mb-1">📱 QR de tu tienda</h3>
                      <p className="text-xs text-gray-500 mb-3">Escanea o comparte para abrir tu tienda desde cualquier dispositivo.</p>
                      <div className="flex items-center gap-2 bg-gray-50 rounded-lg px-3 py-2 mb-3">
                        <span className="text-xs text-gray-600 font-mono truncate">{getStoreUrl()}</span>
                        <button
                          onClick={() => { navigator.clipboard.writeText(getStoreUrl()); setQrCopied(true); setTimeout(() => setQrCopied(false), 2000) }}
                          className="text-xs text-shopify-green hover:underline flex-shrink-0 font-medium"
                        >
                          {qrCopied ? '✅ Copiado' : '📋 Copiar'}
                        </button>
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => {
                            const link = document.createElement('a')
                            link.href = `https://api.qrserver.com/v1/create-qr-code/?size=400x400&data=${encodeURIComponent(getStoreUrl())}`
                            link.download = 'mi-tienda-qr.png'
                            link.click()
                          }}
                          className="text-xs bg-gray-100 hover:bg-gray-200 text-gray-700 px-3 py-1.5 rounded-lg transition-colors"
                        >
                          ⬇️ Descargar QR
                        </button>
                        <button
                          onClick={() => {
                            if (navigator.share) {
                              navigator.share({ title: storeName, url: getStoreUrl() })
                            } else {
                              navigator.clipboard.writeText(getStoreUrl())
                              setQrCopied(true); setTimeout(() => setQrCopied(false), 2000)
                            }
                          }}
                          className="text-xs bg-shopify-green hover:bg-shopify-green-hover text-white px-3 py-1.5 rounded-lg transition-colors"
                        >
                          🔗 Compartir
                        </button>
                      </div>
                    </div>
                    <div className="flex-shrink-0 ml-4">
                      <div className="bg-white border-2 border-gray-100 rounded-xl p-2 shadow-sm">
                        <img
                          src={`https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(getStoreUrl())}`}
                          alt="QR Code"
                          width={120}
                          height={120}
                          className="rounded-lg"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Sucursales overview */}
                <div className="bg-white rounded-xl border border-gray-200/80 shadow-sm p-5 mb-4">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-sm font-semibold text-gray-900 flex items-center gap-2">
                      <Building2 size={16} className="text-shopify-green" />
                      Mis sucursales
                    </h3>
                    <button
                      onClick={() => { setShowBranchMenu(true); setShowNewBranch(true) }}
                      className="text-xs text-shopify-green hover:underline font-medium flex items-center gap-1"
                    >
                      <Plus size={12} /> Agregar
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {branches.map(b => {
                      const bProducts = (() => { try { return JSON.parse(localStorage.getItem(`shopyfi_b_${b.id}_admin_products`) || '[]') } catch { return [] } })()
                      const isActive = b.id === activeBranchId
                      return (
                        <div
                          key={b.id}
                          onClick={() => switchBranch(b.id)}
                          className={`flex items-start gap-3 p-3 rounded-xl border-2 cursor-pointer transition-all ${
                            isActive ? 'border-shopify-green bg-green-50/50' : 'border-gray-100 hover:border-gray-200 bg-white'
                          }`}
                        >
                          <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${
                            isActive ? 'bg-shopify-green text-white' : 'bg-gray-100 text-gray-500'
                          }`}>
                            <MapPin size={18} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                              <p className="text-sm font-semibold text-gray-900 truncate">{b.name}</p>
                              {isActive && <span className="text-[9px] bg-shopify-green text-white px-1.5 py-0.5 rounded-full font-bold">ACTIVA</span>}
                            </div>
                            {b.location && <p className="text-xs text-gray-500 mt-0.5 truncate">{b.location}</p>}
                            <p className="text-xs text-gray-400 mt-1">{bProducts.length} producto{bProducts.length !== 1 ? 's' : ''}</p>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="bg-white rounded-xl border border-gray-200/80 shadow-sm p-5">
                    <h3 className="text-sm font-semibold text-gray-900 mb-3">Productos populares</h3>
                    {adminProducts.length > 0 ? (
                      <div className="space-y-2">
                        {adminProducts.slice(0, 3).map(p => (
                          <div key={p.id} className="flex items-center gap-2 text-sm">
                            <img src={p.image} alt="" className="w-8 h-8 rounded object-cover" />
                            <span className="flex-1 truncate text-gray-700">{p.name}</span>
                            <span className="text-gray-500">${p.price}</span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-6">
                        <Package size={20} className="text-gray-300 mx-auto mb-2" />
                        <p className="text-xs text-gray-500">Todavía no tienes productos</p>
                      </div>
                    )}
                    <button onClick={() => { setActiveNav('products'); setShowProductForm(true) }} className="mt-3 text-xs font-medium text-shopify-green hover:underline flex items-center gap-1 mx-auto">
                      <Plus size={12} /> Agregar producto
                    </button>
                  </div>
                  <div className="bg-white rounded-xl border border-gray-200/80 shadow-sm p-5">
                    <h3 className="text-sm font-semibold text-gray-900 mb-3">Marketing</h3>
                    <div className="text-center py-6">
                      <Megaphone size={20} className="text-gray-300 mx-auto mb-2" />
                      <p className="text-xs text-gray-500">Crea tu primera promoción</p>
                      <button onClick={() => setActiveNav('marketing')} className="mt-3 text-xs font-medium text-shopify-green hover:underline flex items-center gap-1 mx-auto">
                        <Plus size={12} /> Crear promoción
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}

          {/* ===== PRODUCTS ===== */}
          {activeNav === 'products' && (
            <div className="max-w-[800px]">
              {showProductForm ? (
                <>
                  <div className="flex items-center gap-3 mb-4">
                    <button onClick={() => { setShowProductForm(false); setEditingProductId(null); setProductForm({ name: '', price: '', stock: '', description: '', category: 'Ropa', image: '', customizable: false, customLabel: '' }) }} className="text-gray-500 hover:text-gray-700"><ArrowLeft size={20} /></button>
                    <h1 className="text-xl font-semibold text-gray-900">{editingProductId ? 'Editar producto' : 'Agregar producto'}</h1>
                  </div>
                  <div className="bg-white rounded-xl border border-gray-200/80 shadow-sm p-6 space-y-5">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1.5">Nombre del producto *</label>
                      <input type="text" value={productForm.name} onChange={e => setProductForm({...productForm, name: e.target.value})} placeholder="Ej. Camiseta Premium" className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-shopify-green focus:border-transparent" />
                    </div>
                    <div className="grid grid-cols-3 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1.5">Precio *</label>
                        <div className="relative">
                          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">$</span>
                          <input type="number" value={productForm.price} onChange={e => setProductForm({...productForm, price: e.target.value})} placeholder="0.00" className="w-full pl-7 pr-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-shopify-green focus:border-transparent" />
                        </div>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1.5">Stock</label>
                        <input type="number" min="0" value={productForm.stock} onChange={e => setProductForm({...productForm, stock: e.target.value})} placeholder="∞" className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-shopify-green focus:border-transparent" />
                        <p className="text-[10px] text-gray-400 mt-0.5">Vacío = ilimitado</p>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1.5">Categoría</label>
                        <select value={productForm.category} onChange={e => setProductForm({...productForm, category: e.target.value})} className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-shopify-green">
                          {['Ropa', 'Accesorios', 'Hogar', 'Electrónica', 'Otro'].map(c => <option key={c}>{c}</option>)}
                        </select>
                      </div>
                    </div>
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="block text-sm font-medium text-gray-700">Descripción</label>
                        <button
                          type="button"
                          onClick={() => {
                            if (!productForm.name) { alert('Primero escribe el nombre del producto'); return }
                            const name = productForm.name
                            const cat = productForm.category || 'General'
                            const price = productForm.price ? `$${productForm.price}` : ''

                            const templates = {
                              Ropa: [
                                `${name} hecho a mano con crochet, con materiales suaves y de alta calidad. Perfecto para cualquier ocasión.`,
                                `Hermoso ${name.toLowerCase()} tejido a mano con amor. Cada pieza es única, elaborada con hilos de primera calidad.`,
                                `${name} artesanal de crochet. Suave al tacto, cómodo y con un diseño original. Hecho con dedicación en Mérida, México.`,
                              ],
                              Accesorios: [
                                `${name} tejido a mano con crochet. Un accesorio único que complementa cualquier outfit. Hecho con materiales resistentes y colores vibrantes.`,
                                `Lindo ${name.toLowerCase()} de crochet, elaborado artesanalmente. Ligero, resistente y perfecto para regalar o regalarte.`,
                                `${name} hecho a mano con técnica de crochet. Cada pieza es especial y tiene pequeñas variaciones que la hacen única.`,
                              ],
                              Hogar: [
                                `${name} tejido a mano para decorar tu hogar con estilo artesanal. Hecho con materiales duraderos y colores que combinan con cualquier espacio.`,
                                `Dale un toque especial a tu hogar con este ${name.toLowerCase()} de crochet. Elaborado a mano con materiales de calidad.`,
                                `${name} artesanal de crochet. Un detalle único para tu hogar, hecho con amor y dedicación en cada puntada.`,
                              ],
                              Juguetes: [
                                `Adorable ${name.toLowerCase()} amigurumi tejido a mano con crochet. Seguro para niños, suave y lleno de personalidad. Un regalo perfecto.`,
                                `${name} de amigurumi hecho a mano. Cada puntada está cuidadosamente tejida para crear un compañero único y especial.`,
                                `Tierno ${name.toLowerCase()} de crochet estilo amigurumi. Hecho con relleno hipoalergénico y ojos de seguridad. Ideal para bebés y niños.`,
                              ],
                            }

                            const catTemplates = templates[cat] || templates.Accesorios
                            const random = catTemplates[Math.floor(Math.random() * catTemplates.length)]

                            const extras = []
                            extras.push('\n\n✨ Características:')
                            extras.push('• Hecho 100% a mano con crochet')
                            extras.push('• Materiales de alta calidad')
                            extras.push('• Pieza única artesanal')
                            if (cat === 'Ropa') extras.push('• Lavado a mano recomendado')
                            if (cat === 'Juguetes') extras.push('• Seguro para niños')
                            if (cat === 'Hogar') extras.push('• Fácil de limpiar')
                            extras.push('• Hecho en Mérida, México 🇲🇽')

                            setProductForm({...productForm, description: random + extras.join('\n')})
                          }}
                          className="text-xs bg-indigo-50 hover:bg-indigo-100 text-indigo-600 px-2.5 py-1 rounded-lg transition-colors flex items-center gap-1"
                        >
                          ✨ Generar descripción
                        </button>
                      </div>
                      <textarea value={productForm.description} onChange={e => setProductForm({...productForm, description: e.target.value})} rows={4} placeholder="Describe tu producto o haz clic en 'Generar descripción'..." className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-shopify-green focus:border-transparent resize-none" />
                      {productForm.description && <p className="text-[10px] text-gray-400 mt-1">💡 Puedes editar la descripción generada a tu gusto.</p>}
                    </div>
                    <ImageUploader
                      label="Imagen del producto"
                      value={productForm.image}
                      onChange={url => setProductForm({...productForm, image: url})}
                    />
                    <div className="border border-gray-200 rounded-lg p-4 bg-gray-50/50">
                      <div className="flex items-center justify-between mb-2">
                        <div>
                          <p className="text-sm font-medium text-gray-700">Producto personalizable</p>
                          <p className="text-xs text-gray-400">El cliente podrá escribir un texto (nombre, dedicatoria, etc.)</p>
                        </div>
                        <button type="button" onClick={() => setProductForm({...productForm, customizable: !productForm.customizable})} className={`w-9 h-5 rounded-full relative transition-colors ${productForm.customizable ? 'bg-shopify-green' : 'bg-gray-300'}`}>
                          <div className={`w-4 h-4 bg-white rounded-full absolute top-0.5 transition-all shadow-sm ${productForm.customizable ? 'right-0.5' : 'left-0.5'}`} />
                        </button>
                      </div>
                      {productForm.customizable && (
                        <div className="mt-3">
                          <label className="block text-xs font-medium text-gray-600 mb-1">Instrucción para el cliente</label>
                          <input type="text" value={productForm.customLabel} onChange={e => setProductForm({...productForm, customLabel: e.target.value})} placeholder="Ej. Escribe el nombre que quieres en la playera" className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-shopify-green bg-white" />
                        </div>
                      )}
                    </div>
                    <div className="flex justify-end gap-2 pt-2">
                      <button onClick={() => { setShowProductForm(false); setEditingProductId(null); setProductForm({ name: '', price: '', stock: '', description: '', category: 'Ropa', image: '', customizable: false, customLabel: '' }) }} className="px-4 py-2.5 border border-gray-200 rounded-lg text-sm hover:bg-gray-50">Cancelar</button>
                      <button onClick={handleSaveProduct} disabled={!productForm.name || !productForm.price} className="px-4 py-2.5 bg-shopify-green hover:bg-shopify-green-hover disabled:opacity-50 text-white rounded-lg text-sm font-semibold transition-colors">
                        {editingProductId ? 'Guardar cambios' : 'Guardar producto'}
                      </button>
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <div className="flex items-center justify-between mb-4">
                    <h1 className="text-xl font-semibold text-gray-900">Productos</h1>
                    <div className="flex items-center gap-2">
                      <button onClick={() => setShowProductForm(true)} className="text-sm bg-shopify-green hover:bg-shopify-green-hover text-white px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1">
                        <Plus size={14} /> Agregar producto
                      </button>
                    </div>
                  </div>

                  {adminProducts.length > 0 ? (
                    <div className="bg-white rounded-xl border border-gray-200/80 shadow-sm overflow-hidden">
                      <table className="w-full">
                        <thead>
                          <tr className="border-b border-gray-100 text-xs text-gray-500">
                            <th className="text-left px-5 py-3 font-medium">Producto</th>
                            <th className="text-left px-5 py-3 font-medium">Categoría</th>
                            <th className="text-center px-5 py-3 font-medium">Stock</th>
                            <th className="text-right px-5 py-3 font-medium">Precio</th>
                            <th className="px-5 py-3 w-10"></th>
                          </tr>
                        </thead>
                        <tbody>
                          {adminProducts.map(p => (
                            <tr key={p.id} className="border-b border-gray-50 hover:bg-gray-50/50">
                              <td className="px-5 py-3">
                                <div className="flex items-center gap-3">
                                  <img src={p.image || (p.images && p.images[0]) || ''} alt="" className="w-10 h-10 rounded-lg object-cover bg-gray-200" onError={(e) => { e.target.src = 'data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%2240%22 height=%2240%22><rect fill=%22%23e5e7eb%22 width=%2240%22 height=%2240%22/><text x=%2250%25%22 y=%2255%25%22 dominant-baseline=%22middle%22 text-anchor=%22middle%22 fill=%22%239ca3af%22 font-size=%2214%22>📷</text></svg>'; e.target.onerror = null }} />
                                  <div>
                                    <p className="text-sm font-medium text-gray-900">{p.name}</p>
                                    {p.description && <p className="text-xs text-gray-400 truncate max-w-[200px]">{p.description}</p>}
                                    {p.customizable && <span className="inline-block text-[10px] bg-purple-100 text-purple-600 px-1.5 py-0.5 rounded mt-0.5">Personalizable</span>}
                                  </div>
                                </div>
                              </td>
                              <td className="px-5 py-3 text-sm text-gray-500">{p.category}</td>
                              <td className="px-5 py-3 text-sm text-center">
                                <div className="flex items-center justify-center gap-1">
                                  <button
                                    onClick={() => {
                                      const curr = p.stock ?? 0
                                      if (curr > 0) {
                                        const updated = adminProducts.map(pr => pr.id === p.id ? { ...pr, stock: curr - 1 } : pr)
                                        setAdminProducts(updated)
                                      }
                                    }}
                                    className="w-6 h-6 rounded bg-gray-100 hover:bg-gray-200 text-gray-600 text-xs font-bold flex items-center justify-center transition-colors"
                                    title="Restar 1"
                                  >−</button>
                                  {p.stock === null || p.stock === undefined ? (
                                    <span className="text-gray-400 w-8 text-center">∞</span>
                                  ) : p.stock === 0 ? (
                                    <span className="text-[10px] bg-red-100 text-red-600 px-1.5 py-0.5 rounded-full font-medium w-14 text-center">Agotado</span>
                                  ) : p.stock <= lowStockAt ? (
                                    <span className="text-[10px] bg-amber-100 text-amber-700 px-1.5 py-0.5 rounded-full font-medium w-8 text-center">{p.stock}</span>
                                  ) : (
                                    <span className="text-gray-700 w-8 text-center">{p.stock}</span>
                                  )}
                                  <button
                                    onClick={() => {
                                      const curr = p.stock ?? 0
                                      const updated = adminProducts.map(pr => pr.id === p.id ? { ...pr, stock: curr + 1 } : pr)
                                      setAdminProducts(updated)
                                    }}
                                    className="w-6 h-6 rounded bg-gray-100 hover:bg-gray-200 text-gray-600 text-xs font-bold flex items-center justify-center transition-colors"
                                    title="Sumar 1"
                                  >+</button>
                                </div>
                              </td>
                              <td className="px-5 py-3 text-sm text-gray-900 text-right font-medium">${p.price}</td>
                              <td className="px-5 py-3">
                                <div className="flex items-center gap-2">
                                  <button onClick={() => handleEditProduct(p)} className="text-gray-400 hover:text-shopify-green transition-colors" title="Editar">
                                    <Edit2 size={14} />
                                  </button>
                                  <button onClick={() => handleDeleteProduct(p.id)} className="text-gray-400 hover:text-red-500 transition-colors" title="Eliminar">
                                    <Trash2 size={14} />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <div className="bg-white rounded-xl border border-gray-200/80 shadow-sm text-center py-16">
                      <Package size={32} className="text-gray-300 mx-auto mb-3" />
                      <p className="text-sm font-medium text-gray-900 mb-1">Agrega tus productos</p>
                      <p className="text-xs text-gray-500 max-w-xs mx-auto mb-4">Empieza agregando los productos que quieres vender.</p>
                      <button onClick={() => setShowProductForm(true)} className="text-sm bg-shopify-green hover:bg-shopify-green-hover text-white px-4 py-2 rounded-lg transition-colors inline-flex items-center gap-1">
                        <Plus size={14} /> Agregar producto
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>
          )}

          {/* ===== ORDERS ===== */}
          {activeNav === 'orders' && (() => {
            const orders = adminOrders
            const refreshOrders = () => {
              loadOrdersFromCloud().then(o => { noteOrders(o); setNewOrderNotice(null); setAdminOrders(reserveStockForOrders(o)) })
            }
            const updateOrderStatus = (orderId, newStatus) => {
              const order = orders.find(o => o.id === orderId)
              if (!order) return
              // Its stock is being discounted this very moment: saving now would undo that mark
              if (stockInFlight.current.has(orderId)) return
              const changes = { status: newStatus, lastChangeBy: actorName(), lastChangeAt: new Date().toISOString() }
              const statusWord = { confirmed: 'pagado', shipped: 'enviado', completed: 'entregado', cancelled: 'cancelado' }[newStatus] || newStatus
              // A cancelled order gives its units back to the inventory
              const giveBack = newStatus === 'cancelled' && !!order.stockApplied
              if (giveBack) changes.stockApplied = false
              if (newStatus === 'cancelled' && order.stockPending) changes.stockPending = false
              setAdminOrders(prev => prev.map(o => o.id === orderId ? { ...o, ...changes } : o))
              // Save in the cloud too, otherwise the next refresh brings the old status back
              updateOrderInCloud(order, changes).then(ok => {
                if (ok) {
                  if (giveBack) applyStock(order.items, 1, order.branchId)
                  logAct(`Marcó el pedido ${orderId} como ${statusWord}`)
                  notifyCustomer(order, newStatus)
                  return
                }
                // Not saved: show the order as it really is, stock untouched
                setAdminOrders(prev => prev.map(o => o.id === orderId ? order : o))
                alert('No se pudo guardar el estado del pedido en la nube. Revisa tu conexión e intenta de nuevo.')
              })
            }
            const deleteOrder = (orderId) => {
              const order = orders.find(o => o.id === orderId)
              if (!order || stockInFlight.current.has(orderId)) return
              if (!confirm('¿Eliminar este pedido?')) return
              setAdminOrders(prev => prev.filter(o => o.id !== orderId))
              // Remove it in the cloud too, otherwise the order comes back on the next refresh
              deleteOrderFromCloud(orderId).then(ok => {
                if (!ok) {
                  setAdminOrders(prev => prev.some(o => o.id === orderId) ? prev : [order, ...prev])
                  alert('No se pudo eliminar el pedido en la nube. Revisa tu conexión e intenta de nuevo.')
                  return
                }
                logAct(`Eliminó el pedido ${orderId}`)
                // A deleted order that was never shipped gives its units back
                if (order.stockApplied && order.status !== 'shipped') applyStock(order.items, 1, order.branchId)
              })
            }
            const pendingCount = orders.filter(o => o.status === 'pending_payment' || o.status === 'pending').length
            const getPaymentLabel = (pm) => {
              if (!pm) return '💳 No especificado'
              if (typeof pm === 'string') return pm === 'transfer' ? '🏦 Transferencia' : pm === 'cash' ? '💵 Efectivo' : pm === 'paypal' ? '💳 PayPal' : `💳 ${pm}`
              return `${pm.icon || '💳'} ${pm.name || 'Pago'}`
            }
            const getDate = (o) => {
              try { return new Date(o.createdAt || o.date).toLocaleDateString('es-MX', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) } catch { return '' }
            }
            return (
            <div className="max-w-[800px]">
              <div className="flex items-center justify-between mb-4">
                <h1 className="text-xl font-semibold text-gray-900">Pedidos <span className="text-sm font-normal text-gray-400">({orders.length})</span></h1>
                <div className="flex items-center gap-2">
                  {pendingCount > 0 && <span className="text-xs bg-amber-100 text-amber-700 px-2.5 py-1 rounded-full font-medium">{pendingCount} pendiente{pendingCount > 1 ? 's' : ''}</span>}
                  <button onClick={refreshOrders} className="text-xs bg-gray-100 hover:bg-gray-200 text-gray-600 px-3 py-1.5 rounded-lg transition-colors">🔄 Actualizar</button>
                </div>
              </div>
              {orders.length === 0 ? (
                <div className="bg-white rounded-xl border border-gray-200/80 shadow-sm text-center py-16">
                  <ShoppingCart size={32} className="text-gray-300 mx-auto mb-3" />
                  <p className="text-sm font-medium text-gray-900 mb-1">Tus pedidos aparecerán aquí</p>
                  <p className="text-xs text-gray-500 max-w-xs mx-auto">Cuando tus clientes hagan una compra, podrás administrar todo desde esta sección.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {orders.map(o => {
                    const st = o.status || 'pending'
                    return (
                    <div key={o.id} className="bg-white rounded-xl border border-gray-200/80 shadow-sm p-4">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-mono font-bold text-gray-900">{o.id}</span>
                          <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${
                            st === 'pending_payment' || st === 'pending' ? 'bg-amber-100 text-amber-700' :
                            st === 'confirmed' || st === 'pending_delivery' ? 'bg-blue-100 text-blue-700' :
                            st === 'shipped' ? 'bg-purple-100 text-purple-700' :
                            st === 'completed' ? 'bg-green-100 text-green-700' :
                            st === 'cancelled' ? 'bg-red-100 text-red-700' :
                            'bg-gray-100 text-gray-600'
                          }`}>
                            {st === 'pending_payment' || st === 'pending' ? '⏳ Pago pendiente' :
                             st === 'confirmed' || st === 'pending_delivery' ? '✅ Pagado' :
                             st === 'shipped' ? '🚚 Enviado' :
                             st === 'completed' ? '✅ Completado' :
                             st === 'cancelled' ? '❌ Cancelado' : st}
                          </span>
                        </div>
                        <span className="text-xs text-gray-400">{getDate(o)}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm text-gray-700">👤 {o.customer?.name || o.customer?.firstName || 'Cliente'} — {o.customer?.email || ''}</p>
                          {(o.customer?.phone) && <p className="text-xs text-gray-400">📱 {o.customer.phone}</p>}
                          {(o.customer?.address) && <p className="text-xs text-gray-400">📍 {o.customer.address}{o.customer.city ? `, ${o.customer.city}` : ''}</p>}
                          <p className="text-xs text-gray-400 mt-1">{getPaymentLabel(o.paymentMethod)}</p>
                        </div>
                        <p className="text-lg font-bold text-gray-900">${(o.total || 0).toLocaleString()}</p>
                      </div>
                      <div className="mt-2 pt-2 border-t border-gray-50">
                        {(o.items || []).map((it, j) => (
                          <p key={j} className="text-xs text-gray-500">
                            {it.name} × {it.qty} — ${(it.price * it.qty).toLocaleString()}
                            {it.customText && <span className="text-purple-500 ml-1">✏️ {it.customText}</span>}
                          </p>
                        ))}
                        {o.discount?.amount > 0 && <p className="text-xs text-green-600">🏷️ Descuento {o.discount.code}: -${Number(o.discount.amount).toLocaleString()}</p>}
                        {o.shipping && typeof o.shipping === 'object' && <p className="text-xs text-gray-500">🚚 {o.shipping.name}: {o.shipping.price > 0 ? `$${Number(o.shipping.price).toLocaleString()}` : 'Gratis'}</p>}
                        {o.customer?.notes && <p className="text-xs text-blue-500 mt-1">📝 {o.customer.notes}</p>}
                        {o.lastChangeBy && <p className="text-[11px] text-gray-400 mt-1">Último cambio: {o.lastChangeBy}</p>}
                      </div>
                      {/* Action buttons */}
                      <div className="mt-3 pt-3 border-t border-gray-100 flex flex-wrap gap-2">
                        {(st === 'pending_payment' || st === 'pending') && (
                          <>
                            <button onClick={() => updateOrderStatus(o.id, 'confirmed')} className="text-xs bg-green-50 text-green-700 border border-green-200 px-3 py-1.5 rounded-lg hover:bg-green-100 transition-colors font-medium">
                              ✅ Marcar como pagado
                            </button>
                            <button onClick={() => updateOrderStatus(o.id, 'cancelled')} className="text-xs bg-red-50 text-red-600 border border-red-200 px-3 py-1.5 rounded-lg hover:bg-red-100 transition-colors font-medium">
                              ❌ Cancelar
                            </button>
                          </>
                        )}
                        {(st === 'confirmed' || st === 'pending_delivery') && (
                          <button onClick={() => updateOrderStatus(o.id, 'shipped')} className="text-xs bg-purple-50 text-purple-700 border border-purple-200 px-3 py-1.5 rounded-lg hover:bg-purple-100 transition-colors font-medium">
                            🚚 Marcar como enviado
                          </button>
                        )}
                        {st === 'shipped' && (
                          <button onClick={() => updateOrderStatus(o.id, 'completed')} className="text-xs bg-green-50 text-green-700 border border-green-200 px-3 py-1.5 rounded-lg hover:bg-green-100 transition-colors font-medium">
                            ✅ Marcar como entregado
                          </button>
                        )}
                        {st !== 'cancelled' && st !== 'completed' && (
                          <button onClick={() => deleteOrder(o.id)} className="text-xs text-gray-400 hover:text-red-500 px-2 py-1.5 transition-colors ml-auto">
                            <Trash2 size={14} />
                          </button>
                        )}
                      </div>
                    </div>
                    )
                  })}
                </div>
              )}
            </div>
            )
          })()}

          {/* ===== CUSTOMERS ===== */}
          {activeNav === 'customers' && (
            <div className="max-w-[800px]">
              <h1 className="text-xl font-semibold text-gray-900 mb-4">Clientes <span className="text-sm font-normal text-gray-400">({customerList.length})</span></h1>
              {customerList.length === 0 ? (
                <div className="bg-white rounded-xl border border-gray-200/80 shadow-sm text-center py-16">
                  <Users size={32} className="text-gray-300 mx-auto mb-3" />
                  <p className="text-sm font-medium text-gray-900 mb-1">Todo sobre tus clientes en un solo lugar</p>
                  <p className="text-xs text-gray-500 max-w-xs mx-auto">Aquí aparecerán las personas que hagan un pedido en tu tienda.</p>
                </div>
              ) : (
                <div className="bg-white rounded-xl border border-gray-200/80 shadow-sm divide-y divide-gray-50">
                  {customerList.map(c => (
                    <div key={c.key} className="px-4 py-3 flex items-center gap-3">
                      <div className="w-9 h-9 bg-shopify-green/10 text-shopify-green rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0">
                        {(c.name || c.email || '?').charAt(0).toUpperCase()}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 truncate">{c.name || 'Cliente'}</p>
                        <p className="text-xs text-gray-500 truncate">{[c.email, c.phone].filter(Boolean).join(' · ')}</p>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <p className="text-sm font-semibold text-gray-900">${c.total.toLocaleString()}</p>
                        <p className="text-[10px] text-gray-400">{c.orders} pedido{c.orders !== 1 ? 's' : ''}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ===== ANALYTICS ===== */}
          {activeNav === 'analytics' && (
            <div className="max-w-[800px]">
              <h1 className="text-xl font-semibold text-gray-900 mb-4">Analíticas</h1>
              <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
                {[
                  { label: 'Ventas totales', value: `$${salesTotal.toLocaleString()}`, note: 'Sin pedidos cancelados' },
                  { label: 'Pedidos totales', value: String(validOrders.length), note: `${adminOrders.length - validOrders.length} cancelados` },
                  { label: 'Valor promedio del pedido', value: `$${validOrders.length ? Math.round(salesTotal / validOrders.length).toLocaleString() : 0}`, note: 'Ventas ÷ pedidos' },
                  { label: 'Clientes', value: String(customerList.length), note: 'Con al menos un pedido' },
                  { label: 'Pago pendiente', value: String(adminOrders.filter(o => o.status === 'pending_payment' || o.status === 'pending').length), note: 'Pedidos por cobrar' },
                  { label: 'Suscriptores', value: String(subscribers.length), note: 'Newsletter' },
                ].map((stat) => (
                  <div key={stat.label} className="bg-white rounded-xl border border-gray-200/80 shadow-sm p-4">
                    <p className="text-xs text-gray-500 mb-1">{stat.label}</p>
                    <p className="text-2xl font-semibold text-gray-900">{stat.value}</p>
                    <p className="text-[11px] text-gray-400 mt-1">{stat.note}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ===== SETTINGS ===== */}
          {activeNav === 'settings' && (
            <div className="max-w-[800px]">
              {settingsView === 'store-details' ? (
                <>
                  <div className="flex items-center gap-3 mb-4">
                    <button onClick={() => setSettingsView(null)} className="text-gray-500 hover:text-gray-700"><ArrowLeft size={20} /></button>
                    <h1 className="text-xl font-semibold text-gray-900">Detalles de la tienda</h1>
                  </div>
                  <div className="bg-white rounded-xl border border-gray-200/80 shadow-sm p-6 space-y-5">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1.5">Nombre de la tienda</label>
                      <input type="text" value={editName} onChange={e => setEditName(e.target.value)} className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-shopify-green" />
                      <p className="text-xs text-gray-400 mt-1">URL: {getStoreUrl()}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1.5">Moneda</label>
                      <select className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-shopify-green">
                        <option>MXN - Peso mexicano</option>
                        <option>USD - Dólar estadounidense</option>
                        <option>EUR - Euro</option>
                        <option>COP - Peso colombiano</option>
                      </select>
                    </div>
                    <div className="flex justify-end pt-2">
                      <button onClick={handleSaveName} className="px-4 py-2.5 bg-shopify-green hover:bg-shopify-green-hover text-white rounded-lg text-sm font-semibold transition-colors">
                        Guardar cambios
                      </button>
                    </div>
                  </div>
                </>
              ) : settingsView === 'payments' ? (
                <>
                  <div className="flex items-center gap-3 mb-4">
                    <button onClick={() => setSettingsView(null)} className="text-gray-500 hover:text-gray-700"><ArrowLeft size={20} /></button>
                    <h1 className="text-xl font-semibold text-gray-900">Métodos de pago</h1>
                  </div>
                  {paymentsSaved && <div className="bg-green-50 text-green-700 text-xs font-medium px-3 py-2 rounded-lg mb-3">✅ Métodos de pago guardados</div>}
                  <div className="space-y-3">
                    {paymentMethods.map(pm => (
                      <div key={pm.id} className={`bg-white rounded-xl border-2 shadow-sm overflow-hidden transition-colors ${pm.active ? 'border-shopify-green' : 'border-gray-200/80'}`}>
                        <div className="p-4 flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <span className="text-2xl">{pm.icon}</span>
                            <div>
                              <p className="text-sm font-medium text-gray-900">{pm.name}</p>
                              <p className="text-xs text-gray-500">{pm.desc}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            {pm.id !== 'cash' && (
                              <button
                                onClick={() => setEditingPayment(editingPayment === pm.id ? null : pm.id)}
                                className="text-xs text-gray-400 hover:text-gray-600 px-2 py-1"
                              >
                                ⚙️ Configurar
                              </button>
                            )}
                            <button
                              onClick={() => {
                                const updated = paymentMethods.map(p => p.id === pm.id ? { ...p, active: !p.active } : p)
                                setPaymentMethods(updated)
                                branchSet('payments', updated)
                                localStorage.setItem('shopyfi_payments', JSON.stringify(updated))
                                markDone('payments')
                                logAct(`${pm.active ? 'Desactivó' : 'Activó'} el método de pago ${pm.name}`)
                                setPaymentsSaved(true)
                                setTimeout(() => setPaymentsSaved(false), 2000)
                                cloudSync()
                              }}
                              className={`text-xs px-3 py-1.5 rounded-lg font-medium transition-colors ${
                                pm.active ? 'bg-shopify-green text-white' : 'border border-gray-200 text-gray-600 hover:border-shopify-green hover:text-shopify-green'
                              }`}
                            >
                              {pm.active ? '✓ Activo' : 'Activar'}
                            </button>
                          </div>
                        </div>

                        {/* Config panel */}
                        {editingPayment === pm.id && (
                          <div className="border-t border-gray-100 bg-gray-50 p-4 space-y-3">
                            {pm.id === 'paypal' && (
                              <div>
                                <label className="block text-xs font-medium text-gray-600 mb-1">Email de PayPal</label>
                                <input
                                  value={pm.config.email || ''}
                                  onChange={e => {
                                    const updated = paymentMethods.map(p => p.id === 'paypal' ? { ...p, config: { ...p.config, email: e.target.value } } : p)
                                    setPaymentMethods(updated)
                                  }}
                                  placeholder="tu@email.com"
                                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-shopify-green"
                                />
                                <p className="text-[10px] text-gray-400 mt-1">Los clientes serán redirigidos a PayPal para pagar.</p>
                              </div>
                            )}
                            {pm.id === 'stripe' && (
                              <div>
                                <label className="block text-xs font-medium text-gray-600 mb-1">Stripe Publishable Key</label>
                                <input
                                  value={pm.config.publishableKey || ''}
                                  onChange={e => {
                                    const updated = paymentMethods.map(p => p.id === 'stripe' ? { ...p, config: { ...p.config, publishableKey: e.target.value } } : p)
                                    setPaymentMethods(updated)
                                  }}
                                  placeholder="pk_live_..."
                                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-shopify-green font-mono text-xs"
                                />
                                <p className="text-[10px] text-gray-400 mt-1">Encuéntrala en dashboard.stripe.com → Developers → API keys</p>
                              </div>
                            )}
                            {pm.id === 'mercadopago' && (
                              <div>
                                <label className="block text-xs font-medium text-gray-600 mb-1">Public Key de Mercado Pago</label>
                                <input
                                  value={pm.config.publicKey || ''}
                                  onChange={e => {
                                    const updated = paymentMethods.map(p => p.id === 'mercadopago' ? { ...p, config: { ...p.config, publicKey: e.target.value } } : p)
                                    setPaymentMethods(updated)
                                  }}
                                  placeholder="APP_USR-..."
                                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-shopify-green font-mono text-xs"
                                />
                                <p className="text-[10px] text-gray-400 mt-1">Encuéntrala en mercadopago.com.mx → Tu negocio → Credenciales</p>
                              </div>
                            )}
                            {pm.id === 'transfer' && (
                              <>
                                <div>
                                  <label className="block text-xs font-medium text-gray-600 mb-1">Banco</label>
                                  <input
                                    value={pm.config.bank || ''}
                                    onChange={e => {
                                      const updated = paymentMethods.map(p => p.id === 'transfer' ? { ...p, config: { ...p.config, bank: e.target.value } } : p)
                                      setPaymentMethods(updated)
                                    }}
                                    placeholder="Ej: BBVA, Banorte, Nu..."
                                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-shopify-green"
                                  />
                                </div>
                                <div>
                                  <label className="block text-xs font-medium text-gray-600 mb-1">CLABE interbancaria</label>
                                  <input
                                    value={pm.config.clabe || ''}
                                    onChange={e => {
                                      const updated = paymentMethods.map(p => p.id === 'transfer' ? { ...p, config: { ...p.config, clabe: e.target.value } } : p)
                                      setPaymentMethods(updated)
                                    }}
                                    placeholder="18 dígitos"
                                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-shopify-green font-mono"
                                  />
                                </div>
                                <div>
                                  <label className="block text-xs font-medium text-gray-600 mb-1">Titular de la cuenta</label>
                                  <input
                                    value={pm.config.holder || ''}
                                    onChange={e => {
                                      const updated = paymentMethods.map(p => p.id === 'transfer' ? { ...p, config: { ...p.config, holder: e.target.value } } : p)
                                      setPaymentMethods(updated)
                                    }}
                                    placeholder="Nombre completo del titular"
                                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-shopify-green"
                                  />
                                </div>
                              </>
                            )}
                            <button
                              onClick={() => {
                                branchSet('payments', paymentMethods)
                                localStorage.setItem('shopyfi_payments', JSON.stringify(paymentMethods))
                                setEditingPayment(null)
                                logAct('Cambió la configuración de un método de pago')
                                setPaymentsSaved(true)
                                setTimeout(() => setPaymentsSaved(false), 2000)
                                cloudSync()
                              }}
                              className="text-xs bg-shopify-green text-white px-4 py-1.5 rounded-lg hover:bg-shopify-green-hover transition-colors font-medium"
                            >
                              Guardar configuración
                            </button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </>
              ) : settingsView === 'domains' ? (
                <>
                  <div className="flex items-center gap-3 mb-4">
                    <button onClick={() => setSettingsView(null)} className="text-gray-500 hover:text-gray-700"><ArrowLeft size={20} /></button>
                    <h1 className="text-xl font-semibold text-gray-900">Dominios</h1>
                  </div>
                  <div className="bg-white rounded-xl border border-gray-200/80 shadow-sm p-5 mb-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <a href={getStoreUrl()} target="_blank" rel="noopener noreferrer" className="text-sm font-medium text-shopify-green hover:underline">{window.location.host}/tienda</a>
                        <p className="text-xs text-gray-500 mt-0.5">Dominio actual · Vercel</p>
                      </div>
                      <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-medium">Activo</span>
                    </div>
                  </div>
                  <div className="bg-white rounded-xl border border-gray-200/80 shadow-sm p-5">
                    <h3 className="text-sm font-semibold text-gray-900 mb-3">Agregar dominio personalizado</h3>
                    <p className="text-sm text-gray-600">Un dominio propio (por ejemplo mitienda.com) se conecta desde el panel de Vercel, en Settings → Domains de tu proyecto, y luego se configuran los registros DNS que Vercel indique.</p>
                    <button onClick={() => markDone('domain')} className="mt-3 text-xs font-medium text-shopify-green hover:underline">
                      Ya lo configuré
                    </button>
                  </div>
                </>
              ) : settingsView === 'shipping' ? (
                <>
                  <div className="flex items-center gap-3 mb-4">
                    <button onClick={() => { setSettingsView(null); setShowShippingForm(false) }} className="text-gray-500 hover:text-gray-700"><ArrowLeft size={20} /></button>
                    <h1 className="text-xl font-semibold text-gray-900">Envío y entrega</h1>
                  </div>
                  <div className="bg-white rounded-xl border border-gray-200/80 shadow-sm p-5 mb-4">
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <h3 className="text-sm font-semibold text-gray-900">Tarifas de envío</h3>
                        <p className="text-xs text-gray-500 mt-0.5">Configura cuánto cobras por envío.</p>
                      </div>
                      <button onClick={() => setShowShippingForm(true)} className="text-xs bg-shopify-green hover:bg-shopify-green-hover text-white px-3 py-1.5 rounded-lg font-medium transition-colors flex items-center gap-1">
                        <Plus size={12} /> Agregar tarifa
                      </button>
                    </div>

                    {showShippingForm && (
                      <div className="border border-shopify-green/30 bg-green-50/30 rounded-lg p-4 mb-4 space-y-3">
                        <div>
                          <label className="block text-xs font-medium text-gray-700 mb-1">Nombre de la tarifa *</label>
                          <input type="text" value={shippingForm.name} onChange={e => setShippingForm({...shippingForm, name: e.target.value})} placeholder="Ej. Envío estándar" className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-shopify-green" />
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="block text-xs font-medium text-gray-700 mb-1">Tiempo de entrega</label>
                            <input type="text" value={shippingForm.time} onChange={e => setShippingForm({...shippingForm, time: e.target.value})} placeholder="Ej. 3-5 días hábiles" className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-shopify-green" />
                          </div>
                          <div>
                            <label className="block text-xs font-medium text-gray-700 mb-1">Precio ($)</label>
                            <input type="number" value={shippingForm.price} onChange={e => setShippingForm({...shippingForm, price: e.target.value})} placeholder="0 = gratis" className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-shopify-green" />
                          </div>
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-gray-700 mb-1">Compra mínima ($)</label>
                          <input type="number" min="0" value={shippingForm.minPurchase || ''} onChange={e => setShippingForm({...shippingForm, minPurchase: e.target.value})} placeholder="Opcional — ej. 499 para envío gratis desde $499" className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-shopify-green" />
                        </div>
                        <div className="flex justify-end gap-2">
                          <button onClick={() => { setShowShippingForm(false); setShippingForm({ name: '', time: '', price: '' }) }} className="px-3 py-1.5 border border-gray-200 rounded-lg text-xs hover:bg-gray-50">Cancelar</button>
                          <button onClick={handleAddShippingRate} disabled={!shippingForm.name} className="px-3 py-1.5 bg-shopify-green hover:bg-shopify-green-hover disabled:opacity-50 text-white rounded-lg text-xs font-semibold transition-colors">Guardar</button>
                        </div>
                      </div>
                    )}

                    {shippingRates.length > 0 ? (
                      <div className="space-y-2">
                        {shippingRates.map(rate => (
                          <div key={rate.id} className="flex items-center justify-between py-3 px-4 rounded-lg border border-gray-100 hover:bg-gray-50">
                            <div>
                              <p className="text-sm font-medium text-gray-900">{rate.name}</p>
                              <p className="text-xs text-gray-500">{rate.time}{rate.minPurchase > 0 ? ` · En compras desde $${rate.minPurchase.toLocaleString()}` : ''}</p>
                            </div>
                            <div className="flex items-center gap-3">
                              <span className="text-sm font-semibold text-gray-900">{rate.price === 0 ? 'Gratis' : `$${rate.price}`}</span>
                              <button onClick={() => handleDeleteShippingRate(rate.id)} className="text-gray-400 hover:text-red-500 transition-colors"><Trash2 size={14} /></button>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-8">
                        <Package size={24} className="text-gray-300 mx-auto mb-2" />
                        <p className="text-xs text-gray-500">No hay tarifas de envío. Agrega una para que tus clientes puedan recibir sus pedidos.</p>
                      </div>
                    )}
                  </div>

                  <div className="bg-white rounded-xl border border-gray-200/80 shadow-sm p-5">
                    <h3 className="text-sm font-semibold text-gray-900 mb-1">Opciones de entrega</h3>
                    <p className="text-xs text-gray-500 mb-4">Configura cómo se entregan los pedidos.</p>
                    <div className="space-y-3">
                      {[
                        { key: 'pickup', label: 'Recoger en tienda', desc: 'Los clientes recogen su pedido en tu ubicación' },
                        { key: 'local', label: 'Entrega local', desc: 'Entregas dentro de tu ciudad o zona' },
                      ].map(opt => (
                        <div key={opt.key} className="flex items-center justify-between py-3 px-4 rounded-lg border border-gray-100 hover:bg-gray-50">
                          <div>
                            <p className="text-sm font-medium text-gray-900">{opt.label}</p>
                            <p className="text-xs text-gray-500">{opt.desc}</p>
                          </div>
                          <button onClick={() => handleToggleDelivery(opt.key)} className={`w-9 h-5 rounded-full relative transition-colors ${deliveryOptions[opt.key] ? 'bg-shopify-green' : 'bg-gray-300'}`}>
                            <div className={`w-4 h-4 bg-white rounded-full absolute top-0.5 transition-all shadow-sm ${deliveryOptions[opt.key] ? 'right-0.5' : 'left-0.5'}`} />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              ) : settingsView === 'notifications' ? (
                <>
                  <div className="flex items-center gap-3 mb-4">
                    <button onClick={() => setSettingsView(null)} className="text-gray-500 hover:text-gray-700"><ArrowLeft size={20} /></button>
                    <h1 className="text-xl font-semibold text-gray-900">Notificaciones</h1>
                  </div>
                  <div className="bg-white rounded-xl border border-gray-200/80 shadow-sm p-5 mb-4">
                    <h3 className="text-sm font-semibold text-gray-900 mb-1">Notificaciones al cliente</h3>
                    <p className="text-xs text-gray-500 mb-4">Emails automáticos que reciben tus clientes.</p>
                    <div className="space-y-2">
                      {[
                        { key: 'orderConfirm', label: 'Confirmación de pedido', desc: 'Se envía cuando un cliente hace una compra' },
                        { key: 'orderShipped', label: 'Pedido enviado', desc: 'Email al cliente cuando marcas un pedido como enviado' },
                        { key: 'orderDelivered', label: 'Pedido entregado', desc: 'Email al cliente cuando marcas un pedido como entregado' },
                        { key: 'abandoned', label: 'Carrito abandonado', desc: 'Recordatorio para clientes que no completaron su compra' },
                        { key: 'accountCreated', label: 'Cuenta creada', desc: 'Bienvenida cuando un cliente crea una cuenta' },
                      ].map(n => (
                        <div key={n.key} className="flex items-center justify-between py-3 px-4 rounded-lg border border-gray-100 hover:bg-gray-50">
                          <div>
                            <p className="text-sm font-medium text-gray-900">{n.label}</p>
                            <p className="text-xs text-gray-500">{n.desc}</p>
                          </div>
                          <button onClick={() => handleToggleNotification(n.key)} className={`w-9 h-5 rounded-full relative transition-colors ${notifications[n.key] ? 'bg-shopify-green' : 'bg-gray-300'}`}>
                            <div className={`w-4 h-4 bg-white rounded-full absolute top-0.5 transition-all shadow-sm ${notifications[n.key] ? 'right-0.5' : 'left-0.5'}`} />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="bg-white rounded-xl border border-gray-200/80 shadow-sm p-5">
                    <h3 className="text-sm font-semibold text-gray-900 mb-1">Notificaciones al administrador</h3>
                    <p className="text-xs text-gray-500 mb-4">Emails que tú recibes sobre tu tienda.</p>
                    <div className="mb-3">
                      <label className="block text-xs font-medium text-gray-700 mb-1">Email donde recibes los avisos</label>
                      <input
                        type="email"
                        value={notifications.adminEmail || ''}
                        onChange={e => setNotifications({ ...notifications, adminEmail: e.target.value })}
                        onBlur={() => {
                          const updated = { ...notifications, adminEmail: (notifications.adminEmail || '').trim() }
                          setNotifications(updated)
                          localStorage.setItem('shopyfi_notifications', JSON.stringify(updated))
                          cloudSync()
                        }}
                        placeholder="tu@email.com"
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-shopify-green"
                      />
                      <p className="text-[11px] text-gray-500 mt-1.5">Se usa para el aviso de "Nuevo pedido". Necesita que el email (EmailJS) esté configurado en Marketing, y cada aviso cuenta dentro de tu límite mensual de envíos.</p>
                    </div>
                    <div className="mb-3">
                      <label className="block text-xs font-medium text-gray-700 mb-1">Avisar de inventario bajo cuando queden</label>
                      <div className="flex items-center gap-2">
                        <input
                          type="number"
                          min="1"
                          max="999"
                          value={notifications.lowStockAt ?? 3}
                          onChange={e => setNotifications({ ...notifications, lowStockAt: e.target.value })}
                          onBlur={() => {
                            const updated = { ...notifications, lowStockAt: lowStockLimit(notifications) }
                            setNotifications(updated)
                            localStorage.setItem('shopyfi_notifications', JSON.stringify(updated))
                            cloudSync()
                          }}
                          className="w-20 px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-shopify-green"
                        />
                        <span className="text-xs text-gray-500">unidades o menos</span>
                      </div>
                      <p className="text-[11px] text-gray-500 mt-1.5">El aviso aparece siempre en el inicio del panel. Por email solo si activas "Inventario bajo" aquí abajo.</p>
                    </div>
                    <div className="space-y-2">
                      {[
                        { key: 'adminNewOrder', label: 'Nuevo pedido', desc: 'Recibe un aviso cada vez que un cliente compra' },
                        { key: 'adminLowStock', label: 'Inventario bajo', desc: 'Email cuando un pedido deja un producto con pocas unidades' },
                      ].map(n => (
                        <div key={n.key} className="flex items-center justify-between py-3 px-4 rounded-lg border border-gray-100 hover:bg-gray-50">
                          <div>
                            <p className="text-sm font-medium text-gray-900">{n.label}</p>
                            <p className="text-xs text-gray-500">{n.desc}</p>
                          </div>
                          <button onClick={() => handleToggleNotification(n.key)} className={`w-9 h-5 rounded-full relative transition-colors ${notifications[n.key] ? 'bg-shopify-green' : 'bg-gray-300'}`}>
                            <div className={`w-4 h-4 bg-white rounded-full absolute top-0.5 transition-all shadow-sm ${notifications[n.key] ? 'right-0.5' : 'left-0.5'}`} />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              ) : settingsView === 'users' ? (
                <>
                  <div className="flex items-center gap-3 mb-4">
                    <button onClick={() => setSettingsView(null)} className="text-gray-500 hover:text-gray-700"><ArrowLeft size={20} /></button>
                    <h1 className="text-xl font-semibold text-gray-900">Usuarios y permisos</h1>
                  </div>
                  <div className="bg-white rounded-xl border border-gray-200/80 shadow-sm p-5 mb-4">
                    <h3 className="text-sm font-semibold text-gray-900 mb-1">Propietario de la tienda</h3>
                    <p className="text-xs text-gray-500 mb-4">La persona con acceso total a la tienda.</p>
                    <div className="flex items-center gap-3 py-3 px-4 rounded-lg border border-gray-100">
                      <div className="w-10 h-10 bg-shopify-green rounded-full flex items-center justify-center text-white font-bold text-sm">
                        {storeName.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-900">Administrador</p>
                        <p className="text-xs text-gray-500">Acceso completo · PIN protegido</p>
                      </div>
                      <span className="ml-auto text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-medium">Propietario</span>
                    </div>
                    {isOwner && (
                      <div className="mt-3">
                        {pinMessage && (
                          <p className={`text-xs rounded-lg px-3 py-2 mb-2 ${pinMessage.ok ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-red-50 text-red-600 border border-red-200'}`}>{pinMessage.text}</p>
                        )}
                        {!showPinForm ? (
                          <button onClick={() => { setShowPinForm(true); setPinMessage(null) }} className="text-xs font-medium text-shopify-green hover:underline">
                            Cambiar PIN
                          </button>
                        ) : (
                          <div className="bg-gray-50 rounded-lg p-4">
                            <label className="block text-xs font-medium text-gray-700 mb-1">PIN nuevo (4 dígitos)</label>
                            <input
                              type="text"
                              inputMode="numeric"
                              autoComplete="off"
                              maxLength={4}
                              value={newPin}
                              onChange={e => setNewPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
                              placeholder="0000"
                              className="w-28 px-3 py-2 border border-gray-200 rounded-lg text-sm font-mono tracking-widest focus:outline-none focus:ring-2 focus:ring-shopify-green"
                            />
                            <p className="text-[11px] text-gray-500 mt-1.5">El PIN anterior dejará de funcionar. Tu personal conserva sus propios PIN.</p>
                            <div className="flex gap-2 mt-3">
                              <button onClick={() => { setShowPinForm(false); setNewPin('') }} className="px-3 py-1.5 border border-gray-200 rounded-lg text-xs hover:bg-white">Cancelar</button>
                              <button onClick={handleChangePin} disabled={newPin.length !== 4 || pinChanging} className="px-3 py-1.5 bg-shopify-green hover:bg-shopify-green-hover disabled:opacity-50 text-white rounded-lg text-xs font-semibold transition-colors">
                                {pinChanging ? 'Cambiando…' : 'Cambiar PIN'}
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                  <div className="bg-white rounded-xl border border-gray-200/80 shadow-sm p-5">
                    <div className="flex items-center justify-between mb-3 gap-3">
                      <div>
                        <h3 className="text-sm font-semibold text-gray-900">Personal</h3>
                        <p className="text-xs text-gray-500">Invita a otras personas a ayudar a administrar tu tienda. Cada una entra con su propio PIN.</p>
                      </div>
                      {isOwner && !showInviteForm && (
                        <button onClick={() => setShowInviteForm(true)} className="flex-shrink-0 text-xs bg-shopify-green hover:bg-shopify-green-hover text-white px-3 py-1.5 rounded-lg font-medium transition-colors flex items-center gap-1">
                          <Plus size={12} /> Invitar
                        </button>
                      )}
                    </div>

                    {isOwner && showInviteForm && (
                      <div className="bg-gray-50 rounded-lg p-4 mb-3">
                        <label className="block text-xs font-medium text-gray-700 mb-1">Nombre de la persona *</label>
                        <input
                          type="text"
                          autoFocus
                          value={inviteName}
                          onChange={e => setInviteName(e.target.value)}
                          onKeyDown={e => e.key === 'Enter' && handleInviteStaff()}
                          placeholder="Ej. Ana López"
                          maxLength={40}
                          className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-shopify-green"
                        />
                        <label className="block text-xs font-medium text-gray-700 mb-1 mt-3">Qué puede hacer</label>
                        <select value={inviteRole} onChange={e => setInviteRole(e.target.value)} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-shopify-green">
                          {Object.entries(STAFF_ROLES).map(([key, r]) => <option key={key} value={key}>{r.label} — {r.desc}</option>)}
                        </select>
                        <p className="text-[11px] text-gray-500 mt-1.5">Se creará un PIN de 4 dígitos para que entre al panel desde su propio dispositivo.</p>
                        <div className="flex justify-end gap-2 mt-3">
                          <button onClick={() => { setShowInviteForm(false); setInviteName('') }} className="px-3 py-1.5 border border-gray-200 rounded-lg text-xs hover:bg-white">Cancelar</button>
                          <button onClick={handleInviteStaff} disabled={!inviteName.trim() || inviting} className="px-3 py-1.5 bg-shopify-green hover:bg-shopify-green-hover disabled:opacity-50 text-white rounded-lg text-xs font-semibold transition-colors">
                            {inviting ? 'Creando…' : 'Crear invitación'}
                          </button>
                        </div>
                      </div>
                    )}

                    {staff.length === 0 ? (
                      <div className="text-center py-8">
                        <Users size={24} className="text-gray-300 mx-auto mb-2" />
                        <p className="text-xs text-gray-500">No has invitado a nadie todavía.</p>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {staff.map(m => {
                          const pinVisible = isOwner && shownPins.includes(m.id)
                          return (
                            <div key={m.id} className={`py-3 px-4 rounded-lg border ${newStaffId === m.id ? 'border-shopify-green bg-green-50/40' : 'border-gray-100'}`}>
                              <div className="flex items-center gap-3">
                                <div className="w-9 h-9 bg-gray-100 text-gray-600 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0">
                                  {m.name.charAt(0).toUpperCase()}
                                </div>
                                <div className="flex-1 min-w-0">
                                  <p className="text-sm font-medium text-gray-900 truncate">{m.name}</p>
                                  <p className="text-xs text-gray-500">
                                    {STAFF_ROLES[roleOf(m)].label} · PIN <span className="font-mono">{pinVisible ? m.pin : '••••'}</span>
                                  </p>
                                </div>
                                {isOwner && (
                                  <div className="flex items-center gap-1 flex-shrink-0">
                                    <select
                                      value={roleOf(m)}
                                      onChange={e => handleStaffRole(m, e.target.value)}
                                      title="Qué puede hacer"
                                      className="text-xs border border-gray-200 rounded-lg px-2 py-1 bg-white text-gray-700 focus:outline-none focus:ring-2 focus:ring-shopify-green max-w-[150px]"
                                    >
                                      {Object.entries(STAFF_ROLES).map(([key, r]) => <option key={key} value={key}>{r.label}</option>)}
                                    </select>
                                    <button
                                      onClick={() => setShownPins(prev => prev.includes(m.id) ? prev.filter(x => x !== m.id) : [...prev, m.id])}
                                      title={pinVisible ? 'Ocultar PIN' : 'Ver PIN'}
                                      className="p-1.5 text-gray-400 hover:text-gray-700 transition-colors"
                                    >
                                      <Eye size={14} />
                                    </button>
                                    <button onClick={() => handleRemoveStaff(m)} title="Quitar acceso" className="p-1.5 text-gray-400 hover:text-red-500 transition-colors">
                                      <Trash2 size={14} />
                                    </button>
                                  </div>
                                )}
                              </div>
                              {isOwner && newStaffId === m.id && (
                                <div className="mt-3 pt-3 border-t border-green-200/70">
                                  <p className="text-xs text-gray-600 mb-2">Invitación creada. Envíale su PIN para que pueda entrar:</p>
                                  <div className="flex flex-wrap gap-2">
                                    <button onClick={() => copyStaffInvite(m)} className="text-xs border border-gray-200 bg-white hover:bg-gray-50 px-3 py-1.5 rounded-lg font-medium transition-colors">
                                      {copiedStaffId === m.id ? '✅ Copiado' : 'Copiar invitación'}
                                    </button>
                                    <a href={`https://wa.me/?text=${encodeURIComponent(staffMessage(m))}`} target="_blank" rel="noopener noreferrer" className="text-xs bg-shopify-green hover:bg-shopify-green-hover text-white px-3 py-1.5 rounded-lg font-medium transition-colors">
                                      Enviar por WhatsApp
                                    </a>
                                    <button onClick={() => setNewStaffId(null)} className="text-xs text-gray-500 hover:text-gray-700 px-2 py-1.5">Listo</button>
                                  </div>
                                </div>
                              )}
                            </div>
                          )
                        })}
                      </div>
                    )}
                    {!isOwner && <p className="text-[11px] text-gray-400 mt-3">Solo el propietario puede invitar o quitar personal.</p>}
                  </div>

                  <div className="bg-white rounded-xl border border-gray-200/80 shadow-sm p-5 mt-4">
                    <div className="flex items-center justify-between mb-3 gap-3">
                      <div>
                        <h3 className="text-sm font-semibold text-gray-900">Actividad</h3>
                        <p className="text-xs text-gray-500">Lo que se ha hecho en el panel y quién lo hizo.</p>
                      </div>
                      <button onClick={refreshActivity} disabled={activityLoading} className="flex-shrink-0 text-xs bg-gray-100 hover:bg-gray-200 disabled:opacity-50 text-gray-600 px-3 py-1.5 rounded-lg transition-colors">
                        {activityLoading ? 'Cargando…' : 'Actualizar'}
                      </button>
                    </div>
                    {activity.length === 0 ? (
                      <p className="text-xs text-gray-500 text-center py-6">{activityLoading ? 'Cargando actividad…' : 'Todavía no hay actividad registrada.'}</p>
                    ) : (
                      <div className="divide-y divide-gray-50 max-h-[420px] overflow-y-auto">
                        {activity.slice(0, 100).map(a => (
                          <div key={a.id} className="py-2.5 flex items-start gap-3">
                            <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 ${a.role === 'owner' ? 'bg-shopify-green text-white' : 'bg-gray-100 text-gray-600'}`}>
                              {(a.actor || '?').charAt(0).toUpperCase()}
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-sm text-gray-900"><span className="font-medium">{a.actor}</span> <span className="text-gray-600">· {a.text}</span></p>
                              <p className="text-[11px] text-gray-400">{new Date(a.at).toLocaleString('es-MX', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </>
              ) : settingsView === 'socials' ? (
                <>
                  <div className="flex items-center gap-3 mb-4">
                    <button onClick={() => setSettingsView(null)} className="text-gray-500 hover:text-gray-700"><ArrowLeft size={20} /></button>
                    <h1 className="text-xl font-semibold text-gray-900">Redes sociales</h1>
                  </div>
                  <div className="bg-white rounded-xl border border-gray-200/80 shadow-sm p-6 space-y-5">
                    <p className="text-xs text-gray-500">Los enlaces aparecerán en el footer de tu tienda.</p>
                    {[
                      { key: 'instagram', label: 'Instagram', icon: '📷', placeholder: 'https://instagram.com/tu_cuenta' },
                      { key: 'facebook', label: 'Facebook', icon: '📘', placeholder: 'https://facebook.com/tu_pagina' },
                      { key: 'twitter', label: 'Twitter / X', icon: '🐦', placeholder: 'https://x.com/tu_cuenta' },
                      { key: 'tiktok', label: 'TikTok', icon: '🎵', placeholder: 'https://tiktok.com/@tu_cuenta' },
                      { key: 'whatsapp', label: 'WhatsApp', icon: '💬', placeholder: 'https://wa.me/529991234567' },
                    ].map(s => (
                      <div key={s.key}>
                        <label className="block text-sm font-medium text-gray-700 mb-1.5">{s.icon} {s.label}</label>
                        <input
                          type="url"
                          value={socials[s.key] || ''}
                          onChange={e => setSocials({ ...socials, [s.key]: e.target.value })}
                          placeholder={s.placeholder}
                          className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-shopify-green"
                        />
                      </div>
                    ))}
                    <div className="flex justify-end pt-2">
                      <button
                        onClick={() => {
                          localStorage.setItem('shopyfi_socials', JSON.stringify(socials))
                          logAct('Cambió las redes sociales')
                          cloudSync()
                          alert('✅ Redes sociales guardadas')
                        }}
                        className="px-4 py-2.5 bg-shopify-green hover:bg-shopify-green-hover text-white rounded-lg text-sm font-semibold transition-colors"
                      >
                        Guardar
                      </button>
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <h1 className="text-xl font-semibold text-gray-900 mb-4">Configuración</h1>
                  <div className="space-y-2">
                    {[
                      { icon: Store, title: 'Detalles de la tienda', desc: 'Nombre, dirección, moneda y más', view: 'store-details' },
                      { icon: CreditCard, title: 'Pagos', desc: 'Proveedores de pago aceptados', view: 'payments' },
                      { icon: Package, title: 'Envío y entrega', desc: 'Tarifas y zonas de envío', view: 'shipping' },
                      { icon: Globe, title: 'Dominios', desc: 'Administra los dominios de tu tienda', view: 'domains' },
                      { icon: Bell, title: 'Notificaciones', desc: 'Emails automáticos a clientes y staff', view: 'notifications' },
                      { icon: Users, title: 'Usuarios y permisos', desc: 'Administra quién puede acceder a tu tienda', view: 'users' },
                      { icon: ExternalLink, title: 'Redes sociales', desc: 'Instagram, Facebook, Twitter/X', view: 'socials' },
                    ].map(({ icon: Icon, title, desc, view }) => (
                      <button key={title} onClick={() => view && setSettingsView(view)} className="w-full flex items-center gap-4 bg-white rounded-xl border border-gray-200/80 shadow-sm p-4 hover:bg-gray-50 transition-colors text-left">
                        <div className="w-9 h-9 rounded-lg bg-gray-100 flex items-center justify-center flex-shrink-0">
                          <Icon size={18} className="text-gray-500" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-gray-900">{title}</p>
                          <p className="text-xs text-gray-500">{desc}</p>
                        </div>
                        <ChevronRight size={16} className="text-gray-400 flex-shrink-0" />
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>
          )}

          {/* ===== ONLINE STORE ===== */}
          {activeNav === 'online-store' && (
            <div className="max-w-[800px]">
              {themeCustomizing ? (
                <>
                  <div className="flex items-center gap-3 mb-4">
                    <button onClick={() => setThemeCustomizing(false)} className="text-gray-500 hover:text-gray-700"><ArrowLeft size={20} /></button>
                    <h1 className="text-xl font-semibold text-gray-900">Personalizar tema</h1>
                  </div>

                  {/* Live preview */}
                  <div className="bg-white rounded-xl border border-gray-200/80 shadow-sm overflow-hidden mb-4">
                    <div className="relative h-40 overflow-hidden">
                      <img src={theme.heroImage} alt="Preview" className="w-full h-full object-cover" />
                      <div className="absolute inset-0 bg-black/40" />
                      <div className="absolute inset-0 flex items-center px-6">
                        <div className="text-white">
                          <p className="text-[10px] uppercase tracking-widest text-white/70">{theme.heroLabel}</p>
                          <p className="text-lg font-bold leading-tight mt-1">{theme.heroTitle}</p>
                          <p className="text-[11px] text-white/70 mt-1">{theme.heroSubtitle}</p>
                          <span className={`inline-block mt-2 text-[10px] font-semibold px-3 py-1 ${theme.buttonStyle === 'rounded' ? 'rounded-lg' : 'rounded-none'}`} style={{ backgroundColor: theme.primaryColor, color: 'white' }}>
                            Ver catálogo
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="px-4 py-2 border-t border-gray-100 flex items-center justify-between">
                      <span className="text-[10px] text-gray-400">Vista previa en vivo</span>
                      <Link to="/tienda" className="text-[10px] text-shopify-green hover:underline flex items-center gap-1"><Eye size={10} /> Ver completa</Link>
                    </div>
                  </div>

                  {/* Color */}
                  <div className="bg-white rounded-xl border border-gray-200/80 shadow-sm p-5 mb-4">
                    <h3 className="text-sm font-semibold text-gray-900 mb-3">Color principal</h3>
                    <div className="flex items-center gap-3">
                      <input type="color" value={theme.primaryColor} onChange={e => setTheme({...theme, primaryColor: e.target.value})} className="w-10 h-10 rounded-lg border border-gray-200 cursor-pointer" />
                      <input type="text" value={theme.primaryColor} onChange={e => setTheme({...theme, primaryColor: e.target.value})} className="w-28 px-3 py-2 border border-gray-200 rounded-lg text-sm font-mono" />
                      <div className="flex gap-2 ml-2">
                        {['#008060', '#5c6ac4', '#e63946', '#f4a261', '#2d3436', '#6c5ce7'].map(c => (
                          <button key={c} onClick={() => setTheme({...theme, primaryColor: c})} className={`w-7 h-7 rounded-full border-2 transition-all ${theme.primaryColor === c ? 'border-gray-900 scale-110' : 'border-transparent hover:scale-105'}`} style={{ backgroundColor: c }} />
                        ))}
                      </div>
                    </div>
                    <p className="text-xs text-gray-400 mt-2">Se aplica a botones, links y acentos de tu tienda.</p>
                  </div>

                  {/* Announcement bar */}
                  <div className="bg-white rounded-xl border border-gray-200/80 shadow-sm p-5 mb-4">
                    <h3 className="text-sm font-semibold text-gray-900 mb-1">Barra de anuncio</h3>
                    <p className="text-xs text-gray-400 mb-3">Se muestra arriba de la tienda. Déjala vacía si no quieres mostrarla.</p>
                    <input type="text" value={theme.announcementBar || ''} onChange={e => setTheme({...theme, announcementBar: e.target.value})} placeholder="Ej. Envío gratis en compras +$499 🚚" className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-shopify-green" />
                  </div>

                  {/* Hero section */}
                  <div className="bg-white rounded-xl border border-gray-200/80 shadow-sm p-5 mb-4">
                    <h3 className="text-sm font-semibold text-gray-900 mb-3">Sección hero (inicio)</h3>
                    <div className="space-y-4">
                      <div>
                        <label className="block text-xs font-medium text-gray-600 mb-1">Etiqueta superior</label>
                        <input type="text" value={theme.heroLabel} onChange={e => setTheme({...theme, heroLabel: e.target.value})} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-shopify-green" />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-gray-600 mb-1">Título principal</label>
                        <input type="text" value={theme.heroTitle} onChange={e => setTheme({...theme, heroTitle: e.target.value})} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-shopify-green" />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-gray-600 mb-1">Subtítulo</label>
                        <input type="text" value={theme.heroSubtitle} onChange={e => setTheme({...theme, heroSubtitle: e.target.value})} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-shopify-green" />
                      </div>
                      <ImageUploader
                        label="Imagen del hero"
                        value={theme.heroImage}
                        onChange={url => setTheme({...theme, heroImage: url})}
                      />
                    </div>
                  </div>

                  {/* Banner */}
                  <div className="bg-white rounded-xl border border-gray-200/80 shadow-sm p-5 mb-4">
                    <h3 className="text-sm font-semibold text-gray-900 mb-3">Banner promocional</h3>
                    <div className="space-y-4">
                      <div>
                        <label className="block text-xs font-medium text-gray-600 mb-1">Título del banner</label>
                        <input type="text" value={theme.bannerTitle} onChange={e => setTheme({...theme, bannerTitle: e.target.value})} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-shopify-green" />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-gray-600 mb-1">Subtítulo del banner</label>
                        <input type="text" value={theme.bannerSubtitle} onChange={e => setTheme({...theme, bannerSubtitle: e.target.value})} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-shopify-green" />
                      </div>
                      <ImageUploader
                        label="Imagen del banner"
                        value={theme.bannerImage}
                        onChange={url => setTheme({...theme, bannerImage: url})}
                      />
                    </div>
                  </div>

                  {/* Button style */}
                  <div className="bg-white rounded-xl border border-gray-200/80 shadow-sm p-5 mb-4">
                    <h3 className="text-sm font-semibold text-gray-900 mb-3">Estilo de botones</h3>
                    <div className="flex gap-3">
                      <button onClick={() => setTheme({...theme, buttonStyle: 'rounded'})} className={`flex-1 py-3 border-2 rounded-xl text-sm font-medium transition-all ${theme.buttonStyle === 'rounded' ? 'border-shopify-green bg-green-50 text-shopify-green' : 'border-gray-200 text-gray-600 hover:border-gray-300'}`}>
                        <span className="inline-block px-4 py-1.5 rounded-lg text-xs text-white mb-1" style={{ backgroundColor: theme.primaryColor }}>Botón</span>
                        <p className="text-xs mt-1">Redondeado</p>
                      </button>
                      <button onClick={() => setTheme({...theme, buttonStyle: 'square'})} className={`flex-1 py-3 border-2 rounded-xl text-sm font-medium transition-all ${theme.buttonStyle === 'square' ? 'border-shopify-green bg-green-50 text-shopify-green' : 'border-gray-200 text-gray-600 hover:border-gray-300'}`}>
                        <span className="inline-block px-4 py-1.5 rounded-none text-xs text-white mb-1" style={{ backgroundColor: theme.primaryColor }}>Botón</span>
                        <p className="text-xs mt-1">Cuadrado</p>
                      </button>
                    </div>
                  </div>

                  {/* Save */}
                  <div className="flex justify-end gap-2 mb-8">
                    <button onClick={() => setThemeCustomizing(false)} className="px-4 py-2.5 border border-gray-200 rounded-lg text-sm hover:bg-gray-50">Cancelar</button>
                    <button onClick={handleSaveTheme} className="px-6 py-2.5 bg-shopify-green hover:bg-shopify-green-hover text-white rounded-lg text-sm font-semibold transition-colors">
                      Guardar tema
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <h1 className="text-xl font-semibold text-gray-900 mb-4">Tienda online</h1>
                  <div className="bg-white rounded-xl border border-gray-200/80 shadow-sm p-5 mb-4">
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <h3 className="text-sm font-semibold text-gray-900">Tema actual</h3>
                        <p className="text-xs text-gray-500 mt-0.5">Dawn (personalizado)</p>
                      </div>
                      <div className="flex gap-2">
                        <Link to="/tienda" className="text-xs border border-gray-200 px-3 py-1.5 rounded-lg hover:bg-gray-50 inline-flex items-center gap-1">
                          <Eye size={12} /> Vista previa
                        </Link>
                        <button onClick={() => setThemeCustomizing(true)} className="text-xs bg-shopify-green hover:bg-shopify-green-hover text-white px-3 py-1.5 rounded-lg flex items-center gap-1">
                          <Paintbrush size={12} /> Personalizar
                        </button>
                      </div>
                    </div>
                    <div className="bg-gray-100 rounded-lg h-48 flex items-center justify-center overflow-hidden relative">
                      <img src={theme.heroImage} alt="Preview" className="w-full h-full object-cover" />
                      <div className="absolute inset-0 bg-black/30" />
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="text-white text-center">
                          <p className="text-sm font-bold">{theme.heroTitle}</p>
                          <span className="inline-block mt-1 text-[10px] font-semibold px-3 py-1 rounded" style={{ backgroundColor: theme.primaryColor }}>Ver catálogo</span>
                        </div>
                      </div>
                    </div>
                    <div className="mt-3 flex items-center gap-3">
                      <div className="flex items-center gap-1.5 text-xs text-gray-500">
                        <div className="w-3 h-3 rounded-full border border-gray-300" style={{ backgroundColor: theme.primaryColor }} />
                        Color: {theme.primaryColor}
                      </div>
                      <span className="text-gray-300">·</span>
                      <span className="text-xs text-gray-500">Botones: {theme.buttonStyle === 'rounded' ? 'Redondeados' : 'Cuadrados'}</span>
                    </div>
                  </div>
                  <StoreQR />
                  <div className="bg-white rounded-xl border border-gray-200/80 shadow-sm p-5 mt-4">
                    <h3 className="text-sm font-semibold text-gray-900 mb-3">Páginas</h3>
                    <div className="space-y-2">
                      {['Inicio', 'Catálogo', 'Producto', 'Contacto'].map(p => (
                        <div key={p} className="flex items-center justify-between py-2 px-3 rounded-lg hover:bg-gray-50">
                          <span className="text-sm text-gray-700">{p}</span>
                          <span className="text-xs text-gray-400">Publicada</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </div>
          )}

          {/* ===== BUILDER (PRIME) ===== */}
          {activeNav === 'builder' && (
            <div className="h-[calc(100vh-64px)] -m-6 -mb-6">
              <StoreBuilder onSave={() => { logAct('Guardó cambios en el Editor Visual'); cloudSync() }} />
            </div>
          )}

          {/* ===== DISCOUNTS ===== */}
          {activeNav === 'discounts' && (
            <div className="max-w-[800px]">
              {showDiscountForm ? (
                <>
                  <div className="flex items-center gap-3 mb-4">
                    <button onClick={() => setShowDiscountForm(false)} className="text-gray-500 hover:text-gray-700"><ArrowLeft size={20} /></button>
                    <h1 className="text-xl font-semibold text-gray-900">Crear descuento</h1>
                  </div>
                  <div className="bg-white rounded-xl border border-gray-200/80 shadow-sm p-6 space-y-5">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1.5">Código de descuento *</label>
                      <input type="text" value={discountForm.code} onChange={e => setDiscountForm({...discountForm, code: e.target.value.toUpperCase()})} placeholder="Ej. VERANO20" className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-shopify-green font-mono uppercase" />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1.5">Tipo</label>
                        <select value={discountForm.type} onChange={e => setDiscountForm({...discountForm, type: e.target.value})} className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-shopify-green">
                          <option value="percent">Porcentaje (%)</option>
                          <option value="fixed">Monto fijo ($)</option>
                          <option value="shipping">Envío gratis</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1.5">Valor *</label>
                        <div className="relative">
                          <input type="number" value={discountForm.value} onChange={e => setDiscountForm({...discountForm, value: e.target.value})} placeholder={discountForm.type === 'percent' ? '20' : '100'} className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-shopify-green" />
                          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">{discountForm.type === 'percent' ? '%' : '$'}</span>
                        </div>
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1.5">Compra mínima (opcional)</label>
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">$</span>
                        <input type="number" value={discountForm.minPurchase} onChange={e => setDiscountForm({...discountForm, minPurchase: e.target.value})} placeholder="0" className="w-full pl-7 pr-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-shopify-green" />
                      </div>
                    </div>
                    <div className="flex justify-end gap-2 pt-2">
                      <button onClick={() => setShowDiscountForm(false)} className="px-4 py-2.5 border border-gray-200 rounded-lg text-sm hover:bg-gray-50">Cancelar</button>
                      <button onClick={handleSaveDiscount} disabled={!discountForm.code || !discountForm.value} className="px-4 py-2.5 bg-shopify-green hover:bg-shopify-green-hover disabled:opacity-50 text-white rounded-lg text-sm font-semibold transition-colors">Crear descuento</button>
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <div className="flex items-center justify-between mb-4">
                    <h1 className="text-xl font-semibold text-gray-900">Descuentos</h1>
                    <button onClick={() => setShowDiscountForm(true)} className="text-sm bg-shopify-green hover:bg-shopify-green-hover text-white px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1">
                      <Plus size={14} /> Crear descuento
                    </button>
                  </div>
                  {discounts.length > 0 ? (
                    <div className="bg-white rounded-xl border border-gray-200/80 shadow-sm overflow-hidden">
                      <table className="w-full">
                        <thead>
                          <tr className="border-b border-gray-100 text-xs text-gray-500">
                            <th className="text-left px-5 py-3 font-medium">Código</th>
                            <th className="text-left px-5 py-3 font-medium">Descuento</th>
                            <th className="text-left px-5 py-3 font-medium">Mínimo</th>
                            <th className="text-center px-5 py-3 font-medium">Estado</th>
                            <th className="px-5 py-3 w-10"></th>
                          </tr>
                        </thead>
                        <tbody>
                          {discounts.map(d => (
                            <tr key={d.id} className="border-b border-gray-50 hover:bg-gray-50/50">
                              <td className="px-5 py-3 text-sm font-mono font-semibold text-gray-900">{d.code}</td>
                              <td className="px-5 py-3 text-sm text-gray-700">
                                {d.type === 'percent' ? `${d.value}%` : d.type === 'fixed' ? `$${d.value}` : 'Envío gratis'}
                              </td>
                              <td className="px-5 py-3 text-sm text-gray-500">{d.minPurchase ? `$${d.minPurchase}` : '—'}</td>
                              <td className="px-5 py-3 text-center">
                                <button onClick={() => handleToggleDiscount(d.id)} className={`text-xs px-2 py-0.5 rounded-full font-medium ${d.active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                                  {d.active ? 'Activo' : 'Inactivo'}
                                </button>
                              </td>
                              <td className="px-5 py-3">
                                <button onClick={() => handleDeleteDiscount(d.id)} className="text-gray-400 hover:text-red-500 transition-colors"><Trash2 size={14} /></button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <div className="bg-white rounded-xl border border-gray-200/80 shadow-sm text-center py-16">
                      <Tag size={32} className="text-gray-300 mx-auto mb-3" />
                      <p className="text-sm font-medium text-gray-900 mb-1">Crea tu primer descuento</p>
                      <p className="text-xs text-gray-500 max-w-xs mx-auto mb-4">Ofrece códigos de descuento para atraer más clientes.</p>
                      <button onClick={() => setShowDiscountForm(true)} className="text-sm bg-shopify-green hover:bg-shopify-green-hover text-white px-4 py-2 rounded-lg transition-colors inline-flex items-center gap-1">
                        <Plus size={14} /> Crear descuento
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>
          )}

          {/* ===== MARKETING ===== */}
          {activeNav === 'marketing' && (
            <div className="max-w-[800px]">
              {showCampaignForm ? (
                <>
                  <div className="flex items-center gap-3 mb-4">
                    <button onClick={() => setShowCampaignForm(false)} className="text-gray-500 hover:text-gray-700"><ArrowLeft size={20} /></button>
                    <h1 className="text-xl font-semibold text-gray-900">Crear promoción</h1>
                  </div>
                  <div className="bg-white rounded-xl border border-gray-200/80 shadow-sm p-6 space-y-5">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1.5">Nombre de la promoción *</label>
                      <input type="text" value={campaignForm.name} onChange={e => setCampaignForm({...campaignForm, name: e.target.value})} placeholder="Ej. Promoción de verano" className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-shopify-green" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1.5">Tipo de promoción</label>
                      <select value={campaignForm.type} onChange={e => setCampaignForm({...campaignForm, type: e.target.value})} className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-shopify-green">
                        <option value="social">Redes sociales</option>
                        <option value="email">Email marketing</option>
                        <option value="ads">Anuncios pagados</option>
                        <option value="seo">SEO / Contenido</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1.5">Descripción</label>
                      <textarea value={campaignForm.description} onChange={e => setCampaignForm({...campaignForm, description: e.target.value})} rows={3} placeholder="Describe tu promoción..." className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-shopify-green resize-none" />
                    </div>
                    <div className="border border-gray-200 rounded-lg p-4 bg-gray-50/50">
                      <label className="block text-sm font-medium text-gray-700 mb-1.5">🔗 Link de la promoción (opcional)</label>
                      <input type="url" value={campaignForm.link} onChange={e => setCampaignForm({...campaignForm, link: e.target.value})} placeholder="https://mpago.la/tu-link o https://wa.me/..." className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-shopify-green mb-2" />
                      <input type="text" value={campaignForm.linkLabel} onChange={e => setCampaignForm({...campaignForm, linkLabel: e.target.value})} placeholder="Texto del botón (ej: ¡Comprar ahora!)" className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-shopify-green" />
                      <p className="text-[10px] text-gray-400 mt-1.5">Agrega un link de Mercado Pago, WhatsApp, o cualquier URL. Aparecerá como botón en la promo.</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1.5">Portada</label>
                      <ImageUploader
                        label="Imagen principal"
                        value={campaignForm.image}
                        onChange={url => setCampaignForm({...campaignForm, image: url})}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1.5">Imágenes adicionales</label>
                      {campaignForm.images.length > 0 && (
                        <div className="grid grid-cols-3 gap-2 mb-3">
                          {campaignForm.images.map((img, idx) => (
                            <div key={idx} className="relative group">
                              <img src={img} alt="" className="w-full h-24 object-cover rounded-lg" />
                              <button
                                onClick={() => setCampaignForm({...campaignForm, images: campaignForm.images.filter((_, i) => i !== idx)})}
                                className="absolute top-1 right-1 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs opacity-0 group-hover:opacity-100 transition-opacity"
                              >×</button>
                            </div>
                          ))}
                        </div>
                      )}
                      <ImageUploader
                        label="Agregar imagen"
                        value=""
                        onChange={url => { if (url) setCampaignForm({...campaignForm, images: [...campaignForm.images, url]}) }}
                      />
                      <p className="text-[10px] text-gray-400 mt-1">Agrega fotos de productos, flyers, etc. Se muestran en la tienda.</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1.5">📄 PDFs adjuntos</label>
                      {campaignForm.pdfs.length > 0 && (
                        <div className="space-y-2 mb-3">
                          {campaignForm.pdfs.map((pdf, idx) => (
                            <div key={idx} className="flex items-center gap-2 bg-gray-50 rounded-lg p-2">
                              <span className="text-lg">📕</span>
                              <span className="text-xs text-gray-700 truncate flex-1">{pdf.name}</span>
                              <button onClick={() => setCampaignForm({...campaignForm, pdfs: campaignForm.pdfs.filter((_, i) => i !== idx)})} className="text-gray-300 hover:text-red-500"><Trash2 size={12} /></button>
                            </div>
                          ))}
                        </div>
                      )}
                      <button
                        onClick={() => {
                          const input = document.createElement('input')
                          input.type = 'file'
                          input.accept = '.pdf'
                          input.onchange = async (e) => {
                            const file = e.target.files[0]
                            if (!file) return
                            const url = await uploadFile(file)
                            if (url) {
                              setCampaignForm(prev => ({...prev, pdfs: [...prev.pdfs, { name: file.name.replace('.pdf','').replace('.PDF',''), url, size: (file.size/1024).toFixed(0) + ' KB' }]}))
                            } else {
                              alert('Error al subir PDF. Verifica Supabase Storage.')
                            }
                          }
                          input.click()
                        }}
                        className="text-xs bg-gray-100 hover:bg-gray-200 text-gray-700 px-3 py-2 rounded-lg transition-colors flex items-center gap-1.5"
                      >
                        📄 Subir PDF
                      </button>
                      <p className="text-[10px] text-gray-400 mt-1">Catálogos, menús, guías. Los clientes podrán descargarlos.</p>
                    </div>
                    <div className="flex justify-end gap-2 pt-2">
                      <button onClick={() => setShowCampaignForm(false)} className="px-4 py-2.5 border border-gray-200 rounded-lg text-sm hover:bg-gray-50">Cancelar</button>
                      <button onClick={handleSaveCampaign} disabled={!campaignForm.name} className="px-4 py-2.5 bg-shopify-green hover:bg-shopify-green-hover disabled:opacity-50 text-white rounded-lg text-sm font-semibold transition-colors">Crear promoción</button>
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <div className="flex items-center justify-between mb-4">
                    <h1 className="text-xl font-semibold text-gray-900">Marketing</h1>
                    <button onClick={() => setShowCampaignForm(true)} className="text-sm bg-shopify-green hover:bg-shopify-green-hover text-white px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1">
                      <Plus size={14} /> Crear promoción
                    </button>
                  </div>

                  {/* Tabs: Promociones | Suscriptores | Enviar email */}
                  <div className="flex gap-1 mb-4 bg-gray-100 rounded-lg p-1">
                    {[
                      { id: 'promos', label: '📢 Promociones' },
                      { id: 'subscribers', label: '📧 Suscriptores' },
                      { id: 'send-email', label: '✉️ Enviar email' },
                    ].map(tab => (
                      <button
                        key={tab.id}
                        onClick={() => setMarketingTab(tab.id)}
                        className={`flex-1 text-xs font-medium py-2 rounded-md transition-colors ${
                          marketingTab === tab.id ? 'bg-white shadow-sm text-gray-900' : 'text-gray-500 hover:text-gray-700'
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>

                  {/* Tab: Promociones */}
                  {marketingTab === 'promos' && (
                    <>
                      {campaigns.length > 0 ? (
                        <div className="space-y-3">
                          {campaigns.map(c => (
                            <div key={c.id} className="bg-white rounded-xl border border-gray-200/80 shadow-sm overflow-hidden">
                              {c.image && (
                                <div className="h-32 bg-gray-100">
                                  <img src={c.image} alt={c.name} className="w-full h-full object-cover" />
                                </div>
                              )}
                              <div className="p-4">
                                <div className="flex items-center justify-between">
                                  <div>
                                    <p className="text-sm font-medium text-gray-900">{c.name}</p>
                                    <div className="flex items-center gap-2 mt-1">
                                      <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">
                                        {c.type === 'social' ? '📱 Redes sociales' : c.type === 'email' ? '📧 Email' : c.type === 'ads' ? '📢 Anuncios' : '🔍 SEO'}
                                      </span>
                                      <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full">Activa</span>
                                    </div>
                                    {c.description && <p className="text-xs text-gray-500 mt-2">{c.description}</p>}
                                  </div>
                                  <button onClick={() => handleDeleteCampaign(c.id)} className="text-gray-400 hover:text-red-500 transition-colors flex-shrink-0"><Trash2 size={14} /></button>
                                </div>
                                {c.images && c.images.length > 0 && (
                                  <div className="flex gap-2 mt-3 overflow-x-auto pb-1">
                                    {c.images.map((img, i) => (
                                      <img key={i} src={img} alt="" className="h-16 w-16 rounded-lg object-cover flex-shrink-0" />
                                    ))}
                                  </div>
                                )}
                                {c.pdfs && c.pdfs.length > 0 && (
                                  <div className="flex gap-2 mt-2 flex-wrap">
                                    {c.pdfs.map((pdf, i) => (
                                      <a key={i} href={pdf.url} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 bg-red-50 text-red-700 text-[10px] font-medium px-2 py-1 rounded-lg hover:bg-red-100 transition-colors">
                                        📕 {pdf.name}
                                      </a>
                                    ))}
                                  </div>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="bg-white rounded-xl border border-gray-200/80 shadow-sm text-center py-16">
                          <Megaphone size={32} className="text-gray-300 mx-auto mb-3" />
                          <p className="text-sm font-medium text-gray-900 mb-1">Crea tu primera promoción</p>
                          <p className="text-xs text-gray-500 max-w-xs mx-auto mb-4">Llega a más clientes con promociones de marketing.</p>
                          <button onClick={() => setShowCampaignForm(true)} className="text-sm bg-shopify-green hover:bg-shopify-green-hover text-white px-4 py-2 rounded-lg transition-colors inline-flex items-center gap-1">
                            <Plus size={14} /> Crear promoción
                          </button>
                        </div>
                      )}
                    </>
                  )}

                  {/* Tab: Suscriptores */}
                  {marketingTab === 'subscribers' && (
                    <div className="bg-white rounded-xl border border-gray-200/80 shadow-sm">
                      <div className="p-4 border-b border-gray-100 flex items-center justify-between">
                        <div>
                          <h3 className="text-sm font-semibold text-gray-900">📧 Suscriptores del newsletter</h3>
                          <p className="text-xs text-gray-500 mt-0.5">{subscribers.length} {subscribers.length === 1 ? 'suscriptor' : 'suscriptores'}</p>
                        </div>
                        {subscribers.length > 0 && (
                          <button
                            onClick={() => {
                              const csv = 'Email\n' + subscribers.join('\n')
                              const blob = new Blob([csv], { type: 'text/csv' })
                              const url = URL.createObjectURL(blob)
                              const a = document.createElement('a'); a.href = url; a.download = 'suscriptores.csv'; a.click()
                            }}
                            className="text-xs text-shopify-green hover:underline flex items-center gap-1"
                          >
                            <Download size={12} /> Exportar CSV
                          </button>
                        )}
                      </div>
                      {subscribers.length > 0 ? (
                        <div className="divide-y divide-gray-50">
                          {subscribers.map((email, i) => (
                            <div key={i} className="px-4 py-3 flex items-center justify-between hover:bg-gray-50">
                              <div className="flex items-center gap-3">
                                <div className="w-8 h-8 bg-shopify-green/10 text-shopify-green rounded-full flex items-center justify-center text-xs font-bold">
                                  {email[0].toUpperCase()}
                                </div>
                                <span className="text-sm text-gray-700">{email}</span>
                              </div>
                              <button
                                onClick={() => {
                                  const updated = subscribers.filter((_, j) => j !== i)
                                  deleteSubscriber(email)
                                  cloudSubs.current = cloudSubs.current.filter(s => s.email !== String(email).trim().toLowerCase())
                                  setSubscribers(updated)
                                  branchSet('subscribers', updated)
                                  cloudSync()
                                }}
                                className="text-gray-300 hover:text-red-500 transition-colors"
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="p-10 text-center">
                          <p className="text-sm text-gray-500">Aún no hay suscriptores.</p>
                          <p className="text-xs text-gray-400 mt-1">Los clientes se suscriben desde el newsletter de tu tienda.</p>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Tab: Enviar email */}
                  {marketingTab === 'send-email' && (
                    <div className="bg-white rounded-xl border border-gray-200/80 shadow-sm p-6">
                      <h3 className="text-sm font-semibold text-gray-900 mb-4">✉️ Enviar email a suscriptores</h3>
                      {!emailjsConfigured ? (
                        <div className="space-y-4">
                          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                            <p className="text-sm font-medium text-blue-800 mb-2">Configura EmailJS (gratis)</p>
                            <ol className="text-xs text-blue-700 space-y-1.5 list-decimal pl-4">
                              <li>Ve a <a href="https://www.emailjs.com" target="_blank" rel="noreferrer" className="underline font-medium">emailjs.com</a> y crea una cuenta gratis</li>
                              <li>En <strong>Email Services</strong> → conecta tu Gmail</li>
                              <li>En <strong>Email Templates</strong> → crea un template con variables: <code className="bg-blue-100 px-1 rounded">{'{{subject}}'}</code>, <code className="bg-blue-100 px-1 rounded">{'{{message}}'}</code>, <code className="bg-blue-100 px-1 rounded">{'{{to_email}}'}</code></li>
                              <li>Copia los 3 IDs y pégalos abajo</li>
                            </ol>
                          </div>
                          <div className="space-y-3">
                            <div>
                              <label className="block text-xs font-medium text-gray-600 mb-1">Public Key</label>
                              <input value={emailjsKeys.publicKey} onChange={e => setEmailjsKeys({...emailjsKeys, publicKey: e.target.value})} placeholder="Ej: abc123XYZ" className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-shopify-green" />
                            </div>
                            <div>
                              <label className="block text-xs font-medium text-gray-600 mb-1">Service ID</label>
                              <input value={emailjsKeys.serviceId} onChange={e => setEmailjsKeys({...emailjsKeys, serviceId: e.target.value})} placeholder="Ej: service_xyz" className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-shopify-green" />
                            </div>
                            <div>
                              <label className="block text-xs font-medium text-gray-600 mb-1">Template ID</label>
                              <input value={emailjsKeys.templateId} onChange={e => setEmailjsKeys({...emailjsKeys, templateId: e.target.value})} placeholder="Ej: template_xyz" className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-shopify-green" />
                            </div>
                            <button
                              onClick={() => {
                                if (emailjsKeys.publicKey && emailjsKeys.serviceId && emailjsKeys.templateId) {
                                  localStorage.setItem('shopyfi_emailjs', JSON.stringify(emailjsKeys))
                                  setEmailjsConfigured(true)
                                }
                              }}
                              disabled={!emailjsKeys.publicKey || !emailjsKeys.serviceId || !emailjsKeys.templateId}
                              className="w-full py-2.5 bg-shopify-green hover:bg-shopify-green-hover disabled:opacity-50 text-white rounded-lg text-sm font-semibold transition-colors"
                            >
                              Guardar configuración
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="space-y-4">
                          <div>
                            <label className="block text-xs font-medium text-gray-600 mb-1">Asunto</label>
                            <input value={emailDraft.subject} onChange={e => setEmailDraft({...emailDraft, subject: e.target.value})} placeholder="Ej: ¡Nuevos productos disponibles!" className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-shopify-green" />
                          </div>
                          <div>
                            <label className="block text-xs font-medium text-gray-600 mb-1">Mensaje</label>
                            <textarea value={emailDraft.message} onChange={e => setEmailDraft({...emailDraft, message: e.target.value})} rows={5} placeholder="Escribe tu mensaje aquí..." className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-shopify-green resize-none" />
                          </div>
                          <div>
                            <label className="block text-xs font-medium text-gray-600 mb-1">Imágenes (URLs — para que se vean al reenviar)</label>
                            <div className="space-y-2">
                              {emailDraft.images.map((img, idx) => (
                                <div key={idx} className="flex items-center gap-2">
                                  <img src={img} alt="" className="w-10 h-10 rounded object-cover flex-shrink-0" />
                                  <span className="text-xs text-gray-500 truncate flex-1">{img}</span>
                                  <button onClick={() => {
                                    const updated = emailDraft.images.filter((_, i) => i !== idx)
                                    setEmailDraft({...emailDraft, images: updated})
                                  }} className="text-gray-300 hover:text-red-500"><Trash2 size={12} /></button>
                                </div>
                              ))}
                              <div className="flex gap-2">
                                <input
                                  id="email-img-url"
                                  type="text"
                                  placeholder="Pega la URL de una imagen..."
                                  className="flex-1 px-3 py-2 border border-gray-200 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-shopify-green"
                                  onKeyDown={e => {
                                    if (e.key === 'Enter' && e.target.value.trim()) {
                                      setEmailDraft({...emailDraft, images: [...emailDraft.images, e.target.value.trim()]})
                                      e.target.value = ''
                                    }
                                  }}
                                />
                                <button
                                  onClick={() => {
                                    const input = document.getElementById('email-img-url')
                                    if (input?.value.trim()) {
                                      setEmailDraft({...emailDraft, images: [...emailDraft.images, input.value.trim()]})
                                      input.value = ''
                                    }
                                  }}
                                  className="text-xs bg-gray-100 hover:bg-gray-200 text-gray-700 px-3 py-2 rounded-lg transition-colors"
                                >
                                  + Agregar
                                </button>
                              </div>
                              <p className="text-[10px] text-gray-400">Pega URLs de imágenes (clic derecho en imagen → "Copiar dirección de imagen"). Se verán en el correo y al reenviarlo.</p>
                            </div>
                          </div>

                          {/* Preview */}
                          {(emailDraft.subject || emailDraft.message || emailDraft.images.length > 0) && (
                            <div>
                              <label className="block text-xs font-medium text-gray-600 mb-1">📧 Vista previa</label>
                              <div className="bg-white border border-gray-200 rounded-xl p-4 text-sm">
                                {emailDraft.subject && <p className="font-bold text-gray-900 mb-2">{emailDraft.subject}</p>}
                                {emailDraft.images.map((img, i) => (
                                  <img key={i} src={img} alt="" className="w-full max-w-md rounded-lg mb-3" />
                                ))}
                                {emailDraft.message && <p className="text-gray-700 whitespace-pre-wrap">{emailDraft.message}</p>}
                                <p className="text-xs text-gray-400 mt-3">— {localStorage.getItem('shopyfi_store_name') || 'Mi tienda'}</p>
                              </div>
                            </div>
                          )}
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3 flex-wrap">
                              <p className="text-xs text-gray-500">Se enviará a <strong>{subscribers.length}</strong> suscriptores</p>
                              <div className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${emailCount >= 180 ? 'bg-red-100 text-red-600' : emailCount >= 100 ? 'bg-amber-100 text-amber-700' : 'bg-green-100 text-green-700'}`}>
                                📧 {200 - emailCount} de 200 restantes este mes
                              </div>
                            </div>
                            <div className="flex gap-2">
                              <button
                                onClick={() => {
                                  localStorage.removeItem('shopyfi_emailjs')
                                  setEmailjsConfigured(false)
                                }}
                                className="text-xs text-gray-400 hover:text-red-500 px-2 py-1"
                              >
                                Reconfigurar
                              </button>
                              <button
                                onClick={handleSendEmails}
                                disabled={!emailDraft.subject || !emailDraft.message || subscribers.length === 0 || sendingEmails}
                                className="px-4 py-2 bg-shopify-green hover:bg-shopify-green-hover disabled:opacity-50 text-white rounded-lg text-sm font-semibold transition-colors flex items-center gap-1.5"
                              >
                                {sendingEmails ? (
                                  <><svg className="animate-spin h-3.5 w-3.5" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" /></svg> Enviando...</>
                                ) : emailsSent ? (
                                  <><Check size={14} /> ¡Enviados!</>
                                ) : (
                                  '📨 Enviar a todos'
                                )}
                              </button>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </>
              )}
            </div>
          )}

          {/* ===== CONTENT ===== */}
          {activeNav === 'content' && (
            <div className="max-w-[800px]">
              <h1 className="text-xl font-semibold text-gray-900 mb-4">Contenido</h1>
              <div className="space-y-3">
                {[
                  { title: 'Páginas', desc: 'Crea páginas como "Sobre nosotros" o "Contacto"', icon: FileText, count: 4 },
                  { title: 'Blog', desc: 'Escribe artículos para atraer tráfico a tu tienda', icon: Edit2, count: 0 },
                ].map(item => (
                  <div key={item.title} className="bg-white rounded-xl border border-gray-200/80 shadow-sm p-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-lg bg-gray-100 flex items-center justify-center">
                        <item.icon size={18} className="text-gray-500" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-900">{item.title}</p>
                        <p className="text-xs text-gray-500">{item.desc}</p>
                      </div>
                    </div>
                    <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">{item.count}</span>
                  </div>
                ))}
              </div>

              {/* PDFs / Archivos descargables */}
              <div className="mt-6">
                <h2 className="text-sm font-semibold text-gray-900 mb-3 flex items-center gap-2">
                  📄 Archivos descargables
                  <span className="text-[10px] bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full font-normal">{downloads.length} archivo{downloads.length !== 1 ? 's' : ''}</span>
                </h2>
                <p className="text-xs text-gray-500 mb-3">Sube PDFs (catálogos, guías, menús) que tus clientes podrán descargar desde la tienda.</p>

                {/* Drop zone */}
                <div
                  onDragOver={e => { e.preventDefault(); setDragOverPdf(true) }}
                  onDragLeave={() => setDragOverPdf(false)}
                  onDrop={e => {
                    e.preventDefault()
                    setDragOverPdf(false)
                    const file = e.dataTransfer.files[0]
                    if (file) handleUploadPdf(file)
                  }}
                  onClick={() => {
                    const input = document.createElement('input')
                    input.type = 'file'
                    input.accept = '.pdf'
                    input.onchange = e => { if (e.target.files[0]) handleUploadPdf(e.target.files[0]) }
                    input.click()
                  }}
                  className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all ${
                    dragOverPdf
                      ? 'border-shopify-green bg-green-50'
                      : 'border-gray-200 hover:border-gray-300 bg-white'
                  }`}
                >
                  {uploadingPdf ? (
                    <div className="flex items-center justify-center gap-2">
                      <svg className="animate-spin h-5 w-5 text-shopify-green" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" /></svg>
                      <span className="text-sm text-gray-600">Subiendo PDF...</span>
                    </div>
                  ) : (
                    <>
                      <div className="text-3xl mb-2">📄</div>
                      <p className="text-sm font-medium text-gray-700">Arrastra un PDF aquí o haz clic para seleccionar</p>
                      <p className="text-xs text-gray-400 mt-1">Catálogos, guías de cuidado, lista de precios, etc.</p>
                    </>
                  )}
                </div>

                {/* PDF list */}
                {downloads.length > 0 && (
                  <div className="mt-4 space-y-2">
                    {downloads.map(d => (
                      <div key={d.id} className="bg-white rounded-xl border border-gray-200/80 shadow-sm p-3 flex items-center gap-3">
                        <div className="w-10 h-10 bg-red-50 rounded-lg flex items-center justify-center flex-shrink-0">
                          <span className="text-lg">📕</span>
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-gray-900 truncate">{d.name}</p>
                          <p className="text-[10px] text-gray-400">{d.size} • {new Date(d.uploadedAt).toLocaleDateString()}</p>
                        </div>
                        <a href={d.url} target="_blank" rel="noreferrer" className="text-xs bg-gray-100 hover:bg-gray-200 text-gray-700 px-3 py-1.5 rounded-lg transition-colors flex-shrink-0">
                          👁️ Ver
                        </a>
                        <button onClick={() => handleDeleteDownload(d.id)} className="text-gray-300 hover:text-red-500 transition-colors flex-shrink-0">
                          <Trash2 size={14} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Testimonios */}
              <div className="mt-6">
                <div className="flex items-center justify-between mb-3">
                  <h2 className="text-sm font-semibold text-gray-900 flex items-center gap-2">
                    ⭐ Testimonios de clientes
                    <span className="text-[10px] bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full font-normal">{testimonials.length}</span>
                  </h2>
                  <button onClick={() => setShowTestimonialForm(!showTestimonialForm)} className="text-xs bg-shopify-green hover:bg-shopify-green-hover text-white px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1">
                    <Plus size={12} /> Agregar
                  </button>
                </div>

                {showTestimonialForm && (
                  <div className="bg-white rounded-xl border border-gray-200/80 shadow-sm p-4 mb-3 space-y-3">
                    <input
                      value={testimonialForm.name}
                      onChange={e => setTestimonialForm({...testimonialForm, name: e.target.value})}
                      placeholder="Nombre del cliente"
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-shopify-green"
                    />
                    <input
                      value={testimonialForm.text}
                      onChange={e => setTestimonialForm({...testimonialForm, text: e.target.value})}
                      placeholder="Su opinión (ej: Me encantó el amigurumi)"
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-shopify-green"
                    />
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-gray-500">Estrellas:</span>
                      {[1,2,3,4,5].map(s => (
                        <button key={s} onClick={() => setTestimonialForm({...testimonialForm, stars: s})} className={`text-lg ${s <= testimonialForm.stars ? 'text-yellow-400' : 'text-gray-300'}`}>★</button>
                      ))}
                    </div>
                    <div className="flex gap-2 justify-end">
                      <button onClick={() => { setShowTestimonialForm(false); setTestimonialForm({ name: '', text: '', stars: 5 }) }} className="text-xs px-3 py-1.5 border border-gray-200 rounded-lg hover:bg-gray-50">Cancelar</button>
                      <button
                        onClick={() => {
                          if (!testimonialForm.name || !testimonialForm.text) return
                          const updated = [...testimonials, { id: Date.now(), ...testimonialForm }]
                          logAct(`Agregó el testimonio de ${testimonialForm.name}`)
                          setTestimonials(updated)
                          branchSet('testimonials', updated)
                          localStorage.setItem('shopyfi_testimonials', JSON.stringify(updated))
                          setTestimonialForm({ name: '', text: '', stars: 5 })
                          setShowTestimonialForm(false)
                          cloudSync()
                        }}
                        disabled={!testimonialForm.name || !testimonialForm.text}
                        className="text-xs px-3 py-1.5 bg-shopify-green hover:bg-shopify-green-hover disabled:opacity-50 text-white rounded-lg font-medium"
                      >Guardar</button>
                    </div>
                  </div>
                )}

                <div className="space-y-2">
                  {testimonials.map(t => (
                    <div key={t.id} className="bg-white rounded-xl border border-gray-200/80 shadow-sm p-3 flex items-center gap-3">
                      <div className="flex-1 min-w-0">
                        <div className="flex gap-0.5 mb-0.5">{Array.from({ length: t.stars || 5 }, (_, s) => <span key={s} className="text-yellow-400 text-xs">★</span>)}</div>
                        <p className="text-sm text-gray-700">"{t.text}"</p>
                        <p className="text-xs text-gray-500 font-medium mt-0.5">— {t.name}</p>
                      </div>
                      <button onClick={() => {
                        const updated = testimonials.filter(x => x.id !== t.id)
                        logAct(`Eliminó el testimonio de ${t.name}`)
                        setTestimonials(updated)
                        branchSet('testimonials', updated)
                        localStorage.setItem('shopyfi_testimonials', JSON.stringify(updated))
                        cloudSync()
                      }} className="text-gray-300 hover:text-red-500 transition-colors flex-shrink-0">
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ===== FINANCES ===== */}
          {activeNav === 'finances' && (
            <div className="max-w-[800px]">
              <h1 className="text-xl font-semibold text-gray-900 mb-4">Finanzas</h1>
              <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 mb-4">
                {[
                  { label: 'Ingresos totales', value: '$0.00' },
                  { label: 'Pagos pendientes', value: '$0.00' },
                  { label: 'Reembolsos', value: '$0.00' },
                ].map(stat => (
                  <div key={stat.label} className="bg-white rounded-xl border border-gray-200/80 shadow-sm p-4">
                    <p className="text-xs text-gray-500 mb-1">{stat.label}</p>
                    <p className="text-2xl font-semibold text-gray-900">{stat.value}</p>
                  </div>
                ))}
              </div>
              <div className="bg-white rounded-xl border border-gray-200/80 shadow-sm p-5">
                <h3 className="text-sm font-semibold text-gray-900 mb-4">Transacciones recientes</h3>
                <div className="text-center py-8">
                  <CreditCard size={24} className="text-gray-300 mx-auto mb-2" />
                  <p className="text-sm text-gray-500">No hay transacciones todavía</p>
                  <p className="text-xs text-gray-400 mt-1">Cuando recibas pagos, aparecerán aquí.</p>
                </div>
              </div>
            </div>
          )}

        </main>
      </div>
      <AdminAssistant />
    </div>
  )
}
