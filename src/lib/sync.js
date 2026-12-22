import { supabase, isSupabaseReady } from './supabase'
import { getBranches, BRANCH_KEYS } from './branches'
import { isOwnerSession, getStaff } from './staff'

function getStoreId() {
  return localStorage.getItem('shopyfi_admin_pin') || null
}

let hasPulled = false
let lastSyncError = '' // '' = everything fine
let storeMoved = false // the owner changed the PIN: this device holds the old one

/** True when the PIN of this store was changed somewhere else. */
export function wasStoreMoved() {
  return storeMoved
}

const MOVED_MESSAGE = 'El PIN de esta tienda cambió. Vuelve a entrar con el PIN nuevo.'

/** Message of the last sync problem ('' when the cloud is up to date). */
export function getSyncError() {
  return lastSyncError
}

const PRIVATE_KEYS = ['shopyfi_admin_pin', 'shopyfi_security_q', 'shopyfi_security_a', 'shopyfi_staff']
// What travels in the private row (security question + staff and their PINs)
const PRIVATE_ROW_KEYS = ['shopyfi_security_q', 'shopyfi_security_a', 'shopyfi_staff']
// The security question lives in its own row so the public storefront never
// downloads it. The PIN is not stored inside any row: it is only the row id.
const privateRowId = (storeId) => `priv_${storeId}`
const PRIVATE_ROW_DATE = '2000-01-01T00:00:00.000Z' // never "the most recent row"

/** A public, non-secret id of this store. Orders and subscribers carry it. */
export function getStoreUid() {
  return localStorage.getItem('shopyfi_store_uid') || null
}

function ensureStoreUid() {
  let uid = getStoreUid()
  if (!uid) {
    uid = Date.now().toString(36) + Math.random().toString(36).slice(2, 10)
    localStorage.setItem('shopyfi_store_uid', uid)
  }
  return uid
}

/** Link of the storefront of THIS store (the ?s= tells which store to show). */
export function getStoreUrl() {
  const uid = getStoreUid()
  return `${window.location.origin}/tienda${uid ? `?s=${uid}` : ''}`
}

/** Bring the security question of this store (best effort). */
async function pullPrivateRow(storeId) {
  try {
    const { data: row } = await supabase
      .from('stores')
      .select('data')
      .eq('id', privateRowId(storeId))
      .maybeSingle()
    if (!row) return
    const parsed = JSON.parse(row.data)
    PRIVATE_ROW_KEYS.forEach(k => {
      if (typeof parsed[k] === 'string') localStorage.setItem(k, parsed[k])
    })
  } catch (e) {
    console.warn('[sync] Private data not loaded:', e)
  }
}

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
    if (parsed.shopyfi_moved) {
      // Old PIN: never push from here, it would bring the old store back
      storeMoved = true
      lastSyncError = MOVED_MESSAGE
      return false
    }
    // Restore ALL keys from cloud
    if (!applyCloudData(parsed)) {
      lastSyncError = 'El almacenamiento de este navegador está lleno y no se pudo cargar la tienda completa. Borra los datos del sitio y vuelve a entrar con tu PIN.'
      return false
    }
    await pullPrivateRow(storeId)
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
  ensureStoreUid()

  // All known keys. The PIN and the security question are NOT included:
  // every visitor of the storefront downloads this payload.
  const allKeys = [
    'shopyfi_store_name', 'shopyfi_store_uid', 'shopyfi_admin_products',
    'shopyfi_theme', 'shopyfi_setup_done', 'shopyfi_shipping', 'shopyfi_delivery',
    'shopyfi_notifications', 'shopyfi_discounts', 'shopyfi_campaigns',
    'shopyfi_sections',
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
  const rows = [{ id: storeId, data: JSON.stringify(payload), updated_at: now }]
  // Only the owner writes the private row: a staff device may hold an old
  // staff list and would bring back people the owner already removed.
  const privateData = {}
  PRIVATE_ROW_KEYS.forEach(k => {
    const v = localStorage.getItem(k)
    if (v) privateData[k] = v
  })
  if (isOwnerSession() && Object.keys(privateData).length > 0) {
    if (!privateData.shopyfi_staff) privateData.shopyfi_staff = '[]'
    rows.push({ id: privateRowId(storeId), data: JSON.stringify(privateData), updated_at: PRIVATE_ROW_DATE })
  }
  try {
    const { error } = await supabase
      .from('stores')
      .upsert(rows)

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

/**
 * Is this PIN unused in the cloud? A new store must not get the PIN of an
 * existing one: it would load (and overwrite) that store's data.
 * When the cloud can't be asked, the PIN is taken as free.
 */
export async function isPinFree(pin) {
  if (!isSupabaseReady()) return true
  try {
    const { data: rows, error } = await supabase
      .from('stores').select('id').in('id', [pin, `staff_${pin}`]).limit(1)
    if (error) return true
    return !rows || rows.length === 0
  } catch {
    return true
  }
}

/**
 * Change the PIN of the store. The PIN is the id of the store in the cloud, so
 * the store is saved under the new PIN, the staff is pointed to it and the old
 * PIN is left closed. Returns '' when done, or the reason it could not be done.
 */
export async function changeStorePin(newPin) {
  const oldPin = getStoreId()
  if (!/^\d{4}$/.test(newPin)) return 'El PIN debe tener 4 dígitos.'
  if (newPin === oldPin) return 'Ese ya es tu PIN.'
  if (getStaff().some(s => s.pin === newPin)) return 'Ese PIN ya lo usa alguien de tu personal.'
  if (!isSupabaseReady()) {
    localStorage.setItem('shopyfi_admin_pin', newPin)
    return ''
  }
  if (!hasPulled || lastSyncError || !oldPin) return 'Ahora no hay conexión con la nube. Recarga la página e inténtalo de nuevo.'

  try {
    const { data: clash, error: readError } = await supabase
      .from('stores').select('id').in('id', [newPin, `staff_${newPin}`]).limit(1)
    if (readError) return 'No se pudo comprobar el PIN. Revisa tu conexión.'
    if (clash && clash.length > 0) return 'Ese PIN no está disponible. Elige otro.'

    // 1. Save the store under the new PIN
    localStorage.setItem('shopyfi_admin_pin', newPin)
    await syncToCloud()
    if (lastSyncError) {
      localStorage.setItem('shopyfi_admin_pin', oldPin)
      return 'No se pudo guardar la tienda con el PIN nuevo. Revisa tu conexión.'
    }

    // 2. The staff keeps its PINs, now pointing to the new one
    const staff = getStaff()
    if (staff.length > 0) {
      const { error } = await supabase.from('stores').upsert(staff.map(s => ({
        id: `staff_${s.pin}`,
        data: JSON.stringify({ store: newPin, name: s.name }),
        updated_at: PRIVATE_ROW_DATE,
      })))
      if (error) console.warn('[sync] Staff not moved to the new PIN:', error.message)
    }

    // 3. Close the old PIN (a mark stays so nobody can reuse or revive it)
    const { error: closeError } = await supabase.from('stores').upsert({
      id: oldPin,
      data: JSON.stringify({ shopyfi_moved: '1' }),
      updated_at: PRIVATE_ROW_DATE,
    })
    await supabase.from('stores').delete().eq('id', privateRowId(oldPin))
    if (closeError) return 'Tu PIN nuevo ya funciona, pero el anterior no se pudo desactivar. Revisa tu conexión y cambia el PIN otra vez.'
    return ''
  } catch (e) {
    console.warn('[sync] PIN change error:', e)
    return 'No se pudo cambiar el PIN. Revisa tu conexión e inténtalo de nuevo.'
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
    if (parsed.shopyfi_moved) return false // a PIN that was replaced opens nothing
    if (!applyCloudData(parsed)) return false
    // The PIN is no longer inside the data: it is the id that was just found
    localStorage.setItem('shopyfi_admin_pin', pin)
    await pullPrivateRow(pin)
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

/** Which store should this visitor see: the one in the link, else the last one seen. */
function wantedStoreUid() {
  try {
    const fromUrl = new URLSearchParams(window.location.search).get('s')
    if (fromUrl && /^[a-z0-9]{6,40}$/.test(fromUrl)) return fromUrl
  } catch {}
  const saved = getStoreUid()
  return saved && /^[a-z0-9]{6,40}$/.test(saved) ? saved : null
}

async function fetchPublicStore() {
  if (!isSupabaseReady()) {
    return !!localStorage.getItem('shopyfi_admin_products')
  }

  try {
    const wanted = wantedStoreUid()
    if (wanted) {
      const { data: own, error: ownError } = await supabase
        .from('stores')
        .select('data')
        .like('data', `%"shopyfi_store_uid":"${wanted}"%`)
        .order('updated_at', { ascending: false })
        .limit(1)
      // No connection: keep what this device already has instead of another store
      if (ownError) return !!localStorage.getItem('shopyfi_admin_products')
      if (own && own.length > 0) {
        const parsedOwn = JSON.parse(own[0].data)
        if (!parsedOwn.shopyfi_moved && applyCloudData(parsedOwn, { skipPrivate: true })) {
          console.log('[sync] Public store loaded OK')
          return true
        }
      }
    }

    // Orders, newsletter subscribers, private data and staff PINs live in the same
    // table (id = "order_..." / "sub_..." / "priv_..." / "staff_..."). Exclude them, otherwise the
    // most recent one would be loaded as if it were the store.
    const { data: rows, error } = await supabase
      .from('stores')
      .select('data')
      .not('id', 'like', 'order_%')
      .not('id', 'like', 'sub_%')
      .not('id', 'like', 'priv_%')
      .not('id', 'like', 'staff_%')
      .not('id', 'like', 'log_%')
      .order('updated_at', { ascending: false })
      .limit(1)

    if (error || !rows || rows.length === 0) {
      console.warn('[sync] No store data found')
      return !!localStorage.getItem('shopyfi_admin_products')
    }

    const parsed = JSON.parse(rows[0].data)
    if (parsed.shopyfi_moved) return !!localStorage.getItem('shopyfi_admin_products')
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
