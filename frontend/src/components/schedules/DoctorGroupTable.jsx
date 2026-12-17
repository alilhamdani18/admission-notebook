import { Clock, MapPin, Users } from 'lucide-react';

export default function DoctorGroupTable({
  title,
  subtitle,
  badgeStyle,
  doctors,
  activeDay,
  selectedDate,
  onOpenInactiveModal,
  onClearInactiveDate,
  onOpenLeaveModal,
}) {
  if (doctors.length === 0) return null;

  return (
    <section className="overflow-hidden rounded-xl border border-zinc-200/80 bg-white shadow-2xs">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-200/80 bg-orange-50/60 px-4 py-3">
        <div className="flex items-center gap-2.5">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${badgeStyle}`}
          >
            <Users size={12} />
            {title}
          </span>
          {subtitle && <span className="text-xs text-zinc-500">{subtitle}</span>}
        </div>
        <span className="text-xs font-medium text-zinc-600">
          {doctors.length} tenaga medis
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-zinc-100 bg-zinc-50/70 text-[11px] font-semibold tracking-wider text-zinc-500 uppercase">
              <th className="w-12 px-4 py-2.5 text-center">No</th>
              <th className="min-w-55 px-4 py-2.5">Nama & Spesialis</th>
              <th className="min-w-42.5 px-4 py-2.5">Unit / Poli</th>
              <th className="min-w-55 px-4 py-2.5">Jam Hari {activeDay}</th>
              <th className="min-w-65 px-4 py-2.5">Status & Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100">
            {doctors.map((doc, idx) => {
              const statusBadgeStyle =
                doc.status === 'Sedang Praktek'
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : doc.status === 'Praktek Sebagian'
                    ? 'bg-sky-50 text-sky-800 border-sky-200'
                    : doc.status === 'Cuti'
                      ? 'bg-amber-50 text-amber-800 border-amber-200'
                      : 'bg-zinc-100 text-zinc-600 border-zinc-200';

              const otherInactiveDates = Object.entries(
                doc.inactiveSlotsByDate || {}
              ).filter(
                ([dateKey, slots]) =>
                  dateKey !== selectedDate &&
                  Array.isArray(slots) &&
                  slots.length > 0
              );

              return (
                <tr
                  key={doc.id}
                  className="align-top transition-colors hover:bg-orange-50/30"
                >
                  <td className="px-4 py-3.5 text-center font-medium text-zinc-500">
                    {idx + 1}
                  </td>
                  <td className="px-4 py-3.5">
                    <p className="font-medium text-zinc-900">{doc.name}</p>
                    <p className="text-xs text-zinc-500">{doc.specialty}</p>
                  </td>
                  <td className="px-4 py-3.5 text-zinc-700">
                    <div className="inline-flex items-center gap-1.5 text-xs">
                      <MapPin size={13} className="shrink-0 text-orange-700" />
                      <span>{doc.clinic}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3.5">
                    {doc.daySlots.length > 0 ? (
                      <div className="space-y-1">
                        {doc.daySlots.map((slot, slotIdx) => {
                          const slotInactive =
                            doc.isOnLeave || doc.inactiveSlots.includes(slot);

                          return (
                            <div
                              key={slot}
                              className={`inline-flex items-center gap-1.5 rounded px-2 py-0.5 text-xs font-medium ${
                                slotInactive
                                  ? 'bg-rose-50 text-rose-700 line-through'
                                  : 'bg-orange-50 text-orange-950'
                              }`}
                            >
                              <Clock
                                size={12}
                                className={
                                  slotInactive
                                    ? 'text-rose-500'
                                    : 'text-orange-700'
                                }
                              />
                              <span>{slot}</span>
                              {doc.daySlots.length > 1 && (
                                <span className="rounded bg-white/80 px-1 py-0.5 text-[10px] font-normal text-zinc-500 no-underline">
                                  Sesi {slotIdx + 1}
                                </span>
                              )}
                              {!doc.isOnLeave &&
                                doc.inactiveSlots.includes(slot) && (
                                  <span className="text-[10px] font-semibold text-rose-700 no-underline">
                                    (Tidak praktek)
                                  </span>
                                )}
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <span className="text-xs text-zinc-400">
                        Tidak ada jam praktek
                      </span>
                    )}

                    {doc.isTumbangToday && (
                      <p className="mt-1.5 text-[11px] font-medium text-purple-700">
                        Info jadwal: TUMBANG hari {activeDay}
                      </p>
                    )}
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${statusBadgeStyle}`}
                      >
                        {doc.status}
                      </span>

                      <button
                        type="button"
                        onClick={() => onOpenInactiveModal(doc)}
                        className="rounded-md border border-zinc-200 px-2 py-0.5 text-[11px] text-zinc-700 hover:bg-zinc-100"
                      >
                        {doc.inactiveSlots.length > 0
                          ? 'Atur Tidak Praktek'
                          : 'Set Tidak Praktek'}
                      </button>

                      {!doc.isOnLeave && doc.inactiveSlots.length > 0 && (
                        <button
                          type="button"
                          onClick={() => onClearInactiveDate(doc.id)}
                          className="rounded-md border border-emerald-200 bg-emerald-50/70 px-2 py-0.5 text-[11px] font-medium text-emerald-800 hover:bg-emerald-100"
                        >
                          Aktifkan Semua
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => onOpenLeaveModal(doc)}
                        className="rounded-md border border-amber-200 bg-amber-50/70 px-2 py-0.5 text-[11px] font-medium text-amber-900 hover:bg-amber-100"
                      >
                        {doc.leave ? 'Edit Cuti' : 'Jadwal Cuti'}
                      </button>
                    </div>

                    {doc.isOnLeave && doc.leave && (
                      <p className="mt-1.5 text-xs text-amber-800">
                        Cuti {doc.leave.from} s.d. {doc.leave.to}
                        {doc.leave.note ? ` — ${doc.leave.note}` : ''}
                      </p>
                    )}

                    {!doc.isOnLeave && doc.inactiveSlots.length > 0 && (
                      <p className="mt-1.5 text-xs text-rose-700">
                        Tidak praktek ({selectedDate}):{' '}
                        {doc.inactiveSlots.join(', ')}
                      </p>
                    )}

                    {otherInactiveDates.length > 0 && (
                      <p className="mt-1 text-[11px] text-zinc-500">
                        Tanggal lain:{' '}
                        {otherInactiveDates
                          .map(
                            ([dateKey, slots]) =>
                              `${dateKey} (${slots.join(', ')})`
                          )
                          .join(' • ')}
                      </p>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}