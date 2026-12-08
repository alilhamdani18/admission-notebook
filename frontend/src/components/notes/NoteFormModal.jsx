import { useState, useRef } from 'react';
import { NOTE_CATEGORIES } from '@backend/services/personalNoteServices';
import Modal from '../ui/Modal';

function buildInitialForm(editingNote, defaultArchived) {
  if (editingNote) {
    return {
      title: editingNote.title || '',
      content: editingNote.content || '',
      category: editingNote.category || 'Umum',
      isImportantHandover: Boolean(editingNote.isImportantHandover),
      isPinned: Boolean(editingNote.isPinned),
      isArchived: Boolean(editingNote.isArchived),
    };
  }

  return {
    title: '',
    content: '',
    category: 'Umum',
    isImportantHandover: false,
    isPinned: false,
    isArchived: Boolean(defaultArchived),
  };
}

export default function NoteFormModal({
  isOpen,
  editingNote,
  defaultArchived = false,
  saving,
  onClose,
  onSubmit,
}) {
  const [formData, setFormData] = useState(() =>
    buildInitialForm(editingNote, defaultArchived)
  );
  const titleInputRef = useRef(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if ((!formData.title.trim() && !formData.content.trim()) || saving) return;
    await onSubmit(formData, editingNote);
  };

  return (
    <Modal
      isOpen={isOpen}
      title={editingNote ? 'Edit Catatan' : 'Tambah Catatan Baru'}
      onClose={onClose}
      maxWidthClass="max-w-lg"
      initialFocusRef={titleInputRef}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="mb-1 block text-xs font-medium text-zinc-700">
            Judul Catatan *
          </label>
          <input
            ref={titleInputRef}
            type="text"
            required
            placeholder="Contoh: Operan shift sore / Catatan alur admisi"
            value={formData.title}
            onChange={(e) =>
              setFormData({ ...formData, title: e.target.value })
            }
            className="w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm focus:border-orange-400 focus:ring-2 focus:ring-orange-100 focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-zinc-700">
            Kategori
          </label>
          <select
            value={formData.category}
            onChange={(e) =>
              setFormData({ ...formData, category: e.target.value })
            }
            className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm focus:border-orange-400 focus:ring-2 focus:ring-orange-100 focus:outline-none"
          >
            {NOTE_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-zinc-700">
            Isi Catatan
          </label>
          <textarea
            rows={4}
            placeholder="Tulis detail catatan atau pengingat..."
            value={formData.content}
            onChange={(e) =>
              setFormData({ ...formData, content: e.target.value })
            }
            className="w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm focus:border-orange-400 focus:ring-2 focus:ring-orange-100 focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap gap-4 pt-1 text-xs text-zinc-700">
          <label className="inline-flex cursor-pointer items-center gap-2">
            <input
              type="checkbox"
              checked={formData.isPinned}
              onChange={(e) =>
                setFormData({ ...formData, isPinned: e.target.checked })
              }
              className="h-4 w-4 rounded border-zinc-300 text-orange-900 focus:ring-orange-500"
            />
            <span>Pin di atas</span>
          </label>

          <label className="inline-flex cursor-pointer items-center gap-2">
            <input
              type="checkbox"
              checked={formData.isImportantHandover}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  isImportantHandover: e.target.checked,
                })
              }
              className="h-4 w-4 rounded border-zinc-300 text-orange-900 focus:ring-orange-500"
            />
            <span>Handover penting</span>
          </label>
        </div>

        <div className="flex justify-end gap-2 border-t border-zinc-100 pt-3.5">
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="rounded-lg border border-zinc-200 px-4 py-2 text-sm font-medium text-zinc-600 hover:bg-zinc-50"
          >
            Batal
          </button>
          <button
            type="submit"
            disabled={saving}
            className="rounded-lg bg-orange-900 px-4 py-2 text-sm font-medium text-white hover:bg-orange-800 disabled:opacity-60"
          >
            {saving
              ? 'Menyimpan...'
              : editingNote
                ? 'Simpan Perubahan'
                : 'Simpan Catatan'}
          </button>
        </div>
      </form>
    </Modal>
  );
}