// A local display name for the investigator. It is not an account or a save slot.
// Never send it to a server, include it in a URL, or substitute it for story dialogue.
const key = 'raven.investigator.v1';
const main = document.querySelector('main');
const t = (ar,en) => document.documentElement.lang.startsWith('en') ? en : ar;
const clean = text => {
  const name = text?.trim().replace(/ +/g,' ');
  return name && Array.from(name).length <= 24 && /^[\p{L}\p{N}][\p{L}\p{M}\p{N} ._'’-]*$/u.test(name)
    ? name : '';
};
const read = () => {
  try { return clean(localStorage.getItem(key)); }
  catch { return ''; }
};
let value = read();
let temporary = false;
function element(tag, data, text = '') {
  const node = document.createElement(tag);
  if (data) node.setAttribute('data-investigator-'+data,'');
  node.textContent = text;
  return node;
}
const badge = element('div','badge');
const edit = element('button','edit');
edit.type = 'button';
edit.setAttribute('aria-haspopup','dialog');
const label = element('span');
const name = element('bdi','name');
const note = element('small','note');
note.setAttribute('role','status');
const pen = element('span','pen','✎');
pen.setAttribute('aria-hidden','true');
edit.append(label,name,pen);
badge.append(edit,note);

function paint() {
  label.textContent = value ? t('المحقّق','Detective') : t('اكتب اسمك · اختياري','Add a name · optional');
  name.textContent = value;
  edit.setAttribute('aria-label',value ? t('تعديل اسم المحقّق','Edit detective name') + ' · ' + value : label.textContent);
  note.textContent = temporary ? t('اسم مؤقت في هذه الصفحة فقط','Temporary name for this page only') : '';
}
paint();
new MutationObserver(paint).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
window.addEventListener('storage',e=>{
  if (e.key !== key && e.key !== null) return;
  value = read();
  temporary = false;
  paint();
});
window.addEventListener('pageshow',e=>{
  if (e.persisted && !temporary) { value=read(); paint(); }
});

let dialog;
edit.addEventListener('click',()=>{
  if (dialog?.open) return;
  dialog = element('dialog','dialog');
  const form = element('form');
  form.method = 'dialog';
  const title = element('h2',null,t('اسمك في التحقيقات','Your detective name'));
  title.id = 'investigator-heading';
  dialog.setAttribute('aria-labelledby',title.id);
  const field = element('input','input');
  field.type = 'text';
  field.dir = 'auto';
  field.autocomplete = 'off';
  field.spellcheck = false;
  field.maxLength = 48;
  field.value = value;
  field.id = 'investigator-alias';
  const prompt = element('label',null,t('اسم أو لقب · حتى 24 حرفًا','Name or nickname · up to 24 characters'));
  prompt.htmlFor = field.id;
  const help = element('p',null,t(
    'اختياري. يظهر لقبك في التحقيقات على هذا المتصفح حتى تغيّره أو تمسح بيانات الموقع. لقبك مستقل عن حساب الدخول وتغيير اللقب ما يغيّر تقدّمك.',
    'Optional. Your nickname appears in investigations in this browser until you change it or clear site data. It is separate from sign-in. Changing it keeps the same progress.'
  ));
  help.id = 'investigator-help';
  const error = element('p','error');
  error.id = 'investigator-error';
  error.setAttribute('role','alert');
  field.setAttribute('aria-describedby',help.id+' '+error.id);
  const apply = element('button','apply',t('العب بهذا الاسم','Use this name'));
  const cancel = element('button','cancel',t('رجوع','Back'));
  const remove = element('button','remove',t('امسح الاسم والعب كضيف','Clear name and play as guest'));
  cancel.type = remove.type = 'button';
  cancel.onclick = () => dialog.close();
  remove.onclick = () => {
    try { localStorage.removeItem(key); }
    catch {
      if (!temporary || read()) {
        error.textContent = t('تعذّر مسح الاسم من المتصفح. راجع إعدادات التخزين.','Could not clear the saved name. Check browser storage.');
        return;
      }
    }
    value = '';
    temporary = false;
    paint();
    dialog.close();
  };
  form.onsubmit = e=>{
    e.preventDefault();
    const next = clean(field.value);
    if (!next) {
      error.textContent = t('اكتب لقبًا يبدأ بحرف أو رقم، حتى 24 حرفًا.','Start with a letter or number. Use up to 24 characters.');
      field.setAttribute('aria-invalid','true');
      field.focus();
      return;
    }
    try {
      localStorage.setItem(key,next);
      temporary = false;
    } catch { temporary = true; }
    value = next;
    paint();
    dialog.close();
  };
  field.oninput = () => { field.removeAttribute('aria-invalid'); error.textContent=''; };
  form.append(title,help,prompt,field,error,apply,cancel);
  if (value) form.append(remove);
  dialog.append(form);
  dialog.addEventListener('keydown',e=>e.stopPropagation());
  dialog.addEventListener('close',()=>{
    dialog.remove();
    if (edit.isConnected) edit.focus({preventScroll:true});
  },{once:true});
  document.body.append(dialog);
  dialog.showModal();
  field.focus();
  field.select();
});

function place(target,position='beforebegin') {
  if (!target) {
    if (dialog?.open) dialog.close();
    badge.remove();
  } else if (!badge.isConnected) target.insertAdjacentElement(position,badge);
}

// Taif replaces its story nodes on each choice. Attach only on those renders.
if (main?.id === 'case') {
  const mount = () => place(main.querySelector('.hero .start, .story .chapter'));
  new MutationObserver(mount).observe(main,{childList:true});
  mount();
} else if (main?.id === 'desk-main') {
  const {CASES} = await import('../dispatch/cases/catalog.js');
  const route = () => {
    const match = location.hash.match(/^#case-(\d+)$/);
    const investigation = match && CASES[Number(match[1])-1]?.tag === 'تحقيق';
    const entry = Number(location.hash.match(/^#entry-(\d+)$/)?.[1]);
    const roadCase = [101,103,104,105,107,111,112,114,117,118,119,125,127,132,138,143,144,146,149,151,152].includes(entry);
    const inDesk = /^#(?:bell|patrol|cases)$/.test(location.hash) || roadCase || (entry >= 201 && entry <= 220);
    place(investigation || inDesk ? main : null);
  };
  window.addEventListener('hashchange',route);
  route();
} else if (document.getElementById('gameTitle')) {
  const route = () => place(/^#(?:5[1-9]|60)$/.test(location.hash)
    ? document.querySelector('#player #title') : null,'afterend');
  window.addEventListener('hashchange',route);
  route();
} else if (document.querySelector('[data-investigator-slot]')) {
  place(document.querySelector('[data-investigator-slot]'), 'beforeend');
} else {
  place(main);
}
