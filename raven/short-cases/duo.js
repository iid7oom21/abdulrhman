// Public co-op puzzle. No presence, accounts or synced results. Both tabs
// can derive their own view from the same story id, even after midnight.
const layouts = [[1,2,0],[2,0,1],[0,2,1],[1,0,2],[2,1,0],[0,1,2]];
const slot = i => Number.isInteger(i) && i >= 0 && i < 3;
const freshRole = () => ({v:1,phase:'match',pairs:[null,null,null],ruledOut:[]});

export function deals(id) {
  if (!/^\d{2}$/.test(id)) throw new TypeError('Story id required');
  const n=Number(id);
  const a=layouts[(n*5+Math.floor(n/6))%6].slice();
  // Vary the correspondence across stories without encoding answers in links.
  const b=layouts[(n*3+Math.floor(n/5))%5].map(i=>a[i]);
  return {a,b};
}

export function openRole(id,board,side,storage) {
  if (side!=='a' && side!=='b') throw new TypeError('Unknown role');
  const key='raven.duo.v1.'+id+'.'+side;
  const other=side==='a'?'b':'a';
  const layout=deals(id);
  const own=layout[side];
  const correct=pairs=>pairs.every((p,i)=>own[i]===layout[other][p]);
  function valid(s) {
    if (s?.v!==1 || !['match','judge','won'].includes(s.phase) ||
        !Array.isArray(s.pairs) || s.pairs.length!==3 || !Array.isArray(s.ruledOut)) return false;
    const choices=s.pairs.filter(n=>n!==null);
    return choices.every(slot) && new Set(choices).size===choices.length &&
      s.ruledOut.every(i=>slot(i) && board.paths[i].retry) &&
      new Set(s.ruledOut).size===s.ruledOut.length &&
      (s.phase==='match' ? !s.ruledOut.length : correct(s.pairs));
  }
  let state=freshRole(), temporary=!storage;
  if (storage) {
    try {
      const raw=storage.getItem(key);
      if (raw!==null) {
        const stored=JSON.parse(raw);
        if (valid(stored)) state=stored;
        else temporary=true;
      }
    } catch { temporary=true; }
  }
  const commit=patch=>{
    state={...state,...patch};
    if (!temporary) {
      try { storage.setItem(key,JSON.stringify(state)); }
      catch { temporary=true; }
    }
  };
  function move(type,i,j) {
    if (state.phase==='match') {
      if (type==='link' && slot(i) && slot(j)) {
        const pairs=state.pairs.slice();
        const previous=pairs.indexOf(j);
        if (previous!==-1) pairs[previous]=null;
        pairs[i]=previous===i ? null : j;
        commit({pairs});
        if (previous!==-1 && previous!==i) return 'نقلنا الربط من السطر '+('١٢٣'[previous])+' إلى السطر '+('١٢٣'[i])+'.';
      } else if (type==='clear') commit({pairs:freshRole().pairs});
      else if (type==='check' && !state.pairs.includes(null)) {
        if (correct(state.pairs)) commit({phase:'judge'});
        else return 'فيه ربط ما يتّفق مع الملاحظات. خلّوا واحد يقرأ السؤال والثاني يقرأ الردّ كامل، وبعدين بدّلوا الربط.';
      }
    } else if (state.phase==='judge' && type==='judge' && slot(i)) {
      const path=board.paths[i];
      if (path.retry) {
        if (!state.ruledOut.includes(i)) commit({ruledOut:[...state.ruledOut,i]});
        return path.retry;
      }
      if (path.ending) commit({phase:'won'});
    } else if (state.phase==='won' && type==='restart') commit(freshRole());
    return '';
  }
  return {side,other,own,move,get state(){return state},get temporary(){return temporary}};
}
