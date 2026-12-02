import { supabase, isSupabaseReady } from './supabase'
import { getBranches, BRANCH_KEYS } from './branches'

const STORE_KEYS = [
  'shopyfi_store_name', 'shopyfi_admin_pin', 'shopyfi_admin_products',
  'shopyfi_theme', 'shopyfi_setup_done', 'shopyfi_shipping', 'shopyfi_delivery',
  'shopyfi_notifications', 'shopyfi_discounts', 'shopyfi_campaigns',
  'shopyfi_security_q', 'shopyfi_security_a', 'shopyfi_sections',
  'shopyfi_branches', 'shopyfi_active_branch', 'shopyfi_payments',
]

function getStoreId() {
  return localStorage.getItem('shopyfi_admin_pin') || null
}

// Track whether admin has pulled from cloud this session
let adminSynced = false

/**
 * Pull latest data from cloud BEFORE allowing any push.
 * Call this when admin opens. Returns true if data was loaded.
 */
export async function pullFromCloud() {
  if (!isSupabaseReady()) return false
  const storeId = getStoreId()
  if (!storeId) return false

  try {
    const { data: row, error } = await supabase
      .from('stores')
      .select('data, updated_at')
      .eq('id', storeId)
      .single()

    if (error || !row) { adminSynced = true; return false }

    const serverTime = row.updated_at
    const localTime = localStorage.getItem('shopyfi_cloud_time') || ''

    // Server has newer data → update localStorage
    if (serverTime > localTime) {
      const parsed = JSON.parse(row.data)
      Object.entries(parsed).forEach(([k, v]) => localStorage.setItem(k, v))
      localStorage.setItem('shopyfi_cloud_time', serverTime)
    }

    adminSynced = true
    return true
  } catch {
    adminSynced = true
    return false
  }
}

/**
 * Push local data to cloud. Only works AFTER pullFromCloud was called this session.
 * This prevents old data from overwriting new data.
 */
export async function syncToCloud() {
  if (!isSupabaseReady()) return
  if (!adminSynced) return // Don't push until we've pulled first
  const storeId = getStoreId()
  if (!storeId) return

  const payload = {}
  STORE_KEYS.forEach(k => {
    const v = localStorage.getItem(k)
    if (v) payload[k] = v
  })

  const branches = getBranches()
  branches.forEach(b => {
    BRANCH_KEYS.forEach(baseName => {
      const key = `shopyfi_b_${b.id}_${baseName}`
      const v = localStorage.getItem(key)
      if (v) payload[key] = v
    })
  })

  const now = new Date().toISOString()
  const { error } = await supabase
    .from('stores')
    .upsert({ id: storeId, data: JSON.stringify(payload), updated_at: now })

  if (!error) {
    localStorage.setItem('shopyfi_cloud_time', now)
  } else {
    console.warn('Sync to cloud failed:', error.message)
  }
}

export async function syncFromCloud() {
  return pullFromCloud()
}

export async function loadStoreByPin(pin) {
  if (!isSupabaseReady()) return false

  const { data: row, error } = await supabase
    .from('stores')
    .select('data, updated_at')
    .eq('id', pin)
    .single()

  if (error || !row) return false

  try {
    const parsed = JSON.parse(row.data)
    Object.entries(parsed).forEach(([k, v]) => localStorage.setItem(k, v))
    localStorage.setItem('shopyfi_cloud_time', row.updated_at)
    adminSynced = true
    return true
  } catch {
    return false
  }
}

const PUBLIC_KEYS = [
  'shopyfi_store_name', 'shopyfi_admin_products', 'shopyfi_theme',
  'shopyfi_campaigns', 'shopyfi_discounts', 'shopyfi_sections',
  'shopyfi_branches', 'shopyfi_active_branch', 'shopyfi_payments',
]

/**
 * Load store data for public visitors.
 * ALWAYS fetches fresh data from Supabase.
 */
export async function loadPublicStore() {
  if (!isSupabaseReady()) {
    return !!localStorage.getItem('shopyfi_admin_products')
  }

  try {
    const { data: rows, error } = await supabase
      .from('stores')
      .select('data, updated_at')
      .order('updated_at', { ascending: false })
      .limit(1)

    if (error || !rows || rows.length === 0) {
      return !!localStorage.getItem('shopyfi_admin_products')
    }

    const serverTime = rows[0].updated_at
    const localTime = localStorage.getItem('shopyfi_last_sync') || ''

    if (serverTime !== localTime) {
      const parsed = JSON.parse(rows[0].data)
      PUBLIC_KEYS.forEach(k => {
        if (parsed[k]) localStorage.setItem(k, parsed[k])
      })
      Object.keys(parsed).forEach(k => {
        if (k.startsWith('shopyfi_b_')) localStorage.setItem(k, parsed[k])
      })
      localStorage.setItem('shopyfi_last_sync', serverTime)
    }

    return true
  } catch {
    return !!localStorage.getItem('shopyfi_admin_products')
  }
}
