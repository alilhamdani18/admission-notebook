import { useState, useRef } from 'react';
import Modal from '../ui/Modal';

function buildInitialForm(editingItem) {
  if (editingItem) {
    return {
      code: editingItem.code || '',
      category: editingItem.category || 'Umum',
      name: editingItem.name || '',
      description:
        editingItem.description === '-' ? '' : editingItem.description || '',
    };
  }

  return {
    code: '',
    category: 'Umum',
    name: '',
    description: '',
  };
}

export default function IcdFormModal({
  isOpen,
  editingItem,
  saving,
  onClose,
  onSubmit,
}) {
  const [formData, setFormData] = useState(() => buildInitialForm(editingItem));
  const codeInputRef = useRef(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.code.trim() || !formData.name.trim() || saving) return;
    await onSubmit(formData, editingItem);
  };

  return (
    <Modal
      isOpen={isOpen}
      title={editingItem ? 'Edit Kode ICD-10' : 'Tambah Kode ICD-10 Baru'}
      onClose={onClose}
      maxWidthClass="max-w-md"
      initialFocusRef={codeInputRef}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="mb-1 block text-xs font-medium text-zinc-700">
            Kode ICD-10 *
          </label>
          <input
            ref={codeInputRef}
            type="text"
            required
            placeholder="Contoh: A09"
            value={formData.code}
            onChange={(e) => setFormData({ ...formData, code: e.target.value })}
            className="w-full rounded-lg border border-zinc-200 px-3 py-2 font-mono text-sm uppercase focus:border-orange-400 focus:ring-2 focus:ring-orange-100 focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-zinc-700">
            Nama Diagnosa *
          </label>
          <input
            type="text"
            required
            placeholder="Contoh: Dengue haemorrhagic fever"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            className="w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm focus:border-orange-400 focus:ring-2 focus:ring-orange-100 focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-zinc-700">
            Deskripsi Diagnosa / Catatan Admisi
          </label>
          <textarea
            rows={3}
            placeholder="Catatan tambahan, istilah lokal dokter, atau syarat berkas..."
            value={formData.description}
            onChange={(e) =>
              setFormData({ ...formData, description: e.target.value })
            }
            className="w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm focus:border-orange-400 focus:ring-2 focus:ring-orange-100 focus:outline-none"
          />
        </div>

        <div className="mt-5 flex flex-col-reverse gap-2 border-t border-zinc-100 pt-3.5 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="w-full rounded-lg border border-zinc-200 px-4 py-2 text-sm font-medium text-zinc-600 transition hover:bg-zinc-50 sm:w-auto"
          >
            Batal
          </button>
          <button
            type="submit"
            disabled={saving}
            className="w-full rounded-lg bg-orange-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-orange-800 disabled:opacity-60 sm:w-auto"
          >
            {saving
              ? 'Menyimpan...'
              : editingItem
                ? 'Simpan Perubahan'
                : 'Simpan Kode'}
          </button>
        </div>
      </form>
    </Modal>
  );
}