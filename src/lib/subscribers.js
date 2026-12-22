import { supabase, isSupabaseReady } from './supabase'
import { getStoreUid } from './sync'
import { belongsToThisStore } from './orders'

/**
 * Newsletter subscribers.
 * A visitor's browser can't write into the store data, so each subscriber is
 * saved as its own row (id = "sub_<store>_<email>"), the same way orders are.
 * Older rows are "sub_<email>" with no store: they are still read and deleted.
 */

const rowId = (email) => {
  const uid = getStoreUid()
  return uid ? `sub_${uid}_${email}` : `sub_${email}`
}

const cleanEmail = (email) => String(email || '').trim().toLowerCase()

export const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail(email))

export async function saveSubscriber(email) {
  const clean = cleanEmail(email)
  if (!isValidEmail(clean)) return false
  if (!isSupabaseReady()) return true

  try {
    // Plain insert: visitors may add rows but not read or change existing ones
    const { error } = await supabase.from('stores').insert({
      id: rowId(clean),
      data: JSON.stringify({
        email: clean,
        storeUid: getStoreUid(),
        branchId: localStorage.getItem('shopyfi_active_branch') || null,
        createdAt: new Date().toISOString(),
      }),
      updated_at: new Date().toISOString(),
    })
    if (error && error.code === '23505') return true // already subscribed
    if (error) { console.warn('Subscriber save failed:', error.message); return false }
    return true
  } catch (e) {
    console.warn('Subscriber save error:', e)
    return false
  }
}

/** Subscribers of this store: [{ email, branchId }] */
export async function loadSubscribers() {
  if (!isSupabaseReady()) return []
  try {
    const { data: rows, error } = await supabase
      .from('stores')
      .select('data')
      .like('id', 'sub_%')
      .order('updated_at', { ascending: false })
    if (error || !rows) return []
    return rows
      .map(r => { try { return JSON.parse(r.data) } catch { return null } })
      .filter(s => s && s.email && belongsToThisStore(s))
      .map(s => ({ email: String(s.email).trim().toLowerCase(), branchId: s.branchId || null }))
  } catch {
    return []
  }
}

export async function deleteSubscriber(email) {
  if (!isSupabaseReady()) return true
  try {
    const clean = cleanEmail(email)
    const { error } = await supabase.from('stores').delete().in('id', [...new Set([rowId(clean), `sub_${clean}`])])
    return !error
  } catch {
    return false
  }
}
