// Shared scenery and controls for the night shift and pass-and-play tables.
export const pick = list => list[Math.floor(Math.random() * list.length)]
export function mix(list) {
  const copy = [...list]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

export function el(tag, className, ...children) {
  const node = document.createElement(tag)
  node.className = className
  node.append(...children)
  return node
}
export const note = (...nodes) => el('div', 'rn-note', ...nodes)
export const tag = text => el('strong', 'rn-tag', text)
export const head = text => el('div', 'rn-head', text)
export const row = (...nodes) => el('div', 'rn-row', ...nodes)
export const card = (...nodes) => el('div', 'rn-card', ...nodes)
export function grid(n, ...nodes) {
  const node = el('div', 'rn-grid', ...nodes)
  node.style.setProperty('--rn-columns', n)
  return node
}
export function btn(label, press, state = '') {
  const node = el('button', 'rn-btn ' + state, label)
  node.type = 'button'
  node.disabled = state === 'locked'
  node.onclick = press
  return node
}
export const arrow = ['↑', '→', '↓', '←']
export function next(index, dir, w, h = w) {
  const x = index % w + [0, 1, 0, -1][dir]
  const y = Math.floor(index / w) + [-1, 0, 1, 0][dir]
  return x < 0 || x >= w || y < 0 || y >= h ? -1 : x + y * w
}
export const moves = (pos, w) => arrow.map((_, d) => next(pos, d, w)).filter(i => i >= 0)
export function floor(n, draw) {
  const area = grid(n, ...Array.from({length:n*n}, (_,i) => draw(i)))
  area.classList.add('rn-floor')
  area.dir = 'ltr'
  return area
}
export function input(hint) {
  const field = el('input', 'rn-input')
  field.placeholder = hint
  field.setAttribute('aria-label', hint)
  field.maxLength = 72
  field.autocomplete = 'off'
  return field
}

// Frames are a local 3 × 4 film strip. Keep story text outside the art so it
// remains legible at large type sizes and with high contrast enabled.
export function still(frame,label,large=false){
  const art=el('span','rn-still')
  art.setAttribute('aria-hidden','true')
  art.style.backgroundPosition=(frame%3)*50+'% '+Math.floor(frame/3)*100/3+'%'
  return el('div','rn-film'+(large?' rn-closeup':''),art,el('span','rn-line',label))
}

export function table(g, photo) {
  const root = el('div', 'rn-table')
  root.dir = 'rtl'
  const url = new URL('../late-night/assets/photo/' + photo + '.webp', import.meta.url)
  root.style.backgroundImage = 'linear-gradient(#020a1566, #020a15df 65%, #050c17),url("' + url.href + '")'
  const style = el('style','',`
    .rn-table {
      color:#e8eff9; text-align:center; display:flex; flex-direction:column;
      align-items:stretch; justify-content:center; gap:12px; box-sizing:border-box;
      background-position:50% 38%; background-size:cover; width:100%; min-width:0;
      padding:clamp(10px,3vw,24px); min-height:300px; line-height:1.55;
      text-shadow:0 2px 6px #000; overflow-wrap:anywhere; border-radius:12px;
    }
    .rn-table * { box-sizing:border-box; min-width:0 }
    .rn-table .rn-head { font-size:clamp(18px,3vw,24px);font-weight:700 }
    .rn-table .rn-tag { color:#f5ce98; font-size:15px; display:block }
    .rn-table .rn-card { background:#081527ed;border:1px solid #99ccee3b;
      border-radius:9px;display:grid;align-content:center;gap:6px;padding:10px }
    .rn-table .rn-note { font-size:15px; color:#deedfa }
    .rn-table .rn-row { display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:8px }
    .rn-table .rn-grid { display:grid;grid-template-columns:repeat(var(--rn-columns), minmax(0,1fr));gap:6px }
    .rn-table .rn-btn,.rn-table .rn-input {color:#ebf7ff;background:#091626f5;font:inherit;
      font-weight:500;border:1px solid #7cacce88;border-radius:7px;padding:7px 10px;
      min-height:44px; height:auto;white-space:normal; max-width:100%;text-align:center;touch-action:manipulation}
    .rn-table .rn-input {width:100%;font-size:17px}
    .rn-table .rn-btn {cursor:pointer}
    .rn-table .rn-btn:not(:disabled):hover {border-color:#b0e2ff; background:#163147}
    .rn-table .rn-btn.is-on, .rn-table .rn-card.is-on {color:#ffe3bd;border-color:#efbc76;background:#352417}
    .rn-table .rn-btn.is-go {background:#163f4c;border-color:#78cec7}
    .rn-table .rn-btn.locked {cursor:default;opacity:.73}
    .rn-table .rn-btn:focus-visible,.rn-table .rn-input:focus-visible {outline:2px solid #ffe1a9;outline-offset:2px}
    .rn-table .rn-floor {width:100%;max-width:360px;align-self:center;gap:4px}
    .rn-table .rn-floor > * { min-height:44px; aspect-ratio:1; display:grid; place-items:center; padding:2px; font-size:clamp(16px,4.8vw,23px) }
    .rn-table .rn-floor > div {background:#050e1dcc;border-radius:5px;color:#86abce}
    .rn-table svg { width:100%; height:auto; display:block; }
    .rn-table .rn-mini { font-size:13px;color:#acd6ee }
    .rn-table .rn-path {height:5px; flex:1; background:#173147; border-radius:4px}
    .rn-table .rn-path.lit {background:#edc68b;box-shadow:0 0 8px #dd9744aa}
    .rn-table .rn-wide {max-width:480px; width:100%; margin-inline:auto}
    @media(max-width:450px) {
      .rn-table .rn-grid:not(.rn-floor) .rn-btn, .rn-table .rn-card {padding:6px 3px;font-size:14px}
    }
  `)
  g.stage.replaceChildren(style, root)
  let done = false
  const show = (...nodes) => root.replaceChildren(...nodes)
  function win(message, score = 1) {
    if (done) return
    done = true
    root.inert = true
    g.win(message,score)
  }
  function retry(hint, reset) {
    g.tone(126,.16)
    g.say(hint,'danger')
    if(g.id>=51&&g.id<=60)show(still(10,'محاولة أخرى',true),note(hint))
    else show(card(tag('محاولة أخرى'),note(hint)))
    g.actions(['جرّب مجددًا', () => {
      g.actions()
      reset()
    }])
  }
  function pass(name, open) {
    show(card(tag('تبادل الأدوار'),head(name),note('سلّم الجهاز من غير ما تكشف الشاشة.')))
    g.say('اضغط جاهز بعد استلام الجهاز.')
    g.actions(['جاهز', () => open()])
  }
  return {root, show, win, retry, pass, get done(){return done}}
}
