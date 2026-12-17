import { Pin, Pencil, Trash2, AlertTriangle } from 'lucide-react';

export default function NoteCard({
  note,
  disabled,
  onTogglePin,
  onEdit,
  onDelete,
  onToggleImportant,
  onToggleArchive,
}) {
  return (
    <article
      className={`flex flex-col justify-between rounded-xl border bg-white p-4 shadow-2xs transition ${
        note.isPinned
          ? 'border-orange-300 ring-1 ring-orange-100'
          : 'border-zinc-200/80 hover:border-orange-200'
      }`}
    >
      <div>
        {/* Header badge & tombol aksi (tidak ikut terpotong scroll) */}
        <div className="flex items-start justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="rounded-md bg-orange-50 px-2 py-0.5 text-[11px] font-semibold text-orange-900">
              {note.category || 'Umum'}
            </span>

            {note.isImportantHandover && (
              <span className="inline-flex items-center gap-1 rounded-md border border-amber-200 bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-800">
                <AlertTriangle size={11} />
                <span>Penting</span>
              </span>
            )}
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => onTogglePin(note)}
              disabled={disabled}
              title={note.isPinned ? 'Lepas pin' : 'Pin catatan'}
              className={`rounded-md p-1.5 transition ${
                note.isPinned
                  ? 'bg-orange-100 text-orange-900'
                  : 'text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700'
              }`}
            >
              <Pin size={14} />
            </button>

            <button
              type="button"
              onClick={() => onEdit(note)}
              disabled={disabled}
              title="Edit catatan"
              className="rounded-md p-1.5 text-zinc-400 transition hover:bg-orange-50 hover:text-orange-900"
            >
              <Pencil size={14} />
            </button>

            <button
              type="button"
              onClick={() => onDelete(note)}
              disabled={disabled}
              title="Hapus catatan"
              className="rounded-md p-1.5 text-zinc-400 transition hover:bg-rose-50 hover:text-rose-700"
            >
              <Trash2 size={14} />
            </button>
          </div>
        </div>

              {/* Area judul + isi catatan  */}
        <div className="mt-2.5 max-h-54 overflow-y-auto overscroll-contain pr-1">
          <h2 className="text-md font-semibold text-zinc-900">
            {note.title}
          </h2>

          {note.content && (
            <p className="mt-1.5 text-sm leading-relaxed whitespace-pre-line text-zinc-600">
              {note.content}
            </p>
          )}
        </div>
      </div>

      {/* Footer tetap di bawah */}
      <div className="mt-4 flex items-center justify-between border-t border-zinc-100 pt-2.5 text-[11px] text-zinc-400">
        <span>{note.updatedAt || '-'}</span>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onToggleImportant(note)}
            disabled={disabled}
            className="font-medium text-zinc-500 hover:text-amber-700"
          >
            {note.isImportantHandover ? 'Batal Penting' : 'Tandai Penting'}
          </button>
          <span>•</span>
          <button
            type="button"
            onClick={() => onToggleArchive(note)}
            disabled={disabled}
            className="font-medium text-zinc-500 hover:text-zinc-800"
          >
            {note.isArchived ? 'Pulihkan' : 'Arsipkan'}
          </button>
        </div>
      </div>
    </article>
  );
}