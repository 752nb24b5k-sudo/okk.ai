import { randomBytes } from 'node:crypto'
import { NextResponse } from 'next/server'
import { admin, hashKey, sameOrigin } from '@/lib/documents'
import { createClient } from '@/lib/supabase/server'

async function currentUser() {
  const client = await createClient()
  const { data: { user } } = await client.auth.getUser()
  return user
}
export async function GET() {
  const user = await currentUser()
  if (!user) return NextResponse.json({ error: 'Vui lòng đăng nhập' }, { status: 401 })
  const db = admin()
  const [documents, keys] = await Promise.all([
    db.from('documents').select('id,slug,title,content,theme,created_at').eq('user_id', user.id).order('created_at', { ascending: false }),
    db.from('api_keys').select('id,name,key_prefix,created_at').eq('user_id', user.id).order('created_at', { ascending: false }),
  ])
  if (documents.error || keys.error) return NextResponse.json({ error: 'Không thể tải dữ liệu tài khoản' }, { status: 500 })
  return NextResponse.json({ email: user.email, documents: documents.data, keys: keys.data }, { headers: { 'Cache-Control': 'no-store' } })
}
export async function POST(request: Request) {
  if (!sameOrigin(request)) return NextResponse.json({ error: 'Yêu cầu không hợp lệ' }, { status: 403 })
  const user = await currentUser()
  if (!user) return NextResponse.json({ error: 'Vui lòng đăng nhập' }, { status: 401 })
  const key = `jb_${randomBytes(32).toString('hex')}`
  const { error } = await admin().from('api_keys').insert({ user_id: user.id, key_hash: hashKey(key), key_prefix: key.slice(0, 11), name: 'API Key' })
  if (error) return NextResponse.json({ error: 'Không thể tạo khóa' }, { status: 500 })
  return NextResponse.json({ key }, { status: 201, headers: { 'Cache-Control': 'no-store' } })
}
export async function DELETE(request: Request) {
  if (!sameOrigin(request)) return NextResponse.json({ error: 'Yêu cầu không hợp lệ' }, { status: 403 })
  const user = await currentUser()
  if (!user) return NextResponse.json({ error: 'Vui lòng đăng nhập' }, { status: 401 })
  try {
    const { type, id } = await request.json()
    if (!['key', 'document'].includes(type) || typeof id !== 'string' || !/^[0-9a-f-]{36}$/i.test(id)) return NextResponse.json({ error: 'Dữ liệu không hợp lệ' }, { status: 400 })
    const { error } = await admin().from(type === 'key' ? 'api_keys' : 'documents').delete().eq('id', id).eq('user_id', user.id)
    if (error) throw error
    return NextResponse.json({ ok: true })
  } catch { return NextResponse.json({ error: 'Không thể xóa' }, { status: 500 }) }
}
