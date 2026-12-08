import { useState, useRef } from 'react';
import { PACKAGE_KEYS, normalizePriceInput } from '../../utils/formatPrice';
import Modal from '../ui/Modal';

function buildInitialRoomForm(room) {
  const pkgForm = {};
  for (const { key, label, defaultStay } of PACKAGE_KEYS) {
    const existing = room?.packages?.[key] ?? {};
    pkgForm[key] = {
      label: existing.label ?? label,
      stay: existing.stay ?? defaultStay,
      amount: existing.amount != null ? String(existing.amount) : '',
    };
  }

  return {
    nightlyRate: room?.nightlyRate != null ? String(room.nightlyRate) : '',
    facilityNote: room?.facilityNote ?? '',
    packages: pkgForm,
  };
}

export default function RoomFormModal({ room, saving, onClose, onSubmit }) {
  const [form, setForm] = useState(() => buildInitialRoomForm(room));
  const nightlyInputRef = useRef(null);

  if (!room) return null;

  const handlePackageFieldChange = (pkgKey, field, value) => {
    setForm((prev) => ({
      ...prev,
      packages: {
        ...prev.packages,
        [pkgKey]: {
          ...prev.packages[pkgKey],
          [field]: value,
        },
      },
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (saving) return;
    await onSubmit(room, form);
  };

  return (
    <Modal
      isOpen={Boolean(room)}
      title={`Edit Paket & Kamar — ${room.name}`}
      onClose={onClose}
      maxWidthClass="max-w-lg"
      initialFocusRef={nightlyInputRef}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="mb-1 block text-xs font-medium text-zinc-700">
            Harga Kamar per Malam (Bebas Teks + Angka) *
          </label>
          <input
            ref={nightlyInputRef}
            type="text"
            required
            placeholder="Contoh: Rp 1200000 / malam"
            value={form.nightlyRate}
            onChange={(e) => setForm({ ...form, nightlyRate: e.target.value })}
            onBlur={(e) =>
              setForm((prev) => ({
                ...prev,
                nightlyRate: normalizePriceInput(e.target.value),
              }))
            }
            className="w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm focus:border-orange-400 focus:outline-none"
          />
        </div>

        <div className="space-y-2.5 border-t border-zinc-100 pt-3">
          <p className="text-xs font-semibold text-zinc-800">
            Perkiraan Biaya Paket Tindakan & Lama Rawat
          </p>

          {PACKAGE_KEYS.map((pkg) => {
            const currentPkg = form.packages[pkg.key] ?? {};
            return (
              <div
                key={pkg.key}
                className="grid grid-cols-1 gap-2 rounded-lg border border-zinc-100 bg-zinc-50/70 p-2.5 sm:grid-cols-12"
              >
                <div className="flex items-center text-xs font-medium text-zinc-800 sm:col-span-4">
                  {pkg.label}
                </div>
                <div className="sm:col-span-5">
                  <label className="mb-0.5 block text-[11px] text-zinc-500">
                    Biaya (Bebas Teks + Angka)
                  </label>
                  <input
                    type="text"
                    placeholder="Contoh: Rp 12000000"
                    value={currentPkg.amount ?? ''}
                    onChange={(e) =>
                      handlePackageFieldChange(pkg.key, 'amount', e.target.value)
                    }
                    onBlur={(e) =>
                      handlePackageFieldChange(
                        pkg.key,
                        'amount',
                        normalizePriceInput(e.target.value)
                      )
                    }
                    className="w-full rounded-md border border-zinc-200 bg-white px-2.5 py-1.5 text-xs focus:border-orange-400 focus:outline-none"
                  />
                </div>
                <div className="sm:col-span-3">
                  <label className="mb-0.5 block text-[11px] text-zinc-500">
                    Perawatan
                  </label>
                  <input
                    type="text"
                    placeholder="2 hari / ODC"
                    value={currentPkg.stay ?? ''}
                    onChange={(e) =>
                      handlePackageFieldChange(pkg.key, 'stay', e.target.value)
                    }
                    className="w-full rounded-md border border-zinc-200 bg-white px-2.5 py-1.5 text-xs focus:border-orange-400 focus:outline-none"
                  />
                </div>
              </div>
            );
          })}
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
            {saving ? 'Menyimpan...' : 'Simpan Perubahan'}
          </button>
        </div>
      </form>
    </Modal>
  );
}