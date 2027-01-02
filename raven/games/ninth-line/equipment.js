import { devices, weights, total, blocked, stops, roadNext, pipeRun, strips, need, sounds } from './devices.js?v=apartment-1'
import { action, icon, tool, relic } from './view.js?v=apartment-1'

const key=(i,n,mark,title,on=false,attrs='')=>action('input-'+i,n,mark+(on?' selected':''),'aria-label="'+title+'" '+attrs)
const fields=(v,n,more='')=>'<div dir="ltr" class="output '+more+'">'+Array.from({length:n},(_,i)=>'<b>'+(v[i]??'·')+'</b>').join('')+'</div>'
const x=i=>15.05+((i-1)%4)*23.32
const y=i=>i<=4?27.55:71.65
function panel(d,t){
  const colors=['#ca3022','#eba735','#70c7b1']
  const cable=d.values.map(([a,b],i)=>{
    // Give each lead a different slack so closed circuits do not overlap.
    const [drop,rise]=[[428,152],[260,148],[305,197]][i]
    const path='M'+x(a)*10+','+y(a)*5+' C'+x(a)*10+','+drop+' '+x(b)*10+','+rise+' '+x(b)*10+','+y(b)*5
    return '<g fill="none" stroke-linecap="round"><path d="'+path+'" stroke="#130b09" stroke-width="27"/><path d="'+path+'" stroke="'+colors[i]+'" stroke-width="19"/><path d="'+path+'" stroke="#32090069" stroke-width="19" stroke-linecap="butt" stroke-dasharray="1.2 8"/><path d="'+path+'" stroke="#fff5cf86" stroke-width="4" transform="translate(-1 -4)"/></g>'
  }).join('')
  return '<div class="switchboard" dir="ltr">'+Array.from({length:8},(_,j)=>{
    const i=j+1, pair=d.values.findIndex(p=>p.includes(i)), active=d.selected===i
    const label = t('مقبس ','Socket ')+i+(pair===-1?'':t('، موصول مع رقم ',', linked to ')+d.values[pair].find(n=>n!==i))
    return key(i,'<span>'+i+'</span><b></b>','jack'+(pair>-1?' plugged':''),label,active,
      'aria-pressed="'+(active||pair>-1)+'" style="left:'+x(i)+'%;top:'+y(i)+'%;--wire:'+(colors[pair]||'transparent')+'"')
  }).join('')+'<svg class="leads" viewBox="0 0 1000 500" aria-hidden="true">'+cable+'</svg></div>'+
  '<div class="wire-summary" dir="ltr">'+[0,1,2].map(i=>'<span style="--wire:'+colors[i]+'">'+(d.values[i]?.join(' — ')||'· — ·')+'</span>').join('')+'</div>'
}
function scale(d,t){
  const n=total(d)
  return '<div class="scale"><div class="scale-meter"><div style="--turn:'+Math.max(-64,Math.min(64,(n-37)*2.5))+'deg"></div><strong dir="ltr">'+n+' / 37 kg</strong></div>'+
  '<div class="loads">'+weights.map((w,i)=>key(i,'<bdi>'+w+'</bdi><small>kg</small>','weight',w+t(' كجم',' kilograms'),d.values.includes(i),'aria-pressed="'+d.values.includes(i)+'"')).join('')+'</div></div>'
}
function tiles(d,t){
  const run=pipeRun(d.values)
  return '<div class="pottery" dir="ltr">'+d.values.map((v,i)=>{
    const dirs=['M50 50V-2','M50 50H102','M50 50V102','M50 50H-2']
    const b=dirs.filter((_,k)=>v&(1<<k)).join('')
    const names=[t('فوق','up'),t('يمين','right'),t('تحت','down'),t('يسار','left')].filter((_,k)=>v&(1<<k)).join('، ')
    return key(i,'<svg aria-hidden="true" viewBox="0 0 100 100"><path class="inlay" d="M4 4h92v92H4zM13 13h74v74H13z M6 6l88 88M94 6 6 94M50 7 93 50 50 93 7 50Z"/><path d="'+b+'" stroke-width="22" stroke="#2a1b16" stroke-linecap="round"/><path d="'+b+'" stroke-width="10" stroke="currentColor" stroke-linecap="round"/><circle cx="50" cy="50" r="7" fill="#2a1b16" stroke="currentColor" stroke-width="4"/></svg>','ceramic',
      t('بلاطة ','Tile ')+(i+1)+' · '+names,run.attached.includes(i))
  }).join('')+'<span>'+icon('bolt')+'</span><span>'+icon('next')+'</span></div>'
}
function road(d,t){
  const path=d.values, options=roadNext(path), tags=[t('الحافلة','Bus'),t('البئر','Well'),t('العيادة','Clinic'),t('البرج','Tower')]
  const point=n=>(12.5+n%4*25)+','+(12.5+(n>>2)*25)
  return '<div class="roadmap" dir="ltr"><svg viewBox="0 0 100 100" class="maplines" aria-hidden="true">'+
    Array.from({length:16},(_,n)=>[n%4!==3?n+1:-1,n+4].filter(m=>m>=0 && m<16).map(m=>'<path d="M'+point(n)+'L'+point(m)+'" stroke="#58402f" stroke-width=".8" '+([m,n].some(i=>blocked.includes(i))?'stroke-dasharray="1 2"':'')+'/>').join('')).join('')+
    '<polyline points="'+path.map(point).join(' ')+'" fill="none" stroke="#97130b" stroke-width="1.8"/></svg>'+
    Array.from({length:16},(_,i)=>{
      const mark=stops.indexOf(i)
      const symbol=blocked.includes(i)?icon('cross'):mark>=0?icon(['bus','well','clinic','tower'][mark]):'<i></i>'
      const allowed=options.includes(i), past=path.includes(i), current=path.at(-1)===i
      return key(i,symbol,'junction'+(allowed?' eligible':'')+(current?' current':'')+(blocked.includes(i)?' blocked':''),
        (tags[mark]||t('تقاطع ','Junction ')+(i+1))+(current?t(' هنا',' here'):''),past,!allowed&&!current?'disabled':'')
    }).join('')+'</div><div class="mapkey" dir="ltr">'+tags.map((name,i)=>'<span class="'+(path.includes(stops[i])?'reached':'')+'">'+icon(['bus','well','clinic','tower'][i])+name+'</span>').join('')+'</div>'
}
function splice(d,t){
  return '<div class="tapes">'+relic(2)+'<div class="strip-list">'+strips.map(([at,ar,en],i)=>
    key(i,'<b>'+(d.values.includes(i)?d.values.indexOf(i)+1:'·')+'</b><time dir="ltr">'+at+'</time><span>'+t(ar,en)+'</span>','strip',at+' '+t(ar,en),d.values.includes(i),'aria-pressed="'+d.values.includes(i)+'"')
  ).join('')+'</div></div><p class="assembled">'+(d.values.map(i=>t(...strips[i].slice(1))).join(' ')||'—')+'</p>'
}
function dials(d,t){
  return '<div class="dials" dir="ltr">'+need.map((target,i)=>{
    const n=d.values[i]
    return key(i,'<strong>'+target+'</strong><div class="gauge"><div class="pointer" style="--turn:'+(-68+34*n)+'deg"></div><b>'+n+'</b></div><i></i>','dial',
      t('مفتاح ','Control ')+(i+1)+t('، حاليًا ',', currently ')+n+t('، الهدف ',', target ')+target,n===target)
  }).join('')+'</div>'
}
function reverse(d,t) {
  const f=sounds[d.round]
  return '<div class="scope"><div class="waveLabel">'+t('موجة ','Wave ')+(d.round+1)+' / 3</div>'+fields(f,f.length,'signal')+fields(d.values,f.length)+
    '<div dir="ltr" class="pads">'+[1,2,3].map(i=>key(i,i,'pad',t('نبضة ','Pulse ')+i)).join('')+'</div>'+action('listen',icon('speaker')+t('أعد الإشارة','Replay signal'),'soft')+'</div>'
}
function rotary(d,t){
  return '<div class="rotary" dir="ltr"><div class="ring">'+Array.from({length:10},(_,k)=>{
    const angle=(k*29+25)*Math.PI/180
    return key((k+1)%10,(k+1)%10,'number',t('رقم ','Number ')+((k+1)%10),false,
      'style="left:'+(50+39*Math.cos(angle))+'%;top:'+(50-39*Math.sin(angle))+'%"')
  }).join('')+'</div>'+fields(d.values,3)+'</div>'
}
const layout={wire:panel,balance:scale,tiles,road,splice,dials,reverse,dial:rotary}
export function renderDevice(d,t) {
  const [title,brief]=devices[d.id]
  const ok=d.id==='road' || d.id==='reverse'||d.id==='splice'||d.id==='wire'||d.id==='dial'
  return '<section class="puzzle p-'+d.id+'" aria-label="'+t(...title)+'"><h2 class="rule">'+t(...title)+'</h2>'+
    '<p class="brief">'+t(...brief)+'</p><div class="mechanism">'+layout[d.id](d,t)+'</div>'+
    '<div class="commit">'+tool('reset',t('إعادة الضبط','Reset'), 'restart')+
    (ok?tool('undo',t('تراجع','Undo'),'undo'):'')+
    action('check',icon('done')+t('تأكيد','Confirm'),'primary')+'</div></section>'
}
