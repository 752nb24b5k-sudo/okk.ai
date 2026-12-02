import { NextResponse } from 'next/server'
import { admin, hashKey, publish, validateDocument } from '@/lib/documents'

export async function POST(request: Request) {
  const authorization = request.headers.get('authorization') || ''
  if (!authorization.startsWith('Bearer ')) return NextResponse.json({ error: 'Thiếu API Key' }, { status: 401 })
  const key = authorization.slice(7).trim()
  if (!/^jb_[a-f0-9]{64}$/.test(key)) return NextResponse.json({ error: 'API Key không hợp lệ' }, { status: 403 })
  const { data, error } = await admin().from('api_keys').select('user_id').eq('key_hash', hashKey(key)).maybeSingle()
  if (error || !data) return NextResponse.json({ error: 'API Key không hợp lệ' }, { status: 403 })
  try {
    const document = validateDocument(await request.json())
    if (!document) return NextResponse.json({ error: 'Dữ liệu không hợp lệ' }, { status: 400 })
    const slug = await publish(document, data.user_id)
    return NextResponse.json({ slug, url: `${new URL(request.url).origin}/p/${slug}` }, { status: 201 })
  } catch { return NextResponse.json({ error: 'Không thể xuất bản tài liệu' }, { status: 500 }) }
}
