import { supabase, isSupabaseReady } from './supabase'
import { getBranches } from './branches'
import { getStoreUid } from './sync'

/**
 * Orders of every store share the table. An order is ours when it carries our
 * store id or one of our branches; old orders carry neither and are kept.
 */
export function belongsToThisStore(item) {
  if (!item || (!item.storeUid && !item.branchId)) return true
  if (item.storeUid && item.storeUid === getStoreUid()) return true
  return !!item.branchId && getBranches().some(b => b.id === item.branchId)
}

/**
 * Save an order to Supabase cloud.
 * Uses the `stores` table with id = "order_<timestamp>"
 * Returns false when the store did NOT receive the order, so the checkout can
 * tell the customer instead of showing a confirmation.
 */
export async function saveOrderToCloud(order) {
  if (!isSupabaseReady()) {
    saveOrderLocal(order)
    return true
  }

  const row = {
    id: `order_${order.id}`,
    data: JSON.stringify(order),
    updated_at: new Date().toISOString(),
  }
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const { error } = await supabase.from('stores').insert(row)
      // 23505 = the first attempt did arrive even though its answer got lost
      if (!error || (attempt > 0 && error.code === '23505')) {
        saveOrderLocal(order)
        return true
      }
      console.warn('Order cloud save failed:', error.message)
      if (error.code === '23505') return false // id already used by another order
    } catch (e) {
      console.warn('Order save error:', e)
    }
  }
  return false
}

/**
 * Load all orders from Supabase cloud.
 */
export async function loadOrdersFromCloud() {
  if (!isSupabaseReady()) return loadOrdersLocal()

  try {
    const { data: rows, error } = await supabase
      .from('stores')
      .select('data, updated_at')
      .like('id', 'order_%')
      .order('updated_at', { ascending: false })

    if (error || !rows) return loadOrdersLocal()

    const orders = rows.map(r => {
      try { return JSON.parse(r.data) } catch { return null }
    }).filter(Boolean).filter(belongsToThisStore)

    // Cache locally
    localStorage.setItem('shopyfi_orders', JSON.stringify(orders))
    return orders
  } catch {
    return loadOrdersLocal()
  }
}

/**
 * Update the status of an order locally and in the cloud, so the change
 * survives the next refresh from Supabase.
 */
export function updateOrderStatusInCloud(order, status) {
  return updateOrderInCloud(order, { status })
}

/** Change any fields of an order (status, stock flags...) locally and in the cloud. */
export async function updateOrderInCloud(order, changes) {
  const updated = { ...order, ...changes }
  // The local copy is only touched once the cloud accepted the change, so both
  // never disagree about what was already done (e.g. the stock discount).
  const saveLocal = () => {
    const orders = loadOrdersLocal().map(o => o.id === order.id ? updated : o)
    localStorage.setItem('shopyfi_orders', JSON.stringify(orders))
  }
  if (!isSupabaseReady()) { saveLocal(); return true }

  try {
    const { error } = await supabase
      .from('stores')
      .upsert({
        id: `order_${order.id}`,
        data: JSON.stringify(updated),
        // Keep the original date: the order list is sorted by updated_at
        updated_at: order.createdAt || order.date || new Date().toISOString(),
      })
    if (error) { console.warn('Order update failed:', error.message); return false }
    saveLocal()
    return true
  } catch (e) {
    console.warn('Order update error:', e)
    return false
  }
}

/**
 * Delete an order locally and in the cloud.
 */
export async function deleteOrderFromCloud(orderId) {
  const orders = loadOrdersLocal().filter(o => o.id !== orderId)
  localStorage.setItem('shopyfi_orders', JSON.stringify(orders))
  if (!isSupabaseReady()) return true

  try {
    const { error } = await supabase.from('stores').delete().eq('id', `order_${orderId}`)
    if (error) { console.warn('Order delete failed:', error.message); return false }
    return true
  } catch (e) {
    console.warn('Order delete error:', e)
    return false
  }
}

function saveOrderLocal(order) {
  const orders = loadOrdersLocal().filter(o => o.id !== order.id)
  orders.unshift(order)
  localStorage.setItem('shopyfi_orders', JSON.stringify(orders))
}

function loadOrdersLocal() {
  try {
    return JSON.parse(localStorage.getItem('shopyfi_orders') || '[]')
  } catch { return [] }
}
