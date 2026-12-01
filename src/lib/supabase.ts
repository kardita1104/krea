import { createClient, type SupabaseClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined

/** true solo cuando existen las credenciales reales de Supabase. */
export const isSupabaseConfigured = Boolean(url && anonKey && !url.includes('TU-PROYECTO'))

/**
 * Cliente de Supabase. Si no hay credenciales, es `null` y la interfaz
 * muestra un aviso honesto en vez de simular datos.
 */
export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(url!, anonKey!, { auth: { persistSession: true, autoRefreshToken: true } })
  : null

export function db(): SupabaseClient {
  if (!supabase) throw new Error('Supabase no está configurado. Revisa el archivo .env.local (ver README).')
  return supabase
}

export const BUCKET_FILES = 'krea-files'
export const BUCKET_TEMPLATES = 'templates'
export const BUCKET_AVATARS = 'avatars'

function safeName(name: string) {
  return name.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-zA-Z0-9._-]+/g, '-').slice(-80)
}

/** Sube un archivo privado a requests/<id>/ o conversations/<id>/ */
export async function uploadPrivate(scope: 'requests' | 'conversations', scopeId: string, file: File) {
  const path = `${scope}/${scopeId}/${Date.now()}-${safeName(file.name)}`
  const { error } = await db().storage.from(BUCKET_FILES).upload(path, file, { contentType: file.type })
  if (error) throw error
  return path
}

export async function signedUrl(path: string, seconds = 60 * 60) {
  const { data, error } = await db().storage.from(BUCKET_FILES).createSignedUrl(path, seconds)
  if (error) throw error
  return data.signedUrl
}

export async function uploadPublic(bucket: typeof BUCKET_TEMPLATES | typeof BUCKET_AVATARS, folder: string, file: File) {
  const path = `${folder}/${Date.now()}-${safeName(file.name)}`
  const { error } = await db().storage.from(bucket).upload(path, file, { contentType: file.type, upsert: true })
  if (error) throw error
  return { path, publicUrl: db().storage.from(bucket).getPublicUrl(path).data.publicUrl }
}

export function errorMessage(e: unknown): string {
  if (e && typeof e === 'object' && 'message' in e) return String((e as { message: unknown }).message)
  return 'Ocurrió un error inesperado. Inténtalo de nuevo.'
}
