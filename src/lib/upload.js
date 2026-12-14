import { supabase, isSupabaseReady } from './supabase'

const BUCKET = 'images'
let bucketReady = false

async function ensureBucket() {
  if (bucketReady || !isSupabaseReady()) return
  try {
    const { data } = await supabase.storage.getBucket(BUCKET)
    if (!data) {
      await supabase.storage.createBucket(BUCKET, { public: true })
    }
    bucketReady = true
  } catch {
    try {
      await supabase.storage.createBucket(BUCKET, { public: true })
      bucketReady = true
    } catch {}
  }
}

/**
 * Shrink photos before saving them. Phone photos are several MB; when they end up
 * inside the store data every visitor has to download them before seeing anything.
 */
async function compressImage(file, maxSide = 1200, quality = 0.82) {
  try {
    if (!file.type || !file.type.startsWith('image/') || file.type === 'image/gif' || file.type === 'image/svg+xml') return file
    const bitmap = await createImageBitmap(file)
    const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height))
    const canvas = document.createElement('canvas')
    canvas.width = Math.round(bitmap.width * scale)
    canvas.height = Math.round(bitmap.height * scale)
    const ctx = canvas.getContext('2d')
    ctx.fillStyle = '#fff' // transparent PNGs become white instead of black
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
    const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', quality))
    if (!blob || blob.size >= file.size) return file
    return new File([blob], file.name.replace(/\.[^.]+$/, '') + '.jpg', { type: 'image/jpeg' })
  } catch {
    return file
  }
}

export async function uploadImage(originalFile) {
  const file = await compressImage(originalFile)

  if (!isSupabaseReady()) {
    return fileToBase64(file)
  }

  await ensureBucket()

  const ext = file.name.split('.').pop() || 'jpg'
  const name = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`

  const { error } = await supabase.storage
    .from(BUCKET)
    .upload(name, file, { contentType: file.type, upsert: true })

  if (error) {
    console.warn('Upload failed, using base64:', error.message)
    return fileToBase64(file)
  }

  const { data } = supabase.storage.from(BUCKET).getPublicUrl(name)
  return data.publicUrl
}

export async function uploadFile(file) {
  if (!isSupabaseReady()) return null

  await ensureBucket()

  const ext = file.name.split('.').pop() || 'bin'
  const name = `files/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`

  const { error } = await supabase.storage
    .from(BUCKET)
    .upload(name, file, { contentType: file.type, upsert: true })

  if (error) {
    console.warn('File upload failed:', error.message)
    return null
  }

  const { data } = supabase.storage.from(BUCKET).getPublicUrl(name)
  return data.publicUrl
}

function fileToBase64(file) {
  return new Promise((resolve) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.readAsDataURL(file)
  })
}
