import 'server-only'
import { createClient as createSupabaseClient } from '@supabase/supabase-js'
import { randomBytes, scrypt as scryptCallback, timingSafeEqual, createHash } from 'node:crypto'
import { promisify } from 'node:util'

const scrypt = promisify(scryptCallback)
export function admin() {
  return createSupabaseClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, { auth: { persistSession: false, autoRefreshToken: false } })
}
export const hashKey = (key: string) => createHash('sha256').update(key).digest('hex')
export async function hashPassword(password: string) {
  const salt = randomBytes(16).toString('hex')
  const hash = await scrypt(password, salt, 64) as Buffer
  return `${salt}:${hash.toString('hex')}`
}
export async function verifyPassword(password: string, stored: string) {
  const [salt, hex] = stored.split(':')
  if (!salt || !hex || !/^[a-f0-9]{128}$/.test(hex)) return false
  const hash = await scrypt(password, salt, 64) as Buffer
  return timingSafeEqual(hash, Buffer.from(hex, 'hex'))
}
export function validateDocument(input: unknown) {
  if (!input || typeof input !== 'object') return null
  const value = input as Record<string, unknown>
  if (typeof value.content !== 'string' || !value.content.trim() || value.content.length > 200_000) return null
  if (value.title !== undefined && (typeof value.title !== 'string' || value.title.length > 200)) return null
  if (value.password !== undefined && (typeof value.password !== 'string' || value.password.length > 128)) return null
  const theme = value.theme ?? 'dark'
  if (theme !== 'dark' && theme !== 'light' && theme !== 'sepia') return null
  const title = (typeof value.title === 'string' && value.title.trim()) || value.content.split('\n').find(line => line.trim())?.replace(/^#+\s*/, '').slice(0, 200) || 'Tài liệu mới'
  return { content: value.content, title, theme, password: typeof value.password === 'string' ? value.password : '' }
}
export async function publish(input: NonNullable<ReturnType<typeof validateDocument>>, userId: string | null) {
  const slug = randomBytes(12).toString('base64url')
  const { error } = await admin().from('documents').insert({ slug, title: input.title, content: input.content, theme: input.theme, password_hash: input.password ? await hashPassword(input.password) : null, user_id: userId })
  if (error) throw new Error('Không thể xuất bản tài liệu')
  return slug
}
export function sameOrigin(request: Request) {
  const origin = request.headers.get('origin')
  return !!origin && origin === new URL(request.url).origin
}
