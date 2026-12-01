// Compass steps are sampled inputs. Playback never invents a point between two moves.
export const width = 12, height = 8, reserve = 24;
export const origin = {x:1, y:6};
export const lights = [{x:3,y:4}, {x:6,y:4}, {x:8,y:2}, {x:10,y:4}];
export const directions = {
  NW:[-1,-1], N:[0,-1], NE:[1,-1], W:[-1,0], E:[1,0], SW:[-1,1], S:[0,1], SE:[1,1]
};
export const intervals = {slow:1150, normal:720, quick:425};
export function newStarPath() {
  return {version:1,name:'',pace:'slow',moves:[]};
}
export function course(moves) {
  let x=origin.x, y=origin.y, fuel=reserve, last='', status='open';
  const trail=[{x,y}], touched=[], frames=[{x,y,fuel,hits:0,status,spent:0}];
  for(const heading of moves) {
    if(status!=='open'||!Object.hasOwn(directions,heading))return null;
    const [dx,dy]=directions[heading];
    const spent=Math.abs(dx)+Math.abs(dy)+(last&&last!==heading?1:0);
    const tx=x+dx,ty=y+dy;
    if(spent>fuel) {status='empty';fuel=0;}
    else if(tx<0||tx>=width||ty<0||ty>=height) {status='edge';fuel-=spent;}
    else {
      x=tx;y=ty;fuel-=spent;trail.push({x,y});
      const star=lights.findIndex(p=>p.x===x&&p.y===y);
      if(star!==-1&&!touched.includes(star))touched.push(star);
      if(touched.length===lights.length)status='complete';
      else if(!fuel)status='empty';
    }
    const prior=frames.at(-1);
    frames.push({x,y,fuel,hits:touched.length,status,spent:prior.fuel-fuel});
    last=heading;
  }
  return {trail,touched,frames,current:frames.at(-1)};
}
export function validStarPath(value) {
  if(!value||typeof value!=='object'||Array.isArray(value)||
    Object.keys(value).length!==4||!['version','name','pace','moves'].every(k=>Object.hasOwn(value,k)))return false;
  const {version,name,pace,moves}=value;
  if(version!==1||typeof name!=='string'||name.length>60||typeof pace!=='string'||
    !Object.hasOwn(intervals,pace)||!Array.isArray(moves)||moves.length>reserve||
    Object.keys(moves).length!==moves.length||
    !moves.every(d=>typeof d==='string'&&Object.hasOwn(directions,d)))return false;
  return course(moves)!==null;
}
