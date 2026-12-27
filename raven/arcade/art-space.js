// The hall supplies a different light palette for each world.
const brass='url(#gold)', silver='url(#metal)', jewel='url(#glass)', night='url(#dark)'
const accent='currentColor', pale='#e8f9ff', ink='#071326', blue='#264664', amber='#ffda94'
const paint=(f,s,w)=>`fill="${f}" stroke="${s}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`
const path=(d,f,s='none',w=2)=>`<path d="${d}" ${paint(f,s,w)}/>`
const line=(d,c=pale,w=2)=>path(d,'none',c,w)
const circle=(x,y,r,f,s='none',w=2)=>`<circle cx="${x}" cy="${y}" r="${r}" ${paint(f,s,w)}/>`
const box=(x,y,w,h,f,r=3,s='none',z=2)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" ${paint(f,s,z)}/>`
const group=(t,items,a=1)=>`<g transform="${t}" opacity="${a}">${items}</g>`
const at=(x,y,items,k=1,d=0,a=1)=>group(`translate(${x} ${y}) rotate(${d}) scale(${k})`,items,a)
const many=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
const shine=(x,y,r=1)=>at(x,y,path('M0 -15Q1 -1 12 0Q1 1 0 15Q-1 1 -12 0Q-1 -1 0 -15',pale),r)
const orb=(x,y,r,f=jewel)=>circle(x,y,r+5,accent)+circle(x,y,r+4,ink)+circle(x,y,r,f,pale,1.5)+circle(x-r*.32,y-r*.36,r*.24,pale)
const ring=(x,y,r)=>circle(x,y,r,brass,amber,1)+circle(x,y,r-5,night,ink,2)+circle(x,y,r-9,'none',blue,2)
const points=(r,n)=>many(n,i=>at(0,0,line(`M0 -${r}v${i%3?4:9}`,i%3?accent:amber,i%3?1.5:3),1,i*360/n))
function dial(x,y,k=1,d=0){
  return at(x,y,ring(0,0,62)+points(49,36)+line('M-23 -21L0 0 12 -33',pale,5)+line('M-4 -7L19 30',accent,2)+circle(0,0,8,brass,ink)+circle(0,0,3,pale),k,d)
}
const loop=at(160,100,line('M-92 0A92 73 0 0 1 76 -41M92 0A92 73 0 0 1 -76 41',accent,4)+path('M84 -30L61 -40L82 -53ZM-84 30L-61 40L-82 53Z',silver))
function cube(x,y,k=1,f=brass){
  return at(x,y,path('M-49 -25L0 -51L49 -25V27L0 54L-49 27Z',f,ink,3)+path('M-48 -24L0 2L48 -24L0 -50Z',silver)+path('M0 2L48 -24V26L0 53Z',blue)+line('M-48 -24L0 2L48 -24M0 2V52',pale)+line('M-40 -12L-8 6V39L-40 22ZM-40 22L-8 6M-40 -12L-8 39',ink,3)+line('M9 7L40 -11V22L9 39ZM9 39L40 -11',accent),k)
}
const city=(x,y,k)=>at(x,y,many(7,i=>{
  const h=[35,55,31,79,45,61,27][i],a=i*20-70
  return box(a,-h,19,h,night,1,blue)+line(`M${a} 0v-${h}h16`,accent,1.5)+many(Math.floor(h/13),j=>box(a+4,-h+6+j*11,9,4,j%2?amber:accent,1))
}),k)
const door=path('M-39 59V-20A39 39 0 0 1 39 -20V59Z',silver,pale)+path('M-30 57V-20A30 30 0 0 1 30 -20V57Z',jewel,ink,3)+path('M-29 57L7 40V-46Q-27 -53 -29 -20Z',night,amber)+circle(-2,2,3,amber)
const jewelDoor=(x,y,k)=>at(x,y,door+line('M-48 60H48M-55 67H55',amber,4),k)

function rooms(id){
  switch(id){
    case 1:
      return loop+at(160,98,box(-56,-56,112,112,silver,9,ink,3)+box(-45,-45,90,90,night)+line('M-45 -15H-7V-44M18 -13H45M12 44V15H-21',accent,9)+box(22,-42,20,23,brass)+orb(-28,26,10),1,28)+shine(217,78)
    case 2:
      return at(0,0,path('M125 62L221 62L278 163L43 163Z',accent),1,0,.15)+
        line('M171 13V39',amber,4)+box(155,31,32,22,brass)+path('M155 39L187 39L224 65Q175 80 117 65Z',silver,ink)+line('M123 65Q173 76 217 65',amber,6)+
        many(3,i=>at(93+i*68,134,path('M-14 3L15 3L49 28H7Z',ink)+box(-14,-24,28,33,night,3,accent)+path('M-13 -24L0 -31L14 -24L0 -17Z',silver),1,0))+orb(163,94,10,brass)
    case 3:
      return many(3,i=>at(160,100,box(-51-i*8,-59-i*8,102+i*16,118+i*16,'none',4,accent,2),1,i===0?0:i===1?18:-18,.6))+
        jewelDoor(160,99,1.05)+shine(201,82)+shine(118,150,.7)
    case 4:
      return path('M65 107L101 78H218L255 107V158L160 181L65 158Z',night,amber,3)+city(161,123,1.2)+
        path('M65 107L160 131L255 107V159L160 181L65 159Z',brass,ink,3)+path('M160 132L255 107V158L160 180Z',blue)+
        line('M68 108L160 131L252 108M160 131V178',pale)+line('M93 133L126 142M190 143L222 135',ink,9)+line('M93 130L126 139M190 140L222 132',silver,6)+shine(163,26)
    case 5:
      return box(97,39,126,136,brass,6,amber)+box(105,48,110,125,ink)+box(109,59,49,110,silver,0)+box(162,59,49,110,silver,0)+
        path('M109 59L158 93V114L109 81ZM162 96L211 130V151L162 117Z',pale)+box(128,22,64,33,night,5,amber)+path('M146 44L160 31L174 44',jewel,accent)+
        box(229,87,20,51,night,3,amber)+circle(239,102,6,accent)+circle(239,122,6,brass)+line('M87 177H231',silver,6)+shine(103,46)
    case 6:
      return many(5,i=>at(160,99,path('M-105 -73L-59 -45Q-28 0 -59 45L-105 73Q-81 0 -105 -73M105 -73L59 -45Q28 0 59 45L105 73Q81 0 105 -73',i%2?jewel:night,i===0?amber:accent,3),1-i*.135))+
        orb(160,100,17,brass)+line('M119 91L109 100L119 109M201 91L211 100L201 109',pale,4)
    case 7:
      return path('M39 144L89 126L121 147L98 184H39ZM281 130L239 116L203 153L229 184H281Z',night,blue)+
        line('M52 138Q142 71 260 124',accent,5)+line('M53 146Q142 79 261 132',silver,2)+
        at(171,110,path('M0 0L-28 -49L-15 -69H15L28 -49Z',brass,pale)+box(-20,-99,40,36,night,5,amber)+line('M0 0V-38',ink,3)+circle(0,-38,6,ink)+line('M-19 -75H19',amber,4),1,34)+shine(171,110)
    case 8:
      return many(3,j=>many(4,i=>i+j>3?'':box(66+47*i,66+33*j,44,30,j%2?blue:night,3,'#577892')))+
        at(195,102,box(-37,-66,74,122,silver,11,ink,4)+box(-37,-66,74,62,jewel,11,ink)+line('M-33 -8H33',amber,7)+line('M-23 4V35',pale,6),1,37)+
        many(7,i=>at(184+i*12,161-i%3*9,box(-4,-4,8,8,i%2?amber:accent,1),1,i*29))+shine(230,42)
    case 9:
      return many(3,i=>at(83+i*60,154-[14,32,54][i],circle(0,0,50,night,accent,3)+circle(0,0,41,i===2?brass:jewel)+path('M-28 -17Q-18 -35 3 -30L-18 -15Z',pale)+circle(0,0,18,'none',pale),[.28,.59,1][i]))+
        line('M66 110L167 28M147 28H167V48',silver,5)+line('M60 164H260',amber,3)+shine(227,61)
    case 10:
      return box(125,164,90,12,brass)+box(152,128,36,39,silver)+
        at(171,95,path('M-52 66V-17A52 52 0 1 1 52 -17V66Z',brass,amber)+path('M-44 58V-17A44 44 0 1 1 44 -17V58Z',jewel,ink,4)+
        path('M-42 -18L10 -56H30L-42 9ZM-42 20L42 -43V-32L-42 31Z','#ffffff58')+at(10,10,door,.59),1,-6)+
        orb(106,135,24,brass)+shine(216,51)
  }
}


function time(id){
  switch(id){
    case 11:
      return dial(135,89,.96,-30)+many(2,i=>at(149+i*60,120,
        circle(0,-40,16,i?brass:jewel,pale)+path('M-31 23L-19 -12L-14 -21L8 -18L23 -4L38 -16L44 -7L22 10L9 4L2 16L22 31L24 57H12L8 37L-7 29L-23 51H-42L-45 42L-28 41L-15 14L-21 27Z',i?brass:jewel,ink,3),1,6,i?1:.82))+line('M59 141H102M77 154H91',accent,4)
    case 12:
      return circle(160,98,73,night,accent,3)+circle(160,98,65,jewel)+city(160,130,.8)+
        path('M104 109Q89 55 163 38Q115 63 104 109','#ffffff77')+line('M82 154Q164 -22 247 110',amber,3)+orb(224,76,13,brass)+
        path('M118 145Q160 165 202 145L212 173H108Z',brass,amber)+line('M112 168H208',ink,3)+shine(129,47)
    case 13:
      return box(129,26,42,22,brass)+circle(150,24,14,'none',amber,6)+dial(150,104,1.13,10)+
        many(4,i=>at(150+25*i,170-18*i,path('M-18 0L6 -12L31 0L7 13Z',silver,ink)+path('M-18 0L7 13L31 0V9L7 22L-18 9Z',blue,ink)))+orb(230,97,12)
    case 14:
      return loop+cube(162,95,1.08,jewel)+at(132,146,path('M0 0L35 -22V-4L67 -22V22L35 4V22Z',brass,ink,3))+shine(161,39)
    case 15:
      return circle(159,99,74,night,amber)+city(190,141,.94)+path('M140 149L151 101L123 75L151 91L151 55L165 93L178 81L161 111L178 149Z',brass)+
        many(5,i=>circle([101,112,140,157,133][i],[87,59,50,71,85][i],26,i%2?jewel:night,accent))+
        line('M158 23V173',amber,3)+path('M78 148Q134 133 251 149L173 178H136Z',silver,ink)+shine(158,30)
    case 16:
      return at(160,100,box(-54,-77,108,14,brass)+box(-54,63,108,14,brass)+line('M-46 -63V63M46 -63V63',silver,6)+
        path('M-38 -60Q-38 -21 -6 0Q-38 23 -38 60H38Q38 23 6 0Q38 -21 38 -60Z',night,pale,3)+
        path('M-32 -43L33 -43Q22 -17 0 -6Q-27 -22 -32 -43M-33 55Q0 24 33 55Z',brass)+many(5,i=>circle(0,i*8,2.4,amber)),1,13)+dial(206,130,.66)+shine(132,30)
    case 17:
      return box(148,60,24,98,brass)+path('M116 166L145 147H175L204 166Z',silver,ink)+box(107,166,106,10,brass)+
        at(160,63,line('M-78 0H78',amber,7)+many(2,i=>at(i?69:-69,0,line('M-36 64L0 0L36 64',pale)+path('M-40 64H40Q0 113 -40 64Z',brass)+
          (i?dial(0,39,.37):many(3,j=>box(-23+j*2,53-j*10,44,8,brass,3,amber,1))))),1,-10)+circle(160,63,15,jewel,pale)+shine(160,60)
    case 18:
      return dial(193,70,.92,45)+at(151,120,box(-78,-48,156,96,silver,7,ink,4)+path('M-76 -45L0 14L76 -45V43L0 -10L-76 43Z',blue)+
        path('M-77 -46L0 16L77 -46Z',brass,amber)+line('M-76 45L-16 5M76 45L16 5',pale)+circle(0,10,21,'#952e45',amber,3)+shine(0,10),1,-10)+line('M47 65H79M55 79H67',accent,4)
    case 19:
      return dial(96,105,.73,-36)+dial(227,101,.73,115)+dial(160,94,1.18)+
        path('M121 149L175 112L160 96L195 58L177 93L194 113L147 151Z',ink,accent)+shine(180,91)
    case 20:
      return city(159,150,1.35)+path('M43 138Q74 99 136 138T257 138Q249 185 156 172T43 138',jewel,accent)+
        line('M75 153Q108 139 154 154T233 152',pale)+circle(159,77,48,night,amber,3)+path('M118 77L158 52V72L196 52V102L158 82V102Z',brass)+shine(184,35)
  }
}


const tyre=(x,y,r=19)=>circle(x,y,r,ink,'#587287',3)+circle(x,y,r*.67,silver)+circle(x,y,r*.41,blue)+circle(x,y,r*.19,amber)
const coupe=(x,y,k=1,d=0,f=jewel)=>at(x,y,
  path('M-92 12L-85 -13L-53 -18L-23 -40H20L54 -17L88 -10L98 11L91 20H-87Z',f,ink,3)+
  path('M-42 -17L-18 -35H-3V-17ZM4 -35H18L45 -17H4Z',night,pale,1.5)+
  line('M-84 -11L53 -14L88 -6M-32 10H31',pale,2)+box(73,-5,20,7,amber)+box(-88,-6,14,8,'#ff7969')+
  line('M-79 -14L-92 -32H-76',blue,5)+tyre(-55,15)+tyre(56,15),k,d)
const trails=(x,y)=>at(x,y,line('M0 0H77M17 13H95M-9 -14H48',accent,3)+line('M32 27H85',amber,2))
function wheels(id){
  switch(id){
    case 21:
      return at(160,100,many(9,i=>i===2?'':box((i%3-1)*58-27,(Math.floor(i/3)-1)*50-23,54,46,i%3===1?blue:night,5,accent,1.5))+
        box(-63,-19,123,38,brass,7,ink,2)+box(-37,-15,54,30,night)+box(-24,-14,25,28,silver)+line('M54 -12V12',pale,4)+
        line('M59 -31V-69M45 -52L59 -69L73 -52',amber,5),1,-12)
    case 22:
      return trails(41,103)+cube(119,81,.83)+coupe(171,129,.98,-8,brass)+line('M115 160L211 146',accent,2)+shine(247,100)
    case 23:
      return at(160,91,path('M-66 40V-8A66 66 0 0 1 66 -8V40H28V-8A28 28 0 0 0 -28 -8V40Z',jewel,pale)+
        box(-66,1,38,28,silver)+box(28,1,38,28,brass)+line('M-48 7V23M-56 15H-40M39 15H55',ink,4),1,13)+
        coupe(148,153,.78,8,silver)+path('M161 74L142 99H157L143 125L179 91H163L177 74Z',brass,amber)
    case 24:
      return line('M68 155L260 93M87 178L274 119',accent,3)+coupe(145,127,.95,-15,night)+coupe(175,88,.97,-15,silver)+trails(41,101)+shine(235,48)
    case 25:
      return many(5,i=>at(69+i*40,140+Math.max(0,3-i)**2*3,path('M-18 -9H19V9H-19Z',silver)+path('M-17 9L-10 24L19 11Z',blue),1,i<3?i*14-33:0))+
        coupe(170,102,.98,-14)+many(4,i=>at(69+i*24,83+i*18,path('M-10 1L7 -4L0 9Z',i%2?brass:silver),1,19*i))
    case 26:
      return at(162,145,box(-95,-15,185,28,silver)+path('M31 -14V-54H64L89 -27V10H31Z',jewel,ink)+
        path('M42 -45H60L79 -23H42Z',night,pale)+tyre(-60,10)+tyre(-19,10)+tyre(62,10),1,-4)+
        cube(127,107,.5)+cube(139,68,.49,jewel)+cube(123,34,.44)+line('M59 85Q57 57 74 42M190 59Q196 76 189 86',accent,3)
    case 27:
      return line('M60 144L213 45M93 168L260 61',blue,5)+line('M105 134L163 97L207 58',amber,7)+
        coupe(203,58,.59,-13)+coupe(160,99,.77,-13,silver)+coupe(118,141,.81,-13,brass)+shine(248,36)
    case 28:
      return at(158,94,circle(0,0,63,blue,amber)+many(12,i=>at(0,0,box(-9,-74,18,21,brass,3),1,i*30))+circle(0,0,46,night,silver,6)+
        path('M-31 -42L-12 -28L-2 -41L-15 -54Q10 -52 9 -28L44 20L26 35L-11 -15Q-41 -4 -31 -42Z',silver,pale),1,14)+coupe(164,142,.93,0,brass)
    case 29:
      return path('M59 126L257 120L215 162H98Z',silver,ink,3)+line('M149 25V124M75 136L239 130',amber,5)+
        path('M142 31Q99 62 78 115L142 107Z',jewel,pale)+path('M156 24Q214 60 236 112L155 104Z',brass,amber)+
        path('M157 29L186 88L228 108L158 100Z',silver)+many(3,i=>line(`M${59+i*13} ${152+i*11}q27 -12 50 0t50 0t50 0t40 0`,i===0?pale:accent,3))+shine(150,24)
    case 30:
      return line('M60 182L137 80M138 182L161 80M182 182L171 80M260 182L190 80',silver,4)+
        many(2,i=>at(115+i*93,100,box(-47,-55,94,110,i?brass:silver,20,ink,4)+box(-39,-38,78,57,night,12)+
          path('M-30 -30L1 -30L-27 10H-32ZM13 -30H31L3 9H-15Z',blue)+box(-30,-49,60,6,ink)+line('M-41 21H41',i?ink:accent,5)+
          circle(-27,36,7,pale)+circle(27,36,7,pale)+box(-15,45,30,12,ink),i ? .87 : 1.04))+shine(80,123)
  }
}
export default function art(id){
  return id<=10?rooms(id):id<=20?time(id):wheels(id)
}
