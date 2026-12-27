export {solved as wins} from '../state.js';

// All visitor text is rendered as text nodes. Never turn a submission into markup or a request.
export function el(tag, attrs = {}, ...content) {
  const node = document.createElement(tag);
  for (const [attr, value] of Object.entries(attrs)) {
    if (attr.startsWith('on')) node.addEventListener(attr.slice(2), value);
    else if (value !== false && value != null) node.setAttribute(attr, value === true ? '' : value);
  }
  node.append(...content.flat(Infinity).filter(item => item != null && item !== false));
  return node;
}
export const button = (label, onclick, kind = '') => el('button',{type:'button', class:kind, onclick},label);
export const link = (label, href, attrs = {}) => el('a',{class:'rclub-link',href,...attrs},label);
export const row = (...items) => el('div',{class:'rclub-row'},items);
export const grid = (...items) => el('div',{class:'rclub-grid'},items);
export const panel = (title, ...items) => el('section',{class:'rclub-panel'},el('h2',{},title),items);
export const note = (...items) => el('p',{class:'rclub-note'},items);
export const line = (...items) => el('p',{},items);
export const label = (name, field) => el('label',{},name,field);
export const input = (attrs = {}) => el('input',{type:'text',maxlength:120,...attrs});
export const select = options => el('select',{},options.map(text => el('option',{},text)));
export const textbox = (placeholder, max=600) => el('textarea',{placeholder,rows:3,maxlength:max,dir:'auto'});
export const stamp = (s) => el('span',{class:'rclub-kicker'},s);
export const image = (name) => '../late-night/assets/photo/' + name + '.webp';
export const song = './community/files/keep-me-guessing-30.mp3';
export const contact = () => link('تواصل مع رايفن على واتساب ↗','https://wa.me/966565365000',{target:'_blank',rel:'noopener noreferrer'});
export const date = ms => new Date(ms).toLocaleDateString('ar-EG-u-nu-latn',{year:'numeric',month:'long',day:'numeric'});
export const num = n => String(n).padStart(2,'0');
export const clock = s => num(Math.floor(s/60)) + ':' + num(Math.floor(s%60));
export const day = d => [d.getFullYear(),num(d.getMonth()+1),num(d.getDate())].join('-');
export function week() {
  const d = new Date();
  d.setDate(d.getDate() - (d.getDay()+2)%7); // Starts on Friday, on the reader's clock.
  return day(d);
}
export const ordinal = () => Math.floor(Date.parse(week()) / 604800000);

const memory = new Map();
const prefix = 'raven.dispatch.club.v1.';
export function read(key, fallback, absolute=false) {
  const path = absolute ? key : prefix + key;
  if (memory.has(path)) return memory.get(path);
  try { return JSON.parse(localStorage.getItem(path)) ?? fallback; } catch { return fallback; }
}
export function write(key, value) {
  const path = prefix + key;
  try {
    localStorage.setItem(path, JSON.stringify(value));
    memory.delete(path);
  } catch {
    memory.set(path,value);
    const message = document.querySelector('.rclub .rclub-storage');
    if (message) message.textContent = 'التخزين غير متاح. نزّل نسخة قبل مغادرة الصفحة، فهذه التغييرات مؤقتة.';
  }
}
export function download(name, data, type = 'text/plain;charset=utf-8') {
  const href = URL.createObjectURL(data instanceof Blob ? data : new Blob([data],{type}));
  const a = el('a',{download:name,href});
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(href), 30000);
}
export function copy(get, title = 'نسخ النص') {
  const status = el('span',{role:'status',class:'rclub-note'});
  const wrap = row(button(title,async () => {
    const text = get().trim();
    if (!text) { status.textContent = 'أكمل النص أولًا.'; return; }
    try {
      await navigator.clipboard.writeText(text);
      status.textContent = 'تم النسخ.';
    } catch {
      const field = textbox('النص للنسخ');
      field.readOnly = true;
      field.value = text;
      status.replaceChildren('حدّد النص لنسخه يدويًا.',field);
      field.select();
    }
  }),status);
  return wrap;
}
export function paper(title, details) {
  return el('article',{class:'rclub-paper'},stamp(title),line(details));
}
export const details = (title, ...body) => el('details',{},el('summary',{},title),body);
export const live = () => el('p',{role:'status',class:'rclub-message'});
export function publicUrl(text) {
  try {
    const url = new URL(text);
    return url.protocol === 'https:' && !url.username && !url.password;
  } catch { return false; }
}
