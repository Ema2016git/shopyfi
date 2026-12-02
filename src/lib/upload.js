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

export async function uploadImage(file) {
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
