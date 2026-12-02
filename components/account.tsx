'use client'
import { useState } from 'react'
import useSWR from 'swr'
import JSZip from 'jszip'
import Link from 'next/link'
import { ArrowLeft, ArrowUpRight, Copy, Download, KeyRound, LogOut, Plus, Trash2 } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { Brand } from '@/components/editor'

type Doc = { id: string; slug: string; title: string; content: string; created_at: string }
type Key = { id: string; key_prefix: string; name: string; created_at: string }
type AccountData = { email: string; documents: Doc[]; keys: Key[] }
const fetcher = async (url: string): Promise<AccountData | null> => { const res = await fetch(url); if (res.status === 401) return null; if (!res.ok) throw new Error('Không thể tải tài khoản'); return res.json() }
function authMessage(code?: string, status?: number) {
  if (code === 'email_not_confirmed') return 'Vui lòng xác nhận email trước khi đăng nhập.'
  if (code === 'weak_password') return 'Mật khẩu chưa đủ mạnh. Hãy dùng ít nhất 6 ký tự.'
  if (status === 429 || code?.includes('rate_limit')) return 'Quá nhiều lần thử. Vui lòng thử lại sau.'
  if (code === 'invalid_credentials' || code === 'user_already_exists') return 'Email hoặc mật khẩu không hợp lệ.'
  return 'Không thể xác thực lúc này. Vui lòng thử lại.'
}
export function Account() {
  const { data, error: fetchError, isLoading, mutate } = useSWR('/api/account', fetcher, { revalidateOnFocus: false })
  const [email, setEmail] = useState(''), [password, setPassword] = useState(''), [mode, setMode] = useState<'login' | 'signup'>('login')
  const [message, setMessage] = useState(''), [error, setError] = useState(''), [busy, setBusy] = useState(false), [newKey, setNewKey] = useState('')
  async function authenticate(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setError(''); setMessage('')
    try {
      const supabase = createClient()
      const result = mode === 'login' ? await supabase.auth.signInWithPassword({ email, password }) : await supabase.auth.signUp({ email, password, options: { emailRedirectTo: process.env.NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL ?? `${window.location.origin}/auth/callback` } })
      if (result.error) { setError(authMessage(result.error.code, result.error.status)); return }
      if (mode === 'signup' && !result.data.session) setMessage('Hãy kiểm tra email để xác nhận tài khoản trước khi đăng nhập.')
      else { setPassword(''); await mutate() }
    } catch { setError('Không thể xác thực lúc này. Vui lòng thử lại.') } finally { setBusy(false) }
  }
  async function createKey() {
    setError(''); setBusy(true)
    try { const res = await fetch('/api/account', { method: 'POST' }); const result = await res.json(); if (!res.ok) throw new Error(result.error); setNewKey(result.key); await mutate() } catch (e) { setError(e instanceof Error ? e.message : 'Không thể tạo khóa') } finally { setBusy(false) }
  }
  async function remove(type: 'key' | 'document', id: string) {
    if (!window.confirm(type === 'key' ? 'Thu hồi khóa API này?' : 'Xóa tài liệu này?')) return
    setError('')
    try { const res = await fetch('/api/account', { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ type, id }) }); if (!res.ok) throw new Error('Không thể xóa. Vui lòng thử lại.'); await mutate() } catch (e) { setError(e instanceof Error ? e.message : 'Không thể xóa') }
  }
  async function exportZip() {
    if (!data?.documents.length) return
    const zip = new JSZip(); data.documents.forEach(doc => zip.file(`${doc.slug}.md`, doc.content))
    const blob = await zip.generateAsync({ type: 'blob' }); const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = 'jotbird-export.zip'; a.click(); URL.revokeObjectURL(url)
  }
  return <div className="app-shell"><header className="topbar"><Brand /><Link href="/" className="account-link"><ArrowLeft size={16} /> Trình soạn thảo</Link></header><main className="account-main">{isLoading ? <p>Đang tải tài khoản...</p> : fetchError ? <p className="error">Không thể tải tài khoản. Vui lòng thử lại.</p> : !data ? <div className="auth-card"><div className="eyebrow"><span className="status-dot" /> CHÀO MỪNG ĐẾN JOTBIRD</div><h1>{mode === 'login' ? 'Chào bạn trở lại.' : 'Bắt đầu viết nhé.'}</h1><p>Đăng nhập để lưu và quản lý những điều bạn viết.</p><form onSubmit={authenticate}><label htmlFor="email">Email</label><input id="email" type="email" required value={email} onChange={e => setEmail(e.target.value)} autoComplete="email" placeholder="ban@example.com" /><label htmlFor="account-password">Mật khẩu</label><input id="account-password" type="password" required minLength={6} value={password} onChange={e => setPassword(e.target.value)} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} placeholder="Ít nhất 6 ký tự" />{error && <p className="error" role="alert">{error}</p>}{message && <p className="success" role="status">{message}</p>}<button className="publish-button full-button" disabled={busy}>{busy ? 'Đang xử lý...' : mode === 'login' ? 'Đăng nhập' : 'Tạo tài khoản'} <ArrowUpRight size={16} /></button></form><button className="auth-switch" onClick={() => { setMode(mode === 'login' ? 'signup' : 'login'); setError(''); setMessage('') }}>{mode === 'login' ? 'Chưa có tài khoản? Đăng ký' : 'Đã có tài khoản? Đăng nhập'}</button></div> : <><div className="account-heading"><div><div className="eyebrow"><span className="status-dot" /> KHÔNG GIAN CỦA BẠN</div><h1>Tài khoản<span>.</span></h1><p>{data.email}</p></div><button className="text-action" onClick={async () => { await createClient().auth.signOut(); setNewKey(''); await mutate() }}><LogOut size={16} /> Đăng xuất</button></div>{error && <p className="error" role="alert">{error}</p>}<section className="account-section"><div className="section-heading"><div><div className="section-icon"><KeyRound size={18} /></div><h2>Khóa API</h2><p>Xuất bản tự động từ ứng dụng hoặc dòng lệnh.</p></div><button className="secondary-button" onClick={createKey} disabled={busy}><Plus size={16} /> Tạo khóa</button></div>{newKey && <div className="key-reveal"><strong>Hãy lưu khóa này. Bạn sẽ không thể xem lại.</strong><code>{newKey}</code><button onClick={() => navigator.clipboard.writeText(newKey)}><Copy size={15} /> Sao chép</button></div>}{data.keys.length ? <ul className="item-list">{data.keys.map(key => <li key={key.id}><div><strong>{key.name}</strong><small>{key.key_prefix}••••••••</small></div><button className="danger-button" aria-label={`Thu hồi ${key.key_prefix}`} onClick={() => remove('key', key.id)}><Trash2 size={16} /></button></li>)}</ul> : <div className="empty-state">Chưa có khóa API nào.</div>}<p className="api-hint">POST /api/v1/documents · Authorization: Bearer &lt;API_KEY&gt;</p></section><section className="account-section"><div className="section-heading"><div><h2>Tài liệu đã xuất bản</h2><p>Những câu chuyện bạn đã chia sẻ.</p></div><button className="secondary-button" disabled={!data.documents.length} onClick={exportZip}><Download size={16} /> Xuất .zip</button></div>{data.documents.length ? <ul className="item-list">{data.documents.map(doc => <li key={doc.id}><div><a href={`/p/${doc.slug}`} target="_blank" rel="noreferrer">{doc.title} <ArrowUpRight size={14} /></a><small>{new Date(doc.created_at).toLocaleDateString('vi-VN')} · /p/{doc.slug}</small></div><button className="danger-button" aria-label={`Xóa ${doc.title}`} onClick={() => remove('document', doc.id)}><Trash2 size={16} /></button></li>)}</ul> : <div className="empty-state">Chưa có tài liệu nào. <Link href="/">Bắt đầu viết</Link></div>}</section></>}</main></div>
}
