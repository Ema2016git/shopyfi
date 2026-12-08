import { supabase, isSupabaseReady } from './supabase'
import { getBranches, BRANCH_KEYS } from './branches'

function getStoreId() {
  return localStorage.getItem('shopyfi_admin_pin') || null
}

let hasPulled = false

/**
 * Pull latest data from cloud. Call when admin opens.
 */
export async function pullFromCloud() {
  if (!isSupabaseReady()) { hasPulled = true; return false }
  const storeId = getStoreId()
  if (!storeId) { hasPulled = true; return false }

  try {
    const { data: row, error } = await supabase
      .from('stores')
      .select('data, updated_at')
      .eq('id', storeId)
      .single()

    if (error || !row) { hasPulled = true; return false }

    const parsed = JSON.parse(row.data)
    // Restore ALL keys from cloud
    Object.entries(parsed).forEach(([k, v]) => localStorage.setItem(k, v))
    localStorage.setItem('shopyfi_cloud_time', row.updated_at)
    hasPulled = true
    console.log('[sync] Pulled from cloud OK')
    return true
  } catch (e) {
    console.warn('[sync] Pull failed:', e)
    hasPulled = true
    return false
  }
}

/**
 * Push ALL local data to cloud.
 */
export async function syncToCloud() {
  if (!isSupabaseReady()) return
  if (!hasPulled) return
  const storeId = getStoreId()
  if (!storeId) return

  // Collect everything
  const payload = {}

  // All known keys
  const allKeys = [
    'shopyfi_store_name', 'shopyfi_admin_pin', 'shopyfi_admin_products',
    'shopyfi_theme', 'shopyfi_setup_done', 'shopyfi_shipping', 'shopyfi_delivery',
    'shopyfi_notifications', 'shopyfi_discounts', 'shopyfi_campaigns',
    'shopyfi_security_q', 'shopyfi_security_a', 'shopyfi_sections',
    'shopyfi_branches', 'shopyfi_active_branch', 'shopyfi_payments',
    'shopyfi_subscribers', 'shopyfi_emailjs', 'shopyfi_email_count',
    'shopyfi_socials', 'shopyfi_testimonials',
  ]
  allKeys.forEach(k => {
    const v = localStorage.getItem(k)
    if (v) payload[k] = v
  })

  // All branch-specific keys
  const branches = getBranches()
  branches.forEach(b => {
    BRANCH_KEYS.forEach(baseName => {
      const key = `shopyfi_b_${b.id}_${baseName}`
      const v = localStorage.getItem(key)
      if (v) payload[key] = v
    })
  })

  const now = new Date().toISOString()
  try {
    const { error } = await supabase
      .from('stores')
      .upsert({ id: storeId, data: JSON.stringify(payload), updated_at: now })

    if (error) {
      console.warn('[sync] Push failed:', error.message)
    } else {
      localStorage.setItem('shopyfi_cloud_time', now)
      console.log('[sync] Pushed to cloud OK')
    }
  } catch (e) {
    console.warn('[sync] Push error:', e)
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
    hasPulled = true
    return true
  } catch {
    return false
  }
}

/**
 * Load store data for public visitors (storefront).
 * ALWAYS fetches fresh data from Supabase, no caching.
 */
export async function loadPublicStore() {
  if (!isSupabaseReady()) {
    return !!localStorage.getItem('shopyfi_admin_products')
  }

  try {
    const { data: rows, error } = await supabase
      .from('stores')
      .select('data')
      .order('updated_at', { ascending: false })
      .limit(1)

    if (error || !rows || rows.length === 0) {
      console.warn('[sync] No store data found')
      return !!localStorage.getItem('shopyfi_admin_products')
    }

    const parsed = JSON.parse(rows[0].data)
    // Restore ALL keys — not just a subset
    Object.entries(parsed).forEach(([k, v]) => {
      // Don't overwrite PIN or security on visitor devices
      if (k === 'shopyfi_admin_pin' || k === 'shopyfi_security_q' || k === 'shopyfi_security_a') return
      localStorage.setItem(k, v)
    })

    console.log('[sync] Public store loaded OK')
    return true
  } catch (e) {
    console.warn('[sync] Public load error:', e)
    return !!localStorage.getItem('shopyfi_admin_products')
  }
}
