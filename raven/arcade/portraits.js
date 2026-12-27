import spaces from './art-space.js';
import studio from './art-studio.js';
import night from './art-night.js';

// A small illustrated still for each game. Local paint servers are scoped to an
// individual SVG image so duplicated cards or reordered results cannot collide.
const palettes = [
  ['#92deff','#2e769f'], ['#efd6ac','#a46b39'], ['#8dfae8','#137575'],
  ['#ffd47f','#863b25'], ['#d2afff','#684ea4'], ['#ff9a8e','#952e44'],
  ['#78e9cc','#26664c'], ['#ffd1b4','#9c4852'], ['#97baff','#294c9e'],
  ['#c4b9ff','#4b4c99']
];
const blue='url(#glass)', gold='url(#gold)', steel='url(#metal)', dark='url(#dark)';
const path=(d,fill,stroke='none',width=2)=>'<path d="'+d+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+width+'"/>';
const circle=(cx,cy,r,fill,stroke='none',w=2)=>'<circle cx="'+cx+'" cy="'+cy+'" r="'+r+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+w+'"/>';
const line=(d,stroke=gold,w=3)=>path(d,'none',stroke,w);
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const transform=(t,art)=>'<g transform="'+t+'">'+art+'</g>';
const mirror=art=>art+transform('translate(320 0) scale(-1 1)',art);

function worlds(id) {
  switch(id){
    case 91: // A guide in flight
      return circle(181,81,61,steel)+circle(183,80,55,'none','#ffc982',1)+
        path('M44 159 82 123 97 131 124 107 146 123 167 112 190 129 221 109 280 162Z',dark)+
        path('M63 132 132 93 74 31 126 45 172 85 195 69 218 67 241 79 215 79 200 92 174 116 120 124 88 150 100 131Z',dark,'#edcd93')+
        path('M75 32 131 60 166 98 136 78 98 62Z',blue)+
        line('M117 125 167 103 195 84 M90 51 139 68 170 99',gold,2)+circle(209,74,3,gold);
    case 92: // A gallery opening into another city
      return path('M64 25H256V150H64Z',gold)+path('M73 34H247V141H73Z',dark,'#613d25')+
        path('M81 41H239V132H81Z',blue,'#ffeabc')+circle(193,73,23,steel)+
        path('M82 118 117 78 148 110 166 93 193 114 227 86 239 101V132H82Z',dark)+
        path('M131 179V95A29 29 0 0 1 189 95V179Z',dark,gold,5)+
        path('M134 95Q137 75 157 70L157 164 134 177Z',gold)+circle(151,128,3,'#624630')+
        path('M160 159H185L236 180H147Z',steel);
    case 93: // An ink skyline and a fountain pen nib
      return repeat(8,i=>{
        const y=[111,83,101,57,73,46,76,98][i],x=64+i*23;
        return path('M'+x+' 147V'+y+'h21V147Z',i%2?blue:dark,'#8791c7',1)+
          repeat(3,j=>line('M'+(x+6)+' '+(y+10+j*8)+'h8',gold,2));
      })+path('M43 161Q103 142 166 151T280 146L234 166H56Z',dark)+
        path('M115 156 142 76 207 30 239 60 194 119Z',gold,'#f9e5c0')+
        path('M190 44 214 18 252 55 226 81Z',dark,'#f2d390')+
        line('M115 156 162 108',dark,4)+circle(160,111,9,dark);
    case 94: // Moonlit memory in a raindrop
      return path('M160 14C146 45 98 85 98 119A62 62 0 0 0 222 119C222 84 180 54 160 14Z',blue,steel,4)+
        circle(166,98,28,steel)+path('M109 134 145 98 177 133 204 112 217 129Q158 199 109 134Z',dark)+
        line('M115 104Q119 89 139 69M129 151Q165 178 196 152','#e4fbff',4)+
        line('M85 44 67 78M92 91 79 113M239 82 224 103M258 112 240 146M211 31 203 48',steel,3);
    case 95: // Faceted trophy
      return mirror(repeat(6,i=>path('M159 116  '+(62+i*5)+' '+(26+i*18)+'  '+(88+i*6)+' '+(66+i*16)+'Z',i%2?steel:gold,dark)))+
        path('M103 181 116 163H204L217 181Z',gold)+
        path('M129 163 149 126 128 80 149 42 169 39 196 57 177 57 190 91 170 126 192 163Z',dark,gold,3)+
        path('M133 80 176 58 158 113Z',blue)+circle(169,49,3,steel);
    case 96: // Opposite wings
      return circle(160,99,47,dark,gold,3)+circle(160,99,31,steel)+
        path('M160 68A31 31 0 0 1 160 130Z',blue)+[steel,gold].map((ink,i)=>
          transform(i?'translate(320 0) scale(-1 1)':'translate(0 0)',
            repeat(6,j=>path('M135 128 128 84Q92 75 '+(46+j*9)+' '+(23+j*24)+'Q55 '+(99+j*11)+' 135 145Z',ink,dark)))).join('');
    case 97: // A continuous camera shot
      return path('M60 90H211V162H60Z',blue,gold,4)+path('M210 106 259 85V165L210 142Z',gold)+
        [102,177].map(x=>circle(x,59,37,steel,dark,3)+circle(x,59,29,dark)+
          repeat(6,j=>transform('rotate('+j*60+' '+x+' 59)',circle(x,41,7,blue)))+circle(x,59,5,gold)).join('')+
        path('M126 110 156 127 126 144Z',steel)+line('M82 168H190',gold,8);
    case 98: // Record sleeve
      return circle(198,100,76,dark,steel,3)+repeat(7,i=>circle(198,100,68-i*5,'none','#405577',2))+
        circle(198,100,28,gold)+circle(198,100,6,dark)+
        path('M53 38H179V165H53Z',blue,steel,3)+
        path('M56 134 93 83 133 123 166 106 177 117V163H56Z',dark)+
        line('M109 116V70L148 60V106',gold,7)+circle(100,119,12,gold)+circle(139,108,12,gold);
    case 99:
      return repeat(12,i=>transform('rotate('+i*30+' 160 98)',path('M160 98 140 24Q160 18 180 24Z','hsl('+i*30+',79%,63%)',dark,3)))+
        circle(160,98,36,dark,steel,3)+path('M145 117 164 60 180 116 161 105Z',gold)+circle(160,96,5,'#fffce0');
    case 100:
      return circle(160,100,78,dark,gold,3)+circle(160,100,68,'none',steel,1)+
        mirror(repeat(5,i=>path('M160 145  '+(42+i*12)+' '+(46+20*i)+' 105 '+(60+22*i)+'Z',i===0?gold:blue,dark)))+
        path('M110 52H167Q221 53 196 97L173 108 218 154H181L143 105V150H117V57ZM143 66V95H161Q185 92 173 72L162 66Z',gold,'#533419',2)+
        path('M160 10 165 23 182 28 165 33 160 46 155 33 138 28 155 23Z',steel);
  }
}

const cache = new Map();
export function portrait(id) {
  if (cache.has(id)) return cache.get(id);
  const draw = id<=30 ? spaces : id<=60 ? studio : id<=90 ? night : worlds;
  const [glow,tint] = palettes[Math.floor((id-1)/10)];
  const sky = repeat(22,i=>circle((id*47+i*93)%320,(id*19+i*61)%175, i%4===0 ? 1.4 : .7,glow));
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200" width="640" height="400" color="'+glow+'" stroke-linecap="round" stroke-linejoin="round">'+
    '<defs><linearGradient id="metal" x2=".4" y2="1"><stop stop-color="#fff"/><stop offset=".35" stop-color="#daeeff"/><stop offset=".54" stop-color="#769abc"/><stop offset=".75" stop-color="#e9f4ff"/><stop offset="1" stop-color="#54759b"/></linearGradient>'+
    '<linearGradient id="gold" x2=".2" y2="1"><stop stop-color="#ffe299"/><stop offset=".38" stop-color="#ffefc9"/><stop offset=".66" stop-color="#c08234"/><stop offset="1" stop-color="#ffd989"/></linearGradient>'+
    '<linearGradient id="glass" x2=".55" y2="1"><stop stop-color="'+glow+'"/><stop offset=".65" stop-color="'+tint+'"/><stop offset="1" stop-color="#10213b"/></linearGradient>'+
    '<linearGradient id="dark" x2=".2" y2="1"><stop stop-color="#344866"/><stop offset="1" stop-color="#040c16"/></linearGradient>'+
    '<radialGradient id="sky" r=".67" cy=".39"><stop stop-color="'+tint+'"/><stop offset=".72" stop-color="#111e30"/><stop offset="1" stop-color="#08121e"/></radialGradient></defs>'+
    '<rect width="320" height="200" fill="url(#sky)"/><g opacity=".55">'+sky+'</g>'+
    '<ellipse cx="160" cy="180" rx="101" ry="9" fill="#030711" opacity=".55"/>'+draw(id)+'</svg>';
  const src = 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
  cache.set(id,src);
  return src;
}
