'use client'

import { useRef, useState } from 'react'
import Link from 'next/link'
import { ArrowDownToLine, ArrowUpRight, Check, ChevronDown, Code2, Columns2, Copy, Eye, FileText, Feather, LockKeyhole, Quote, Settings2, Sparkles, UserRound, X } from 'lucide-react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

type Theme = 'dark' | 'light' | 'sepia'
const initial = `# Một ý tưởng nhỏ,\n# một khởi đầu lớn.\n\nChào mừng bạn đến với **Jotbird** — một không gian nhỏ dành cho những điều đáng viết.\n\n## Hãy bắt đầu từ đây\n\nViết bằng Markdown, xem trước mọi thay đổi và chia sẻ câu chuyện của bạn chỉ với một đường link.\n\n- Viết theo cách của bạn\n- Xem trước trong thời gian thực\n- Chia sẻ với bất kỳ ai\n\n> Những ý tưởng tuyệt vời luôn bắt đầu bằng một dòng chữ.`

export function Markdown({ content }: { content: string }) {
  return <div className="markdown"><ReactMarkdown remarkPlugins={[remarkGfm]}>{content}</ReactMarkdown></div>
}
export function Brand() {
  return <Link className="brand" href="/" aria-label="Jotbird - trang chủ"><span className="brand-mark"><Feather size={19} strokeWidth={2.2} /></span><span>jotbird<span className="brand-dot">.</span></span></Link>
}
export function Editor() {
  const [content, setContent] = useState(initial)
  const [theme, setTheme] = useState<Theme>('dark')
  const [password, setPassword] = useState('')
  const [tab, setTab] = useState<'editor' | 'preview'>('editor')
  const [settings, setSettings] = useState(false)
  const [url, setUrl] = useState('')
  const [copied, setCopied] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const editor = useRef<HTMLTextAreaElement>(null)
  const words = content.trim() ? content.trim().split(/\s+/).length : 0
  function insert(before: string, after = '') {
    const node = editor.current
    if (!node) return
    const start = node.selectionStart, end = node.selectionEnd
    const next = content.slice(0, start) + before + content.slice(start, end) + after + content.slice(end)
    setContent(next); node.focus()
    requestAnimationFrame(() => { node.selectionStart = start + before.length; node.selectionEnd = end + before.length })
  }
  function download() {
    const file = URL.createObjectURL(new Blob([content], { type: 'text/markdown;charset=utf-8' }))
    const link = document.createElement('a'); link.href = file; link.download = 'jotbird-document.md'; link.click(); URL.revokeObjectURL(file)
  }
  async function publish() {
    setError(''); setLoading(true)
    try {
      const response = await fetch('/api/documents', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ content, theme, password }) })
      const result = await response.json()
      if (!response.ok) throw new Error(result.error)
      setUrl(result.url)
    } catch (e) { setError(e instanceof Error ? e.message : 'Không thể xuất bản.') } finally { setLoading(false) }
  }
  async function copy() { try { await navigator.clipboard.writeText(url); setCopied(true) } catch { setError('Không thể sao chép. Hãy chọn liên kết để sao chép.') } }
  return <div className="app-shell">
    <header className="topbar"><Brand /><div className="top-actions"><Link className="account-link" href="/account" aria-label="Tài khoản"><UserRound size={16} /><span>Tài khoản</span></Link><button className="publish-button" onClick={publish} disabled={loading}>{loading ? 'Đang xuất bản...' : 'Xuất bản'} <ArrowUpRight size={16} /></button></div></header>
    <main className="workspace">
      <div className="intro"><div><div className="eyebrow"><span className="status-dot" /> KHÔNG GIAN VIẾT CỦA BẠN</div><h1>Viết điều bạn nghĩ<span>.</span></h1><p>Một nơi yên tĩnh cho những ý tưởng của bạn.</p></div><div className="intro-note"><Sparkles size={15} /> MỌI CÂU CHUYỆN ĐỀU ĐÁNG ĐƯỢC CHIA SẺ</div></div>
      {url && <div className="share-banner" role="status"><div><strong><Check size={16} /> Đã xuất bản thành công</strong><a href={url} target="_blank" rel="noreferrer">{url}</a></div><button onClick={copy}>{copied ? <Check size={16} /> : <Copy size={16} />}{copied ? 'Đã sao chép' : 'Sao chép'}</button><button className="icon-button" aria-label="Đóng thông báo" onClick={() => setUrl('')}><X size={16} /></button></div>}
      {error && <p className="error" role="alert">{error}</p>}
      <div className="editor-card">
        <div className="card-top"><div className="file-name"><span className="file-icon"><FileText size={17} /></span><div><strong>Tài liệu mới</strong><small>Không gian cá nhân</small></div><ChevronDown className="file-chevron" size={15} /></div><div className="card-actions"><button className="text-action" onClick={download} title="Tải tệp Markdown"><ArrowDownToLine size={16} /><span>Tải .md</span></button><button className={`text-action ${settings ? 'active' : ''}`} onClick={() => setSettings(!settings)} aria-label="Cài đặt" aria-expanded={settings}><Settings2 size={16} /><span>Cài đặt</span></button></div></div>
        {settings && <div className="settings-panel"><label>Giao diện trang đọc<select value={theme} onChange={e => setTheme(e.target.value as Theme)}><option value="dark">Tối</option><option value="light">Sáng</option><option value="sepia">Sepia</option></select></label><label>Mật khẩu <span>(tùy chọn)</span><input type="password" maxLength={128} value={password} onChange={e => setPassword(e.target.value)} placeholder="Để trống nếu công khai" /></label><p><LockKeyhole size={14} /> Mật khẩu được bảo vệ phía máy chủ.</p></div>}
        <div className="pane-tabs"><div className="mobile-tabs" role="group" aria-label="Chế độ hiển thị"><button className={tab === 'editor' ? 'selected' : ''} onClick={() => setTab('editor')}><Code2 size={15} /> Soạn thảo</button><button className={tab === 'preview' ? 'selected' : ''} onClick={() => setTab('preview')}><Eye size={15} /> Xem trước</button></div><div className="desktop-tabs"><span><Code2 size={15} /> SOẠN THẢO</span><span><Eye size={15} /> XEM TRƯỚC</span></div><span className="live"><span className="status-dot" /> Trực tiếp</span></div>
        <div className="panes"><section className={`editor-pane ${tab === 'preview' ? 'mobile-hidden' : ''}`}><div className="format-bar" aria-label="Định dạng Markdown"><button onClick={() => insert('## ')} aria-label="Tiêu đề">H<span>2</span></button><button onClick={() => insert('**', '**')} aria-label="In đậm"><strong>B</strong></button><button onClick={() => insert('*', '*')} aria-label="In nghiêng"><i>I</i></button><span className="format-divider" /><button onClick={() => insert('- ')} aria-label="Danh sách">≡</button><button onClick={() => insert('> ')} aria-label="Trích dẫn"><Quote size={16} /></button><button onClick={() => insert('[', '](https://)')} aria-label="Liên kết">↗</button><span className="format-hint">MARKDOWN</span></div><label className="sr-only" htmlFor="markdown-input">Nội dung Markdown</label><textarea id="markdown-input" ref={editor} value={content} onChange={e => setContent(e.target.value)} spellCheck={false} /></section><section className={`preview-pane theme-${theme} ${tab === 'editor' ? 'mobile-hidden' : ''}`} aria-label="Xem trước"><Markdown content={content} /></section></div>
        <div className="card-bottom"><span><span className="status-dot" /> Bản nháp chưa xuất bản</span><span>{words} từ <span className="bottom-separator">·</span> {content.length} ký tự</span></div>
      </div>
      <div className="workspace-footer"><span><Columns2 size={15} /> Được tạo để bạn tập trung vào việc viết.</span><span>Viết. Xuất bản. Chia sẻ.</span></div>
    </main><footer className="site-footer"><span>© 2026 Jotbird</span><span>Được làm cho những ý tưởng hay <span className="footer-star">✳</span></span></footer>
  </div>
}
