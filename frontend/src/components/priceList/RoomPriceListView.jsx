import { Pencil, Info } from 'lucide-react';
import { PACKAGE_KEYS, formatPriceText } from '../../utils/formatPrice';

export default function RoomPricelistView({
  rooms,
  staySummaryRow,
  cutoffTime,
  terms,
  onEditRoom,
}) {
  return (
    <div className="space-y-6">
      <div className="overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-2xs">
        <div className="border-b border-zinc-200 bg-orange-50/60 px-4 py-3">
          <h2 className="text-sm font-semibold text-zinc-900">
            Perkiraan Biaya Perawatan & Lama Rawat per Ruang
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-center text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-zinc-200 bg-zinc-50 font-semibold text-zinc-800">
                <th className="border-r border-zinc-200 px-3 py-2.5 text-left">
                  JENIS / RUANG
                </th>
                {PACKAGE_KEYS.map((pkg) => (
                  <th
                    key={pkg.key}
                    className="border-r border-zinc-200 px-3 py-2.5 uppercase"
                  >
                    {pkg.label}
                  </th>
                ))}
                <th className="w-16 px-3 py-2.5 text-center">EDIT</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200">
              {rooms.map((room) => (
                <tr key={room.id} className="hover:bg-orange-50/30">
                  <td className="border-r border-zinc-200 px-3 py-2.5 text-left font-semibold text-zinc-900">
                    {room.name}
                  </td>
                  {PACKAGE_KEYS.map((pkg) => (
                    <td
                      key={pkg.key}
                      className="border-r border-zinc-200 px-3 py-2.5"
                    >
                      {formatPriceText(room.packages?.[pkg.key]?.amount)}
                    </td>
                  ))}
                  <td className="px-3 py-2.5 text-center">
                    <button
                      type="button"
                      onClick={() => onEditRoom(room)}
                      title={`Edit paket & harga kamar ${room.name}`}
                      className="rounded p-1 text-zinc-500 hover:bg-orange-100 hover:text-orange-900"
                    >
                      <Pencil size={13} />
                    </button>
                  </td>
                </tr>
              ))}

              <tr className="bg-amber-50/50 font-medium text-zinc-800">
                <td className="border-r border-zinc-200 px-3 py-2.5 text-left font-semibold">
                  PERAWATAN
                </td>
                {staySummaryRow.map((stay, idx) => (
                  <td
                    key={PACKAGE_KEYS[idx].key}
                    className="border-r border-zinc-200 px-3 py-2.5"
                  >
                    {stay}
                  </td>
                ))}
                <td className="px-3 py-2.5" />
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Harga Kamar per Malam + Ketentuan Umum */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-2xs">
          <div className="flex items-center justify-between border-b border-zinc-200 bg-orange-50/60 px-4 py-3">
            <h3 className="text-sm font-semibold text-zinc-900">
              Harga Kamar per Malam
            </h3>
            <span className="text-xs text-zinc-500">
              Pedoman pukul {cutoffTime}
            </span>
          </div>

          <table className="w-full border-collapse text-sm">
            <tbody className="divide-y divide-zinc-100">
              {rooms.map((room) => (
                <tr key={room.id} className="hover:bg-orange-50/30">
                  <td className="px-4 py-2.5 font-medium text-zinc-900">
                    {room.name}
                  </td>
                  <td className="px-4 py-2.5 text-right font-semibold text-zinc-900">
                    {formatPriceText(room.nightlyRate)}
                  </td>
                  <td className="w-14 px-3 py-2.5 text-center">
                    <button
                      type="button"
                      onClick={() => onEditRoom(room)}
                      title="Ubah harga kamar"
                      className="rounded p-1 text-zinc-500 hover:bg-orange-100 hover:text-orange-900"
                    >
                      <Pencil size={13} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-2xs">
          <div className="flex items-center gap-2 border-b border-zinc-100 pb-2.5">
            <Info size={16} className="text-orange-800" />
            <h3 className="text-sm font-semibold text-zinc-900">
              Ketentuan Umum
            </h3>
          </div>

          <ul className="mt-3 space-y-2 text-xs leading-relaxed text-zinc-600">
            {terms.map((term, i) => (
              <li key={i} className="flex items-start gap-2">
                <span className="font-semibold text-zinc-800">{i + 1}.</span>
                <span>{term}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}