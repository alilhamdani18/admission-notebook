import { FileSpreadsheet, Pencil } from 'lucide-react';
import EmptyState from '../ui/EmptyState';
import IcdCodeBadge from './IcdCodeBadge';

export default function IcdCodeList({
  items,
  searchQuery,
  copiedCode,
  onCopyCode,
  onEditItem,
  onResetSearch,
}) {
  const emptyStateNode = (
    <EmptyState
      icon={FileSpreadsheet}
      title="Kode diagnosa tidak ditemukan"
      description="Coba ubah kata kunci pencarian atau tambahkan kode baru."
      onReset={searchQuery ? onResetSearch : undefined}
    />
  );

  return (
    <>
      {/* Daftar Mobile (< md) */}
      <div className="space-y-2.5 md:hidden">
        {items.length > 0 ? (
          items.map((item, index) => (
            <div
              key={item.id}
              className="rounded-xl border border-zinc-200/80 bg-white p-3.5 shadow-2xs"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-lg font-medium text-zinc-400">
                    #{index + 1}
                  </span>
                  <IcdCodeBadge
                    code={item.code}
                    isCopied={copiedCode === item.code}
                    onCopy={onCopyCode}
                  />
                </div>

                <button
                  type="button"
                  onClick={() => onEditItem(item)}
                  title="Edit diagnosa"
                  aria-label={`Edit diagnosa ${item.code}`}
                  className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-zinc-200 px-2.5 py-1.5 text-xs font-medium text-zinc-600 transition hover:border-orange-200 hover:bg-orange-50 hover:text-orange-900"
                >
                  <Pencil size={13} />
                  <span>Edit</span>
                </button>
              </div>

              <p className="mt-2.5 text-md font-semibold text-zinc-900">
                {item.name}
              </p>

              {item.description && item.description !== '-' && (
                <p className="mt-1 text-sm leading-relaxed text-zinc-600">
                  {item.description}
                </p>
              )}
            </div>
          ))
        ) : (
          <div className="rounded-xl border border-zinc-200/80 bg-white shadow-2xs">
            {emptyStateNode}
          </div>
        )}
      </div>

      {/* Tabel Desktop / Tablet (>= md) */}
      <div className="hidden overflow-hidden rounded-xl border border-zinc-200/80 bg-white shadow-2xs md:block">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-zinc-200/80 bg-orange-50/60 text-xs font-semibold tracking-wider text-orange-900 uppercase">
                <th className="w-14 px-4 py-3.5 text-center">No</th>
                <th className="w-36 px-4 py-3.5">Kode ICD-10</th>
                <th className="min-w-56 px-4 py-3.5">Nama Diagnosa</th>
                <th className="min-w-64 px-4 py-3.5">Deskripsi Diagnosa</th>
                <th className="w-20 px-4 py-3.5 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {items.length > 0 ? (
                items.map((item, index) => (
                  <tr
                    key={item.id}
                    className="align-top transition-colors hover:bg-orange-50/40"
                  >
                    <td className="px-4 py-3.5 text-center font-medium text-zinc-500">
                      {index + 1}
                    </td>
                    <td className="px-4 py-3.5">
                      <IcdCodeBadge
                        code={item.code}
                        isCopied={copiedCode === item.code}
                        onCopy={onCopyCode}
                      />
                    </td>
                    <td className="px-4 py-3.5 font-medium text-zinc-900">
                      {item.name}
                    </td>
                    <td className="px-4 py-3.5 leading-relaxed text-zinc-600">
                      {item.description}
                    </td>
                    <td className="px-4 py-3.5 text-center">
                      <button
                        type="button"
                        onClick={() => onEditItem(item)}
                        title="Edit diagnosa"
                        aria-label={`Edit diagnosa ${item.code}`}
                        className="inline-flex items-center justify-center rounded-md p-1.5 text-zinc-500 transition hover:bg-orange-100/70 hover:text-orange-900"
                      >
                        <Pencil size={15} />
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5}>{emptyStateNode}</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}