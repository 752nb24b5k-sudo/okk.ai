import { notFound } from 'next/navigation'
import { admin } from '@/lib/documents'
import { Reader } from '@/components/reader'

export const dynamic = 'force-dynamic'
export default async function DocumentPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  if (!/^[A-Za-z0-9_-]{16}$/.test(slug)) notFound()
  const { data, error } = await admin().from('documents').select('title,content,theme,password_hash').eq('slug', slug).maybeSingle()
  if (error || !data) notFound()
  return <Reader slug={slug} initial={data.password_hash ? null : { title: data.title, content: data.content, theme: data.theme }} />
}
