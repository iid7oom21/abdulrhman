// Loaded in the document head by scripts/raven-access.mjs when the owner enables Google.
(() => {
  const node = document.currentScript
  const base = new URL('.',node.src)
  const version = new URL(node.src).search
  const project = node.dataset.ravenAccess
  const root = document.documentElement
  const unlocked = () => root.hasAttribute('data-raven-open')
  const change = active => {
    root.toggleAttribute('data-raven-open',active)
    if (!active) {
      for (const media of document.querySelectorAll('audio, video')) {
        if (!media.paused) media.pause()
      }
    }
    document.dispatchEvent(new Event('raven:access'))
  }
  // Gate media and game shortcuts in standalone documents and in each frame.
  document.addEventListener('play',event => {
    if (!unlocked() && event.target instanceof HTMLMediaElement) event.target.pause()
  },true)
  window.addEventListener('keydown',event => {
    if (!unlocked() && event.target.id !== 'raven-access-root') event.stopImmediatePropagation()
  },true)
  // The shell and embedded games share a single verified session and dialog.
  try {
    if (top !== window && top.location.origin === location.origin && top.RavenDoor?.project === project) {
      const sync = () => change(top.RavenDoor.open)
      const connect = () => {
        top.document.addEventListener('raven:access',sync)
        sync()
      }
      addEventListener('pagehide', () => top.document.removeEventListener('raven:access',sync))
      addEventListener('pageshow',connect)
      connect()
      return
    }
  } catch { /* Cross-origin embeds cannot supply an identity. */ }
  const door = Object.freeze({
    project, get open() { return unlocked() }
  })
  window.RavenDoor = door
  const ready = document.readyState === 'loading' ?
    new Promise(resolve => document.addEventListener('DOMContentLoaded',resolve,{once:true})) : Promise.resolve()
  const load = module => import(new URL(module,base).href)
  const mount = async () => {
    const [ui, settings] = await Promise.all([load('access.js'),load('project.js'+version),ready])
    if (settings.default?.projectId !== project) throw new Error('Configuration mismatch')
    await ui.mount(settings.default,change)
  }
  mount().catch(async () => {
    change(false)
    await ready
    const en = document.documentElement.lang === 'en'
    const panel=document.createElement('div')
    panel.id='raven-access-root'
    const retry=document.createElement('button')
    retry.type='button'
    retry.textContent=en?'Sign-in couldn’t load. Try again.':'تعذّر تحميل تسجيل الدخول. أعد المحاولة.'
    retry.onclick=()=>location.reload()
    retry.style.cssText='position:fixed;inset:0;z-index:2147483647;background:#07131e;color:#ffe3b2;font:600 18px system-ui;border:none'
    panel.append(retry)
    document.body.append(panel)
  })
})()
