import { useState, useRef, useEffect } from 'react';
import { Trash2 } from 'lucide-react';
import Modal from '../ui/Modal';

export default function LeaveFormModal({
  doctor,
  defaultDate,
  saving,
  onClose,
  onSubmit,
  onClearLeave,
}) {
  const [form, setForm] = useState(() => ({
    from: doctor?.leave?.from || defaultDate || '',
    to: doctor?.leave?.to || defaultDate || '',
    note: doctor?.leave?.note || '',
  }));

  const fromInputRef = useRef(null);

  useEffect(() => {
    if (!doctor) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setForm({
      from: doctor?.leave?.from || defaultDate || '',
      to: doctor?.leave?.to || defaultDate || '',
      note: doctor?.leave?.note || '',
    });
  }, [doctor, defaultDate]);

  if (!doctor) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.from || !form.to || saving) return;
    await onSubmit(doctor.id, form);
  };

  return (
    <Modal
      isOpen={Boolean(doctor)}
      title={`Jadwal Cuti — ${doctor.name}`}
      onClose={onClose}
      maxWidthClass="max-w-md"
      initialFocusRef={fromInputRef}
    >
      <form onSubmit={handleSubmit} className="space-y-3.5">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium text-zinc-700">
              Mulai Cuti *
            </label>
            <input
              ref={fromInputRef}
              type="date"
              required
              value={form.from}
              onChange={(e) => setForm({ ...form, from: e.target.value })}
              className="w-full rounded-lg border border-zinc-200 px-3 py-2 text-xs focus:border-orange-400 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-zinc-700">
              Sampai Tanggal *
            </label>
            <input
              type="date"
              required
              value={form.to}
              onChange={(e) => setForm({ ...form, to: e.target.value })}
              className="w-full rounded-lg border border-zinc-200 px-3 py-2 text-xs focus:border-orange-400 focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-zinc-700">
            Keterangan Cuti (Opsional)
          </label>
          <input
            type="text"
            placeholder="Contoh: Cuti tahunan / tugas luar"
            value={form.note}
            onChange={(e) => setForm({ ...form, note: e.target.value })}
            className="w-full rounded-lg border border-zinc-200 px-3 py-2 text-xs focus:border-orange-400 focus:outline-none"
          />
        </div>

        <div className="flex items-center justify-between gap-2 border-t border-zinc-100 pt-3">
          {doctor.leave ? (
            <button
              type="button"
              onClick={() => onClearLeave(doctor.id)}
              disabled={saving}
              className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700 hover:bg-rose-100 disabled:opacity-60"
            >
              <Trash2 size={13} />
              <span>Hapus Cuti</span>
            </button>
          ) : (
            <span />
          )}

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="rounded-lg border border-zinc-200 px-4 py-2 text-xs font-medium text-zinc-600 hover:bg-zinc-50 disabled:opacity-60"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-orange-900 px-4 py-2 text-xs font-medium text-white hover:bg-orange-800 disabled:opacity-60"
            >
              {saving ? 'Menyimpan...' : 'Simpan Cuti'}
            </button>
          </div>
        </div>
      </form>
    </Modal>
  );
}