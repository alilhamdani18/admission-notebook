import { useState, useRef } from 'react';
import Modal from '../ui/Modal';

export default function InactiveSlotsModal({
  doctor,
  selectedDate,
  activeDay,
  saving,
  onClose,
  onSubmit,
}) {
  const [selectedSlots, setSelectedSlots] = useState(() =>
    doctor?.inactiveSlots?.length > 0
      ? doctor.inactiveSlots
      : [...(doctor?.daySlots || [])]
  );
  const firstCheckboxRef = useRef(null);

  if (!doctor) return null;

  const toggleSlot = (slot) => {
    setSelectedSlots((prev) =>
      prev.includes(slot) ? prev.filter((item) => item !== slot) : [...prev, slot]
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (saving) return;
    await onSubmit(doctor.id, selectedSlots);
  };

  return (
    <Modal
      isOpen={Boolean(doctor)}
      title={`Atur Tidak Praktek — ${doctor.name}`}
      onClose={onClose}
      maxWidthClass="max-w-md"
      initialFocusRef={firstCheckboxRef}
    >
      <p className="text-xs text-zinc-500">
        Tanggal <span className="font-semibold text-zinc-800">{selectedDate}</span>{' '}
        ({activeDay}). Centang jam praktek yang tidak aktif pada tanggal ini:
      </p>

      <form onSubmit={handleSubmit} className="mt-3.5 space-y-4">
        <div className="space-y-2">
          {doctor.daySlots.map((slot, index) => (
            <label
              key={slot}
              className="flex cursor-pointer items-center justify-between rounded-lg border border-zinc-200 px-3 py-2 text-xs hover:bg-orange-50/40"
            >
              <span className="font-medium text-zinc-800">{slot}</span>
              <input
                ref={index === 0 ? firstCheckboxRef : null}
                type="checkbox"
                checked={selectedSlots.includes(slot)}
                onChange={() => toggleSlot(slot)}
                className="h-4 w-4 rounded border-zinc-300 text-orange-900 focus:ring-orange-500"
              />
            </label>
          ))}
        </div>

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
            {saving ? 'Menyimpan...' : 'Simpan Status'}
          </button>
        </div>
      </form>
    </Modal>
  );
}