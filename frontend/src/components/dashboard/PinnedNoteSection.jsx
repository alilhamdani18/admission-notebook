import { Link } from 'react-router';
import { Pin } from 'lucide-react';

export default function PinnedNoteSection({ items, loading, errorMsg }) {
  return (
    <section className="overflow-hidden rounded-xl border border-orange-200/80 bg-white shadow-2xs">
      <div className="flex items-center justify-between border-b border-orange-100 bg-orange-50/60 px-5 py-3.5">
        <div className="flex items-center gap-2">
          <Pin size={16} className="text-orange-900" />
          <h2 className="text-sm font-semibold text-zinc-900">
            Catatan Di-Pin
          </h2>
        </div>
        <div className="flex items-center gap-2">
          <span className="rounded-full bg-orange-100 px-2.5 py-0.5 text-xs font-semibold text-orange-900">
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
          Memuat catatan pin dari Supabase...
        </div>
      ) : errorMsg ? (
        <div className="px-5 py-6 text-center text-sm text-rose-700">
          {errorMsg}
        </div>
      ) : items.length > 0 ? (
        <div className="grid max-h-96 grid-cols-1 gap-3 overflow-y-auto overscroll-contain p-4 md:grid-cols-2">
          {items.map((item) => (
            <div
              key={item.id}
              className="space-y-1.5 rounded-lg border border-zinc-200/80 bg-zinc-50/30 p-3.5"
            >
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-orange-50 px-2.5 py-0.5 text-[11px] font-medium text-orange-900">
                  {item.category || 'Umum'}
                </span>
                <span className="text-[11px] text-zinc-400">
                  {item.updatedAt || '-'}
                </span>
              </div>
              <p className="text-sm font-semibold text-zinc-900">
                {item.title}
              </p>
              {item.content && (
                <p className="text-xs leading-relaxed whitespace-pre-line text-zinc-600">
                  {item.content}
                </p>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="px-5 py-8 text-center text-sm text-zinc-500">
          Tidak ada catatan pin di luar operan aktif.
        </div>
      )}
    </section>
  );
}