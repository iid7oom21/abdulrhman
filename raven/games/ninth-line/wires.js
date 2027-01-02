// North is up on the diagram. One cell is the width of a maintenance duct.
// S starts facing east, F supplies power, P connects the call, O holds a
// recording. The Repeater enters separately at R. Every layout has a loop.
export const routes={
  lift:[
    '###########',
    '#S...F#..O#',
    '#.###.#.#.#',
    '#...#...#.#',
    '###.###.#.#',
    '#...#...#P#',
    '#.#.#.###.#',
    '#R........#',
    '###########'
  ],
  clay:[
    '#############',
    '#S....#....F#',
    '#.###...###.#',
    '#...#.#.#...#',
    '###.#O#.#.#.#',
    '#F..###...#.#',
    '#.#.....#.#P#',
    '#...###R#...#',
    '#############'
  ],
  bus:[
    '#############',
    '#S...#.....P#',
    '#.##.#.###.##',
    '#.F#...#...F#',
    '#..#.#.#.##.#',
    '##.#.#.#....#',
    '#O...#.###.##',
    '#.##.#...#..#',
    '#....#R.....#',
    '#############'
  ],
  archive:[
    '###############',
    '#S....#...#..O#',
    '#.###.#.#.#.#.#',
    '#...#F..#...#.#',
    '###.###.#.###.#',
    '#...#...#...#P#',
    '#.#.#.#####.#.#',
    '#.#...#...#...#',
    '#.###.#.#.###.#',
    '#F....R.#....F#',
    '###############'
  ],
  heart:[
    '#################',
    '#S....#....F#...#',
    '###.#.#.###.#.#F#',
    '#...#...#...#.#.#',
    '#.###.#.#.###.#.#',
    '#...#.#.P.....#.#',
    '###.#.###.###.#.#',
    '#...#..O#.#...#.#',
    '#.#.###.#.#.###.#',
    '#F#.....#...#...#',
    '#.###.#.###.#.#.#',
    '#.....#..R....#.#',
    '#################'
  ]
}

export const center=slot=>({x:slot.x+.5,y:slot.y+.5})
export const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
export function network(id) {
  const map=routes[id], cols=map[0].length, rows=map.length
  const floor=map.flatMap((line,y)=>[...line].map((type,x)=>({x,y,type,key:y*cols+x})))
  const tunnels=floor.filter(c=>c.type!=='#')
  const cell=(x,y)=>floor[Math.floor(y)*cols+Math.floor(x)]
  const at=pos=>cell(pos.x,pos.y)
  const marker=type=>tunnels.find(c=>c.type===type)
  const switches=tunnels.filter(c=>c.type==='F')
  const phone=marker('P'), spool=marker('O'), spawn=marker('S'), haunt=marker('R')
  const targets=[...switches,phone,spool]
  const neighbours=floor.map(c=>[1,cols,-1,-cols].map(d=>floor[c.key+d]).filter(s=>s&&s.type!=='#'))
  // A shortest route always leads through cell centres. Both chasing and
  // assisted walking must obey the same walls as direct control.
  function path(from,to) {
    if(!from||!to||from.type==='#'||to.type==='#')return null
    const queue=[from], prev=new Int16Array(floor.length).fill(-1)
    prev[from.key]=from.key
    for(let i=0;i<queue.length;i++){
      const current=queue[i]
      if(current===to){
        const trail=[]
        for(let n=to;n!==from;n=floor[prev[n.key]])trail.push(n)
        return trail.reverse()
      }
      for(const n of neighbours[current.key]){
        if(prev[n.key]!==-1)continue
        prev[n.key]=current.key
        queue.push(n)
      }
    }
    return null
  }
  function reachable(pos,slot,radius=1.18) {
    if(!slot||distance(pos,center(slot))>radius)return false
    const c=at(pos)
    return slot===c||neighbours[c.key].includes(slot)
  }
  function move(pos,dx,dy) {
    const open=(x,y)=>cell(x,y)?.type!=='#'
    const canFit=(x,y)=>open(x-.18,y-.18)&&open(x-.18,y+.18)&&open(x+.18,y-.18)&&open(x+.18,y+.18)
    if(canFit(pos.x+dx,pos.y))pos.x+=dx
    if(canFit(pos.x,pos.y+dy))pos.y+=dy
  }
  return {floor,tunnels,cell,at,rows,cols,switches,phone,spool,spawn,haunt,targets,path,reachable,move}
}
