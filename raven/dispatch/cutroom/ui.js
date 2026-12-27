// File previews, production notes and exported recordings stay in this tab.
export function el(tag,attrs,...children) {
  const node=document.createElement(tag);
  for (const [key,value] of Object.entries(attrs||{})) {
    if (key.startsWith('on')) node.addEventListener(key.slice(2),value);
    else if (value!=null && value!==false) node.setAttribute(key,value===true?'':value);
  }
  node.append(...children.flat(Infinity).filter(item=>item!=null && item!==false));
  return node;
}
export const line=text=>el('p',{},text);
export const note=text=>el('p',{class:'cr-note'},text);
export const row=(...nodes)=>el('div',{class:'cr-row'},nodes);
export const grid=(...nodes)=>el('div',{class:'cr-grid'},nodes);
export const panel=(title,...nodes)=>el('div',{class:'cr-panel'},el('h3',{},title),nodes);
export const button=(text,fn,primary=false)=>el('button',{type:'button',onclick:fn,class:primary?'daction':''},text);
export const field=(label,input)=>el('label',{class:'cr-field'},el('span',{},label),input);
export const media=name=>'./cutroom/media/'+name;
export const movie=(id,extra={})=>el('video',{controls:true,playsinline:true,preload:'metadata',src:media(id+'.mp4'),poster:media((id===164?169:id)+'.webp'),...extra});
export const file=(label,path,download=true)=>el('a',{href:path,class:'dlink',download},label);
export const clipFile=id=>file('نزّل الفيديو · MP4',media(id+'.mp4'),'RAVEN-'+id+'.mp4');
export const sectionLink=(id,title)=>el('a',{class:'dlink',href:'#entry-'+id},title);
export const clock=n=>String(Math.floor(n/60)).padStart(2,'0')+':'+String(Math.floor(n%60)).padStart(2,'0');

export function studio(root,id,api) {
  const status=el('p',{role:'status',class:'cr-status'});
  const dispose=[];
  let finished=false;
  const done=()=>{if (!finished && !api.signal.aborted) { finished=true;api.done(); }};
  const say=msg=>{status.textContent=msg;};
  function local(blob) {
    const url=URL.createObjectURL(blob);
    dispose.push(()=>URL.revokeObjectURL(url));
    return url;
  }
  function download(data,name,format='text/plain;charset=utf-8') {
    if (api.signal.aborted) return;
    const blob=data instanceof Blob?data:new Blob(['\uFEFF',data],{type:format});
    const anchor=file(name,local(blob),'RAVEN-'+id+'-'+name);
    anchor.hidden=true;
    root.append(anchor);anchor.click();anchor.remove();
    done();
  }
  function picture(canvas,name) {
    canvas.toBlob(blob=>blob?download(blob,name):say('تعذّر حفظ الصورة.'),'image/png');
  }
  function upload(label,accept,load) {
    const input=el('input',{type:'file',accept});
    input.onchange=()=>{
      const f=input.files[0];
      if (f) load(local(f),f.name);
    };
    return field(label,input);
  }
  function stop() {
    root.querySelectorAll('video,audio').forEach(v=>v.pause());
  }
  function cleanup() {
    stop();
    for(const fn of dispose.splice(0))fn();
  }
  function mount(...nodes) {
    document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();},{signal:api.signal});
    root.append(...nodes,status);
    root.querySelectorAll('video,audio').forEach(v=>{
      v.addEventListener('error',()=>say('تعذّرت قراءة الملف. جرّب تنزيل النسخة أو اختر ملفًا يدعمه متصفّحك.'));
      if (!v.hidden) v.addEventListener('ended',done);
    });
  }
  return {api,id,root,mount,upload,dispose,local,download,picture,say,done,cleanup};
}
