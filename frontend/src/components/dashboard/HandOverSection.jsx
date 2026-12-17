import { Link } from 'react-router';
import { AlertCircle, CheckCircle2, Pin } from 'lucide-react';

export default function HandoverSection({
  items,
  loading,
  errorMsg,
  updatingId,
  onMarkDone,
}) {
  return (
    <section className="overflow-hidden rounded-xl border border-rose-200/80 bg-white shadow-2xs">
      <div className="flex items-center justify-between border-b border-rose-100 bg-rose-50/60 px-5 py-3.5">
        <div className="flex items-center gap-2">
          <AlertCircle size={16} className="text-rose-700" />
          <h2 className="text-sm font-semibold text-zinc-900">
            Operan yang Bisa Diselesaikan
          </h2>
        </div>
        <div className="flex items-center gap-2">
          <span className="rounded-full bg-rose-100 px-2.5 py-0.5 text-xs font-semibold text-rose-800">
            {loading ? '...' : items.length}
          </span>
          <Link
            to="/personal-notes"
            className="text-xs font-medium text-orange-900 hover:underline"
          >
            Personal Notes
          </Link>
        </div>
      </div>

      {loading ? (
        <div className="px-5 py-8 text-center text-sm text-zinc-500">
          Memuat operan dari database...
        </div>
      ) : errorMsg ? (
        <div className="px-5 py-6 text-center text-sm text-rose-700">
          {errorMsg}
        </div>
      ) : items.length > 0 ? (
        <div className="divide-y divide-zinc-100">
          {items.map((item) => (
            <div
              key={item.id}
              className="flex flex-col justify-between gap-3 px-5 py-4 sm:flex-row sm:items-start"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <span className="rounded-full bg-zinc-100 px-2.5 py-0.5 text-[11px] font-medium text-zinc-700">
                    {item.category || 'Umum'}
                  </span>

                  {item.isPinned && (
                    <span className="inline-flex items-center gap-1 rounded-full border border-orange-200 bg-orange-50 px-2.5 py-0.5 text-[11px] font-medium text-orange-900">
                      <Pin size={11} />
                      <span>Juga Di-pin</span>
                    </span>
                  )}

                  <span className="text-[11px] text-zinc-400">
                    {item.updatedAt || '-'}
                  </span>
                </div>
                <p className="text-md font-semibold text-zinc-900">
                  {item.title}
                </p>
                {item.content && (
                  <p className="text-sm leading-relaxed whitespace-pre-line text-zinc-600">
                    {item.content}
                  </p>
                )}
              </div>

              <button
                type="button"
                disabled={updatingId === item.id}
                onClick={() => onMarkDone(item.id)}
                className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-800 transition hover:bg-emerald-100 disabled:opacity-50"
              >
                <CheckCircle2 size={14} />
                <span>
                  {updatingId === item.id ? 'Menyimpan...' : 'Tandai Selesai'}
                </span>
              </button>
            </div>
          ))}
        </div>
      ) : (
        <div className="px-5 py-8 text-center text-sm text-zinc-500">
          Tidak ada operan aktif yang perlu diselesaikan.
        </div>
      )}
    </section>
  );
}