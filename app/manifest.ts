import type { MetadataRoute } from 'next'
export default function manifest(): MetadataRoute.Manifest {
  return { name: 'Jotbird', short_name: 'Jotbird', description: 'Viết và chia sẻ tài liệu Markdown', start_url: '/', display: 'standalone', background_color: '#111916', theme_color: '#111916', icons: [{ src: '/icon.svg', sizes: 'any', type: 'image/svg+xml' }] }
}
