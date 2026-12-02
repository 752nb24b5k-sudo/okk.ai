import { NextResponse } from 'next/server'
import { admin, sameOrigin, verifyPassword } from '@/lib/documents'

export async function POST(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  if (!sameOrigin(request)) return NextResponse.json({ error: 'Yêu cầu không hợp lệ' }, { status: 403 })
  const { slug } = await params
  if (!/^[A-Za-z0-9_-]{16}$/.test(slug)) return NextResponse.json({ error: 'Không tìm thấy tài liệu' }, { status: 404 })
  try {
    const body = await request.json()
    if (typeof body.password !== 'string' || body.password.length > 128) return NextResponse.json({ error: 'Mật khẩu không hợp lệ' }, { status: 400 })
    const db = admin()
    const { data: allowed, error: limitError } = await db.rpc('consume_document_unlock_attempt', { p_slug: slug })
    if (limitError || !allowed) return NextResponse.json({ error: 'Quá nhiều lần thử. Vui lòng thử lại sau 15 phút.' }, { status: 429 })
    const { data } = await db.from('documents').select('title,content,theme,password_hash').eq('slug', slug).maybeSingle()
    if (!data?.password_hash || !await verifyPassword(body.password, data.password_hash)) return NextResponse.json({ error: 'Mật khẩu không đúng.' }, { status: 401 })
    return NextResponse.json({ title: data.title, content: data.content, theme: data.theme }, { headers: { 'Cache-Control': 'no-store' } })
  } catch { return NextResponse.json({ error: 'Không thể mở tài liệu.' }, { status: 500 }) }
}
