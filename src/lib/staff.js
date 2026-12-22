import { supabase, isSupabaseReady } from './supabase'

/**
 * Staff (Personal): people the owner invites to help run the store.
 * Each one gets a 4-digit PIN of their own to open the admin panel.
 *
 * - The list lives in localStorage ("shopyfi_staff") and travels in the
 *   store's private row, never in the data the storefront downloads.
 * - Each staff PIN also has a small row "staff_<pin>" that says which store it
 *   belongs to, so the person can sign in on a device of their own.
 */

const STAFF_KEY = 'shopyfi_staff'
const ROLE_KEY = 'admin_role' // sessionStorage: 'owner' or the staff id
const OLD_DATE = '2000-01-01T00:00:00.000Z' // never "the most recent row"

// What each kind of staff member can open in the panel (null = everything).
// Nobody but the owner can invite people or change the PIN.
export const STAFF_ROLES = {
  full: { label: 'Acceso completo', desc: 'Todo el panel', sections: null },
  catalog: {
    label: 'Productos y pedidos',
    desc: 'Pedidos, productos, clientes, contenido, marketing y descuentos',
    sections: ['home', 'orders', 'products', 'customers', 'content', 'marketing', 'discounts'],
  },
  orders: { label: 'Solo pedidos', desc: 'Pedidos y clientes', sections: ['orders', 'customers'] },
}
export const roleOf = (member) => STAFF_ROLES[member?.role] ? member.role : 'full'

export function getStaff() {
  try {
    const list = JSON.parse(localStorage.getItem(STAFF_KEY) || '[]')
    return Array.isArray(list) ? list : []
  } catch { return [] }
}

function saveStaff(list) {
  localStorage.setItem(STAFF_KEY, JSON.stringify(list))
}

/** Who is using the panel in this tab. */
export function setSessionRole(role) {
  sessionStorage.setItem(ROLE_KEY, role)
}
export function clearSessionRole() {
  sessionStorage.removeItem(ROLE_KEY)
}
export function isOwnerSession() {
  const role = sessionStorage.getItem(ROLE_KEY)
  return !role || role === 'owner'
}
/** The staff member signed in, or null (owner, or a staff that was removed). */
export function getSessionStaff() {
  const role = sessionStorage.getItem(ROLE_KEY)
  if (!role || role === 'owner') return null
  return getStaff().find(s => s.id === role) || null
}

/** Sections of the panel this session may open (null = all of them). */
export function sessionSections() {
  if (isOwnerSession()) return null
  const member = getSessionStaff()
  // Unknown staff (removed, or not loaded yet): the least possible
  if (!member) return STAFF_ROLES.orders.sections
  return STAFF_ROLES[roleOf(member)].sections
}

/** Change what a staff member can open. */
export function updateStaffRole(id, role) {
  if (!STAFF_ROLES[role]) return
  saveStaff(getStaff().map(s => s.id === id ? { ...s, role } : s))
}

/**
 * Create a staff member with a new PIN. Returns the member, or null when the
 * PIN could not be registered in the cloud (no connection).
 */
export async function inviteStaff(name, role = 'full') {
  const ownerPin = localStorage.getItem('shopyfi_admin_pin')
  const staff = getStaff()
  const taken = new Set([ownerPin, ...staff.map(s => s.pin)])

  for (let attempt = 0; attempt < 25; attempt++) {
    const pin = String(Math.floor(1000 + Math.random() * 9000))
    if (taken.has(pin)) continue
    taken.add(pin)

    if (isSupabaseReady()) {
      try {
        // The PIN must not open any store, nor belong to anybody else's staff
        const { data: clash, error: readError } = await supabase
          .from('stores').select('id').in('id', [pin, `staff_${pin}`]).limit(1)
        if (readError) return null
        if (clash && clash.length > 0) continue
        const { error } = await supabase.from('stores').insert({
          id: `staff_${pin}`,
          data: JSON.stringify({ store: ownerPin, name }),
          updated_at: OLD_DATE,
        })
        if (error && error.code === '23505') continue
        if (error) { console.warn('Staff invite failed:', error.message); return null }
      } catch (e) {
        console.warn('Staff invite error:', e)
        return null
      }
    }

    const member = {
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      name,
      pin,
      role: STAFF_ROLES[role] ? role : 'full',
      createdAt: new Date().toISOString(),
    }
    saveStaff([...staff, member])
    return member
  }
  return null
}

/** Remove a staff member: their PIN stops working. */
export async function removeStaff(id) {
  const staff = getStaff()
  const member = staff.find(s => s.id === id)
  if (!member) return true
  if (isSupabaseReady()) {
    try {
      const { error } = await supabase.from('stores').delete().eq('id', `staff_${member.pin}`)
      if (error) { console.warn('Staff remove failed:', error.message); return false }
    } catch (e) {
      console.warn('Staff remove error:', e)
      return false
    }
  }
  saveStaff(staff.filter(s => s.id !== id))
  return true
}

/** Which store does this staff PIN belong to? (null = it is not a staff PIN) */
export async function findStoreByStaffPin(pin) {
  if (!isSupabaseReady()) return null
  try {
    const { data: row } = await supabase
      .from('stores').select('data').eq('id', `staff_${pin}`).maybeSingle()
    if (!row) return null
    return JSON.parse(row.data).store || null
  } catch {
    return null
  }
}
