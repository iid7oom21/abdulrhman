import {store,save} from '../state.js';

export const pad=n=>String(n).padStart(2,'0');
export const day=(date=new Date())=>[date.getFullYear(),pad(date.getMonth()+1),pad(date.getDate())].join('-');
// A file read inside the homepage is shared as a homepage link.
export const publicBase='https://iid7oom21.github.io/abdulrhman/raven/'+(document.documentElement.classList.contains('inside')?'':'dispatch/');
export const url=(id,suffix='')=>publicBase+'#entry-'+id+suffix;
export function metrics(){
  const m=store('activity.v2',{});
  return m && typeof m==='object'&&!Array.isArray(m)?m:{};
}
// Only aggregate known routes. Free-form commands, nicknames and notes stay out of reports.
export function record(key,done=false){
  if(!/^(?:entry-1\d\d|entry-2(?:0\d|[1-4]\d|50)|case-\d{1,2}|short-\d{2}|cmd-(?:HELP|EYE|TRACE|NIGHT|ARCHIVE|MEMO|WALL|WEEK|FILES|CLEAR|RAVEN|PLAY 1|OTHER))$/.test(key))return;
  const m=metrics(),month=day().slice(0,7);
  const rows=m[month]&&typeof m[month]==='object'?m[month]:{};
  const data=rows[key]||{};
  const opens=(Number(data.opens)||0)+(done?0:1);
  rows[key]={opens,done:Math.min(opens,(Number(data.done)||0)+(done?1:0))};
  m[month]=rows;
  save('activity.v2',m);
}
export function logCommand(cmd,valid){
  const key='cmd-'+(/^(HELP|EYE|TRACE|NIGHT|ARCHIVE|MEMO|WALL|WEEK|FILES|CLEAR|RAVEN|PLAY 1)$/.test(cmd)?cmd:'OTHER');
  record(key);
  if(valid)record(key,true);
}

export function moon(now=Date.now()){
  const phase=((now-Date.UTC(2000,0,6,18,14))/86400000/29.530588853%1+1)%1;
  return {phase,light:(1-Math.cos(phase*2*Math.PI))/2,
    name:['المحاق','هلال متزايد','التربيع الأول','أحدب متزايد','البدر','أحدب متناقص','التربيع الأخير','هلال متناقص'][Math.round(phase*8)%8]};
}
export function applyMoon(){
  const level=store('lunar',true)?moon().light:0;
  document.documentElement.style.setProperty('--lunar',level.toFixed(3));
}
export function noteField(field,status){
  const label=()=>{status.textContent=store('jot','')===field.value?'محفوظ على هذا الجهاز':'تعذّر الحفظ على الجهاز'};
  field.value=String(store('jot','')).slice(0,6000);
  field.maxLength=6000;
  field.oninput=()=>{
    save('jot',field.value);
    document.querySelectorAll('[data-jot]').forEach(el=>{if(el!==field)el.value=field.value});
    label();
  };
}
export function installNotebook(button){
  const panel=document.createElement('dialog');
  panel.id='wave-notes';
  panel.setAttribute('aria-labelledby','wave-book-title');
  panel.innerHTML=`<form method="dialog" class="drow"><h2 id="wave-book-title">دفتر الشكوك</h2><button>إغلاق</button></form><p>دفتر واحد لكل القضايا، يبقى في متصفحك.</p>
    <textarea autofocus dir="auto" data-jot aria-label="ملاحظاتي" placeholder="من بقي عند الاستراحة؟"></textarea><div role="status"></div>`;
  document.body.append(panel);
  button.onclick=()=>{
    noteField(panel.querySelector('textarea'),panel.lastChild);
    panel.showModal();
  };
}
export async function copy(button,value,status){
  try{await navigator.clipboard.writeText(value);status.textContent='نُسخ الرابط'}
  catch{
    const input=document.createElement('input');
    input.value=value;input.readOnly=true;input.dir='ltr';input.ariaLabel='رابط للمشاركة';
    status.replaceChildren(input);input.select();
  }
}
