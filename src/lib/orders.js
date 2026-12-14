import { supabase, isSupabaseReady } from './supabase'

/**
 * Save an order to Supabase cloud.
 * Uses the `stores` table with id = "order_<timestamp>" 
 */
export async function saveOrderToCloud(order) {
  if (!isSupabaseReady()) {
    saveOrderLocal(order)
    return
  }

  try {
    const { error } = await supabase
      .from('stores')
      .insert({
        id: `order_${order.id}`,
        data: JSON.stringify(order),
        updated_at: new Date().toISOString(),
      })

    if (error) {
      console.warn('Order cloud save failed:', error.message)
    }
  } catch (e) {
    console.warn('Order save error:', e)
  }

  // Always also save locally as backup
  saveOrderLocal(order)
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
    }).filter(Boolean)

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
export async function updateOrderStatusInCloud(order, status) {
  const updated = { ...order, status }
  const orders = loadOrdersLocal().map(o => o.id === order.id ? updated : o)
  localStorage.setItem('shopyfi_orders', JSON.stringify(orders))
  if (!isSupabaseReady()) return true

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
  const orders = loadOrdersLocal()
  orders.unshift(order)
  localStorage.setItem('shopyfi_orders', JSON.stringify(orders))
}

function loadOrdersLocal() {
  try {
    return JSON.parse(localStorage.getItem('shopyfi_orders') || '[]')
  } catch { return [] }
}
