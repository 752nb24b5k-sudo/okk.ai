import { marked } from '../vendor/marked.esm.js'

;(() => {
  const input = document.querySelector('#markdown-input')
  const preview = document.querySelector('#preview')
  const words = document.querySelector('#word-count')
  const characters = document.querySelector('#character-count')
  const update = () => {
    preview.innerHTML = DOMPurify.sanitize(marked.parse(input.value), { USE_PROFILES: { html: true } })
    words.textContent = input.value.trim() ? input.value.trim().split(/\s+/).length : 0
    characters.textContent = input.value.length
  }
  input.addEventListener('input', update)
  document.querySelectorAll('[data-before]').forEach(button => button.addEventListener('click', () => {
    const start = input.selectionStart
    const end = input.selectionEnd
    const before = button.dataset.before
    const after = button.dataset.after || ''
    input.setRangeText(before + input.value.slice(start, end) + after, start, end, 'select')
    input.focus()
    input.setSelectionRange(start + before.length, end + before.length)
    update()
  }))
  document.querySelectorAll('[data-tab]').forEach(button => button.addEventListener('click', () => {
    const showPreview = button.dataset.tab === 'preview'
    document.body.classList.toggle('preview-active', showPreview)
    document.querySelectorAll('[data-tab]').forEach(tab => {
      const selected = tab === button
      tab.classList.toggle('selected', selected)
      tab.setAttribute('aria-pressed', String(selected))
    })
  }))
  document.querySelector('[data-download]').addEventListener('click', () => {
    const url = URL.createObjectURL(new Blob([input.value], { type: 'text/markdown;charset=utf-8' }))
    const link = document.createElement('a')
    link.href = url
    link.download = 'jotbird-document.md'
    link.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  })
  update()
})()
