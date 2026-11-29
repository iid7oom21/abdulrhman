import { useState } from 'react';
import { Copy } from 'lucide-react';

export function CopyButton({ text, isAr, label }: { text: string; isAr: boolean; label: string }) {
  const [receipt, setReceipt] = useState<{ text: string; ok: boolean } | null>(null);
  const current = receipt?.text === text ? receipt : null;

  async function copy() {
    setReceipt(null);
    try {
      await navigator.clipboard.writeText(text);
      setReceipt({ text, ok: true });
    } catch {
      setReceipt({ text, ok: false });
    }
  }

  return <div className="studio-copy">
    <button type="button" onClick={copy}>
      <Copy aria-hidden="true" size={16} />{label}
    </button>
    <span role="status">{current && (current.ok
      ? (isAr ? 'تم النسخ.' : 'Copied.')
      : (isAr ? 'تعذّر النسخ. حدّد النص وانسخه يدويًا.' : 'Copy unavailable. Select the text and copy it manually.'))}</span>
  </div>;
}
