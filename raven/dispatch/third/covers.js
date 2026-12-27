// Line-drawn plates for the files. The ten scenes use a still saved from film.js instead (covers/221–230.webp).

const G='#eac68e',W='#f4efe6',R='#c4503f',D='#5d5547';
const many=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const line=(d,c=G,extra='')=>`<path d="${d}" stroke="${c}" ${extra}/>`;
const fill=(d,c,o=1)=>`<path d="${d}" fill="${c}" opacity="${o}" stroke="none"/>`;
const dot=(x,y,r,c=W)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="none"/>`;
const ring=(x,y,r,c=G,extra='')=>`<circle cx="${x}" cy="${y}" r="${r}" stroke="${c}" ${extra}/>`;
const box=(x,y,w,h,c=G,extra='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" stroke="${c}" ${extra}/>`;
const person=(x,y,c=G)=>ring(x,y,11,c)+line(`M${x-24} ${y+52}Q${x-24} ${y+18} ${x} ${y+18}T${x+24} ${y+52}`,c);
const type=(x,y,size,value,c=W)=>`<text x="${x}" y="${y}" font-family="Georgia,'Noto Naskh Arabic',serif" font-size="${size}" text-anchor="middle" fill="${c}" stroke="none">${value}</text>`;

const plates={
  201:()=>box(-88,-70,150,106,G,'rx="6"')+line('M-42 60H16M-13 36V60')+line('M-34-50V18H8V-50Z',W)+dot(0,-14,3)+line('M-88-70L62 36',R)+line('M112-74L92-22H116L96 34',R),
  202:()=>line('M0-92L-66-48M0-92L66-48')+dot(0,-92,4,G)+box(-88,-48,176,118)+box(-72,-32,144,86,D)+many(3,i=>type(-38+i*38,24,44,'؟',i===1?W:G)),
  203:()=>line('M-150 6H-38M34 18H150')+line('M-38 6L-24-22L-8 26L6-14L20 34L34 18',R)+[-132,-84].map(x=>dot(x,6,7)+line(`M${x}-8V-46`,D)).join('')+[66,108,146].map((x,i)=>dot(x,18,7,i?G:W)+line(`M${x} 32V${64+i*8}`,D)).join(''),
  204:()=>line('M-104-78H34L66-46V78H-104Z')+line('M34-78V-46H66')+line('M-80-34H20M-80-10H40M-80 14H-4',D)+line('M10 62L94-34L114-16L32 80L2 88Z',W)+line('M10 62L32 80',W),
  205:()=>line('M-150 86H150',D)+box(-58,-92,116,178)+box(-42,-76,84,64,D)+box(-42,4,84,66,D)+fill('M42-2L168-58V54Z',G,.17)+dot(42,-4,6),
  206:()=>line('M-44 88V-42L0-94L44-42V88')+ring(0,-14,29,W)+line('M0-14V-34M0-14L14-4',W)+line('M-18 88V52Q0 32 18 52V88')+person(-112,34)+person(112,34),
  207:()=>person(-104,-34)+person(0,-34)+person(104,-34,W)+line('M-130 40H130',D)+ring(84,70,9,R)+line('M93 70H128M116 70V80M125 70V79',R),
  208:()=>line('M-140 78H140',D)+[[-104,8],[-36,6],[32,4],[100,2]].map(([x,n])=>many(n,i=>`<ellipse cx="${x}" cy="${68-i*13}" rx="26" ry="7" stroke="${i===n-1?W:G}" fill="#101216"/>`)).join('')+line('M-104-62L104 24M104 24L98 2M104 24L82 24',R),
  209:()=>line('M-20-30L-128 90M20-30L128 90')+line('M-27-20H27M-42-2H42M-64 24H64M-94 56H94',D)+ring(0,-64,26,W)+line('M0-64V-81M0-64L13-57',W)+line('M-150-30H-34M34-30H150',D),
  210:()=>line('M0-66L-100 58H100Z')+line('M0-66V14M-100 58L0 14M100 58L0 14',D,'stroke-dasharray="4 7"')+[[0,-66],[-100,58],[100,58]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="17" fill="#101216" stroke="${W}"/>`+dot(x,y,5,G)).join('')+dot(0,16,10,R),
  211:()=>many(8,i=>`<ellipse cx="${i%2?1.5:0}" cy="${i*1.6}" rx="${6+i*8.4}" ry="${9+i*11}" stroke="${i%3?G:W}" stroke-dasharray="${40+i*46} ${7+i%3*5}"/>`)+line('M-30-66L22 70','#101216','stroke-width="7"')+line('M-104-70V-92H-82M104-70V-92H82M-104 74V96H-82M104 74V96H82',R),
  212:()=>line('M-138-66L-92-90L-74-56L-120-32Z',W)+fill('M-82-72L130 10L18 96Z','#9a86ff',.2)+line('M-70 92L-26-22H132L88 92Z')+line('M-20 4H98M-30 28H88M-40 52H78',D)+[[4,16,1],[62,40,3],[16,66,2]].map(([x,y,n])=>many(n,i=>dot(x+i*13,y,4.6,'#c3b6ff'))).join(''),
  213:()=>line('M-150 66H150',D)+line('M20 66V-22',W,'stroke-width="6"')+line('M20 66H-128',G,'stroke-width="6" opacity=".55"')+line('M-128 66L112-77',R,'stroke-dasharray="5 8"')+ring(112,-77,17)+line('M-84 66A46 46 0 0 0-90 43',W),
  214:()=>ring(0,0,86)+ring(0,0,58,D)+many(40,i=>{const a=i*Math.PI/20,r=i%5?77:70;return line(`M${(Math.sin(a)*86).toFixed(1)} ${(-Math.cos(a)*86).toFixed(1)}L${(Math.sin(a)*r).toFixed(1)} ${(-Math.cos(a)*r).toFixed(1)}`,i%5?D:W)})+ring(0,0,24,W)+line('M0-24V-50',W)+fill('M0-92L-8-106H8Z',R),
  215:()=>ring(0,0,92)+ring(0,0,62)+ring(0,0,34,D)+many(14,i=>{const a=i*Math.PI/7,p=(r)=>[(Math.sin(a)*r).toFixed(1),(-Math.cos(a)*r+6).toFixed(1)];return type(...p(77),17,'ابتثجحخدذرزسشص'[i],G)+type(...p(48),15,'ثجحخدذرزسشصابت'[i],W)})+line('M-14-106A107 107 0 0 1 40-99M40-99L26-108M40-99L28-88',R),
  216:()=>box(-148,-62,84,116)+line('M-106-62V54M-148-4H-64',D)+fill('M-64-36L160-84V74Z',G,.13)+line('M-24-6h.1M6-6H48M78-6h.1M104-6h.1',W,'stroke-width="12"'),
  217:()=>line('M-132-66H-18L-6-42L-24-18L-2 8L-20 34L-6 62H-132Z')+line('M-110-36H-44M-110-10H-52M-110 16H-40',D)+line('M28-74H138V54H34L20 30L38 4L16-20L34-48Z',W)+line('M62-44H116M54-18H116M62 8H100',D),
  218:()=>[[-98,-26],[-6,-58],[86,-26]].map(([x,y],i)=>`<g transform="translate(${x} ${y}) rotate(${i%2?6:-4})"><ellipse cx="22" rx="26" ry="13" stroke="${G}"/><ellipse cx="-20" rx="12" ry="11" stroke="${G}"/></g>`).join('')+line('M-118-8V56M-26-40V56M66-8V56',R,'stroke-dasharray="4 6"')+line('M-140 72H140',W)+many(15,i=>line(`M${-140+i*20} 72v${i%5?-8:-16}`,W)),
  219:()=>many(33,i=>{const h=10+Math.abs(Math.sin(i*.62)*Math.cos(i*.19))*76;return line(`M${-144+i*9}-${h.toFixed(0)}V${h.toFixed(0)}`,i===17?W:G,i===17?'stroke-width="4"':'')})+line('M-156-42H156',R,'stroke-dasharray="5 8"'),
  220:()=>box(-128,-78,150,104)+line('M-114 12L-78-34L-46 2L-22-20L8 12',D)+ring(-8,-54,9,D)+box(-24,-24,150,104,W,'fill="#101216"')+line('M-10 66L26 20L58 56L82 34L112 66',D)+ring(22,0,9,W)+ring(22,0,24,R),
  231:()=>many(8,i=>line(`M${-112+i*32}-80V80`,D,'opacity=".55"'))+many(6,i=>line(`M-112 ${-80+i*32}H112`,D,'opacity=".55"'))+fill('M32-16L112-64V32Z',R,.3)+line('M-96 64H-32V0H16',G,'stroke-dasharray="3 9"')+line('M32-30L46-16L32-2L18-16Z',W,'fill="#101216"')+dot(-96,64,9,G),
  232:()=>many(9,i=>{const on=[1,0,1,1,1,0,0,1,1][i],x=-62+i%3*62,y=-62+Math.floor(i/3)*62;return box(x-24,y-24,48,48,on?G:D,'rx="8"')+(on?dot(x,y,10,G):ring(x,y,10,D))}),
  233:()=>line('M-150 74H150',D)+fill('M-10-96L-104 74H36Z',G,.2)+line('M-10-96L-104 74M-10-96L36 74')+[[-140],[56],[116]].map(([x])=>`<rect x="${x}" y="-26" width="28" height="100" fill="#1a1d23" stroke="${W}"/>`).join('')+dot(98,58,8,G)+line('M98 66V74',G),
  234:()=>line('M-34-22L-150 92M34-22L150 92')+line('M0-12V2M0 18V40M0 60V92',W,'stroke-width="5"')+line('M-150-22H-40M40-22H150',D)+ring(0,-64,34,R,'opacity=".4"')+dot(0,-64,20,R),
  235:()=>line('M-132 6H132V84H-132Z')+[[-84,-46,0],[-28,-58,1],[28,-38,2],[84,-66,3]].map(([x,y],i)=>line(`M${x-11} 84V${26+i*6}M${x+11} 84V${26+i*6}`,D)+box(x-9,y+52,18,46,W,'rx="3" fill="#101216"')+line(`M${x-8} ${y+48}l16-9l-16-9l16-9l-16-9`,G)).join('')+line('M-150 6H150',R,'stroke-dasharray="5 7"'),
  236:()=>line('M-140 0Q0-116 140 0Q0 116-140 0Z')+ring(0,0,50,W)+line('M-30 26H30M-14 26V2M-28 2H0L-7-16H-21Z')+box(8,14,18,12,G)+fill('M-26 2L-38 26H10L-2 2Z',G,.22),
  237:()=>line('M-150 56H150',W)+many(21,i=>line(`M${-150+i*15} 56v${i%5?-10:-20}`,i%5?D:W))+line('M44 70V-14',R,'stroke-width="4"')+[20,42,64].map(r=>line(`M${44-r*.74} ${-26-r*.62}A${r} ${r} 0 0 1 ${44+r*.74} ${-26-r*.62}`)).join('')+dot(44,-22,6),
  238:()=>box(-92,-92,184,184)+line('M-92-46H-30V0M-46 92V34H14M14 92V60M-30-92V-70M14-92V-24H60M60-24V22M92 46H52V68M-92 34H-70',G)+fill('M-68 62a40 40 0 1 0 80 0a40 40 0 1 0-80 0',G,.16)+dot(-22,62,7)+line('M70-66l10-8l10 8v14h-20z',W),
  239:()=>[-100,0,100].map((x,i)=>box(x-38,-14,76,54,i===1?W:G,'rx="5"')+line(`M${x-13}-14v-13h26v13M${x-38} 10h76`,i===1?W:G)).join('')+line('M-92-46Q-46-88 0-50M0-50L-4-68M0-50L-18-48',R)+line('M92 66Q46 104 0 70M0 70L6 88M0 70L18 70',R),
  240:()=>['#c4503f',W,'#6f9bd0',G,'#8d939c'].map((c,i)=>{const y=-64+i*32;return i===2?line(`M-120 ${y}Q-60 ${y-18}-16 ${y+2}M16 ${y-6}Q60 ${y+18} 120 ${y}`,c,'stroke-width="6"'):line(`M-120 ${y}Q-40 ${y+(i%2?20:-20)} 0 ${y}T120 ${y}`,c,'stroke-width="6"')}).join('')+line('M-140-86V86M140-86V86',D,'stroke-width="10"')+line('M-8-18L8 18M8-18L-8 18',W),
  241:()=>box(-100,-26,200,112,G,'rx="4"')+line('M-100-26L-92-60L98-92L106-58Z')+line('M-52-34L-40-69M-4-42L8-77M44-50L56-85')+line('M-74 8H34M-74 34H8M-74 60H-30',W)+line('M-14 50V70',R,'stroke-width="4"'),
  242:()=>many(6,i=>{const x=-138+i%3*98,y=-82+Math.floor(i/3)*90;return box(x,y,82,56,i===4?W:G)+[ring(x+41,y+30,12,D),line(`M${x+10} ${y+44}L${x+34} ${y+16}L${x+54} ${y+44}`,D),line(`M${x+41} ${y+56}V${y+22}`,D),line(`M${x+12} ${y+28}H${x+70}`,D),dot(x+41,y+28,9,R),line(`M${x+20} ${y+56}V${y+14}H${x+62}V${y+56}`,D)][i]+line(`M${x} ${y+68}H${x+46}`,D)}),
  243:()=>line('M0 14Q-34-14 0-46Q34-14 0 14Z',W)+line('M0-46V-92M0-72Q26-98 48-82Q28-62 0-72')+line('M0 14V36M0 36L-112 74M0 36L-38 82M0 36L38 82M0 36L112 74',R)+[[-112,74],[-38,82],[38,82],[112,74]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="9" fill="#101216" stroke="${G}"/>`).join(''),
  244:()=>line('M0-86V80M-42 80H42')+dot(0,-86,6)+line('M-104-46L104-66')+line('M-104-46L-138 24H-70ZM104-66L70 4H138Z',D)+line('M-142 24Q-104 58-66 24ZM66 4Q104 38 142 4Z',W),
  245:()=>box(-156,-54,312,108)+many(16,i=>box(-148+i*19.4,-46,10,10,D)+box(-148+i*19.4,36,10,10,D))+[-108,-70,20,46,120].map(x=>line(`M${x}-28V28`,W)).join('')+line('M20-84V84',R,'stroke-dasharray="5 7"'),
  246:()=>`<circle cx="-42" r="70" fill="${W}" stroke="none"/><circle cx="42" r="70" fill="#14161b" stroke="${G}"/>`+type(-62,18,56,'ر','#14161b')+type(58,18,56,'ر',W),
  247:()=>box(-34,-94,68,112,G,'rx="34"')+line('M-34-58H34M-34-36H34M-34-14H34',D)+line('M-58-14Q-58 48 0 48T58-14M0 48V84M-36 84H36',W)+line('M88-60Q110-20 88 20M112-76Q146-20 112 36M-88-60Q-110-20-88 20M-112-76Q-146-20-112 36',R),
  248:()=>many(4,r=>many(4,c=>{const x=-132+c*68,y=-84+r*44;return c?box(x,y,56,32,r===2?W:D)+((r===2||(r+c)%3===0)?line(`M${x+18} ${y+16}l8 8l14-15`,r===2?R:G):''):line(`M${x} ${y+16}h${42-r*4}`,r===2?W:G,'stroke-width="5"')})),
  249:()=>line('M-108-90H-12M-108 90H-12M-98-90Q-98-34-60 0Q-22 34-22 90M-22-90Q-22-34-60 0Q-98 34-98 90')+fill('M-90 86Q-60 44-30 86Z',G,.75)+line('M-60 4V52',W,'stroke-dasharray="3 7"')+type(72,30,96,'17'),
  250:()=>line('M-108 94V-88H108V94M-150 94H150M-108-88L-94-104H94L108-88')+many(50,i=>{const x=-96+i%10*19.6,y=-74+Math.floor(i/10)*31,on=i*17%50<21;return `<rect x="${x}" y="${y}" width="12" height="18" fill="${on?G:'#1a1d23'}" stroke="${on?G:D}" stroke-width="1.4"/>`})
};

const made=new Map();
export function cover(id){
  if(made.has(id))return made.get(id);
  if(!plates[id])return './third/covers/'+id+'.webp';
  const art=`<g transform="translate(240 150)" fill="none" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round">${plates[id]()}</g>`;
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 300"><defs><radialGradient id="g" cx=".5" cy=".46" r=".72"><stop stop-color="#25221d"/><stop offset=".55" stop-color="#121317"/><stop offset="1" stop-color="#08090b"/></radialGradient></defs>
  <rect width="480" height="300" fill="url(#g)"/>${art}
  <path d="M16 38V16H38M442 16H464V38M16 262V284H38M442 284H464V262" fill="none" stroke="#b8935a" stroke-opacity=".5" stroke-width="1.5"/></svg>`;
  const url='data:image/svg+xml,'+encodeURIComponent(svg);
  made.set(id,url);
  return url;
}
