import { useEffect, useRef, useState } from 'react';
import { COASTAL_BOARD_LIMIT, readCoastalBoard, saveNewCoastalBoard } from '../data/namedBoards';
import type { NamedBoard } from '../data/namedBoards';

export function CoastalBoardImport({isAr, onCreated}: {isAr: boolean; onCreated: () => void}) {
  const [preview, setPreview] = useState<NamedBoard | null>(null);
  const [created, setCreated] = useState<string | null>(null);
  const [error, setError] = useState<'invalid' | 'size' | 'save' | null>(null);
  const token = useRef(0);
  const fileInput = useRef<HTMLInputElement>(null);
  const link = useRef<HTMLAnchorElement>(null);
  const confirm = useRef<HTMLButtonElement>(null);
  useEffect(() => () => { token.current++; }, []);
  useEffect(() => { if (created) link.current?.focus(); }, [created]);
  useEffect(() => { if (preview) confirm.current?.focus(); }, [preview]);

  async function read(file?: File) {
    const request = ++token.current;
    setCreated(null); setError(null); setPreview(null);
    if (!file) return;
    if (file.size > COASTAL_BOARD_LIMIT) { setError('size'); return; }
    let board = null;
    try { board = readCoastalBoard(await file.text()); } catch { /* The file may have been removed. */ }
    if (request !== token.current) return;
    if (board) setPreview(board); else setError('invalid');
  }

  return <details className="mb-4 rounded-xl border border-zinc-700 p-3 text-sm">
    <summary>{isAr ? 'افتح ملف مشهد زقاق' : 'Open a coastal scene file'}</summary>
    <label className="my-3 block">{isAr ? 'اختر ملف المشهد (JSON)' : 'Choose a scene file (JSON)'}
      <input type="file" accept=".json,application/json" ref={fileInput} data-town-import=""
        className="my-2 block max-w-full" onChange={e => {const file=e.target.files?.[0];e.target.value='';void read(file);}} />
    </label>
    {preview && <div className="space-y-3">
      <p>{preview.name} · {preview.scenes.length} {isAr ? 'لقطات. ستُحفظ نسخة منفصلة.' : 'shots. A separate copy will be saved.'}</p>
      <button type="button" ref={confirm} data-town-import-create="" className="rounded bg-amber-400 px-3 py-2 text-zinc-950" onClick={() => {
        const result = saveNewCoastalBoard(preview);
        if (!result) { setError('save'); return; }
        setPreview(null); setCreated(result.board.id); setError(null); onCreated();
      }}>{isAr ? 'أضف مسودة مستقلة' : 'Add a separate draft'}</button>
      <button type="button" className="mx-2 p-2 underline" onClick={() => {
        setPreview(null); setError(null); fileInput.current?.focus();
      }}>{isAr ? 'إلغاء' : 'Cancel'}</button>
    </div>}
    {error && <p role="status">{error === 'save' ? (isAr ? 'تعذّر حفظ النسخة على هذا الجهاز.' : 'The copy could not be saved on this device.')
      : error === 'size' ? (isAr ? 'يتجاوز الملف ٤ ميبيبايت.' : 'The file exceeds 4 MiB.')
      : (isAr ? 'تعذّرت قراءة صيغة مشهد الزقاق.' : 'This coastal scene file could not be read.')}</p>}
    {created && <a ref={link} target="_blank" rel="noopener" data-town-import-open="" className="text-amber-200 underline"
      href={'?'+new URLSearchParams({nightBoard:created,lang:isAr?'ar':'en'})}>{isAr ? 'افتح النسخة في تبويب جديد' : 'Open the copy in a new tab'}</a>}
  </details>;
}
