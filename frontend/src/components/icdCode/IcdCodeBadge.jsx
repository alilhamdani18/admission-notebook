import { Copy, Check } from 'lucide-react';

export default function IcdCodeBadge({ code, isCopied, onCopy }) {
  return (
    <div className="inline-flex shrink-0 items-center gap-1.5 rounded-md border border-orange-200 bg-orange-50 px-2.5 py-1 font-mono text-xs font-semibold text-orange-900">
      <span>{code}</span>
      <button
        type="button"
        onClick={() => onCopy(code)}
        title={isCopied ? 'Tersalin' : 'Salin kode ICD-10'}
        aria-label={`Salin kode ${code}`}
        className="ml-0.5 rounded p-1 text-orange-600 transition hover:bg-orange-200/70 hover:text-orange-950"
      >
        {isCopied ? (
          <Check size={13} className="text-emerald-600" />
        ) : (
          <Copy size={13} />
        )}
      </button>
    </div>
  );
}