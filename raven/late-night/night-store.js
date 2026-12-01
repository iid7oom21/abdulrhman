// One record per key keeps independent saves in different tabs from overwriting each other.
const PREFIX = 'raven.late-night.v1.';
const transientEvents = new Map();
const observedDrafts = new Map();
export const maxThumbnailBytes = 160 * 1024;
export const maxThumbnailChars = 'data:image/webp;base64,'.length + 4 * Math.ceil(maxThumbnailBytes / 3);
function thumbnailBytes(value) {
  if (typeof value !== 'string') return null;
  const match = /^data:image\/(?:png|jpeg|webp);base64,([A-Za-z0-9+/]+)(={0,2})$/.exec(value);
  if (!match || match[0].length !== value.length) return null;
  const length = match[1].length, padding = match[2].length;
  if (length % 4 === 1 || (padding && (length + padding) % 4 !== 0)) return null;
  return Math.floor(length * 3 / 4);
}
export function isThumbnail(value) {
  if (typeof value !== 'string' || value.length > maxThumbnailChars) return false;
  const bytes = thumbnailBytes(value);
  return bytes !== null && bytes <= maxThumbnailBytes;
}
const safeID = value => typeof value === 'string' && /^[a-z0-9-]{1,90}$/i.test(value);
export const nowId = () => globalThis.crypto?.randomUUID?.() || Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);

function issue(reason, value) {
  window.dispatchEvent(new CustomEvent('night:storage', {detail: {reason, value}}));
}
function read(key, check, onDamaged) {
  let raw;
  try {
    raw = localStorage.getItem(PREFIX + key);
    if (key.startsWith('draft.')) observedDrafts.set(key,raw);
    if (raw === null) return null;
    const record = JSON.parse(raw);
    if ((Number.isInteger(record?.version) && record.version > 1) ||
        (check && Number.isInteger(record?.value?.schemaVersion) && record.value.schemaVersion > 1 && !check(record.value))) {
      issue('read');
      return null;
    }
    if (record?.version !== 1 || !Object.hasOwn(record,'value') || (check && !check(record.value))) throw new Error('format');
    return record.value;
  } catch {
    if (typeof raw === 'string' && onDamaged) onDamaged(raw);
    else issue('read');
    return null;
  }
}
function write(key, value) {
  try {
    const json = JSON.stringify(value);
    if (json === undefined) throw new Error('format');
    const raw = '{"version":1,"value":' + json + '}';
    localStorage.setItem(PREFIX + key, raw);
    if (localStorage.getItem(PREFIX + key) !== raw) throw new Error('unconfirmed');
    return raw;
  } catch (error) {
    issue(error?.name === 'QuotaExceededError' ? 'quota' : 'write', value);
    return false;
  }
}
function list(name, damaged) {
  try {
    const prefix = PREFIX + name + '.';
    const keys = Object.keys(localStorage).filter(key => key.startsWith(prefix));
    const rows=[];
    for (const key of keys) {
      const id = key.slice(prefix.length);
      if (!safeID(id)) continue;
      const row = read(key.slice(PREFIX.length), item =>
        item && item.id === id && safeID(item.activity) && typeof item.at === 'string' &&
        (name !== 'piece' || (typeof item.title === 'string' && typeof item.type === 'string' && item.data && typeof item.data === 'object')),
        damaged && (raw => damaged.push({id, raw})));
      if (!row) continue;
      // Early versions kept larger originals. Leave those usable, even when a new save would omit that preview.
      if (name === 'piece' && row.thumbnail !== undefined && !isThumbnail(row.thumbnail) &&
          !(row.schemaVersion === undefined && thumbnailBytes(row.thumbnail) !== null)) delete row.thumbnail;
      rows.push(row);
    }
    return rows.sort((a,b)=>b.at.localeCompare(a.at));
  } catch {
    issue('read');
    return [];
  }
}
export function pieces() {return list('piece');}
export function readPortfolio() {
  const damaged = [];
  return {items:list('piece', damaged), damaged};
}
export function writePiece(activity, piece) {
  if (!safeID(activity) || !piece || !piece.title || !piece.type || !piece.data || typeof piece.data !== 'object') return null;
  const record = {schemaVersion:1, id:nowId(), activity, at:new Date().toISOString(), title:String(piece.title).slice(0,160),
    type:String(piece.type).slice(0,90), data:piece.data};
  if (isThumbnail(piece.thumbnail)) record.thumbnail=piece.thumbnail;
  return write('piece.'+record.id,record) ? record : null;
}
export function deletePiece(id, expectedRaw) {
  if (!safeID(id)) return false;
  try {
    const key = PREFIX+'piece.'+id;
    if (expectedRaw !== undefined && localStorage.getItem(key) !== expectedRaw) return false;
    localStorage.removeItem(key);
    if (localStorage.getItem(key) !== null) throw new Error('unconfirmed');
    return true;
  } catch {issue('write'); return false;}
}
export function events() {
  const rows = new Map(transientEvents);
  for (const item of list('event')) rows.set(item.id,item);
  return [...rows.values()].filter(e=>typeof e.ar==='string' && typeof e.en==='string').sort((a,b)=>b.at.localeCompare(a.at));
}
export function recordEvent(activity, event) {
  if (!safeID(activity) || !event || typeof event.ar !== 'string' || typeof event.en !== 'string') return null;
  const row={id:nowId(), activity, at:new Date().toISOString(), ar:event.ar, en:event.en, data:event.data || {}};
  if (!write('event.'+row.id,row)) transientEvents.set(row.id,row);
  return row;
}
export const loadDraft = id => safeID(id) ? read('draft.'+id) : null;
export function saveDraft(id,value,{replace=false}={}) {
  if (!safeID(id)) return false;
  const key='draft.'+id;
  try {
    const before=localStorage.getItem(PREFIX+key);
    if (observedDrafts.has(key) && observedDrafts.get(key)!==before) {
      issue('conflict',value);
      return false;
    }
    if (before!==null && !replace) {
      const record=JSON.parse(before);
      if (record?.version!==1 || !Object.hasOwn(record,'value')) throw new Error('format');
    }
    const raw = write(key,value);
    if (!raw) return false;
    observedDrafts.set(key,raw);
    return true;
  } catch {
    issue('read',value);
    return false;
  }
}
export function download(name, content, type='application/json') {
  const blob = content instanceof Blob ? content : new Blob([typeof content === 'string' ? content : JSON.stringify(content,null,2)],{type});
  const url=URL.createObjectURL(blob), a=document.createElement('a');
  a.href=url; a.download=name; document.body.append(a); a.click(); a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),30000);
}
