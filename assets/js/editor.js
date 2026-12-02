import { marked } from '../vendor/marked.esm.js'

;(() => {
  const input = document.querySelector('#markdown-input')
  const preview = document.querySelector('#preview')
  const words = document.querySelector('#word-count')
  const characters = document.querySelector('#character-count')
  const navigation = document.querySelector('#navigation')
  const menuTrigger = navigation.querySelector('summary')
  const tabs = document.querySelectorAll('[data-tab]')
  const setView = (view) => {
    document.body.classList.toggle('preview-active', view === 'preview')
    tabs.forEach(tab => {
      const selected = tab.dataset.tab === view
      tab.classList.toggle('selected', selected)
      tab.setAttribute('aria-pressed', String(selected))
    })
  }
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
    setView('editor')
    navigation.open = false
    input.focus()
    input.setSelectionRange(start + before.length, end + before.length)
    update()
  }))
  tabs.forEach(button => button.addEventListener('click', () => {
    setView(button.dataset.tab)
    navigation.open = false
    if (button.dataset.tab === 'editor') input.focus()
    else document.querySelector('[data-pane="preview"]').focus()
  }))
  document.querySelector('[data-download]').addEventListener('click', () => {
    const url = URL.createObjectURL(new Blob([input.value], { type: 'text/markdown;charset=utf-8' }))
    const link = document.createElement('a')
    link.href = url
    link.download = 'jotbird-document.md'
    link.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
    navigation.open = false
    menuTrigger.focus()
  })
  document.addEventListener('click', event => {
    if (navigation.open && !navigation.contains(event.target)) navigation.open = false
  })
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && navigation.open) {
      navigation.open = false
      menuTrigger.focus()
    }
  })
  update()
})()
