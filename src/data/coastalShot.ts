export interface TownBuilding {
  cell: number;
  height: 1 | 2;
  colors: [string, string, string];
  anchor: [number, number] | null;
}

export interface TownShot {
  version: 1;
  camera: 'quay' | 'roof' | 'square';
  buildings: TownBuilding[];
  focus?: number;
}

const record = (value: unknown): value is Record<string, unknown> =>
  value !== null && typeof value === 'object' && !Array.isArray(value);

function isBuilding(value: unknown): value is TownBuilding {
  if (!record(value) || Object.keys(value).length !== 4) return false;
  const { cell, height, colors, anchor } = value;
  return typeof cell === 'number' && Number.isInteger(cell) && cell >= 0 && cell < 20 &&
    cell !== 14 && cell !== 15 && (height === 1 || height === 2) &&
    Array.isArray(colors) && colors.length === 3 && colors.every(color => typeof color === 'string' && /^#[a-f0-9]{6}$/.test(color)) &&
    (anchor === null || (Array.isArray(anchor) && anchor.length === 2 && anchor.every(n => Number.isInteger(n) && n >= 0 && n <= 1000)));
}

export function isTownShot(value: unknown): value is TownShot {
  if (!record(value) || value.version !== 1 || typeof value.camera !== 'string' || !['quay','roof','square'].includes(value.camera) ||
      Object.keys(value).some(key => !['version', 'camera', 'buildings', 'focus'].includes(key))) return false;
  const houses = value.buildings;
  if (!Array.isArray(houses) || houses.length < 1 || houses.length > 18 || !houses.every(isBuilding)) return false;
  const cells = new Set(houses.map(house => house.cell));
  return cells.size === houses.length && (value.focus === undefined || (typeof value.focus === 'number' && houses.some(house => house.cell === value.focus && house.anchor !== null)));
}

/** The sender projects the house with the camera used for the still. Normalized anchors survive resizing. */
export function focusWindow(anchor: [number, number], width: number, height: number) {
  const x = Math.round(width * anchor[0] / 1000);
  const y = Math.round(height * anchor[1] / 1000);
  const w = Math.max(1, Math.round(width / 2));
  const h = Math.max(1, Math.round(height / 2));
  return { left: Math.max(0, Math.min(width - w, x - w / 2)), top: Math.max(0, Math.min(height - h, y - h / 2)), width: w, height: h };
}

// A town still is a local raster frame, bounded before it is given to an image decoder.
export function isTownStill(uri: unknown): boolean {
  if (typeof uri !== 'string' || uri.length >= 512000) return false;
  const match = /^data:image\/(png|jpeg|webp);base64,([A-Za-z0-9+/]+={0,2})$/.exec(uri);
  if (!match?.[2]) return false;
  let bytes: string;
  try { bytes = atob(match[2]); } catch { return false; }
  const b = (i: number) => bytes.charCodeAt(i);
  const u16 = (i: number) => b(i) * 256 + b(i + 1);
  const le16 = (i: number) => b(i) + 256 * b(i + 1);
  const le24 = (i: number) => le16(i) + 65536 * b(i + 2);
  let w = 0, h = 0;
  if (match[1] === 'png' && bytes.startsWith('\x89PNG\r\n\x1a\n') && bytes.slice(12, 16) === 'IHDR') {
    w = u16(16) * 65536 + u16(18); h = u16(20) * 65536 + u16(22);
  } else if (match[1] === 'webp' && bytes.startsWith('RIFF') && bytes.slice(8, 12) === 'WEBP') {
    const chunk = bytes.slice(12, 16);
    if (chunk === 'VP8 ' && bytes.slice(23, 26) === '\x9d\x01\x2a') {
      w = le16(26) & 16383; h = le16(28) & 16383;
    } else if (chunk === 'VP8L' && b(20) === 47) {
      w = 1 + (le16(21) & 16383); h = 1 + ((le24(22) >> 6) & 16383);
    } else if (chunk === 'VP8X' && !(b(20) & 2)) {
      w = le24(24) + 1; h = le24(27) + 1;
    }
  } else if (match[1] === 'jpeg' && b(0) === 255 && b(1) === 216) {
    for (let i = 2; i + 9 < bytes.length && b(i) === 255;) {
      const marker = b(i + 1), length = u16(i + 2);
      if ([192, 193, 194].includes(marker)) { h = u16(i + 5); w = u16(i + 7); break; }
      if (length < 2 || marker === 218 || marker === 217) break;
      i += 2 + length;
    }
  }
  return w > 0 && h > 0 && w <= 2048 && h <= 2048 && w * h <= 2073600;
}
