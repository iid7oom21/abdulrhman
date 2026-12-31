// Shared rules for the short stories. Other RAVEN saves, including old demo
// counters, are never treated as proof of a win. No changes on page load.
export const progressPrefix = 'raven_progress_tale-';
export const fresh = () => ({
  v:1, chapter:1, seen:0, picks:[], ruledOut:[], hintsUsed:0, solved:false,
  elapsed:0, lastPlayed:0, nights:[]
});
export const points = s => s.solved ? 50 + (s.hintsUsed ? 5 : 10) : 0;
export const pickCount = b => b.kind === 'pair' ? 2 : 3;
const index = n => Number.isInteger(n) && n >= 0 && n <= 2;
const listOfIndices = a => Array.isArray(a) && a.length <= 3 &&
  a.every(index) && new Set(a).size === a.length;
const count = n => Number.isSafeInteger(n) && n >= 0;

export function localNight(now) {
  if (now.getHours() >= 6 && now.getHours() < 18) return '';
  const day = new Date(now);
  if (day.getHours() < 6) day.setDate(day.getDate()-1);
  const two = n => String(n).padStart(2,'0');
  return [day.getFullYear(),two(day.getMonth()+1),two(day.getDate())].join('-');
}

export function summarize(states) {
  const solved = states.filter(s => s.solved);
  return {
    points:solved.reduce((total,s) => total + points(s), 0),
    solved:solved.length,
    read:states.filter(s => s.chapter === 4 && !s.solved).length,
    solo:solved.filter(s => !s.hintsUsed).length,
    nights:new Set(states.flatMap(s => s.nights)).size,
    hints:states.reduce((total,s) => total+s.hintsUsed,0)
  };
}

// The evidence files contain the complete public story. Rules are tied to
// semantic choices, never the randomized positions of the on-screen buttons.
function review(b, picks) {
  if (b.kind === 'pair') return picks.map(i => b.evidence[i].revisit).find(Boolean);
  const wrong = picks.findIndex((n,i) => n !== i);
  if (wrong === -1) return '';
  if (b.kind === 'match')
    return 'ارجع إلى «'+b.evidence[wrong].label+'». جرّب تربطه بمعنى أقرب للملاحظة.';
  return wrong === 0 ? 'راجع أول خطوة. وش اللي لازم يصير قبلها؟'
    : 'البداية في مكانها. قارن بين السبب والأثر في الخطوتين الباقية.';
}

export function play(board, s, {type,i}) {
  const result = (patch, feedback='') => ({state: patch ? {...s,...patch} : s, feedback});
  if (s.chapter === 4) return result();
  if (type === 'hint' && s.hintsUsed < 3) return result({hintsUsed:s.hintsUsed+1});
  if (type === 'reveal') return result({chapter:4, solved:false, picks:[]});
  if (s.chapter === 1) {
    if (type === 'open' && index(i) && !(s.seen & (1<<i))) return result({seen:s.seen | (1<<i)});
    if (type === 'connect' && s.seen === 7) return result({chapter:2});
  }
  if (s.chapter === 2) {
    const needed = pickCount(board);
    if (type === 'clear' && s.picks.length) return result({picks:[]});
    if (type === 'pick' && index(i)) {
      if (s.picks.includes(i)) return result({picks:s.picks.filter(n=>n!==i)});
      if (s.picks.length < needed) return result({picks:[...s.picks,i]});
      return result(null, 'اضغط على اختيارك السابق لإلغائه قبل تختار بداله.');
    }
    if (type === 'check' && s.picks.length === needed) {
      const feedback = review(board,s.picks);
      return feedback ? result(null,feedback) : result({chapter:3});
    }
  }
  if (s.chapter === 3 && type === 'judge' && index(i)) {
    const path = board.paths[i];
    if (path.retry) {
      const patch = s.ruledOut.includes(i) ? null : {ruledOut:[...s.ruledOut,i]};
      return result(patch,path.retry);
    }
    if (path.ending) return result({chapter:4,solved:true});
  }
  return result();
}

function valid(board,s) {
  if (!s || s.v !== 1 || ![1,2,3,4].includes(s.chapter) ||
      !count(s.seen) || s.seen > 7 || !count(s.hintsUsed) || s.hintsUsed > 3 ||
      !count(s.lastPlayed) || !count(s.elapsed) || typeof s.solved !== 'boolean' ||
      !listOfIndices(s.picks) || !listOfIndices(s.ruledOut) || s.picks.length > pickCount(board) ||
      !Array.isArray(s.nights) || s.nights.length > 3 ||
      !s.nights.every(n=>typeof n === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(n))) return false;
  if (s.solved && s.chapter !== 4) return false;
  if (s.ruledOut.some(i=>!board.paths[i].retry) || (s.chapter < 3 && s.ruledOut.length)) return false;
  if (s.chapter === 1 || (s.chapter === 4 && !s.solved)) return !s.picks.length;
  if (s.seen !== 7) return false;
  return s.chapter === 2 || (s.picks.length === pickCount(board) && !review(board,s.picks));
}

export function createJournal(tales, boards, storage) {
  const records = new Map();
  const temporary = new Set();
  const ids = tales.map(t=>t.id);
  const total = () => summarize([...records.values()]);
  const read = id => {
    if (!storage || temporary.has(id)) return records.get(id) ?? fresh();
    try {
      const raw = storage.getItem(progressPrefix+id);
      if (raw === null) return fresh();
      const s = JSON.parse(raw);
      if (valid(boards[id],s)) return s;
    } catch { /* Blocked, malformed or from another edition. Leave it intact. */ }
    temporary.add(id);
    return records.get(id) ?? fresh();
  };
  function reload() {
    for (const id of ids) records.set(id,read(id));
  }
  reload();
  function save(id,s) {
    records.set(id,s);
    if (!storage || temporary.has(id)) return;
    try { storage.setItem(progressPrefix+id,JSON.stringify(s)); }
    catch { temporary.add(id); }
  }
  // The template's global score is a compatibility mirror only on new installs.
  // Preserve a pre-existing total, even if a different RAVEN game later changes it.
  function mirror() {
    if (!storage || temporary.size) return;
    try {
      const previous = storage.getItem('raven_points');
      const owned = storage.getItem('raven.tales.lastTotal.v1');
      if (previous !== null && previous !== owned) return;
      const value = String(total().points);
      storage.setItem('raven.tales.lastTotal.v1',value);
      storage.setItem('raven_points',value);
    } catch { /* The individual saves, not this derived total, are authoritative. */ }
  }
  function apply(id, action, elapsed=0, now=new Date()) {
    if (!records.has(id)) throw new RangeError('Unknown story');
    // Read again before a move, including on browsers without storage events.
    const current = read(id);
    records.set(id,current);
    if (action.from !== undefined && action.from !== current.chapter) return {state:current};
    const result = play(boards[id],current,action);
    if (result.state === current) return result;
    const next = result.state;
    const night = localNight(now);
    if (night && action.type!=='reveal' && next.nights.length < 3 && !next.nights.includes(night)) next.nights=[...next.nights,night];
    next.lastPlayed = now.getTime();
    next.elapsed += Math.max(0,Math.round(elapsed));
    save(id,next);
    if (next.solved) mirror();
    return {...result, changed:true};
  }
  function pause(id, elapsed) {
    if (!records.has(id) || !(elapsed>0)) return;
    const current=read(id);
    if (current.chapter !== 4 && current.lastPlayed) save(id,{...current, elapsed:current.elapsed+Math.round(elapsed)});
  }
  return {
    apply, pause, reload, get:id=>records.get(id), stats:total,
    temporary:id=>!storage || temporary.has(id),
    warning:()=>!storage ? 'unavailable' : temporary.size ? 'temporary' : ''
  };
}
