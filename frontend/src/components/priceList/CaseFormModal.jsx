import { useState, useRef } from 'react';
import { UPGRADE_TIERS, normalizePriceInput } from '../../utils/formatPrice';
import Modal from '../ui/Modal';

function buildInitialCaseForm(editingCase) {
  if (editingCase) {
    return {
      id: editingCase.id,
      caseName: editingCase.caseName || '',
      'I-VIP':
        editingCase.rates?.['I-VIP'] != null
          ? String(editingCase.rates['I-VIP'])
          : '',
      'II-I':
        editingCase.rates?.['II-I'] != null
          ? String(editingCase.rates['II-I'])
          : '',
      'II-VIP':
        editingCase.rates?.['II-VIP'] != null
          ? String(editingCase.rates['II-VIP'])
          : '',
    };
  }

  return {
    id: null,
    caseName: '',
    'I-VIP': '',
    'II-I': '',
    'II-VIP': '',
  };
}

export default function CaseFormModal({
  isOpen,
  editingCase,
  saving,
  onClose,
  onSubmit,
}) {
  const [form, setForm] = useState(() => buildInitialCaseForm(editingCase));
  const caseInputRef = useRef(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.caseName.trim() || saving) return;
    await onSubmit(form);
  };

  return (
    <Modal
      isOpen={isOpen}
      title={
        form.id ? 'Edit Tarif Kenaikan Kelas' : 'Tambah Kasus Kenaikan Kelas'
      }
      onClose={onClose}
      maxWidthClass="max-w-md"
      initialFocusRef={caseInputRef}
    >
      <form onSubmit={handleSubmit} className="space-y-3.5">
        <div>
          <label className="mb-1 block text-xs font-medium text-zinc-700">
            Nama Kasus / Diagnosa *
          </label>
          <input
            ref={caseInputRef}
            type="text"
            required
            placeholder="Contoh: DENGUE HEMMORAGE FEVER (DHF)"
            value={form.caseName}
            onChange={(e) => setForm({ ...form, caseName: e.target.value })}
            className="w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm uppercase focus:border-orange-400 focus:outline-none"
          />
        </div>

        {UPGRADE_TIERS.map((tier) => (
          <div key={tier}>
            <label className="mb-1 block text-xs font-medium text-zinc-700">
              Tarif Kenaikan Kelas {tier} (Bebas Teks + Angka)
            </label>
            <input
              type="text"
              placeholder="Contoh: Rp 2286675 atau 2.286.675"
              value={form[tier]}
              onChange={(e) => setForm({ ...form, [tier]: e.target.value })}
              onBlur={(e) =>
                setForm((prev) => ({
                  ...prev,
                  [tier]: normalizePriceInput(e.target.value),
                }))
              }
              className="w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm focus:border-orange-400 focus:outline-none"
            />
          </div>
        ))}

        <div className="flex justify-end gap-2 border-t border-zinc-100 pt-3">
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="rounded-lg border border-zinc-200 px-4 py-2 text-xs font-medium text-zinc-600 hover:bg-zinc-50"
          >
            Batal
          </button>
          <button
            type="submit"
            disabled={saving}
            className="rounded-lg bg-orange-900 px-4 py-2 text-xs font-medium text-white hover:bg-orange-800 disabled:opacity-60"
          >
            {saving ? 'Menyimpan...' : 'Simpan'}
          </button>
        </div>
      </form>
    </Modal>
  );
}