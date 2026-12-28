// Small monochrome marks share the same stroke and never carry a decision alone.
const strokes = {
  left: 'M20 12H4m7 7-7-7 7-7',
  right: 'M4 12h16m-7 7 7-7-7-7',
  sound: 'M3 10h4l5-4v12l-5-4H3zm12-1c2 1 2 5 0 6m3-9c4 3 4 9 0 12',
  mute: 'M3 10h4l5-4v12l-5-4H3zm13 0 5 5m0-5-5 5',
  flare: 'M3 9V4h5M3 15v5h5m8 0h5v-5M16 4h5v5',
  close: 'm5 5 14 14M5 19 19 5',
  back: 'M21 19v-3c0-5-3-7-7-7H3m6 6-6-6 6-6',
  menu: 'M3 6h18M7 12h14M3 18h18',
  check: 'm4 12 5 5L20 6',
  save: 'M4 4h13l3 3v13H4zM8 4v6h8V4m-8 16v-6h8v6',
  pen: 'M3 21 16 8M6 18c-2-8 5-15 15-15-1 4-1 6-4 9l-4 1h3c-3 4-6 5-10 5ZM8 14l1-4',
  notebook: 'M6 3h13v18H6c-3 0-3-4 0-4h13M4 19V5q0-2 2-2m7 0v8l2-2 2 2V3',
  book: 'M12 6c-3-2-6-2-10-2v14c4 0 7 0 10 2 3-2 6-2 10-2V4c-4 0-7 0-10 2Zm0 0v14',
  page: 'M6 3v18h13V8l-5-5H6zm8 0v5h5M9 12h7m-7 4h5',
  time: 'M12 3a9 9 0 1 1-9 9 9 9 0 0 1 9-9zm0 4v5l3 2',
  again: 'M3 11a9 9 0 1 1 2 7M3 5v6h6',
  next: 'M15 6l-6 6 6 6',
  down: 'M12 4v15m-6-6 6 6 6-6',
  search: 'M3 10a7 7 0 1 0 14 0 7 7 0 1 0-14 0m12 5 6 6',
  pin: 'M12 21c-2-3-7-7-7-12a7 7 0 1 1 14 0c0 5-5 9-7 12Zm0-15a3 3 0 1 1 0 6 3 3 0 1 1 0-6',
  flame:
    'M12 2c0 4 6 8 6 12a6 6 0 1 1-12 0c0-3 2-4 2-6l2 2c2-2 2-4 2-8zm0 11c0 2-2 3-2 5a2 2 0 0 0 4 0c0-1-2-3-2-5',
  letter: 'M2 5h20v14H2zm1 1 9 7 9-7M3 18l6-6m12 6-6-6',
  diamond: 'M12 2 20 12 12 22 4 12 12 2Zm0 6 3 4-3 4-3-4Z',
};
const ns = 'http://www.w3.org/2000/svg';
export function icon(key) {
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('class', 'icon');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('aria-hidden', 'true');
  const p = document.createElementNS(ns, 'path');
  p.setAttribute('d', strokes[key]);
  svg.append(p);
  return svg;
}

export function clock() {
  const div = document.createElement('div');
  div.className = 'clock';
  div.setAttribute('role', 'img');
  div.setAttribute('aria-label', 'عقارب الساعة عند 02:44');
  const dial = document.createElementNS(ns, 'svg');
  dial.setAttribute('viewBox', '0 0 200 200');
  dial.setAttribute('aria-hidden', 'true');
  function mark(tag, attrs) {
    const s = document.createElementNS(ns, tag);
    for (const [k, v] of Object.entries(attrs)) s.setAttribute(k, v);
    dial.append(s);
    return s;
  }
  for (const r of [96, 90, 57])
    mark('circle', {
      cx: 100,
      cy: 100,
      r,
      stroke: '#563d22',
      'stroke-width': r === 90 ? 2 : 1,
      fill: 'none',
    });
  for (let i = 1; i <= 60; i++) {
    const r = (Math.PI * i) / 30;
    mark('path', {
      d: 'M100 13v' + (i % 5 ? 4 : 8),
      transform: 'rotate(' + i * 6 + ' 100 100)',
      stroke: '#3e230f',
      'stroke-width': i % 5 ? 1.1 : 3,
    });
    if (i % 5 === 0)
      mark('text', {
        x: 100 + 68 * Math.sin(r),
        y: 101 - 68 * Math.cos(r),
        'text-anchor': 'middle',
        fill: '#362310',
        'dominant-baseline': 'middle',
        'font-size': 18,
        'font-family': 'serif',
        'font-weight': 'bold',
      }).textContent = String(i / 5);
  }
  for (const [angle, point] of [
    [82, 49],
    [264, 22],
  ]) {
    mark('path', {
      d: 'M100 ' + point + ' 105 80 102 94 102 115 98 115 98 94 95 80Z',
      fill: '#24170e',
      transform: 'rotate(' + angle + ' 100 100)',
    });
  }
  mark('circle', { cx: 100, cy: 100, r: 5, fill: '#ad7942', stroke: '#231307', 'stroke-width': 2 });
  div.append(dial);
  return div;
}
