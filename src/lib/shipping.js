/**
 * Shipping rates and delivery options of a branch.
 * The admin panel and the checkout both read them from here, so the customer
 * is charged exactly what the store owner sees in "Envío y entrega".
 */

// Shown (and charged) until the store owner saves rates of their own
export const DEFAULT_SHIPPING = [
  { id: 1, name: 'Envío estándar', time: '3-5 días hábiles', price: 99, minPurchase: 0 },
  { id: 2, name: 'Envío express', time: '1-2 días hábiles', price: 199, minPurchase: 0 },
  { id: 3, name: 'Envío gratis (+$499)', time: '3-5 días hábiles', price: 0, minPurchase: 499 },
]

function normalizeRate(r) {
  let minPurchase = Number(r.minPurchase) || 0
  // The example "free from $499" rate was saved without its minimum in older versions
  if (r.minPurchase === undefined && r.id === 3 && r.name === 'Envío gratis (+$499)') minPurchase = 499
  return { ...r, price: Number(r.price) || 0, minPurchase }
}

function readBranch(branchId, name) {
  try {
    const key = branchId ? `shopyfi_b_${branchId}_${name}` : `shopyfi_${name}`
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : null
  } catch { return null }
}

const currentBranch = () => localStorage.getItem('shopyfi_active_branch') || null

export function getShippingRates(branchId = currentBranch()) {
  const saved = readBranch(branchId, 'shipping')
  return (Array.isArray(saved) ? saved : DEFAULT_SHIPPING).map(normalizeRate)
}

export function getDeliveryOptions(branchId = currentBranch()) {
  return { pickup: false, local: false, ...(readBranch(branchId, 'delivery') || {}) }
}
