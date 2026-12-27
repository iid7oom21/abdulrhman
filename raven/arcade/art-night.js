// The workshop, shared games and challenges. Paints come from the arcade frame.
const m='url(#metal)', b='url(#gold)', j='url(#glass)', d='url(#dark)', a='currentColor'
const ink='#08162a', snow='#effaff', light='#ffdc96', teal='#6be1c6', red='#f96465'
const paint=(f,s,w)=>' fill="'+f+'"'+(s?' stroke="'+s+'" stroke-width="'+w+'"':'')
const path=(v,f,s,w=2)=>'<path d="'+v+'"'+paint(f,s,w)+'/>'
const line=(v,s,w=2)=>path(v,'none',s===m?'#c1d9ed':s===b?'#daa355':s,w)
const circ=(x,y,r,f,s,w=2)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'"'+paint(f,s,w)+'/>'
const oval=(x,y,r,h,f,s,w=2)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+r+'" ry="'+h+'"'+paint(f,s,w)+'/>'
const box=(x,y,w,h,r,f,s,z=2)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'"'+paint(f,s,z)+'/>'
const tr=(t,art)=>'<g transform="'+t+'">'+art+'</g>'
const put=(x,y,art,scale=1,angle=0)=>tr('translate('+x+' '+y+') rotate('+angle+') scale('+scale+')',art)
const pair=art=>art+tr('translate(320 0) scale(-1 1)',art)
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
const star=(x,y,r=1,f=light)=>put(x,y,path('M0 -15 Q2 -2 11 0 Q2 2 0 15 Q-2 2 -11 0 Q-2 -2 0 -15',f),r)
const eye=(x,y)=>circ(x,y,9,ink)+circ(x-2,y-3,3,snow)
const joint=(x,y)=>circ(x,y,14,b,ink)+circ(x,y,8,d,light)+circ(x-2,y-2,3,snow)
const step=(x,y,w,h,f)=>put(x,y,box(0,0,w,h,4,f,ink)+line('M4 3H'+(w-4),snow,1.5))
const moon=path('M4 -35A36 36 0 1 0 36 4A29 29 0 0 1 4 -35',b,light)
const gem=path('M-32 -9L-18 -25H18L32 -9L0 28Z',j,snow)+path('M-32 -9H32L0 28Z','#23446d')+path('M-13 -9L0 -25L13 -9L0 28Z',a)+line('M-32 -9H32M-18 -25L-13 -9L0 28L13 -9L18 -25',snow,1.4)
const tower=(x,y,h,w,f)=>put(x,y,box(0,-h,w,h,2,f,ink)+path('M0 0V-'+h+'h9V0Z','#05122166')+
  repeat(Math.floor((h-8)/15),i=>put(0,-h+7+15*i,box(6,0,6,9,1,light)+box(w-12,0,6,9,1,i%2?snow:light))))
const cloud=path('M-36 19C-64 19 -64 -17 -37 -16C-27 -49 17 -44 24 -16C58 -21 65 19 37 19Z',m,snow)
const dial=(x,y,r)=>put(x,y,circ(0,0,44,b,ink)+circ(0,0,37,d,light)+repeat(12,i=>tr('rotate('+i*30+')',line('M0 -32v5',m,3)))+line('M-15 -9L0 0L18 -20',light,4)+circ(0,0,4,snow),r)
const leaf=path('M0 0Q-4 -32 43 -38Q44 2 0 0',j,teal)+line('M0 0L30 -26',snow)
const hinge=box(-13,-6,26,12,5,b,ink)+circ(0,0,3,ink)
const coin=circ(0,0,16,b,ink)+circ(0,0,12,'none',light)+star(0,0,.6,'#975122')
const ring=(x,y)=>circ(x,y,21,m,ink)+circ(x,y,14,d,snow)+circ(x,y,7,a)+circ(x-3,y-4,3,snow)
const stage=path('M95 146H225L251 169V179H69V169Z',d,b)+line('M70 169H250M83 158H237',light)
const ball=(x,y,r,f)=>circ(x,y,r,f,ink)+oval(x-r*.35,y-r*.43,r*.33,r*.19,'#ffffffbe')
const pin=path('M0 39C-4 28 -28 10 -28 -9A28 28 0 0 1 28 -9C28 10 4 28 0 39',red,light)+circ(0,-9,12,d,snow)
const chestLock=()=>line("M91 69V169M167 69V169",b,10)+box(114,83,32,31,5,b,ink)+eye(130,99)
const sketches={
  61:()=>pair(tower(80,86,28,42,d)+tower(78,161,90,43,j)+path('M73 71L100 44L126 71Z',b,ink))+
    tower(118,161,115,84,d)+path('M111 46L160 19L209 46Z',b,light)+star(160,30,.62,snow)+
    repeat(3,i=>box(140,55+i*16,40,8,2,j,light,1))+step(67,158,186,14,b)+
    path('M132 157V130A28 28 0 0 1 188 130V157Z',j,light,4)+line('M160 107V157M138 152H182',snow)+
    star(68,43)+star(236,60,.6,snow),

  62:()=>pair(line('M136 61C112 45 150 39 135 22',snow,4)+box(57,82,53,15,7,b,ink))+
    path('M85 78H235L222 132Q218 147 198 147H122Q102 147 98 132Z',j,ink,4)+
    path('M87 76Q160 32 233 76Z',m,ink)+box(141,49,38,10,5,b,ink)+step(78,73,164,12,m)+
    path('M110 93H126L132 134H119Z','#ffffff5c')+step(78,159,164,14,d)+
    repeat(5,i=>put(106+i*27,164,path('M-9 0Q-14 -9 0 -25Q-1 -12 7 -14Q15 -5 8 0Z',b)+star(0,-5,.5,light))),

  63:()=>star(82,48)+star(222,26,.7,snow)+tower(114,98,43,25,m)+tower(139,91,63,29,j)+
    tower(168,100,75,31,d)+tower(199,103,37,24,b)+line('M183 25V14',light)+
    path('M95 113Q42 114 54 64Q82 68 91 90Q94 63 114 59Q123 83 106 98C141 76 247 65 259 121C264 154 212 171 161 156Q120 145 95 113Z',j,ink,3)+
    path('M116 131Q201 153 254 123C240 171 154 173 116 131Z',m)+line('M189 144L194 158M201 142L207 157M216 140L221 154',ink)+
    path('M174 126Q175 153 139 171Q128 142 146 124',d,a)+eye(224,112)+star(244,67,.7),

  64:()=>pair(path('M117 91L47 60L64 94L82 98L68 101L84 125L99 121L92 132L111 148Z',m,ink)+
    line('M60 75L111 104M84 109L106 116',ink))+
    path('M86 87L160 32L234 87V163H86Z',d,b,4)+put(152,66,moon,.96,-18)+
    star(182,56)+star(116,39,.7,snow)+star(203,24,.75,snow)+
    path('M86 89L160 133L234 89V163H86Z',j,ink)+path('M86 163L160 115L234 163Z',d,b)+
    put(160,122,coin,1.2),

  65:()=>pair(step(78,52,12,118,b))+
    repeat(2,k=>put(0,60*k,step(65,99,190,11,m)+repeat(6,i=>put(94+21*i,99,
      box(0,-44+i%3*4,17,44-i%3*4,2,[j,b,d,m,'#92444f',j][(i+k*2)%6],ink)+line('M3 -7H14M3 -29H14',light,2),1,i===5?19:0))))+
    pair(circ(91,170,10,d,light))+line('M86 47V33H224',a,4)+path('M218 22L241 33L218 44Z',m)+star(63,78,.72),

  66:()=>line('M160 60V27',m,7)+ball(160,28,11,b)+pair(box(72,77,27,51,9,b,ink))+
    box(86,48,148,110,31,m,ink,4)+box(99,63,122,66,24,d,ink)+
    pair(ring(129,97))+repeat(5,i=>box(134+i*12,137,6,13,3,ink))+
    put(221,135,path('M-8 48V3Q-34 -15 -12 -36V-14L0 -7L12 -14V-36Q34 -16 8 3V48Z',b,ink,3)+circ(0,39,4,d),.94,39)+star(85,45,.8),

  67:()=>ball(202,64,33,b)+repeat(9,i=>tr('rotate('+(i*40)+' 202 64)',line('M202 18V24',light,4)))+
    put(134,67,cloud,1.08)+repeat(4,i=>line('M'+(98+i*24)+' 98l-6 13',a,5))+
    oval(160,160,92,19,d,b)+oval(160,156,68,10,'#81584b')+line('M160 160V110',teal,6)+
    put(160,133,leaf,1.3)+tr('translate(158 149) scale(-1.1 1)',leaf)+star(227,117,.8),

  68:()=>path('M66 139L99 173L122 165L151 186L179 162L205 170L244 139Z',d,m)+
    path('M86 142L121 146L108 168ZM146 147L177 145L151 177Z',j)+oval(155,139,89,15,j,teal)+
    line('M121 91L138 125H170L188 90M153 100V126',light,3)+step(132,116,45,18,b)+
    oval(154,61,60,44,b,ink,3)+oval(154,61,42,44,j,light)+oval(154,61,19,44,m,ink)+
    line('M99 74Q155 100 209 74',ink,3)+put(233,73,cloud,.63)+put(79,105,cloud,.53),

  69:()=>stage+step(112,130,96,23,m)+step(102,118,116,16,b)+
    put(153,70,path('M-41 0C-84 -52 28 -60 54 -22C85 14 -2 31 -37 19C-83 3 -34 -48 19 -45', 'none',a,6),1.32,43)+
    dial(158,78,1.14)+put(215,48,gem,.68,-18)+star(84,64)+star(232,93,.75,snow),

  70:()=>stage+pair(path('M91 41L209 145H116Z','#ffdd9930'))+
    put(161,109,path('M-41 -44Q0 -28 41 -44V-2Q38 35 0 46Q-38 35 -41 -2Z',m,b,4)+
    path('M-29 -14Q-18 -26 -6 -8Q-21 -3 -29 -14M29 -14Q18 -26 6 -8Q21 -3 29 -14M-20 9Q0 19 20 9Q0 45 -20 9Z',ink),.96,12)+
    pair(path('M65 37H145Q120 93 92 109Q109 135 110 174H61Z','#9e3249',ink,3)+
      path('M75 39Q84 82 80 108Q86 74 105 41L120 39Q114 75 83 108L96 172H73Z','#e65e69')+
      put(85,110,hinge,1.35))+step(54,27,212,16,b)+star(160,36,.92,snow),

  71:()=>path('M61 71L127 46L187 69L255 46V149L187 173L127 149L61 173Z',m,ink,4)+
    path('M127 46L187 69V173L127 149Z',j)+line('M73 112L119 92M139 132L169 142M200 99L247 81M108 63V85M225 133V154',ink,3)+
    line('M89 135C133 80 158 169 209 108',red,6)+ring(88,133)+put(207,64,pin,1.19)+star(143,35),

  72:()=>box(129,26,62,43,16,d,light,6)+pair(box(75,109,30,56,8,b,ink))+
    box(90,47,140,132,24,j,ink,4)+box(86,47,148,63,23,d,m,3)+
    pair(box(109,56,16,67,4,b,ink)+put(117,102,hinge))+
    box(112,130,96,38,10,d,m)+line('M120 141H198M184 141V154',light,3)+star(160,77,1.2)+star(244,47,.7,snow),

  73:()=>pair(path('M81 44Q22 110 97 163L102 147L125 175L88 180L94 168Q16 114 81 44Z',b))+
    put(158,108,box(-8,-24,16,101,6,b,ink)+path('M-8 -20Q-29 -20 -24 -73L-16 -72L-14 -39H-6L-4 -75H4L6 -39H15L17 -73H25Q30 -23 8 -20Z',m,ink),1,41)+
    put(160,111,box(-8,-25,16,101,6,j,ink)+oval(0,-51,24,34,m,ink)+oval(0,-50,14,24,d),1,-42)+
    dial(160,108,.73)+star(160,38),

  74:()=>put(145,101,box(-70,-65,140,136,11,m,ink,4)+box(-58,-51,116,108,5,'#13263e')+
    line('M-49 23L-24 -14L-4 5L12 -23L53 28H-49',a,5)+circ(-23,-28,8,b)+repeat(5,i=>box(-51+23*i,-75,9,24,4,b,ink)),1,-10)+
    put(209,109,box(-13,-76,26,116,5,b,ink)+path('M-13 40L0 70L13 40Z',m,ink)+path('M0 70L-5 57H5Z',ink)+
      line('M-5 -58V36',light,5)+box(-15,-65,30,12,2,d),1.1,36)+star(247,38),

  75:()=>put(107,101,box(-45,-59,90,118,12,d,b,3)+path('M-30 21L0 -29L30 21Z',j,snow),1,-20)+
    put(209,99,box(-45,-59,90,118,12,m,ink,3)+circ(0,0,28,d,light),1,20)+
    box(114,45,92,132,11,j,snow,3)+box(125,54,70,112,6,d,b)+
    path('M148 143L153 116A15 15 0 1 1 167 116L172 143Z',b)+star(160,28,.84)+star(80,68,.67),

  76:()=>box(68,94,127,78,5,'#8f4a2d',b,4)+line('M71 116H192M73 139H192',ink,3)+
    path('M67 94Q67 61 104 61H159Q195 61 195 94Z',j,b,4)+chestLock()+
    put(202,100,box(-7,-26,14,108,5,b,ink)+box(-50,-48,100,44,7,d,b,3)+
      repeat(2,i=>box(-42+68*i,-54,16,56,3,b,ink)),1,36)+put(237,158,coin,1.27)+star(109,39),

  77:()=>pair(path('M51 125H104L83 178L56 159Z',d,m)+step(47,116,62,15,j)+
    box(81,51,16,74,3,b,ink)+line('M48 101L89 52Q118 98 149 91',light,4)+
    repeat(4,i=>line('M'+(95+i*16)+' '+(68+i*8)+'V117',m,3))+step(87,111,61,14,b))+
    put(160,83,step(-21,-7,42,16,j),1,14)+path('M160 60L144 43H176Z',a)+
    repeat(2,i=>put(102,149+i*15,line('M0 0q14 13 28 0t28 0t28 0t28 0',a,4))),

  78:()=>pair(path('M118 65Q83 58 90 21Q115 43 137 41Z',b,ink))+
    path('M88 151V99C88 16 222 15 222 99V151L197 166L173 151L143 169L118 151L95 167Z',j,m,3)+
    oval(153,91,55,32,d)+eye(131,87)+eye(176,87)+line('M146 105Q152 97 158 105',light,3)+
    pair(oval(113,117,14,19,m,ink))+box(177,126,85,51,8,d,b,3)+step(190,117,29,11,m)+ring(220,151)+star(248,110,1.2,snow),

  79:()=>pair(path('M160 88Q118 60 57 75V159Q115 145 160 174Z',j,b,3)+
    path('M160 86Q125 58 70 62V146Q120 133 160 169Z',m,ink)+
    repeat(4,i=>put(83,85+i*15,line('M0 0Q31 -2 61 10','#396181',3))))+
    line('M160 86V165',b,5)+put(157,55,moon,.92)+star(185,42)+star(104,39,.75,snow)+
    path('M166 167L234 32L259 17L255 60L232 73L241 74L207 110L192 111Z',b,ink)+line('M166 167L244 43',light,3),

  80:()=>pair(path('M51 165L80 81L114 88L97 166Z',j,ink,4)+step(48,158,61,17,b)+
    line('M79 152L96 87L131 65',m,12)+path('M111 60L138 48L150 59L129 61L126 79L144 87L129 94L108 79Z',b,ink)+joint(95,87))+
    put(160,112,gem,1.29)+oval(160,164,40,12,d,a)+star(160,33),

  81:()=>oval(160,151,90,21,d,b)+box(69,116,182,39,14,d,b,4)+
    oval(160,117,92,30,m,ink,3)+oval(160,112,76,25,d,ink)+box(93,72,134,47,10,'#972f47')+
    oval(160,112,67,20,'#972f47')+oval(160,75,67,25,red,light,3)+oval(160,75,50,16,'none','#ffae8d')+
    path('M166 58L143 78H157L152 92L177 72H163Z',snow)+pair(line('M92 48L79 29M70 72L48 65',light,5))+line('M160 34V16',a,5),

  82:()=>step(76,157,170,19,m)+put(156,143,step(-62,-17,124,31,b),1,-4)+
    put(147,110,box(-22,-23,43,43,8,j,ink)+star(0,0),1,11)+
    put(160,82,step(-63,-12,126,24,m),1,9)+path('M136 64L176 23L208 74Z',j,snow)+
    ball(119,48,18,b)+line('M55 85H85Q101 85 94 70M49 97H97M216 43H263',a,4)+star(226,114),

  83:()=>ball(100,63,28,j)+put(212,57,gem,1.08)+
    put(219,141,box(-29,-29,58,58,9,b,ink)+line('M-21 16V-20H16',light,3),1,14)+
    path('M69 162L98 109L130 162Z',teal,snow)+circ(155,100,53,d,ink,6)+circ(155,100,48,'none',red,9)+
    path('M127 87L155 70L183 87V116L155 130L127 114Z',m)+line('M122 67L188 133',red,10)+star(89,106,.6),

  84:()=>line('M61 130L127 49L193 155L244 65',ink,10)+line('M61 130L127 49L193 155L244 65',a,5)+
    step(83,30,86,17,m)+step(152,157,79,16,b)+ball(72,121,19,j)+star(127,51)+star(193,151)+
    repeat(4,i=>circ(235,66,36-i*9,[m,red,snow,red][i],ink,1))+line('M83 149L66 170M101 147L92 159',light,4),

  85:()=>box(126,33,68,43,12,d,b,7)+box(66,58,188,116,16,b,ink,4)+box(76,68,168,96,10,d,ink)+
    path('M84 76H119V124H157V156H84Z',j,snow)+path('M127 76H196V111H166V116H127Z',m,light)+
    path('M174 119H204V76H236V156H174Z','#d15c50',light)+
    put(159,54,gem,.85,13)+pair(put(78,119,hinge,1,90))+star(224,36),

  86:()=>pair(repeat(5,i=>step(52+i%2*11,56+i*21,62,20,i%2?d:j)))+
    path('M102 166V52L160 22L218 52V166Z',b,light)+path('M116 166V61L160 38L204 61V166Z',j,ink)+
    path('M117 61L178 85V180L117 164Z',d,m,3)+path('M129 80L165 93V155L129 146Z',j,b)+ball(163,124,7,b)+
    path('M178 164H204L254 181H178Z','#afdffd8a')+star(191,74)+star(78,38,.63,snow),

  87:()=>put(112,77,path('M-37 -38H46L36 -18L27 40H-31Z',d,m,4)+path('M-28 0L36 -20L24 36H-27Z',j,a)+
    path('M-35 -24C-69 -26 -64 10 -32 11','none',b,8)+line('M-19 -25V21',snow,3),1,33)+
    line('M168 75Q201 76 207 124',a,11)+line('M168 72Q201 74 208 118',snow,3)+
    path('M165 106H245L235 171H174Z',d,m,4)+path('M174 134Q192 124 208 134T237 134L232 167H179Z',j,a)+
    line('M181 120H197M181 139H198M184 154H200',snow,3)+ball(143,149,7,j)+star(208,49),

  88:()=>repeat(5,i=>put(89+i*36,160,box(-17,-106,35,109,6,i%2?j:m,ink,3)+
    line('M-12 -51H12',ink,2)+repeat(i+1,k=>circ([-7,7,-7,7,0][k],[-94,-66,-66,-94,-80][k],4,ink))+
    circ(0,-24,8,b,ink),1,67-16*i))+ball(72,88,17,b)+star(232,42)+line('M60 53L91 42L81 57',a,4),

  89:()=>oval(160,147,106,31,d,a)+oval(160,145,88,20,'none',snow)+
    path('M79 115L129 161L182 169L236 115Z',j,ink)+path('M129 161L140 124L182 169Z',d)+
    path('M79 115L129 91H193L236 115L190 134L148 125L119 134Z',b,light)+
    path('M128 120Q162 73 137 52L145 49Q168 75 149 120Z',b,ink)+
    repeat(5,i=>put(144,55,leaf,1.21,-130+i*58))+put(207,85,gem,.67)+
    path('M235 132L265 124L248 149Z',m)+star(222,49),

  90:()=>repeat(3,y=>repeat(3,x=>put(160+(x-y)*51,47+(x+y)*27,
    path('M-49 0V11L0 35L49 11V0Z',d,ink)+path('M-49 0L0 -25L49 0L0 25Z',[m,j,b][(x+2*y)%3],ink)+
    tr('scale(1 .6) rotate('+(45+x*90+y*180)+')',path('M-17 -6H1V-16L20 0L1 16V6H-17Z',ink)))))+
    put(159,57,pin,1.08)+star(84,50)+star(238,53,.65,snow),
}

export default function art(id) {
  return '<g stroke-linejoin="round" stroke-linecap="round">'+sketches[id]()+'</g>'
}
