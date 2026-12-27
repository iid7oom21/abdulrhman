// Miniatures for the majlis, music studio and night stories. The gallery supplies the four metal finishes.
const gold='url(#gold)', steel='url(#metal)', gem='url(#glass)', navy='url(#dark)'
const ice='#deefff', sun='#ffe2a4', ink='#081322', light='currentColor', red='#e56652'
const series=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join('')
const paint=(fill,stroke,width)=>`fill="${fill}"${stroke?` stroke="${stroke}" stroke-width="${width}"`:''}`
const p=(d,f,s,w=2)=>`<path d="${d}" ${paint(f,s,w)}/>`
// A perfectly horizontal or vertical path has no area for an objectBoundingBox gradient.
const singleStroke=new Map([[gold,'#ecc27a'],[steel,'#bbd3e5'],[gem,light],[navy,ink]])
const l=(d,s=ice,w=2)=>p(d,'none',/^[Mm][-\d. ]+[VH][-\d. ]+$/.test(d)?singleStroke.get(s)||s:s,w)
const r=(x,y,w,h,b,f,s,t=2)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${b}" ${paint(f,s,t)}/>`
const e=(x,y,a,b,f,s,w=2)=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" ${paint(f,s,w)}/>`
const c=(x,y,a,f,s,w)=>e(x,y,a,a,f,s,w)
const at=(x,y,body,angle=0,scale=1)=>`<g transform="translate(${x} ${y}) rotate(${angle}) scale(${scale})">${body}</g>`
const dim=(opacity,body)=>`<g opacity="${opacity}">${body}</g>`
const cut=(x,y,rad,color=ice)=>at(x,y,p('M0 -10Q1 -1 8 0Q1 1 0 10Q-1 1 -8 0Q-1 -1 0 -10',color),0,rad/10)
const wheel=(x,y,rad)=>c(x,y,rad,navy,ink,4)+c(x,y,rad*.72,gem,steel,4)+c(x,y,rad*.33,gold,ink,2)
const note=(x,y,scale=1,angle=0,f=gold)=>at(x,y,p('M0 0V-45L31 -53V-8H26V-39L5 -34V0Z',f)+e(-4,0,9,7,f)+e(22,-8,9,7,f),angle,scale)
const rays=(x,y,n,a,b,color)=>series(n,i=>at(x,y,l(`M0 -${a}V-${b}`,color,2),360*i/n))
const halo=(x,y,size)=>dim(.35,c(x,y,size,'none',light,1)+rays(x,y,32,size+4,size+7,light))
const pair=body=>body+`<g transform="translate(320 0) scale(-1 1)">${body}</g>`

function cup(x,y,size) {
  return at(x,y,
    p('M-29 -42Q-25 -8 -16 0Q0 6 16 0Q25 -8 29 -42',steel,ink)+
    p('M-27 -33Q0 -24 27 -33L24 -20Q0 -12 -24 -20',gem)+
    l('M-27 -33Q0 -24 27 -33M-24 -20Q0 -12 24 -20',gold,3)+
    e(0,-42,29,8,ink,gold,4)+e(0,-40,22,4,'#914821')+cut(0,-22,7,sun)+
    dim(.65,l('M-6 -58C-16 -68 6 -72 -4 -90M9 -56C-1 -68 20 -71 12 -81',ice,3)),0,size)
}
function tray() {
  return at(160,107,
    e(0,26,111,37,gold,ink,3)+e(0,19,111,36,steel,sun)+e(0,19,99,29,navy,gold,3)+
    series(17,i=>c((i-8)*11,56-(i-8)**2*.24,1.6,sun))+
    cup(-53,17,.96)+cup(4,6,1.14)+cup(61,21,.86)+
    e(-7,31,48,14,steel,gold,2)+
    series(5,i=>at(-38+i*15,29-(i%2)*9,e(0,0,9,14,'#793a25','#f1ac5c',1.5)+l('M-4 -7Q-8 -1 -5 4',sun,2),-58+i*19))+
    cut(84,37,13),-6)
}
function coffee() {
  return dim(.38,e(158,161,79,16,'#fc632d'))+
    series(7,i=>at(101+19*i,163-(i%3)*3,p('M-13 -2L-5 -10L9 -8L14 1L7 8L-9 7Z','#652c29','#f87937')+p('M-11 0L-4 -9L8 -7L1 0Z','#ffd16a'),i*17))+
    l('M187 81C259 28 244 134 187 119',ink,17)+l('M187 81C259 28 244 134 187 119',gold,11)+
    p('M133 67Q98 80 74 42Q76 102 130 108L138 89',gold,ink,3)+
    p('M81 59Q99 96 131 93L129 102Q95 98 81 59','#9f622a')+
    p('M127 56Q144 83 125 103C96 143 127 153 161 153C195 153 223 138 195 103Q177 80 194 56Z',gold,ink,3)+
    p('M142 60Q154 89 134 113Q122 130 140 145Q126 124 153 100L154 60',sun)+
    p('M173 60Q161 93 184 112Q198 131 175 149Q216 141 188 101L183 60','#734321')+
    e(160,58,36,8,navy,gold,3)+p('M123 56Q149 44 160 25Q171 44 197 56Q160 66 123 56',gold,sun,1)+
    c(160,25,8,gold)+l('M130 94Q160 101 190 94M124 106Q160 114 196 106',ink,2)+
    series(7,i=>cut(130+i*10,102-(i-3)**2*.35,4,ink))+cut(139,123,13)+cut(211,57,8)
}
function camp() {
  return c(194,76,51,'#f6aa62')+p('M144 62A51 51 0 0 1 244 62Z',sun)+
    series(4,i=>l(`M143 ${74+i*9}H244`,'#da6351',2+i))+
    p('M49 145Q114 64 188 113Q212 69 281 117L261 158L81 163Z',navy)+
    p('M41 161Q155 129 276 155Q191 182 41 161',gold)+
    p('M61 152L134 51L210 73L256 151L201 162Z',gem,ink,3)+
    series(4,i=>l(`M${143+i*19} ${55+i*5}L${209+i*13} ${158-i*2}`,ink,4))+
    p('M61 152L134 51L202 162Z',steel,ink,3)+p('M77 153L134 65L176 159',navy)+
    p('M134 65L135 150L176 159',gold)+p('M134 65Q142 124 195 159L176 159Z',gem)+
    l('M143 36L56 159M124 35L206 165M216 66L268 157',sun,2)+
    l('M84 174L116 157M86 157L115 173',ink,6)+
    p('M100 165Q76 156 93 133L96 145Q108 132 101 119Q130 154 100 165',red)+p('M100 165Q91 154 102 143Q115 158 100 165',sun)+cut(72,61,10)
}
function starBook() {
  const points=[[79,67],[108,39],[145,70],[182,26],[201,63],[239,42]]
  return halo(160,98,77)+
    pair(p('M160 112L62 98L49 156L156 177L160 174Z',gem,ink,3)+
      p('M160 109Q124 87 73 89L60 149Q124 146 160 169',gold,sun,2)+
      p('M160 107Q123 83 77 81L68 140Q122 138 160 164Z',steel)+
      series(4,i=>l(`M85 ${97+i*10}Q117 ${96+i*10} 146 ${111+i*10}`,ink,2)))+
    l('M160 107V168',ink,3)+p('M175 118L184 114L184 173L178 168L173 179Z',red)+
    l('M79 67L108 39L145 70L182 26L201 63L239 42',light,2)+
    points.map(([x,y],i)=>dim(.2,c(x,y,13,light))+cut(x,y,i===3?19:12,sun)).join('')
}
function cassette(){
  return at(160,99,
    r(-99,-60,198,126,12,ink,steel,3)+r(-94,-55,188,113,10,navy)+
    r(-84,-46,168,80,6,gem)+p('M-84 -37H84V-18H-84Z',steel)+l('M-74 -27H74',ink,2)+
    r(-71,-13,142,42,21,ink,gold)+r(-18,-5,36,26,4,steel)+
    [-46,46].map(x=>c(x,8,17,steel)+c(x,8,12,ink)+rays(x,8,8,9,12,ice)).join('')+
    p('M-65 62L-54 39H54L65 62Z',navy,steel)+
    [-46,-23,23,46].map(x=>c(x,51,5,ink,gold,1)).join('')+
    [-90,90].map(x=>c(x,-52,3,gold)+c(x,54,3,gold)).join('')+cut(82,-45,13),-12)
}
function groceries(){
  return at(114,103,r(-17,-76,34,95,17,gold,sun)+series(3,i=>l(`M-14 ${-49+i*17}L7 ${-61+i*17}`,'#904721',5)),-22)+
    at(161,111,p('M-23 0V-50L-13 -65V-84H13V-65L23 -50V0',gem,ice,2)+r(-15,-87,30,10,3,gold)+r(-21,-43,42,26,4,steel)+cut(0,-30,12,ink),7)+
    p('M204 85Q189 28 234 34Q230 57 211 63Q227 49 252 58L219 91','#7ecea3',ink)+
    c(212,87,26,red,ink)+cut(225,76,8,sun)+
    p('M65 95H255L231 166H89Z',gem,ink,4)+r(55,87,210,17,6,steel,ink,2)+
    series(8,i=>r(96+i*17,114,9,38,4,navy,sun,1))+
    l('M89 97L150 41Q160 31 170 41L232 97',ink,13)+l('M89 97L150 41Q160 31 170 41L232 97',gold,7)+c(89,96,7,steel)+c(232,96,7,steel)
}
const coin=(x,y)=>e(x,y,21,7,'#b97232',sun,1)+e(x,y-4,21,6,gold,sun,1)
function bargain(){
  const pan=(x,y,n)=>at(x,y,
    l('M0 0L-38 65H38L0 0M0 4V60',steel,2)+
    series(n,i=>coin(0,61-7*i))+
    p('M-41 64Q0 110 41 64Z',gold,sun)+l('M-43 64H43',gold,6)+c(0,0,5,steel,ink))
  return halo(160,95,68)+r(154,43,12,116,5,gold)+p('M110 171L129 155H191L210 171Z',gold,ink)+
    r(104,169,112,8,3,steel)+l('M94 69L226 43',gold,9)+c(160,56,19,gem,gold,5)+cut(160,56,13,sun)+
    pan(94,69,4)+pan(226,43,2)+cut(91,91,9)
}
function alley(){
  const tower=(x,y,w,h,f)=>at(x,y,r(0,0,w,h,1,f,ink)+p(`M${w} 0l16 12v${h-12}h-16Z`,navy)+
    series(4,i=>r(i*w/4,-10,w/6,14,1,f))+l(`M0 8H${w}`,ink)+
    series(3,i=>r(7+i*w/3,18,6,16,2,ink)))
  return c(184,56,39,gold)+c(197,44,32,'#152437')+
    tower(105,53,46,97,gem)+tower(172,74,57,76,steel)+
    tower(62,93,61,67,gold)+tower(205,104,42,56,gem)+
    p('M110 161V98Q157 68 204 98V161Z',gold,ink)+
    p('M131 161V126Q130 111 157 99Q184 111 183 126V161Z',navy,sun)+
    l('M157 103V161M135 133H180M135 152H180',gold,2)+c(151,141,3,sun)+c(163,141,3,sun)+
    p('M133 161H181L215 178H89Z',steel)+cut(84,54,10)+cut(237,65,7)
}
function racer(){
  return l('M51 88H91M38 103H126M65 118H99M41 154H159',light,3)+
    at(161,106,p('M-89 -40H-30L-28 -2L-86 -6Z',gold,ink)+l('M-66 -4L-54 15M40 1L29 -32M12 -29L39 -38',steel,6)+
      p('M-37 -19L-40 -59Q-24 -66 -19 -53L-7 -17',red,ink)+
      p('M-88 -7L-35 -25L39 -8L84 0L102 24L-86 36Z',gem,ink,4)+
      p('M-42 -21L-13 11L97 18L84 0L38 -8Z',steel)+
      p('M-33 0L3 -4L-8 9L27 7L-19 29L-4 15L-27 19Z',gold)+
      wheel(-63,29,31)+wheel(62,29,27)+l('M92 25H107',gold,7)+cut(75,-1,8),-9)
}
function falcon(){
  return halo(157,99,76)+
    p('M71 163Q108 124 101 77Q100 33 150 30Q200 20 221 69L241 83L199 120L175 171L165 150L133 178L134 149L98 176L105 151Z',steel,ink,3)+
    p('M109 75Q119 33 155 35Q187 32 214 66L178 60L145 77L160 101L121 83L142 109L103 134Z',navy)+
    p('M93 159L129 113L119 148L148 114L141 155L170 125L164 148L181 120L155 98L145 97L147 110L108 103Z',gem)+
    p('M148 74L214 62L188 93L185 132L167 103Z',ink)+
    c(179,78,14,gold)+c(182,77,8,ink)+c(186,73,3,ice)+
    p('M139 60L188 61L218 54L214 67L185 70Z',steel)+
    p('M197 84L216 65Q263 74 231 119Q229 93 197 96Z',gold,ink,3)+
    p('M200 96Q222 98 228 111L202 107Z','#b46731')+l('M217 76L222 78',ink,3)+cut(134,44,8)
}
function record(){
  return c(141,99,79,navy,steel,3)+series(8,i=>dim(.47,c(141,99,39+i*5,'none',light,1)))+
    dim(.42,p('M141 99L74 57Q89 31 128 22L141 99L208 141Q193 167 154 176Z',steel))+
    c(141,99,37,gem,gold,3)+c(141,99,10,ink,steel,4)+
    l('M235 53L232 121L192 153',ink,13)+l('M235 53L232 121L192 153',steel,8)+wheel(235,53,18)+
    at(193,150,r(-10,-17,20,34,4,gold,ink),50)+cut(109,45,9)
}
function tiles(){
  const tile=(x,y,lit)=>at(x,y,p('M-46 0L0 22L46 0V12L0 34L-46 12Z',navy,ink)+
    p('M-46 0L0 -22L46 0L0 22Z',lit?gold:gem,lit?sun:ice)+
    p('M-17 5L0 -6L17 5L0 -1Z',lit?ink:light),0,.8)
  return series(3,j=>series(3,i=>tile(160+(i-j)*42,73+(i+j)*21,[0,3,4,5,8].includes(i+j*3))))+
    l('M66 104V82M78 92V64M90 78V54M231 54V78M243 64V92M255 82V104',light,4)+note(145,68,.96,-8)
}
function skyline(){
  return c(157,93,65,gem)+
    series(9,i=>{const h=[41,72,95,59,122,72,49,86,52][i]
      return at(54+i*24,151-h,r(0,0,22,h,2,navy,steel,1)+
        series(Math.floor(h/15),j=>r(5,8+j*15,12,6,1,(j+i)%3?light:gold)))})+
    p('M127 114L191 88L181 135L165 122L151 137Z',ink)+
    note(128,147,1.85,7)+l('M50 155H270M78 162H201M130 169H240',steel,2)+cut(205,43,12)
}
function duel(){
  return pair(at(121,114,p('M-51 0V39C-49 63 48 63 51 39V0Z',gem,ink)+
    l('M-48 8L-35 48L-17 12L0 54L17 12L35 48L48 8',gold,4)+
    e(0,0,51,17,steel,gold,5)+e(0,0,39,11,'none',ink,1)+
    l('M-50 40C-50 65 50 65 50 40',steel,7),13,.96))+
    pair(l('M114 94L207 35',ink,12)+l('M114 94L207 35',gold,7)+c(112,94,10,steel,ink))+
    cut(160,64,17)+l('M87 75L72 62M95 58L87 39M235 78L248 63M226 56L233 36',light,3)
}
function silence(){
  return halo(160,100,80)+c(160,39,14,navy,steel,7)+c(160,148,19,gold)+
    p('M87 139Q111 122 111 90C111 26 209 26 209 90Q209 122 233 139Q160 157 87 139Z',gold,ink,3)+
    p('M130 130Q136 54 162 52Q125 54 122 93L109 130Z',sun)+
    l('M95 130Q160 145 225 130',ink,4)+
    l('M80 166L242 29',ink,21)+l('M80 166L242 29',gem,13)+l('M78 161L239 25',ice,2)
}
function terrain(){
  return series(10,i=>dim(1-i*.08,at(0,i*6,l('M41 110C91 107 80 41 126 72S177 161 211 86Q238 37 279 90',i?light:steel,i?1.5:5))))+
    c(160,74,27,gold,ink,3)+p('M143 71Q143 54 158 54Q149 60 143 71',sun)+cut(150,60,9)+
    l('M80 30Q115 31 128 47M107 26L122 33',sun,2)
}
function microphone(){
  return dim(.6,series(15,i=>at(59+i*15,45+(i*43)%69,l('M8 -15L0 0',light,2))))+
    e(160,169,71,9,'none',light,1)+e(160,163,38,9,gold)+r(153,129,14,34,2,steel)+
    l('M111 78V95C111 155 209 155 209 95V78',gold,8)+
    r(124,21,72,103,34,steel,ink,3)+series(6,i=>r(134,38+i*12,52,7,3,navy))+
    r(154,30,12,81,5,gold)+c(111,82,8,gem,sun)+c(209,82,8,gem,sun)+cut(177,27,9)
}
function bridge(){
  return halo(160,92,68)+
    pair(series(7,i=>l(`M${98+i*9} ${49+18*i-1.5*i*i}V137`,steel,3))+
      p('M87 155L92 35L101 31L106 155Z',gold,ink)+
      l('M48 108Q81 93 96 37Q119 106 160 106',light,5)+c(96,36,7,steel))+
    l('M47 138H273',ink,17)+l('M47 133H273',gold,6)+
    series(12,i=>r(51+i*18,141,14,12,1,steel))+
    l('M71 163H182M133 171H241',light,2)+note(146,85,1,-4)
}
function lostNote(){
  return series(5,i=>dim(.55,l(`M49 ${85+i*10}Q94 ${55+i*10} 147 ${87+i*10}T273 ${76+i*10}`,light,2)))+
    l('M184 116L239 169',ink,23)+l('M184 116L239 169',steel,15)+l('M208 139L238 168',gold,19)+
    c(141,83,61,navy,gold,9)+c(141,83,51,gem,ice,1)+
    note(127,114,1.12,-8,steel)+l('M98 75Q102 46 132 40',ice,3)+cut(103,42,12)+cut(229,66,11,sun)
}
function show(){
  return pair(dim(.45,p('M53 32L80 25L209 155L116 156Z',gem))+at(68,32,r(-14,-8,28,22,4,steel)+e(0,13,14,4,light),-35))+
    e(160,159,104,21,navy,steel,2)+e(160,153,81,15,gem,sun,2)+
    pair(p('M156 85Q113 78 60 39L85 75L72 72L109 104L90 99L133 125L161 121Z',steel,ink)+
      p('M152 91L91 62L135 98L109 86L140 113Z',gem))+
    p('M143 92Q137 49 171 58L192 73L172 75L185 111L162 154L136 119Z',navy,gold,3)+
    c(164,67,3,ice)+cut(155,33,14,sun)+cut(215,92,9)
}
function peeper(){
  return r(97,25,126,149,3,navy,gold,6)+p('M108 32L194 48V162L108 170Z',gem,ink,3)+
    l('M118 44L184 56V152L118 159Z',gold,2)+r(178,108,9,24,3,ink)+c(182,109,8,gold)+
    p('M195 44L218 31V171L195 161Z',ink)+
    pair(dim(.36,l('M68 67L85 84M65 101H81M65 138L82 120',light,3)))+
    c(149,86,28,navy,gold,4)+eye(149,86,.46)+p('M201 88L214 84Q210 96 201 88',red)+cut(112,32,9)
}
function train(){
  return p('M136 128H184L253 184H221L160 146L99 184H67Z',steel)+l('M104 168H216M119 156H201',ink,6)+
    r(93,23,134,134,32,steel,ink,4)+r(108,44,104,12,5,navy)+r(103,62,114,49,13,navy)+
    p('M111 102L142 66H156L125 102ZM172 102L200 66H212L186 102Z',gem)+l('M160 62V111',steel,6)+
    p('M95 107L160 126L225 107V130L209 148H111L95 130Z',gem)+
    r(134,133,52,17,4,ink)+series(5,i=>r(140+i*9,136,4,10,1,steel))+
    pair(c(113,125,10,sun,ink)+cut(113,125,17)+l('M66 85L85 99M64 131L86 129',light,3))
}
function guest(){
  return r(114,26,92,107,40,gem,gold,6)+
    series(3,i=>series(3,j=>c(136+i*24,59+j*23,3,sun)))+
    pair(l('M117 67L109 167',gold,6)+c(117,56,7,gold))+
    e(160,145,110,33,navy,gold,4)+e(160,143,62,21,steel)+e(160,142,43,14,gem,sun,2)+
    pair(l('M86 122V162M79 120V132Q86 139 93 132V120',steel,4))+
    p('M153 146Q144 127 154 108Q157 122 164 115Q183 131 163 146',gold)+cut(160,130,11)
}
function house(){
  const block=(x,y,f)=>at(x,y,p('M0 -28L52 -6V33L0 55L-52 33V-6Z',navy,ink,3)+
    p('M0 -28L52 -6L0 16L-52 -6Z',steel)+p('M-52 -6L0 16V55L-52 33Z',f)+
    p('M-40 5L-16 16V42L-40 31Z',ink)+p('M14 20L38 9V24L14 35Z',gold))
  return block(112,94,gem)+block(213,94,gold)+block(161,124,gem)+block(161,58,gem)+
    p('M96 56L157 13L222 55L161 78Z',gold,ink,3)+p('M96 56L157 13L161 78Z',navy)+cut(161,48,9)
}
function eye(x,y,s){
  return at(x,y,p('M-103 0Q0 -96 103 0Q0 96 -103 0Z',steel,ink,5)+
    c(0,0,42,gem,ink,4)+rays(0,0,24,27,36,sun)+c(0,0,24,ink,gold,3)+
    c(10,-12,8,ice)+cut(-18,10,9),0,s)
}
function gaze(){
  return halo(160,97,76)+series(9,i=>at(160,97,l('M0 -61V-76M0 61V76',gold,3),i*20-80))+
    eye(160,97,1)+l('M57 87Q160 -12 263 87',sun,2)
}
function luggage(){
  return at(159,108,l('M-35 -51V-71Q-35 -79 -26 -79H26Q35 -79 35 -71V-51',gold,12)+
    r(-91,-53,182,112,13,navy,gold,4)+r(-84,-45,168,96,8,gem)+
    l('M-90 -14H90',ink,4)+
    [-58,58].map(x=>r(x-7,-52,14,108,2,gold)+r(x-12,-30,24,30,4,navy,steel,3)+c(x,-16,5,gold)).join('')+
    r(-13,-22,26,24,4,gold)+c(0,-12,5,ink)+
    at(26,20,p('M0 -33L20 -17V35H-20V-17Z',steel,ink)+c(0,-17,4,ink)+cut(0,7,13,ink),-24)+
    l('M30 -72L19 4',sun,2)+cut(-60,-40,9),-9)
}
function service(){
  return r(93,24,134,146,3,steel,ink,4)+r(103,48,114,116,2,navy)+r(109,53,50,111,0,gem)+r(162,53,49,111,0,gem)+
    p('M144 42L151 30L158 42ZM162 30H176L169 42Z',ink)+
    at(156,106,p('M-10 41V-31Q-45 -56 -15 -79V-54L0 -45L15 -54V-79Q45 -56 10 -31V41A18 18 0 1 1 -10 41Z',steel,ink,4)+
      c(0,56,8,ink)+l('M0 -27V34',gold,5),48)+cut(224,68,9)
}
function shadow(){
  const body=f=>c(0,-36,13,f)+p('M-14 -17Q0 -28 14 -17L21 20L13 20L8 2L13 65H2L-3 24L-11 65H-21L-13 1L-23 25L-30 22Z',f)
  return c(150,88,64,gem)+
    p('M104 166L143 159L258 177H50Z',steel)+
    at(193,95,body(ink)+p('M12 -16L49 -40L71 -39L51 -33L16 0Z',ink),24,1.12)+
    at(122,92,body(gold)+l('M-3 -16V8',sun,3),-8,1.12)+
    cut(247,66,11,sun)+cut(93,48,8)
}
function radio(){
  return l('M102 75L222 19',steel,4)+c(222,19,5,gold)+
    r(60,64,200,101,11,gold,ink,4)+r(67,71,186,86,7,navy)+
    c(117,114,37,gem,gold,4)+series(7,i=>c(117,114,5+i*4,'none',ink,2))+c(117,114,11,steel)+
    r(167,81,75,25,4,gem,steel,2)+series(9,i=>r(173+i*8,86,2,i%2?8:13,0,sun))+
    l('M212 82V105',red,4)+wheel(185,132,15)+wheel(225,132,15)+
    series(3,i=>at(75,54,l('M-9 1Q-7 -11 5 -11',light,2),0,1+i*.8))+cut(249,72,11)
}
function parlour(){
  return r(108,25,104,112,45,gem,gold,4)+c(181,58,18,sun)+c(173,51,17,'#173047')+
    l('M160 26V135M108 78H212',ink,5)+
    pair(p('M72 20H137Q134 81 93 105Q113 119 113 170H66Q86 97 72 20',navy,gold,2)+
      p('M90 23H117Q118 67 88 103Q102 126 91 164L76 168Q93 111 90 23',gem)+l('M78 102L100 106',gold,6))+
    r(120,98,80,53,17,gem,gold,3)+r(115,138,90,27,9,navy,steel)+
    pair(r(107,123,19,40,8,gold)+r(113,162,9,13,3,steel))+
    p('M153 93Q124 65 147 51Q160 44 173 51Q196 65 167 93V98Q192 101 192 130H128Q128 101 153 98Z',ink)+
    p('M145 104L160 120L175 104L161 127Z',gold)+cut(152,71,4,sun)+cut(168,71,4,sun)
}
const scenes=[
  tray,coffee,camp,starBook,cassette,groceries,bargain,alley,racer,falcon,
  record,tiles,skyline,duel,silence,terrain,microphone,bridge,lostNote,show,
  peeper,train,guest,house,gaze,luggage,service,shadow,radio,parlour
]
export default function art(id){
  return `<g stroke-linecap="round" stroke-linejoin="round">${scenes[id-31]()}</g>`
}
