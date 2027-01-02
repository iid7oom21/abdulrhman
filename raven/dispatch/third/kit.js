// Shared pieces for the 201–250 rooms.
export {stage} from '../wave/stage.js';
export const rnd=n=>Math.floor(Math.random()*n);
export function mix(list){
  const a=[...list];
  for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}
  return a;
}
export const digits=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
export const sheet=(s,html)=>{s.board.className='ws v-sheet';s.board.innerHTML=html};

// One sentence in a statement is wrong. `answer` is its index.
export function pickLine(s,intro,lines,answer,why){
  sheet(s,`<div class="v-note">${intro}</div><ol class="v-lines">${lines.map(t=>`<li><button type="button">${t}</button></li>`).join('')}</ol>`);
  s.all('.v-lines button').forEach((b,i)=>b.onclick=()=>{
    s.all('.v-lines button').forEach(x=>x.removeAttribute('aria-pressed'));
    b.setAttribute('aria-pressed','true');
    s.finish(i===answer?why:'هذه الجملة تستقيم مع البقية. اقرأ البلاغ مرة ثانية.',i===answer,'danger');
  });
}

// `parts` arrive in the right order and are shown shuffled. Tap them in sequence.
export function sequence(s,intro,parts,why){
  let order;
  do order=mix(parts.map((_,i)=>i)); while(order.every((v,i)=>v===i));
  const chosen=[];
  sheet(s,`<div class="v-note">${intro}</div><div class="v-seq"></div><ol class="v-picked"></ol>`);
  const pool=s.q('.v-seq'),list=s.q('.v-picked');
  function draw(){
    pool.replaceChildren(...order.filter(i=>!chosen.includes(i)).map(i=>{
      const b=document.createElement('button');b.type='button';b.textContent=parts[i];
      b.onclick=()=>{chosen.push(i);draw();check()};
      return b;
    }));
    list.innerHTML=chosen.map(i=>'<li>'+parts[i]+'</li>').join('');
  }
  function check(){
    if(chosen.length<parts.length)return;
    if(chosen.every((v,i)=>v===i))return s.finish(why);
    s.finish('الترتيب لا يستقيم بعد. أعد المحاولة من البداية.',false,'danger');
    chosen.length=0;draw();
  }
  s.add('تراجع خطوة',()=>{chosen.pop();draw()});
  draw();
}

// A desk at night. The same drawing serves the comparison and the memory round.
export function desk(p,hot=false){
  const hand=(angle,len,w)=>`<path d="M270 45L${(270+Math.sin(angle)*len).toFixed(1)} ${(45-Math.cos(angle)*len).toFixed(1)}" stroke="#e9dcc3" stroke-width="${w}" stroke-linecap="round"/>`;
  const cx=p.cup==='l'?92:242,mx=p.moon==='l'?135:186;
  const zone=(k,x,y,w,h)=>`<rect class="v-hot" data-k="${k}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="#fff0" stroke="#eac68e" stroke-width="0"/>`;
  return `<svg class="v-desk" viewBox="0 0 320 200" dir="ltr" role="img" aria-label="مكتب ليلي">
  <rect width="320" height="200" fill="#0b0e13"/>
  <rect x="110" y="18" width="100" height="70" fill="#131c2a" stroke="#3b4656" stroke-width="3"/><path d="M160 18V88M110 53H210" stroke="#3b4656" stroke-width="2"/>
  <circle cx="${mx}" cy="38" r="9" fill="#e8e2cf"/>
  <circle cx="270" cy="45" r="21" fill="#10151c" stroke="#b8935a" stroke-width="3"/>${hand(p.hour*Math.PI/6,11,3)}${hand(0,16,2)}
  ${p.lamp?'<path d="M30 150L52 96L74 150Z" fill="#eac68e" opacity=".16"/>':''}<path d="M40 96H64L58 84H46Z" fill="#b8935a"/><path d="M52 96V150" stroke="#6d5a3c" stroke-width="3"/>
  <rect y="150" width="320" height="50" fill="#17130f"/><path d="M0 150H320" stroke="#5c4a31" stroke-width="2"/>
  ${Array.from({length:p.folders},(_,i)=>`<rect x="${128+i%2*4}" y="${141-i*9}" width="68" height="8" rx="1.5" fill="${['#7a5c36','#4d5a66','#8a3b31','#5b6b4d'][i]}"/>`).join('')}
  <rect x="${cx-8}" y="135" width="16" height="15" rx="2" fill="#d8d2c4"/><path d="M${cx+8} 139q7 3 0 8" fill="none" stroke="#d8d2c4" stroke-width="2"/>
  ${p.steam?`<path d="M${cx-3} 131q-4-6 0-11M${cx+3} 131q4-6 0-11" fill="none" stroke="#9aa6b3" stroke-width="1.5"/>`:''}
  ${hot?zone('clock',243,18,54,54)+zone('folders',118,100,92,50)+zone('moon',110,18,100,70)+zone('cup',70,112,44,40)+zone('cup',220,112,44,40)+zone('lamp',24,80,56,70):''}</svg>`;
}
export const randomDesk=()=>({hour:1+rnd(12),folders:1+rnd(4),cup:rnd(2)?'l':'r',moon:rnd(2)?'l':'r',steam:!!rnd(2),lamp:!!rnd(2)});

// The owner's approved look, kept in one place so every prompt carries the same lock.
export const LOCK='Character lock, match the reference image exactly: tall man, silver hair, black mask marked with a single letter R, amber eye color, facial scars placed as in the reference, long black coat, vest, white shirt, black tie, black gloves, black shoes. Calm, deliberate, unhurried.';
export const AVOID='Avoid: face distortion or drift, changes to the mask, hair or outfit, extra fingers, extra characters, on-screen text or logos, flicker, rapid cuts.';
export async function copyText(text,status){
  try{await navigator.clipboard.writeText(text);status.textContent='نُسخ النص'}
  catch{status.textContent='حدّد النص وانسخه يدويًا'}
}
