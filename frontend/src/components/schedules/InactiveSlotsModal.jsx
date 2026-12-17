import { useState, useRef, useMemo, useEffect } from 'react';
import Modal from '../ui/Modal';
import { getTodayDateString } from '../../utils/scheduleDate';

export default function InactiveSlotsModal({
  doctor,
  selectedDate,
  saving,
  getScheduleForDate,
  onClose,
  onSubmit,
}) {
  const initialDate = selectedDate || getTodayDateString();
  const [targetDate, setTargetDate] = useState(initialDate);

  const scheduleInfo = useMemo(() => {
    if (!doctor) {
      return {
        dayName: '',
        daySlots: [],
        inactiveSlots: [],
        isOnLeave: false,
      };
    }

    if (typeof getScheduleForDate === 'function') {
      return getScheduleForDate(doctor.id, targetDate);
    }

    return {
      dayName: '',
      daySlots: doctor.daySlots || [],
      inactiveSlots: doctor.inactiveSlots || [],
      isOnLeave: Boolean(doctor.isOnLeave),
    };
  }, [doctor, targetDate, getScheduleForDate]);

  const [selectedSlots, setSelectedSlots] = useState(
    () => scheduleInfo.inactiveSlots || []
  );

  const firstCheckboxRef = useRef(null);

  useEffect(() => {
    if (!doctor) return;
    const nextDate = selectedDate || getTodayDateString();
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setTargetDate(nextDate);

    if (typeof getScheduleForDate === 'function') {
      const nextInfo = getScheduleForDate(doctor.id, nextDate);
      setSelectedSlots(nextInfo.inactiveSlots || []);
    } else {
      setSelectedSlots(doctor.inactiveSlots || []);
    }
  }, [doctor, selectedDate, getScheduleForDate]);

  if (!doctor) return null;

  const { dayName, daySlots, isOnLeave } = scheduleInfo;

  const handleDateChange = (nextDate) => {
    const validDate = nextDate || getTodayDateString();
    setTargetDate(validDate);

    if (typeof getScheduleForDate === 'function') {
      const nextInfo = getScheduleForDate(doctor.id, validDate);
      setSelectedSlots(nextInfo.inactiveSlots || []);
    } else {
      setSelectedSlots([]);
    }
  };

  const toggleSlot = (slot) => {
    setSelectedSlots((prev) =>
      prev.includes(slot) ? prev.filter((item) => item !== slot) : [...prev, slot]
    );
  };

  const handleSelectAll = () => {
    setSelectedSlots([...daySlots]);
  };

  const handleClearAll = () => {
    setSelectedSlots([]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (saving || daySlots.length === 0) return;
    await onSubmit(doctor.id, selectedSlots, targetDate);
  };

  return (
    <Modal
      isOpen={Boolean(doctor)}
      title={`Atur Tidak Praktek — ${doctor.name}`}
      onClose={onClose}
      maxWidthClass="max-w-md"
      initialFocusRef={firstCheckboxRef}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Pilihan Tanggal Target */}
        <div>
          <label className="block text-xs font-medium text-zinc-700">
            Pilih Tanggal
          </label>
          <div className="mt-1.5 flex items-center gap-2">
            <input
              type="date"
              value={targetDate}
              onChange={(e) => handleDateChange(e.target.value)}
              className="w-full rounded-lg border border-zinc-200 px-3 py-1.5 text-xs text-zinc-800 focus:border-orange-700 focus:outline-none"
            />
            <span className="shrink-0 rounded-md bg-zinc-100 px-2.5 py-1.5 text-xs font-medium text-zinc-700">
              {dayName || '-'}
            </span>
          </div>
        </div>

        {/* Peringatan Jika Sedang Cuti */}
        {isOnLeave && (
          <div className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">
            Dokter tercatat sedang dalam masa{' '}
            <span className="font-semibold">Cuti</span> pada tanggal{' '}
            <span className="font-semibold">{targetDate}</span>.
          </div>
        )}

        {/* Daftar Slot Jadwal pada Tanggal Tersebut */}
        <div>
          <div className="mb-2 flex items-center justify-between gap-2">
            <span className="text-xs text-zinc-500">
              Centang jadwal praktek yang{' '}
              <span className="font-semibold text-zinc-800">tidak aktif</span>:
            </span>

            {daySlots.length > 0 && !isOnLeave && (
              <div className="flex items-center gap-2 text-[11px]">
                <button
                  type="button"
                  onClick={handleSelectAll}
                  className="font-medium text-orange-800 hover:underline"
                >
                  Nonaktifkan Semua
                </button>
                <span className="text-zinc-300">|</span>
                <button
                  type="button"
                  onClick={handleClearAll}
                  className="font-medium text-zinc-600 hover:underline"
                >
                  Aktifkan Semua
                </button>
              </div>
            )}
          </div>

          {daySlots.length > 0 ? (
            <div className="space-y-2">
              {daySlots.map((slot, index) => {
                const isChecked = selectedSlots.includes(slot);
                return (
                  <label
                    key={slot}
                    className={`flex items-center justify-between rounded-lg border px-3 py-2 text-xs transition ${
                      isOnLeave
                        ? 'cursor-not-allowed border-zinc-200 bg-zinc-50 text-zinc-500'
                        : isChecked
                          ? 'cursor-pointer border-rose-200 bg-rose-50/50 text-rose-950'
                          : 'cursor-pointer border-zinc-200 text-zinc-800 hover:bg-orange-50/40'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{slot}</span>
                      {daySlots.length > 1 && (
                        <span className="rounded bg-zinc-100 px-1.5 py-0.5 text-[10px] text-zinc-500">
                          Sesi {index + 1}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2.5">
                      <span
                        className={`text-[11px] font-medium ${
                          isOnLeave
                            ? 'text-amber-700'
                            : isChecked
                              ? 'text-rose-700'
                              : 'text-emerald-700'
                        }`}
                      >
                        {isOnLeave
                          ? 'Cuti'
                          : isChecked
                            ? 'Tidak Praktek'
                            : 'Aktif'}
                      </span>
                      <input
                        ref={index === 0 ? firstCheckboxRef : null}
                        type="checkbox"
                        checked={isChecked}
                        disabled={isOnLeave}
                        onChange={() => toggleSlot(slot)}
                        className="h-4 w-4 rounded border-zinc-300 text-orange-900 focus:ring-orange-500 disabled:opacity-50"
                      />
                    </div>
                  </label>
                );
              })}
            </div>
          ) : (
            <div className="rounded-lg border border-dashed border-zinc-200 px-3 py-4 text-center text-xs text-zinc-500">
              Tidak ada jadwal praktek reguler pada hari{' '}
              <span className="font-semibold text-zinc-700">
                {dayName || 'tersebut'}
              </span>
              .
            </div>
          )}
        </div>

        {/* Footer Tombol */}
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
            disabled={saving || daySlots.length === 0 || isOnLeave}
            className="rounded-lg bg-orange-900 px-4 py-2 text-xs font-medium text-white hover:bg-orange-800 disabled:opacity-60"
          >
            {saving ? 'Menyimpan...' : 'Simpan Status'}
          </button>
        </div>
      </form>
    </Modal>
  );
}