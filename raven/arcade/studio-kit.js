// Inline artwork and small controls shared by the studio games.
export const gold = '#e2ba82',
  blue = '#a6dfff',
  teal = '#85e5be',
  rose = '#ff9f95'
export const clamp = (n, a, b) => Math.max(a, Math.min(b, n))
export const choice = (a) => a[Math.floor(Math.random() * a.length)]
export function shuffle(items) {
  const a = [...items]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[j], a[i]] = [a[i], a[j]]
  }
  return a
}
export const list = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('')
export const line = (x, y, u, v, color = blue, w = 2) =>
  `<path d="M${x} ${y} L${u} ${v}" fill="none" stroke="${color}" stroke-linecap="round" stroke-width="${w}"/>`
export const dot = (x, y, r = 5, c = gold) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`
export const rect = (x, y, w, h, c = gold, r = 4) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`
export const label = (x, y, str, c = blue, size = 20) =>
  `<text x="${x}" y="${y}" font-family="inherit" font-size="${size}" text-anchor="middle" direction="${/[a-zA-Z0-9]/.test(str) && !/[ء-ي]/.test(str) ? 'ltr' : 'rtl'}" fill="${c}">${str}</text>`
export const art = (content, h = 240) =>
  `<svg viewBox="0 0 520 ${h}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" style="width:100%;display:block;direction:rtl">${content}</svg>`
export const stars = list(52, (i) =>
  dot((i * 199 + 47) % 520, (i * i * 47 + 23) % 151, i % 7 === 0 ? 1.8 : 0.9, '#a6dfff77'),
)
export function kit(g) {
  const panel = document.createElement('div')
  panel.className = 's-bench'
  g.stage.replaceChildren(panel)
  const style = document.createElement('style')
  style.textContent = `
    .s-bench{background:radial-gradient(ellipse at 40% 10%,#183455,#07101e 86%);color:#eef6ff;line-height:1.55;width:100%;text-align:center;overflow:hidden;border-radius:10px;padding:10px;box-sizing:border-box}
    .s-bench *{box-sizing:border-box}
    .s-bench .s-grid{display:grid;gap:6px;grid-template-columns:repeat(var(--n),minmax(0,1fr));margin:8px auto}
    .s-bench button{display:grid;place-content:center;min-width:0;min-height:44px;line-height:1.4;padding:6px 3px;color:inherit;font-family:inherit;font-size:clamp(.82rem,3.6vw,1rem);background:#122840;border:1px solid #38526a;border-radius:8px;cursor:pointer;touch-action:manipulation}
    .s-bench button:enabled:hover,.s-bench button:focus-visible{border-color:#ccefff}
    .s-bench button:disabled{cursor:default;opacity:.65}
    .s-bench .on{background:#503f30;color:#ffdfa5;border-color:#e2ba82}
    .s-bench .ok{background:#113c39;color:#85e5be;border-color:#57a99a}
    .s-bench .bad{background:#532c32;color:#ffa39c;border-color:#bf676a}
    .s-bench .s-caption{font-weight:600;color:#e2ba82;margin:4px auto 10px}
    .s-bench small{font-size:.82em;color:#b8cde3}
  `
  g.stage.append(style)
  let handlers = []
  g.on(panel, 'click', (ev) => {
    const key = ev.target.closest('[data-studio]')?.dataset.studio
    if (key !== undefined) handlers[key]?.()
  })
  return {
    show(html) {
      panel.innerHTML = html
    },
    caption: (text) => `<div class="s-caption">${text}</div>`,
    grid: (cols, buttons, dir = 'rtl') => `<div class="s-grid" dir="${dir}" style="--n:${cols}">${buttons}</div>`,
    button: (text, fn, css = '') =>
      `<button class="${css}" type="button" data-studio="${handlers.push(fn) - 1}" ${!fn ? 'disabled' : ''}>${text}</button>`,
    draw(fn) {
      handlers = []
      panel.innerHTML = fn()
    },
    panel,
  }
}
export function tune(g, notes, beat = 280, type = 'sine') {
  notes.forEach((n, i) => {
    if (n) {
      const sound = () => g.tone(n, beat / 1150, type)
      if (i === 0) sound()
      else g.after(sound, i * beat)
    }
  })
}
export const skyline =
  stars +
  list(14, (i) => {
    const h = ((i * 37) % 75) + 33,
      x = i * 38
    return (
      rect(x, 205 - h, 36, h, i % 2 ? '#183753' : '#254868', 1) +
      list(3, (k) => rect(x + 5 + 10 * k, 212 - h, 5, 11, k % 2 ? blue : gold))
    )
  })
