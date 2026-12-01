import { supabase, isSupabaseReady } from './supabase'

const STORE_KEYS = [
  'shopyfi_store_name', 'shopyfi_admin_pin', 'shopyfi_admin_products',
  'shopyfi_theme', 'shopyfi_setup_done', 'shopyfi_shipping', 'shopyfi_delivery',
  'shopyfi_notifications', 'shopyfi_discounts', 'shopyfi_campaigns',
  'shopyfi_security_q', 'shopyfi_security_a', 'shopyfi_sections',
]

function getStoreId() {
  return localStorage.getItem('shopyfi_admin_pin') || null
}

export async function syncToCloud() {
  if (!isSupabaseReady()) return
  const storeId = getStoreId()
  if (!storeId) return

  const payload = {}
  STORE_KEYS.forEach(k => {
    const v = localStorage.getItem(k)
    if (v) payload[k] = v
  })

  const { error } = await supabase
    .from('stores')
    .upsert({ id: storeId, data: JSON.stringify(payload), updated_at: new Date().toISOString() })

  if (error) console.warn('Sync to cloud failed:', error.message)
}

export async function syncFromCloud() {
  if (!isSupabaseReady()) return false
  const storeId = getStoreId()
  if (!storeId) return false

  const { data: row, error } = await supabase
    .from('stores')
    .select('data')
    .eq('id', storeId)
    .single()

  if (error || !row) return false

  try {
    const parsed = JSON.parse(row.data)
    Object.entries(parsed).forEach(([k, v]) => localStorage.setItem(k, v))
    return true
  } catch {
    return false
  }
}

export async function loadStoreByPin(pin) {
  if (!isSupabaseReady()) return false

  const { data: row, error } = await supabase
    .from('stores')
    .select('data')
    .eq('id', pin)
    .single()

  if (error || !row) return false

  try {
    const parsed = JSON.parse(row.data)
    Object.entries(parsed).forEach(([k, v]) => localStorage.setItem(k, v))
    return true
  } catch {
    return false
  }
}

const PUBLIC_KEYS = [
  'shopyfi_store_name', 'shopyfi_admin_products', 'shopyfi_theme',
  'shopyfi_campaigns', 'shopyfi_discounts', 'shopyfi_sections',
]

let publicLoaded = false

export async function loadPublicStore() {
  if (publicLoaded) return true
  if (localStorage.getItem('shopyfi_admin_products')) { publicLoaded = true; return true }
  if (!isSupabaseReady()) return false

  const { data: rows, error } = await supabase
    .from('stores')
    .select('data')
    .order('updated_at', { ascending: false })
    .limit(1)

  if (error || !rows || rows.length === 0) return false

  try {
    const parsed = JSON.parse(rows[0].data)
    PUBLIC_KEYS.forEach(k => {
      if (parsed[k]) localStorage.setItem(k, parsed[k])
    })
    publicLoaded = true
    return true
  } catch {
    return false
  }
}
