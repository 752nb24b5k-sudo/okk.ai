'use client'
import { useState } from 'react'
import { LockKeyhole, ArrowRight } from 'lucide-react'
import { Brand, Markdown } from '@/components/editor'

type Document = { title: string; content: string; theme: string }
export function Reader({ slug, initial }: { slug: string; initial: Document | null }) {
  const [doc, setDoc] = useState(initial)
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  async function unlock(e: React.FormEvent) {
    e.preventDefault(); setLoading(true); setError('')
    try {
      const response = await fetch(`/api/unlock/${slug}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ password }) })
      const result = await response.json()
      if (!response.ok) throw new Error(result.error)
      setDoc(result); setPassword('')
    } catch (e) { setError(e instanceof Error ? e.message : 'Không thể mở tài liệu.') } finally { setLoading(false) }
  }
  return <div className={`reader-shell theme-${doc?.theme || 'dark'}`}><header className="reader-header"><Brand /><a href="/" className="reader-create">Tạo tài liệu của bạn <ArrowRight size={16} /></a></header>{doc ? <main className="reader-content"><div className="eyebrow"><span className="status-dot" /> ĐƯỢC CHIA SẺ QUA JOTBIRD</div><Markdown content={doc.content} /></main> : <main className="lock-wrap"><form className="lock-card" onSubmit={unlock}><div className="lock-icon"><LockKeyhole size={22} /></div><div className="eyebrow">TÀI LIỆU RIÊNG TƯ</div><h1>Một chút riêng tư.</h1><p>Tài liệu này được bảo vệ bằng mật khẩu. Nhập mật khẩu để tiếp tục đọc.</p><label htmlFor="unlock-password">Mật khẩu</label><input id="unlock-password" type="password" value={password} maxLength={128} onChange={e => setPassword(e.target.value)} required placeholder="Nhập mật khẩu" />{error && <p className="error" role="alert">{error}</p>}<button className="publish-button" disabled={loading}>{loading ? 'Đang mở...' : 'Mở tài liệu'} <ArrowRight size={16} /></button></form></main>}</div>
}
