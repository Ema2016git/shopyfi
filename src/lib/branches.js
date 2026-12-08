/**
 * Branch (Sucursal) management
 * Each branch has its own products, theme, sections, campaigns, discounts, shipping, etc.
 */

const BRANCHES_KEY = 'shopyfi_branches'
const ACTIVE_KEY = 'shopyfi_active_branch'

// Keys that are stored PER branch (get prefixed with branch id)
const BRANCH_KEYS = [
  'admin_products', 'theme', 'sections', 'campaigns', 'discounts',
  'shipping', 'delivery', 'subscribers', 'setup_done', 'downloads', 'payments', 'testimonials',
]

// Keys that are SHARED across all branches
const SHARED_KEYS = [
  'shopyfi_store_name', 'shopyfi_admin_pin',
  'shopyfi_security_q', 'shopyfi_security_a',
  'shopyfi_notifications', 'shopyfi_emailjs',
]

export function getBranches() {
  try {
    return JSON.parse(localStorage.getItem(BRANCHES_KEY) || '[]')
  } catch { return [] }
}

export function saveBranches(branches) {
  localStorage.setItem(BRANCHES_KEY, JSON.stringify(branches))
}

export function getActiveBranchId() {
  const id = localStorage.getItem(ACTIVE_KEY)
  const branches = getBranches()
  if (branches.length === 0) return null
  if (id && branches.find(b => b.id === id)) return id
  return branches[0]?.id || null
}

export function setActiveBranchId(id) {
  localStorage.setItem(ACTIVE_KEY, id)
}

export function getActiveBranch() {
  const id = getActiveBranchId()
  if (!id) return null
  return getBranches().find(b => b.id === id) || null
}

/** Get the prefixed localStorage key for the active branch */
export function branchKey(baseName) {
  const branchId = getActiveBranchId()
  if (!branchId) return `shopyfi_${baseName}`
  return `shopyfi_b_${branchId}_${baseName}`
}

/** Read branch-specific data from localStorage */
export function branchGet(baseName, fallback = null) {
  try {
    const raw = localStorage.getItem(branchKey(baseName))
    return raw ? JSON.parse(raw) : fallback
  } catch { return fallback }
}

/** Write branch-specific data to localStorage */
export function branchSet(baseName, value) {
  localStorage.setItem(branchKey(baseName), JSON.stringify(value))
}

/** Create a new branch */
export function createBranch(name, location = '') {
  const branches = getBranches()
  const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6)
  const branch = { id, name, location, createdAt: new Date().toISOString() }
  branches.push(branch)
  saveBranches(branches)
  return branch
}

/** Update a branch's info */
export function updateBranch(id, updates) {
  const branches = getBranches()
  const idx = branches.findIndex(b => b.id === id)
  if (idx === -1) return false
  branches[idx] = { ...branches[idx], ...updates }
  saveBranches(branches)
  return true
}

/** Delete a branch and its data */
export function deleteBranch(id) {
  let branches = getBranches()
  if (branches.length <= 1) return false
  branches = branches.filter(b => b.id !== id)
  saveBranches(branches)
  BRANCH_KEYS.forEach(k => localStorage.removeItem(`shopyfi_b_${id}_${k}`))
  if (getActiveBranchId() === id || !branches.find(b => b.id === getActiveBranchId())) {
    setActiveBranchId(branches[0].id)
  }
  return true
}

/**
 * Migrate existing non-branch data into the first branch.
 * Called once on first load when branches don't exist yet.
 */
export function migrateToFirstBranch(branchName = 'Principal', branchLocation = '') {
  const existing = getBranches()
  if (existing.length > 0) return existing

  const branch = createBranch(branchName, branchLocation)
  setActiveBranchId(branch.id)

  BRANCH_KEYS.forEach(baseName => {
    const oldKey = `shopyfi_${baseName}`
    const val = localStorage.getItem(oldKey)
    if (val) {
      localStorage.setItem(`shopyfi_b_${branch.id}_${baseName}`, val)
    }
  })

  return [branch]
}

/** Get all branch-specific data for syncing to cloud */
export function getAllBranchData() {
  const branches = getBranches()
  const data = { branches }
  branches.forEach(b => {
    BRANCH_KEYS.forEach(baseName => {
      const key = `shopyfi_b_${b.id}_${baseName}`
      const val = localStorage.getItem(key)
      if (val) data[key] = val
    })
  })
  return data
}

export { BRANCH_KEYS, SHARED_KEYS }
