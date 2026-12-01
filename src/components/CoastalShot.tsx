import { useEffect, useState } from 'react';
import { focusWindow } from '../data/coastalShot';
import type { TownBuilding, TownShot } from '../data/coastalShot';

interface Props {
  town: TownShot;
  isAr: boolean;
}

function houseLabel(house: TownBuilding, isAr: boolean) {
  const n = new Intl.NumberFormat(isAr ? 'ar-u-nu-arab' : 'en');
  const row = n.format(Math.floor(house.cell / 5) + 1);
  const column = n.format(house.cell % 5 + 1);
  return isAr
    ? `صف ${row}، عمود ${column} · ${house.height === 1 ? 'طابق' : 'طابقان'}`
    : `Row ${row}, column ${column} · ${house.height === 1 ? 'one storey' : 'two storeys'}`;
}

export function CoastalStill({town, isAr, original, id, title}: Props & {original: string; id: string; title: string}) {
  const house = town.buildings.find(item => item.cell === town.focus);
  const [cut, setCut] = useState<{original: string; cell: number; image: string | null} | null>(null);
  const [failed, setFailed] = useState('');
  useEffect(() => {
    if (!house?.anchor) return;
    const anchor = house.anchor;
    const image = new Image();
    let active = true;
    const finish = (result: string | null) => {
      if (active) setCut({original, cell: house.cell, image: result});
    };
    image.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = Math.min(960, image.naturalWidth);
        canvas.height = Math.max(1, Math.round(canvas.width * image.naturalHeight / image.naturalWidth));
        const context = canvas.getContext('2d');
        if (!context) { finish(null); return; }
        const box = focusWindow(anchor, image.naturalWidth, image.naturalHeight);
        context.drawImage(image, box.left, box.top, box.width, box.height, 0, 0, canvas.width, canvas.height);
        finish(canvas.toDataURL('image/png'));
      } catch { finish(null); }
    };
    image.onerror = () => finish(null);
    image.src = original;
    return () => { active = false; image.onload = image.onerror = null; };
  }, [house, original]);

  const ready = !house || (cut?.original === original && cut.cell === house.cell);
  const src = house ? cut?.image : original;
  if (ready && src && src !== failed) {
    return <img src={src} data-storyboard-shot={id} alt={house ? title + ' · ' + houseLabel(house, isAr) : title}
      className="w-full h-full object-contain" onError={() => setFailed(src)} />;
  }
  return <p role="status" className="p-6 text-sm text-zinc-300">{ready
    ? (isAr ? 'تعذّر عرض اللقطة. يمكنك فحص المباني أدناه.' : 'The still could not be displayed. Inspect the buildings below.')
    : (isAr ? 'جارٍ تجهيز اللقطة المقرّبة…' : 'Preparing the close-up…')}</p>;
}

const views = {quay: ['من الرصيف', 'From the quay'], roof: ['من السطح', 'From the rooftop'], square: ['من الساحة', 'From the square']};

export function CoastalFraming({town, isAr, onFocus}: Props & {onFocus: (cell?: number) => void}) {
  return <div className="space-y-2">
    <p className="text-sm text-amber-200" data-town-camera={town.camera}>{views[town.camera][isAr ? 0 : 1]}</p>
    <label className="block text-sm text-zinc-300">{isAr ? 'تأطير اللقطة' : 'Shot framing'}
      <select data-town-focus="" value={town.focus ?? ''} onChange={event => onFocus(event.target.value === '' ? undefined : Number(event.target.value))}
        className="mt-1 block max-w-full rounded border border-zinc-700 bg-zinc-950 px-2 py-2">
        <option value="">{isAr ? 'المشهد كاملًا' : 'Whole view'}</option>
        {town.buildings.filter(house => house.anchor).map(house =>
          <option key={house.cell} value={house.cell}>{houseLabel(house, isAr)}</option>)}
      </select>
    </label>
    <details className="text-sm text-zinc-300">
      <summary>{isAr ? 'مباني هذه اللقطة' : 'Buildings in this shot'} ({town.buildings.length})</summary>
      <ul className="mt-2 space-y-1">
        {town.buildings.map(house => <li key={house.cell} className="flex flex-wrap items-center gap-2">
          <span>{houseLabel(house, isAr)}</span>
          <svg width="39" height="13" viewBox="0 0 39 13" role="img"
            aria-label={(isAr ? 'ألوان السقف والواجهة والجانب ' : 'Roof, front and side colors ') + house.colors.join(', ')}>
            {house.colors.map((color, i) => <rect key={i} x={13 * i} y="0" width="12" height="12" fill={color} />)}
          </svg>
        </li>)}
      </ul>
    </details>
  </div>;
}
