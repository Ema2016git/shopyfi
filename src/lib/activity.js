import { supabase, isSupabaseReady } from './supabase'
import { getStoreUid } from './sync'
import { getSessionStaff, isOwnerSession } from './staff'

/**
 * Activity log: what was done in the admin panel and by whom.
 * Every action is its own row (id = "log_<store>_<time>"), so the owner sees
 * on any device what each staff member did. It never travels in the data the
 * storefront downloads.
 */

const LOCAL_KEY = 'shopyfi_activity'
const MAX_LOCAL = 200
const OLD_DATE = '2000-01-01T00:00:00.000Z' // never "the most recent row" of the table

/** Name of whoever is using the panel in this tab. */
export function actorName() {
  const member = getSessionStaff()
  if (member) return member.name
  return isOwnerSession() ? 'Propietario' : 'Personal'
}

function readLocal() {
  try {
    const list = JSON.parse(localStorage.getItem(LOCAL_KEY) || '[]')
    return Array.isArray(list) ? list : []
  } catch { return [] }
}

function writeLocal(list) {
  try { localStorage.setItem(LOCAL_KEY, JSON.stringify(list.slice(0, MAX_LOCAL))) } catch {}
}

const newestFirst = (a, b) => (a.at < b.at ? 1 : a.at > b.at ? -1 : 0)

/** Record an action ("Agregó el producto Gorro"). Returns the entry. */
export function logActivity(text) {
  // The time goes first in the id (fixed length), so sorting by id sorts by date
  const stamp = Date.now().toString(36).padStart(9, '0')
  const entry = {
    id: stamp + Math.random().toString(36).slice(2, 6),
    at: new Date().toISOString(),
    actor: actorName(),
    role: isOwnerSession() ? 'owner' : 'staff',
    text,
  }
  writeLocal([entry, ...readLocal()])

  const uid = getStoreUid()
  if (isSupabaseReady() && uid) {
    supabase.from('stores')
      .insert({ id: `log_${uid}_${entry.id}`, data: JSON.stringify(entry), updated_at: OLD_DATE })
      .then(({ error }) => { if (error) console.warn('Activity not saved:', error.message) })
      .catch?.(() => {})
  }
  return entry
}

/** Latest activity of the store, newest first (cloud + this device). */
export async function loadActivity() {
  const local = readLocal()
  const uid = getStoreUid()
  if (!isSupabaseReady() || !uid) return local.sort(newestFirst)

  try {
    const { data: rows, error } = await supabase
      .from('stores')
      .select('data')
      .like('id', `log_${uid}_%`)
      .order('id', { ascending: false })
      .limit(150)
    if (error || !rows) return local.sort(newestFirst)

    const byId = new Map()
    local.forEach(e => byId.set(e.id, e))
    rows.forEach(r => {
      try { const e = JSON.parse(r.data); if (e && e.id) byId.set(e.id, e) } catch {}
    })
    const merged = [...byId.values()].sort(newestFirst)
    writeLocal(merged)
    return merged
  } catch {
    return local.sort(newestFirst)
  }
}
