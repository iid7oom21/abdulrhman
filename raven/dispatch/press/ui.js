// Render contributions as text only, including locally stored drafts.
export function el(tag, attrs, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs)) {
    if (key.startsWith('on')) node.addEventListener(key.slice(2), value);
    else node.setAttribute(key, value);
  }
  node.append(...children.flat(Infinity));
  return node;
}
export const p = (...parts) => el('p', {}, ...parts);
export const title = text => el('h2', {}, text);
export const stamp = text => el('small', {class:'pr-stamp',dir:'auto'}, text);
export const note = (...parts) => el('div', {class:'pr-note'}, ...parts);
export const photo = (src,alt) => el('img', {src,alt,loading:'lazy'});
export const group = (name,...parts) => el('div', {class:'pr-'+name}, ...parts);
export const row = (...parts) => group('row',...parts);
export const grid = (...parts) => group('grid',...parts);
export const card = (...parts) => group('card',...parts);
export const link = (label,href) => el('a',{href},label);
export const button = (label,fn) => el('button',{type:'button',onclick:fn},label);
export const field = (name,input) => el('label',{class:'pr-field'},name,input);
export const input = (type='text',attrs={}) => el('input',{type,maxlength:180,dir:'auto',...attrs});
export const select = options => el('select',{},options.map((text,i)=>el('option',{value:i},text)));
export const status = () => el('div',{class:'pr-note',role:'status'});
export const fold = (label,...body) => el('details',{},el('summary',{},label),...body);
export const file = name => './press/files/'+name;

export function actions(api) {
  const download = (label,href) => el('a',{href,download:'',class:'pr-get',onclick:api.done},label);
  function exportText(label,name,content) {
    return button(label,()=>{
      const value = content();
      if (!value) return;
      const href = URL.createObjectURL(new Blob([value],{type:'text/plain;charset=utf-8'}));
      const target = el('a',{href,download:name});
      document.body.append(target);
      target.click();
      target.remove();
      setTimeout(()=>URL.revokeObjectURL(href),5000);
      api.done();
    });
  }
  function copy(label,read) {
    const msg = status();
    return row(button(label,async()=>{
      const text = read();
      if (!text) return;
      try {
        await navigator.clipboard.writeText(text);
        msg.textContent='نُسخ إلى الحافظة';
      } catch {
        const box = el('textarea',{readonly:'',dir:'auto','aria-label':'انسخ يدويًا'},text);
        msg.replaceChildren('انسخ النص المحدد',box);
        box.select();
      }
      api.done();
    }), msg);
  }
  return {download,copy,exportText};
}
