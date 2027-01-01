// The two buttons copy only the public domain and the checked-in rules file.
// This page has no account connection or configuration upload.
(() => {
  const status = document.querySelector('#status')
  const modal = document.querySelector('dialog')
  const area = modal.querySelector('textarea')
  let timer
  function say(message) {
    clearTimeout(timer)
    status.textContent = message
    timer = setTimeout(() => { status.textContent = '' }, 3500)
  }
  const file = fetch('./database.rules.json',{cache:'no-store'})
    .then(async response => {
      if (!response.ok) return ''
      const text = await response.text()
      if (!JSON.parse(text).rules?.raven?.v1) return ''
      return text
    }).catch(() => '')
  document.querySelector('#close').onclick = () => modal.close()
  for (const control of document.querySelectorAll('[data-copy]')) {
    control.onclick = async () => {
      const domain = control.dataset.copy === 'domain'
      const value = domain ? document.querySelector('#domain').textContent : await file
      if (!value) return say('تعذّر تحميل القواعد. افتح «عرض القواعد» وانسخها.')
      try {
        await navigator.clipboard.writeText(value)
        say(domain ? 'نسخت النطاق' : 'نسخت القواعد كاملة')
      } catch {
        area.value = value
        modal.showModal()
        area.focus()
        area.select()
        area.setSelectionRange(0,value.length)
      }
    }
  }
})()
