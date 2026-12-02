// Original fictional microcase. All solution facts are also rendered as readable clues.
export const VOICE_IDS = Object.freeze(['guard', 'maintenance', 'visitor']);
export const REASON_IDS = Object.freeze(['manual-station', 'blackout', 'door-sound', 'any-key']);
const STATE_KEYS = Object.freeze(['schemaVersion', 'activeVoice', 'readVoices', 'suspect', 'reason']);

export const CASE_FACTS = Object.freeze({
  stopTime: '23:42:16',
  command: 'HOLD',
  source: 'R1',
  pressSeconds: 3,
  supplyVolts: 230,
  stationOwners: Object.freeze({R1: 'guard', M2: 'maintenance', C: 'visitor'}),
  guardKey: 'K-R1',
  guardCustody: Object.freeze(['23:40:00', '23:46:00']),
});

export function initialState() {
  return {schemaVersion: 1, activeVoice: 'guard', readVoices: ['guard'], suspect: null, reason: null};
}

export function validateState(state) {
  if (!state || typeof state !== 'object' || Array.isArray(state)) return false;
  const prototype = Object.getPrototypeOf(state);
  if (prototype !== Object.prototype && prototype !== null) return false;
  const keys = Object.keys(state);
  if (keys.length !== STATE_KEYS.length || keys.some(key => !STATE_KEYS.includes(key))) return false;
  if (state.schemaVersion !== 1 || !VOICE_IDS.includes(state.activeVoice)) return false;
  if (!Array.isArray(state.readVoices) || state.readVoices.length < 1 || state.readVoices.length > VOICE_IDS.length) return false;
  // Array.from visits sparse slots too; sparse saves are malformed rather than silently accepted.
  if (Array.from(state.readVoices).some(id => !VOICE_IDS.includes(id))) return false;
  if (new Set(state.readVoices).size !== state.readVoices.length || !state.readVoices.includes(state.activeVoice)) return false;
  if (state.suspect !== null && !VOICE_IDS.includes(state.suspect)) return false;
  if (state.reason !== null && !REASON_IDS.includes(state.reason)) return false;
  return true;
}

function requireState(state) {
  if (!validateState(state)) throw new TypeError('Invalid Floor 13 state');
}

function copy(state) {
  return {...state, readVoices: [...state.readVoices]};
}

export function selectVoice(state, id) {
  requireState(state);
  if (!VOICE_IDS.includes(id)) throw new RangeError('Unknown intercom line');
  const next = copy(state);
  next.activeVoice = id;
  if (!next.readVoices.includes(id)) next.readVoices.push(id);
  return next;
}

export function selectSuspect(state, id) {
  requireState(state);
  if (id !== null && !VOICE_IDS.includes(id)) throw new RangeError('Unknown suspect');
  return {...copy(state), suspect: id};
}

export function selectReason(state, id) {
  requireState(state);
  if (id !== null && !REASON_IDS.includes(id)) throw new RangeError('Unknown reason');
  return {...copy(state), reason: id};
}

export function canSubmit(state) {
  return validateState(state) && state.suspect !== null && state.reason !== null;
}

const SOLUTION = Object.freeze([
  'الحارس أوقف المصعد عمدًا. عند 23:42:16 قُبل أمر HOLD من R1، وهو لا يُرسل إلا بتدوير مفتاح K-R1 والضغط المتواصل ثلاث ثوانٍ. سجل العهدة يثبت أن الحارس وحده احتفظ بالمفتاح بين 23:40 و23:46، واللوحة تعرّف R1 بأنها محطة الاستقبال لا السطح. هذا هو الدليل المؤيّد المستقل عن إفادته. بقيت التغذية 230 فولت ولم يُسجّل عطل، فلا انقطاع عام. مفتاح الصيانة يخص M2، وباب الخزانة الذي سمعه الزائر لا يصدر أمرًا. وصول التنبيه بعد الإيقاف لا ينفي أن الحارس أرسل الأمر قبله. لا تكشف الأدلة دافعه، فلا نختلق دافعًا.',
  'The guard deliberately stopped the lift. At 23:42:16 the log accepted HOLD from R1, which requires turning key K-R1 and holding the button for three continuous seconds. The custody register establishes that only the guard held that key from 23:40 to 23:46, and the panel identifies R1 as reception, not the roof. This independently corroborates the accusation. Supply remained at 230 V with no fault recorded, ruling out a building-wide outage. Maintenance holds the M2 key; the locker door the visitor heard cannot issue a command. Receiving an alert after the stop does not rule out sending the earlier command. The evidence does not establish a motive, so none is invented.',
]);

export function evaluate(state) {
  requireState(state);
  if (!canSubmit(state)) {
    return {
      complete: false,
      correct: false,
      explanation: ['اختر شخصًا وواقعة مؤيّدة قبل إصدار الاستنتاج.', 'Choose a suspect and a corroborating fact before submitting.'],
    };
  }
  const correct = state.suspect === CASE_FACTS.stationOwners[CASE_FACTS.source] && state.reason === 'manual-station';
  const prefix = correct
    ? ['استنتاج صحيح. ', 'Correct conclusion. ']
    : ['الاستنتاج غير مثبت بهذه الإجابة. ', 'This answer does not establish the conclusion. '];
  return {complete: true, correct, explanation: SOLUTION.map((text, index) => prefix[index] + text)};
}
