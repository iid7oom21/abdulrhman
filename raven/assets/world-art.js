// The nine original glyphs from lab/index.html, in their own 44-unit coordinate system.
const glyphs = {
  'warp': '<g fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M22 22L6 8M22 22l16-14M22 22L6 36M22 22l16 14M22 22H4M22 22h18M22 22V4M22 22v18"/><circle cx="22" cy="22" r="2.4" fill="currentColor"/></g>',
  'particles': '<g fill="currentColor"><circle cx="22" cy="22" r="3"/><circle cx="12" cy="14" r="1.6"/><circle cx="33" cy="12" r="1.4"/><circle cx="35" cy="28" r="1.8"/><circle cx="14" cy="32" r="1.4"/><circle cx="24" cy="8" r="1.1"/><circle cx="8" cy="24" r="1.1"/><circle cx="26" cy="36" r="1.2"/><path d="M12 14Q18 19 22 22M35 28Q28 25 22 22" stroke="currentColor" stroke-width="1" fill="none" opacity=".5"/></g>',
  'game-of-life': '<g fill="none" stroke="currentColor" stroke-width="1.4"><rect x="6" y="6" width="32" height="32" rx="3" opacity=".35"/><rect x="18" y="8" width="8" height="8" fill="currentColor"/><rect x="28" y="18" width="8" height="8" fill="currentColor"/><rect x="8" y="28" width="8" height="8" fill="currentColor"/><rect x="18" y="28" width="8" height="8" fill="currentColor"/><rect x="28" y="28" width="8" height="8" fill="currentColor"/></g>',
  'physics': '<g fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M4 38h36"/><rect x="8" y="24" width="14" height="14"/><circle cx="30" cy="31" r="7"/><path d="M15 6v10M11 12l4 4 4-4" stroke-linecap="round"/></g>',
  'probability': '<g fill="none" stroke="currentColor" stroke-width="1.6"><rect x="6" y="6" width="20" height="20" rx="4"/><circle cx="12" cy="12" r="1.8" fill="currentColor"/><circle cx="16" cy="16" r="1.8" fill="currentColor"/><circle cx="20" cy="20" r="1.8" fill="currentColor"/><path d="M28 38V30M33 38V24M38 38V32" stroke-linecap="round" stroke-width="2.4"/></g>',
  'chords': '<g fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M16 32V10l20-4v22"/><circle cx="12" cy="32" r="4.5"/><circle cx="32" cy="28" r="4.5"/></g>',
  'palette': '<g stroke="currentColor" stroke-width="1.2"><rect x="4" y="12" width="7" height="20" rx="2" fill="currentColor" opacity=".25"/><rect x="12" y="12" width="7" height="20" rx="2" fill="currentColor" opacity=".45"/><rect x="20" y="12" width="7" height="20" rx="2" fill="currentColor" opacity=".65"/><rect x="28" y="12" width="7" height="20" rx="2" fill="currentColor" opacity=".85"/><rect x="36" y="12" width="5" height="20" rx="2" fill="currentColor"/></g>',
  'kanban': '<g fill="none" stroke="currentColor" stroke-width="1.4"><rect x="4" y="6" width="10" height="32" rx="2" opacity=".4"/><rect x="17" y="6" width="10" height="32" rx="2" opacity=".4"/><rect x="30" y="6" width="10" height="32" rx="2" opacity=".4"/><rect x="5.5" y="9" width="7" height="6" rx="1" fill="currentColor"/><rect x="5.5" y="17" width="7" height="6" rx="1" fill="currentColor"/><rect x="18.5" y="9" width="7" height="6" rx="1" fill="currentColor"/><rect x="31.5" y="9" width="7" height="6" rx="1" fill="currentColor"/></g>',
  'portfolio': '<g fill="none" stroke="currentColor" stroke-width="1.6"><rect x="6" y="6" width="32" height="32" rx="2"/><path d="M6 15h32M22 15v23"/><path d="M26 21h8M26 26h8M26 31h5" stroke-linecap="round"/><rect x="9.5" y="19" width="9" height="15" fill="currentColor" opacity=".35" stroke="none"/></g>',
};

const ink = '#07111e', brass = 'url(#brass)', ivory = 'url(#ivory)', glass = 'url(#glass)';
const paper = '#fff2c8', glow = 'currentColor';
const repeat = (n, draw) => Array.from({length:n}, (_,i) => draw(i)).join('');
const style = (fill,stroke,width) => `fill="${fill}"${stroke?` stroke="${stroke}" stroke-width="${width}"`:''}`;
const path = (d,f,s,w=2) => `<path d="${d}" ${style(f,s,w)}/>`;
const line = (d,s=ink,w=3) => path(d,'none',s,w);
const rect = (x,y,w,h,rad,f,s,t=2) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rad}" ${style(f,s,t)}/>`;
const circle = (x,y,r,f,s,w=2) => `<circle cx="${x}" cy="${y}" r="${r}" ${style(f,s,w)}/>`;
const at = (x,y,body,angle=0,scale=1) => `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${scale})">${body}</g>`;
const shine = (x,y,s=1) => at(x,y,path('M0 -11Q2 -1 9 0Q1 2 0 11Q-1 1 -9 0Q-1 -1 0 -11',paper),0,s);
const reflected = body => body+'<g transform="translate(320 0) scale(-1 1)">'+body+'</g>';

function illustration(hue, subject, scenery) {
  const bright = 'hsl('+hue+',82%,77%)';
  const tint = 'hsl('+hue+',58%,36%)';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200" width="640" height="400"
    stroke-linejoin="round" stroke-linecap="round" color="${bright}">
    <defs>
      <radialGradient id="room" cy=".37" r=".68"><stop stop-color="${tint}"/><stop offset=".85" stop-color="#0b1425"/><stop offset="1" stop-color="#060b14"/></radialGradient>
      <linearGradient id="glass" x2=".4" y2="1"><stop stop-color="${bright}"/><stop offset=".67" stop-color="${tint}"/><stop offset="1" stop-color="#122239"/></linearGradient>
      <linearGradient id="brass" x2=".45" y2="1"><stop stop-color="#f9c478"/><stop offset=".28" stop-color="#fff6d7"/><stop offset=".7" stop-color="#bf7735"/><stop offset="1" stop-color="#ffe4a3"/></linearGradient>
      <linearGradient id="ivory" x2=".25" y2="1"><stop stop-color="#fff"/><stop offset=".4" stop-color="#c6ddf6"/><stop offset=".65" stop-color="#7088aa"/><stop offset="1" stop-color="#e4f9ff"/></linearGradient>
    </defs>
    <rect width="320" height="200" fill="url(#room)"/>
    ${scenery}
    <ellipse cx="160" cy="179" rx="101" ry="8" fill="#030913" opacity=".5"/>
    ${subject}
    </svg>`;
  return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
}

export function labArt(slug) {
  const i = Object.keys(glyphs).indexOf(slug);
  const grid = '<g opacity=".14">'+repeat(13,j=>line(`M${16+24*j} 0v200 M0 ${4+24*j}h320`,glow,1))+'</g>';
  const dial = circle(160,99,81,ink,glow,1)+circle(160,99,75,'none',glass,6)+
    circle(160,99,68,'none',glow,1)+circle(160,99,62,glass)+
    '<circle cx="160" cy="99" r="59" fill="#081322" opacity=".76"/>'+
    '<circle cx="160" cy="99" r="86" fill="none" stroke="currentColor" stroke-dasharray="1 8" stroke-width="3"/>'+
    at(104,43,glyphs[slug],0,2.55)+shine(106,42)+shine(219,146,.65);
  const orbit = reflected(line('M0 100H42L72 73M23 138H47L71 111',glow,1.5)+
    circle(47,138,4,brass)+circle(42,100,4,ivory)+circle(56,62,3,glow));
  return illustration([193,268,140,21,341,181,301,218,43][i],dial,grid+orbit);
}

function reel(x,y,s=1) {
  return at(x,y,circle(0,0,37,ivory,ink,3)+circle(0,0,31,glass)+
    repeat(6,i=>at(0,0,circle(0,-20,7,ink,paper,1),60*i))+
    circle(0,0,7,brass,ink)+circle(0,0,2,ink),0,s);
}
function frame(x,y,s=1,angle=0) {
  return at(x,y,rect(-48,-37,96,74,5,ivory,ink,3)+rect(-40,-29,80,52,2,glass)+
    circle(16,-14,10,brass)+path('M-40 23V6L-17 -13L12 13L27 1L40 8V23Z',ink),angle,s);
}
function dial(x,y,s=1) {
  return at(x,y,circle(0,0,48,brass,ink,3)+circle(0,0,41,ink)+
    repeat(12,i=>at(0,0,line('M0 -31V-36',glow,3),30*i))+
    line('M-18 -8L0 0L14 -23',paper,5)+circle(0,0,5,brass),0,s);
}
function strips(x,y,n,color) {
  return repeat(n,i=>rect(x+i*17,y,10,6,1,color));
}
function sliders(n) {
  return rect(78,43,164,115,13,ink,ivory,4)+repeat(n,i=>{
    const x=101+i*118/(n-1),y=68+[15,51,4,32,11][i];
    return line(`M${x} 61V138`,glow,4)+rect(x-10,y,20,24,4,i%2?ivory:brass,ink)+
      line(`M${x-6} ${y+12}h12`,ink,2);
  });
}
function spot() {
  return path('M168 87L256 33L275 136L168 116Z',glass)+
    line('M96 166L134 110L172 166M134 115V166',paper,6)+
    at(126,86,rect(-34,-27,86,54,10,ivory,ink,3)+rect(37,-30,20,60,3,brass,ink)+
      path('M57 -26L90 -48L81 -16L57 -10ZM57 26L90 48L81 16L57 10Z',ink,glow)+
      repeat(4,i=>rect(-23+i*10,-14,6,28,2,ink)), -13)+circle(138,113,10,brass,ink);
}

// Small posters for the 25 short cinema exercises, in programme order.
const posters = {
  '01-last-send': () => reel(122,64,1.15)+reel(196,62,.83)+
    at(161,122,rect(-76,-42,152,85,6,ivory,ink,4)+line('M-73 39L0 -14L73 39')+
      path('M-75 -41L0 14L75 -41Z',glass,ink,3)+circle(0,10,13,brass,ink)+shine(0,10,.75),-6),
  '02-shift': () => path('M215 100L289 58V159L215 123Z',glass)+
    reel(110,62)+reel(181,62)+rect(77,95,128,55,5,glass,ivory,4)+
    path('M205 107L231 91V139L205 128Z',brass,ink)+
    line('M101 166L125 148H166L190 166',paper,6)+dial(112,118,.7),
  '03-light': () => spot()+shine(239,67,1.6)+shine(218,87,.65),
  '04-foley': () => reflected(repeat(4,i=>rect(55+i*11,88-7*i,6,20+14*i,3,glass)))+
    rect(124,29,72,101,35,ivory,ink,3)+repeat(6,i=>rect(138,46+i*12,44,6,3,ink))+
    line('M111 86Q111 145 160 145T209 86M160 145V166M130 166H190',paper,7)+
    circle(111,86,8,brass)+circle(209,86,8,brass),
  '05-archive': () => reel(121,76,1.25)+reel(188,76,.94)+
    path('M72 80H248L232 163H88Z',glass,ink,4)+rect(69,72,182,20,4,ivory,ink,3)+
    rect(122,107,76,28,5,brass,ink)+line('M139 120H180')+shine(226,100),
  '06-continuity': () => path('M51 102Q157 -13 269 102Q160 210 51 102Z',ivory,ink,4)+
    reel(160,101,1.29)+circle(160,101,16,ink,brass,4)+shine(152,90)+
    line('M91 48Q160 8 229 48M91 154Q160 194 229 154',glow,2),
  '07-budget': () => reel(121,96,1.68)+repeat(5,i=>
    at(196+i%2*4,152-i*14,rect(-36,-11,72,19,8,brass,ink)+
      '<ellipse cy="-7" rx="35" ry="9" fill="#f8d283" stroke="#6d421b"/>'))+shine(219,79),
  '08-duo': () => reflected(at(120,103,circle(0,-37,30,glass,ivory,3)+
    path('M-47 41Q-44 -5 0 -4Q34 -2 37 41Z',glass,ivory,3)))+
    at(160,122,rect(-59,-19,118,58,5,ink,brass,3)+rect(-60,-27,120,19,2,ivory)+
      repeat(5,i=>at(-46+i*23,-17,rect(-6,-10,11,19,1,ink),25))+
      path('M-7 0L14 14L-7 28Z',brass),-8),
  '09-daily': () => rect(82,43,155,117,9,ivory,ink,3)+rect(82,42,155,30,5,glass)+
    reflected(rect(106,27,13,31,5,brass,ink))+
    repeat(15,i=>rect(96+26*(i%5),83+22*Math.floor(i/5),18,15,2,i===6?brass:ink))+dial(218,127,.91),
  '10-night': () => circle(164,81,56,brass)+circle(187,65,48,ink)+shine(178,67,1.4)+
    shine(208,48,.65)+path('M54 162V125H77V101H94V135H136V120H164V97H178V109H203V80H229V127H262V162Z',ink)+
    repeat(8,i=>rect(76+22*i,143,11,10,2,i%2?glass:brass))+line('M48 163H272',glow,2),
  '11-brief': () => at(155,101,rect(-55,-65,110,134,6,glass,ink,4)+
    rect(-44,-54,88,112,2,ivory)+rect(-22,-76,44,26,5,brass,ink)+
    repeat(4,i=>line(`M-29 ${i*19-33}h${i===3?34:58}`,ink,5)),-10)+
    at(207,103,rect(-8,-61,16,100,2,brass,ink)+path('M-8 39L0 62L8 39Z',paper,ink),30),
  '12-tweak': () => sliders(3)+dial(219,134,.79)+shine(96,47),
  '13-board': () => reflected(at(105,94,frame(0,-32,.78)+frame(0,37,.78),-6))+
    path('M144 150H174V137L202 155L174 173V162H144Z',brass,ink),
  '14-subs': () => frame(160,90,1.71)+rect(97,105,126,15,4,ink)+line('M108 112H211',paper,4)+
    rect(104,127,112,14,4,ink)+line('M115 134H203',paper,4)+dial(228,140,.69),
  '15-sound': () => sliders(5)+repeat(15,i=>rect(83+i*11,30-i%4*3,6,9+i%4*3,2,brass)),
  '16-fast-cut': () => at(160,99,rect(-99,-42,198,84,3,ink,ivory,2)+
    strips(-91,-36,11,ivory)+strips(-91,30,11,ivory)+
    repeat(3,i=>rect(-92+i*63,-24,57,48,2,glass)),-12)+
    path('M170 22L121 106H151L137 180L206 83H170L199 22Z',brass,ink,4),
  '17-memory': () => frame(113,100,1.28,-14)+frame(204,100,1.28,14)+
    frame(160,105,1.3)+shine(206,66,1.4),
  '18-rhythm': () => path('M107 163L138 27H182L213 163Z',glass,ivory,4)+
    rect(98,145,124,22,5,brass,ink)+rect(150,41,20,90,3,ink)+
    repeat(7,i=>line(`M156 ${49+i*12}h8`,paper,2))+line('M160 131L208 49',paper,6)+
    at(189,81,rect(-14,-10,28,20,3,brass,ink),30)+circle(160,131,11,brass,ink),
  '19-shadow': () => circle(161,96,72,brass)+path('M78 146L133 108L145 49L175 49L192 108L257 161L159 148Z',glass)+
    path('M106 157L130 114L141 97L129 63L147 75Q160 70 174 75L195 62L181 97L192 118L207 157Z',ink)+
    reflected(path('M138 90L153 93Q144 105 138 90',paper))+line('M70 158H250',paper,3),
  '20-fx-time': () => rect(148,22,24,31,3,brass,ink)+rect(140,18,40,11,3,ivory)+
    dial(160,109,1.4)+shine(209,62,2)+shine(237,84)+shine(104,35,.75),
  '21-sort': () => repeat(3,i=>at(161,139-i*40,path('M-88 -9L-42 -30H89L44 -9V16H-88Z',ivory,ink)+
    rect(-88,-9,132,27,3,glass,ink)+rect(-64,-1,46,10,2,brass)+path('M44 -9L89 -30V-6L44 16Z',ink),-6))+
    line('M231 169V112M218 124L231 110L244 124',paper,6),
  '22-rehearsal': () => reflected(line('M109 96L215 167',paper,9)+line('M101 41L114 117',paper,7))+
    path('M99 47Q160 57 221 47L214 98H106Z',glass,brass,4)+rect(91,109,138,19,6,brass,ink,3)+
    path('M151 61L177 76L151 90Z',ivory),
  '23-map': () => path('M61 57L126 32L194 55L259 32V145L194 168L126 145L61 168Z',ivory,ink,3)+
    path('M126 32L194 55V168L126 145Z',glass)+
    line('M88 136L95 82L155 128L218 94',ink,5)+circle(88,136,9,brass,ink)+
    path('M218 99Q171 35 218 30Q265 35 218 99',brass,ink,3)+circle(218,52,11,ink),
  '24-curtain': () => reflected(path('M53 29H159Q160 85 97 109Q117 127 118 175H55Z',glass,ink,3)+
    path('M77 29H134Q120 89 88 108Q99 133 93 174H70Z',ink)+line('M61 104L100 112',paper,6))+
    rect(49,23,222,14,6,brass,ink)+shine(160,107,2.7)+shine(179,122,.77),
  '25-picker': () => at(160,102,rect(-76,-44,152,88,9,brass,ink,3)+
    rect(-65,-34,130,68,5,ink)+strips(-57,-28,7,ivory)+strips(-57,23,7,ivory),-11)+
    at(161,94,rect(-46,-46,92,92,14,glass,ivory,4)+circle(0,0,9,brass)+
      repeat(4,i=>at(0,0,circle(24,24,8,ivory),i*90)),17)+shine(220,53,1.4)
};

export function cinemaArt(slug) {
  const number = Number(slug.slice(0,2));
  const light = '<g opacity=".16">'+reflected(
    path('M10 0L51 0L245 200H109Z',glass)+
    repeat(9,i=>rect(17,6+i*23,13,13,3,ivory)))+'</g>';
  return illustration((number*137+194)%360,posters[slug](),light);
}
