// Scene atlases are framed in CSS. All labels, focus targets, captions,
// objective markers and controls stay live even if a picture cannot load.
import { people } from './calls.js?v=apartment-1'
export const icons={
  speaker:'M3 9h4l5-5v16l-5-5H3z M16 8q4 4 0 8 M19 4.5q7 7.5 0 15',
  silent:'M3 9h4l5-5v16l-5-5H3z M16 9l6 6m0-6-6 6',
  expand:'M9 3H3v6 M15 3h6v6 M3 15v6h6 M21 15v6h-6',
  shrink:'M3 9h6V3 M21 9h-6V3 M3 15h6v6 M21 15h-6v6',
  call:'M6 2c1-.5 2 .8 2.4 2l1 3q.3 1-.4 1.8L7.4 10.5c1.6 3 3.3 4.6 6.1 6.1l1.7-1.6q.8-.8 1.8-.4l3 1c1 .3 2.4 1.2 2 2.4l-.7 2.6Q21 22 19 22C11.7 22 2 12.3 2 5q0-2 1.5-2.3Z',
  book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
  settings:'M9.6 4 10 2h4l.5 2 2.4 1.3 2-.7 2 3.5-1.5 1.4v4.8l1.6 1.5-2 3.5-2.2-.8-2.3 1.3L14 22h-4l-.5-2.2-2.4-1.3-2 .8-2.1-3.5 1.7-1.5V9.5L3 8l2-3.4 2.2.7z M15.4 12a3.4 3.4 0 1 1-6.8 0 3.4 3.4 0 1 1 6.8 0',
  headphones:'M3 15v-3a9 9 0 0 1 18 0v3 M3 14q0-2 2-2h2v9H5q-2 0-2-2z M21 14q0-2-2-2h-2v9h2q2 0 2-2z',
  pause:'M7 5h3v14H7zM15 5h3v14h-3z',
  play:'M7 4l13 8-13 8Z',
  hint:'M9 17q0-2-2-4a7 7 0 1 1 10 0q-2 2-2 4z M10 20h4 M11 22h2 M12 8v2',
  next:'M9 5l7 7-7 7',
  close:'M5 5l14 14M5 19 19 5',
  done:'M4 12l5 5L20 6',
  restart:'M3 5v6h6M3 11a9 9 0 1 1 2 8',
  undo:'M4 10h9q8 0 8 9 M10 4l-6 6 6 6',
  lock:'M7 10V7a5 5 0 1 1 10 0v3M4 10h16v11H4zM12 15v2',
  map:'M2 5l7-2 6 3 7-2v15l-7 2-6-3-7 2z M9 3v15m6-12v15',
  bus:'M4 16V6Q4 3 8 3h8q4 0 4 3v10q0 2-2 2H6q-2 0-2-2 M4 11h16M8 14v.1m8 0v.1M7 18v3m10 0v3M4 6h16',
  well:'M12 2C9 7 5 11 5 15a7 7 0 0 0 14 0c0-4-4-8-7-13ZM9 15q0 2 2 3',
  clinic:'M9 3h6v6h6v6h-6v6H9v-6H3V9h6Z',
  tower:'M7 21l5-13 5 13M9 16h6 M8 11a5 5 0 1 1 8 0 M5 14a9 9 0 1 1 14 0M12 6v1',
  bolt:'M14 2 4 14h7l-1 8 10-12h-7z',
  key:'M10 14a6 6 0 1 1 2-3l9 9-3 2-2-2-2 1-2-2 1-2z M6 6v1',
  route:'M5 21a2 2 0 1 0 0-4 2 2 0 1 0 0 4M5 17v-5l10-6M12 4l9-2-4 8',
  down:'M4 8l8 8 8-8',
  back:'M20 12H4m7-7-7 7 7 7',
  eyes:'M2 12Q12-3 22 12 12 27 2 12z M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  door:'M3 21h18M6 21V3h12v18m-3-9v1',
  cast:'M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21v-2q0-5 8-5t8 5v2',
  cross:'M6 6l12 12M6 18 18 6',
  bird:'M1 21l5-6Q7 8 15 7q1-5 5-3l3 2-3 1-2 6q-1 3-5 4l1 3h2-4l-1-3H9L6 20z'
}
export const icon=name=>'<svg aria-hidden="true" class="icon i-'+name+'" viewBox="0 0 24 24" fill="'+(['call','bird','pause','play'].includes(name)?'currentColor':'none')+'" stroke="currentColor" stroke-width="'+(name==='bird'?1:1.7)+'" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[name]+'"/></svg>'
export const action=(id,label,style='',attrs='')=>'<button type="button" data-action="'+id+'" class="'+style+'" '+attrs+'>'+label+'</button>'
export const tool=(id,label,glyph,attrs='')=>action(id,icon(glyph),'tool','aria-label="'+label+'" title="'+label+'" '+attrs)
export const actors = {
  operator:['prologue',0],deluge:['prologue',1],shadows:['prologue',2],waiting:['prologue',3],
  knockDoor:['knock-door'],outside:['fourth',0],backHere:['fourth',1],reverseDoor:['fourth',2],wireHand:['fourth',3],
  lift:['places',0], clay:['places',1], bus:['places',2], archive:['places',3],
  mansour:['lines',0], hadeel:['lines',1], hilal:['lines',2], training:['lines',3],
  ridge:['night',0], overrun:['blackout'], nawal:['night',2], heart:['night',3],
  together:['dawn',0], empty:['dawn',1], stay:['dawn',2], mask:['dawn',3],
  bolt:['details',0], palm:['details',1], phone:['details',2], manual:['details',3],
  maskGlass:['secrets',0], cabinet:['secrets',1], hiddenKey:['secrets',2], keepsake:['secrets',3],
  hall:['hall'],hallShift:['hall-shift'],court:['court'],courtShift:['court-shift'],courtLast:['court-last'],near:['hall-near'],
  vera:['signals',0],instant:['signals',1],kit:['signals',2],cutWire:['signals',3],
  loop:['return',0],pipe:['return',1],safeWindow:['return',2],nest:['return',3],
  gap:['silence',0],feet:['silence',1],quiet:['silence',2],hunter:['silence',3],
  locked:['home'],exchange:['exchange'],title:['title']
}
const contactSheets={
  clues:['cab','pulley','cup','kiln','type','pot','mirror','road','thermos'],
  archive:['signature','ticket','monitor','vault','cut','flood','copies','gauges','unlock']
}
for(const [sheet,names] of Object.entries(contactSheets))names.forEach((name,i)=>actors[name]=[sheet,i,3])

export function picture(name,overlay='') {
  const [sheet,cell,columns]=actors[name]||actors.locked
  if(columns===3){
    const position=cell%3*50+'% '+Math.floor(cell/3)*50+'%'
    return '<div class="frame art-'+name+'" aria-hidden="true"><div class="image nine" style="background-image:url(art/'+sheet+'.webp);background-position:'+position+'"></div>'+overlay+'</div>'
  }
  return '<div class="frame art-'+name+'" aria-hidden="true"><div class="image '+(cell==null?'one':'cell quad-'+cell)+'" style="background-image:url(art/'+sheet+'.webp)"></div>'+overlay+'</div>'
}
export const relic=n=>'<span aria-hidden="true" class="relic quad-'+n+'"></span>'
export function portrait(person) {
  const index=people[person][0]
  if(person==='unknown')return portrait('reem')
  const thumb={vera:'vera',ninth:'phone',tape:'keepsake',paper:'manual',air:'ridge',sound:'bolt'}[person]
  if(thumb){
    const [sheet,cell]=actors[thumb]
    return '<span class="face pic"><span class="photo-'+cell+'" style="background-image:url(art/'+sheet+'.webp)"></span></span>'
  }
  return index<0?'<span class="face unknown">'+icon(person==='unknown'||person==='ninth'?'call':person==='paper'?'book':'speaker')+'</span>':
    '<span class="face"><span style="background-position:'+((index%3)*50)+'% '+(index>2?100:0)+'%"></span></span>'
}
export const zeros=n=>String(n).padStart(2,'0')
export const dialPoint = (i,r=37) => {
  const angle=(i*28-50)*Math.PI/180
  return 'left:'+(50+Math.cos(angle)*r)+'%;top:'+(50-Math.sin(angle)*r)+'%'
}
