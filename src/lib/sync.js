import { supabase, isSupabaseReady } from './supabase'
import { getBranches, BRANCH_KEYS } from './branches'

function getStoreId() {
  return localStorage.getItem('shopyfi_admin_pin') || null
}

let hasPulled = false
let lastSyncError = '' // '' = everything fine

/** Message of the last sync problem ('' when the cloud is up to date). */
export function getSyncError() {
  return lastSyncError
}

const PRIVATE_KEYS = ['shopyfi_admin_pin', 'shopyfi_security_q', 'shopyfi_security_a']

function writeKeys(parsed, skipPrivate) {
  Object.entries(parsed).forEach(([k, v]) => {
    if (skipPrivate && PRIVATE_KEYS.includes(k)) return
    if (typeof v !== 'string') return
    // Only touch what changed: rewriting big values needlessly can hit the storage limit
    if (localStorage.getItem(k) !== v) localStorage.setItem(k, v)
  })
}

/** Free space: drop data of branches that no longer exist in the cloud. */
function purgeStaleBranchData(parsed) {
  let ids = []
  try { ids = JSON.parse(parsed.shopyfi_branches || '[]').map(b => b.id) } catch {}
  Object.keys(localStorage).forEach(k => {
    const m = k.match(/^shopyfi_b_([^_]+)_/)
    if (m && !ids.includes(m[1])) localStorage.removeItem(k)
  })
}

/**
 * Copy the cloud data into localStorage.
 * If the browser storage is full, the copy used to stop half way and the device
 * kept showing a mix of old and new data. Now it frees space and tries again.
 */
function applyCloudData(parsed, { skipPrivate = false } = {}) {
  try {
    writeKeys(parsed, skipPrivate)
    return true
  } catch (e) {
    console.warn('[sync] Storage full, cleaning old data and retrying:', e?.name)
    try {
      purgeStaleBranchData(parsed)
      localStorage.removeItem('shopyfi_product_views')
      // Remove the big values first so the new ones fit
      Object.keys(parsed).forEach(k => {
        if (skipPrivate && PRIVATE_KEYS.includes(k)) return
        if (localStorage.getItem(k) !== parsed[k]) localStorage.removeItem(k)
      })
      writeKeys(parsed, skipPrivate)
      return true
    } catch (e2) {
      console.warn('[sync] Could not store cloud data:', e2)
      return false
    }
  }
}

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

    // PGRST116 = the store is not in the cloud yet (brand new store): nothing to pull
    if (error && error.code === 'PGRST116') { hasPulled = true; lastSyncError = ''; return false }
    if (error || !row) {
      // Could not read the cloud (no connection, etc.). Do NOT allow pushing:
      // this device may hold old data and would overwrite the newer cloud copy.
      console.warn('[sync] Pull failed:', error?.message)
      lastSyncError = 'No se pudo leer la tienda desde la nube. Revisa tu conexión y recarga la página; mientras tanto los cambios no se publican.'
      return false
    }

    const parsed = JSON.parse(row.data)
    // Restore ALL keys from cloud
    if (!applyCloudData(parsed)) {
      lastSyncError = 'El almacenamiento de este navegador está lleno y no se pudo cargar la tienda completa. Borra los datos del sitio y vuelve a entrar con tu PIN.'
      return false
    }
    localStorage.setItem('shopyfi_cloud_time', row.updated_at)
    hasPulled = true
    lastSyncError = ''
    console.log('[sync] Pulled from cloud OK')
    return true
  } catch (e) {
    console.warn('[sync] Pull failed:', e)
    lastSyncError = 'No se pudo leer la tienda desde la nube. Revisa tu conexión y recarga la página; mientras tanto los cambios no se publican.'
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
      lastSyncError = 'No se pudieron guardar los cambios en la nube, así que tus clientes todavía no los ven. Revisa tu conexión e inténtalo de nuevo.'
    } else {
      localStorage.setItem('shopyfi_cloud_time', now)
      lastSyncError = ''
      console.log('[sync] Pushed to cloud OK')
    }
  } catch (e) {
    console.warn('[sync] Push error:', e)
    lastSyncError = 'No se pudieron guardar los cambios en la nube, así que tus clientes todavía no los ven. Revisa tu conexión e inténtalo de nuevo.'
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
    if (!applyCloudData(parsed)) return false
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
let publicLoadPromise = null

export function loadPublicStore() {
  // Several components ask for the store at the same time (nav, page...).
  // Share a single request instead of hitting Supabase once per component.
  if (!publicLoadPromise) {
    publicLoadPromise = fetchPublicStore().finally(() => {
      setTimeout(() => { publicLoadPromise = null }, 2000)
    })
  }
  return publicLoadPromise
}

async function fetchPublicStore() {
  if (!isSupabaseReady()) {
    return !!localStorage.getItem('shopyfi_admin_products')
  }

  try {
    // Orders live in the same table (id = "order_..."). Exclude them, otherwise
    // the most recent order would be loaded as if it were the store.
    const { data: rows, error } = await supabase
      .from('stores')
      .select('data')
      .not('id', 'like', 'order_%')
      .order('updated_at', { ascending: false })
      .limit(1)

    if (error || !rows || rows.length === 0) {
      console.warn('[sync] No store data found')
      return !!localStorage.getItem('shopyfi_admin_products')
    }

    const parsed = JSON.parse(rows[0].data)
    // Restore ALL keys — not just a subset.
    // Don't overwrite PIN or security on visitor devices.
    if (!applyCloudData(parsed, { skipPrivate: true })) {
      return !!localStorage.getItem('shopyfi_admin_products')
    }

    console.log('[sync] Public store loaded OK')
    return true
  } catch (e) {
    console.warn('[sync] Public load error:', e)
    return !!localStorage.getItem('shopyfi_admin_products')
  }
}
