// Task 33: Transform a saved Task 29 constellation path into one of three declared local harbour figures.
import {course, directions, lights, newStarPath, validStarPath, width, height} from './rules.js';

export const templates = Object.freeze([
  Object.freeze({
    id: 'keeper',
    name: ['حارس المنارة الصامت', 'The Harbour Lantern-Keeper'],
    role: ['حارس الرصيف في معطف المطر', 'Pier watchman in a long oilskin coat'],
    templateNote: [
      'قالب هندسي محلي معلن: معطف ساحلي مستقيم وعصا فانوس نحاسية (من مدينة السينما والمرفأ).',
      'Declared local geometric template: upright coastal oilskin coat and brass lantern pole (harbour cinema world).'
    ],
    palette: {
      skyTop: '#10182b',
      skyMid: '#24374a',
      skyLow: '#56646e',
      coat: '#1a2736',
      coatShade: '#111b28',
      rim: '#e9c88c',
      accent: '#f4d9a0',
      thread: '#f8cc8d88'
    },
    pivot: {x: 480, y: 455},
    anchors: {
      crest: {x: 480, y: 122},
      shoulder: {x: 422, y: 196},
      lantern: {x: 598, y: 184},
      hem: {x: 480, y: 438}
    },
    silhouette: [
      [480, 108], [504, 126], [512, 162], [546, 184], [556, 260],
      [576, 446], [516, 458], [444, 458], [386, 446], [408, 258],
      [414, 184], [448, 162], [456, 126]
    ],
    prop: {
      kind: 'lantern',
      pole: [[578, 152], [566, 456]],
      glow: {x: 598, y: 184, r: 22}
    }
  }),
  Object.freeze({
    id: 'projectionist',
    name: ['مُشغّلة العرض الليلي', 'The Night Projectionist'],
    role: ['مشغّلة حجرة السينما وحاملة البكرة', 'Cinema booth operator with a film-reel satchel'],
    templateNote: [
      'قالب هندسي محلي معلن: معطف حجرة عرض مائل الكتف مع بكرة فيلم وذراع إشارة.',
      'Declared local geometric template: tailored booth coat, film-reel satchel, and raised cue arm.'
    ],
    palette: {
      skyTop: '#131629',
      skyMid: '#2b3048',
      skyLow: '#665b63',
      coat: '#232032',
      coatShade: '#171524',
      rim: '#efb987',
      accent: '#ffd8a8',
      thread: '#f2b88088'
    },
    pivot: {x: 472, y: 455},
    anchors: {
      crest: {x: 468, y: 126},
      shoulder: {x: 540, y: 192},
      lantern: {x: 356, y: 174},
      hem: {x: 476, y: 438}
    },
    silhouette: [
      [468, 112], [494, 128], [496, 166], [548, 188], [568, 290],
      [544, 448], [492, 456], [434, 456], [398, 442], [412, 266],
      [352, 182], [364, 164], [428, 196], [442, 164], [444, 128]
    ],
    prop: {
      kind: 'reel',
      center: {x: 546, y: 292, r: 34},
      beamOrigin: {x: 356, y: 174}
    }
  }),
  Object.freeze({
    id: 'ferryman',
    name: ['ملّاح آخر عبّارة', 'The Last-Ferry Helmsman'],
    role: ['ملّاح المرفأ في عباءة الريح البحرية', 'Harbour helmsman in a billowing sea cape'],
    templateNote: [
      'قالب هندسي محلي معلن: عباءة بحرية عريضة ومجداف دفّة وياقة بوصلة.',
      'Declared local geometric template: wide sea-wind cape, tiller staff, and compass collar.'
    ],
    palette: {
      skyTop: '#0d1a26',
      skyMid: '#1f3b4a',
      skyLow: '#4f6d73',
      coat: '#162b35',
      coatShade: '#0d1d26',
      rim: '#c8dfd8',
      accent: '#f2d091',
      thread: '#d7e8dc88'
    },
    pivot: {x: 486, y: 455},
    anchors: {
      crest: {x: 486, y: 120},
      shoulder: {x: 392, y: 204},
      lantern: {x: 584, y: 214},
      hem: {x: 486, y: 440}
    },
    silhouette: [
      [486, 106], [516, 122], [520, 158], [608, 210], [634, 336],
      [602, 448], [526, 458], [438, 458], [344, 442], [358, 304],
      [382, 202], [452, 158], [456, 122]
    ],
    prop: {
      kind: 'tiller',
      pole: [[364, 162], [430, 456]],
      compass: {x: 486, y: 176, r: 16}
    }
  })
]);

export const templateIds = Object.freeze(templates.map(t => t.id));
export const templateById = id => templates.find(t => t.id === id) || null;

export function newStarFigure(path = newStarPath(), sourceTitle = '') {
  return {
    version: 1,
    name: '',
    figure: templateIds[0],
    showBindings: true,
    sourceTitle: typeof sourceTitle === 'string' ? sourceTitle.slice(0, 80) : '',
    path: structuredClone(path)
  };
}

export function directionEffects(moves) {
  let eastward = 0, upward = 0, turns = 0, diagonals = 0, straights = 0, last = '';
  for (const heading of moves) {
    if (!Object.hasOwn(directions, heading)) return null;
    const [dx, dy] = directions[heading];
    eastward += dx;
    upward += -dy; // North is negative y in Task 29's grid
    if (dx !== 0 && dy !== 0) diagonals++;
    else straights++;
    if (last && last !== heading) turns++;
    last = heading;
  }
  const total = moves.length || 1;
  // Bounded deterministic posture transforms derived strictly from path headings.
  const leanDeg = Math.max(-14, Math.min(14, Number((eastward * 2.1).toFixed(1))));
  const liftPx = Math.max(-28, Math.min(28, Math.round(upward * 4.5)));
  const sweepRatio = Number((diagonals / total).toFixed(2));
  const dominantAxis = Math.abs(eastward) > Math.abs(upward)
    ? (eastward > 0 ? 'east' : 'west')
    : (upward > 0 ? 'north' : upward < 0 ? 'south' : 'balanced');
  return {eastward, upward, turns, diagonals, straights, leanDeg, liftPx, sweepRatio, dominantAxis};
}

export function transformPoint(pt, pivot, leanDeg, liftPx) {
  const rad = leanDeg * Math.PI / 180;
  const dx = pt.x - pivot.x;
  const dy = pt.y - pivot.y;
  return {
    x: Number((pivot.x + dx * Math.cos(rad) - dy * Math.sin(rad)).toFixed(1)),
    y: Number((pivot.y + dx * Math.sin(rad) + dy * Math.cos(rad) - liftPx).toFixed(1))
  };
}

export function gridToFigureCanvas(p) {
  // Maps Task 29's 12x8 chart cleanly across the figure silhouette area (x: 205..755, y: 86..422).
  return {
    x: Number((205 + (p.x / (width - 1)) * 550).toFixed(1)),
    y: Number((86 + (p.y / (height - 1)) * 336).toFixed(1))
  };
}

export function projectPathToFigure(moves, templateId) {
  const template = templateById(templateId);
  if (!template || !Array.isArray(moves)) return null;
  const run = course(moves);
  if (!run) return null;
  // The path can end on a rejected edge or fuel attempt. Only travelled steps shape the figure.
  const effects = directionEffects(moves.slice(0, run.trail.length - 1));
  if (!effects) return null;

  const transformedAnchors = {};
  for (const [key, pt] of Object.entries(template.anchors)) {
    transformedAnchors[key] = transformPoint(pt, template.pivot, effects.leanDeg, effects.liftPx);
  }

  const anchorKeys = ['crest', 'shoulder', 'lantern', 'hem'];
  const trailPoints = run.trail.map(gridToFigureCanvas);
  const bindings = lights.map((lightPos, idx) => {
    const starPt = gridToFigureCanvas(lightPos);
    const anchorKey = anchorKeys[idx];
    return {
      lightIndex: idx,
      lit: run.touched.includes(idx),
      star: starPt,
      anchorKey,
      anchor: transformedAnchors[anchorKey]
    };
  });

  return {run, template, effects, trailPoints, transformedAnchors, bindings};
}

export function validStarFigure(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const required = ['version', 'name', 'figure', 'sourceTitle', 'path'];
  const hasBindings = Object.hasOwn(value, 'showBindings');
  if (!required.every(k => Object.hasOwn(value, k)) ||
      Object.keys(value).length !== required.length + Number(hasBindings) ||
      (hasBindings && typeof value.showBindings !== 'boolean')) return false;
  const {version, name, figure, sourceTitle, path} = value;
  if (version !== 1 || typeof name !== 'string' || name.length > 60) return false;
  if (typeof figure !== 'string' || !templateIds.includes(figure)) return false;
  if (typeof sourceTitle !== 'string' || sourceTitle.length > 80) return false;
  if (!validStarPath(path) || path.moves.length === 0) return false;
  return true;
}
