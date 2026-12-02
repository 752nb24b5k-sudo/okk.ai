import { NextResponse } from 'next/server'
import { publish, sameOrigin, validateDocument } from '@/lib/documents'
import { createClient } from '@/lib/supabase/server'

export async function POST(request: Request) {
  if (!sameOrigin(request)) return NextResponse.json({ error: 'Yêu cầu không hợp lệ' }, { status: 403 })
  try {
    const document = validateDocument(await request.json())
    if (!document) return NextResponse.json({ error: 'Vui lòng nhập nội dung hợp lệ (tối đa 200.000 ký tự).' }, { status: 400 })
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    const slug = await publish(document, user?.id ?? null)
    return NextResponse.json({ slug, url: `${new URL(request.url).origin}/p/${slug}` }, { status: 201 })
  } catch { return NextResponse.json({ error: 'Không thể xuất bản. Vui lòng thử lại.' }, { status: 500 }) }
}
