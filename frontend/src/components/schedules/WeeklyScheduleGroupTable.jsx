import { Users } from 'lucide-react';
import { DAYS_OF_WEEK } from '@backend/services/doctorScheduleServices';

export default function WeeklyScheduleGroupTable({
  title,
  badgeStyle,
  doctors,
}) {
  if (doctors.length === 0) return null;

  return (
    <section className="overflow-hidden rounded-xl border border-zinc-200/80 bg-white shadow-2xs">
      <div className="flex items-center justify-between border-b border-zinc-200/80 bg-orange-50/60 px-4 py-3">
        <span
          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${badgeStyle}`}
        >
          <Users size={12} />
          {title}
        </span>
        <span className="text-xs font-medium text-zinc-600">
          {doctors.length} nama
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-zinc-200/80 bg-zinc-50 text-xs font-semibold text-zinc-700">
              <th className="w-12 border-r border-zinc-100 px-3 py-2.5 text-center">
                No
              </th>
              <th className="min-w-52 border-r border-zinc-100 px-3 py-2.5">
                Nama
              </th>
              {DAYS_OF_WEEK.map((day) => (
                <th
                  key={day}
                  className="min-w-36 border-r border-zinc-100 px-3 py-2.5 text-center last:border-r-0"
                >
                  {day}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100">
            {doctors.map((doc, idx) => (
              <tr key={doc.id} className="align-top hover:bg-orange-50/25">
                <td className="border-r border-zinc-100 px-3 py-3 text-center font-medium text-zinc-500">
                  {idx + 1}
                </td>
                <td className="border-r border-zinc-100 px-3 py-3 font-medium text-zinc-900">
                  {doc.name}
                </td>
                {DAYS_OF_WEEK.map((day) => {
                  const slots = doc.scheduleByDay?.[day] || [];
                  const hasTumbang =
                    Array.isArray(doc.tumbangDays) &&
                    doc.tumbangDays.includes(day);

                  return (
                    <td
                      key={day}
                      className="border-r border-zinc-100 px-3 py-3 text-center text-xs last:border-r-0"
                    >
                      {hasTumbang && (
                        <div className="mb-1 rounded bg-purple-100 px-1.5 py-0.5 text-[11px] font-semibold text-purple-900">
                          TUMBANG
                        </div>
                      )}
                      {slots.length > 0 ? (
                        <div className="space-y-1">
                          {slots.map((slot) => (
                            <div
                              key={slot}
                              className="rounded bg-orange-50/90 px-1.5 py-0.5 font-medium text-zinc-800"
                            >
                              {slot}
                            </div>
                          ))}
                        </div>
                      ) : (
                        !hasTumbang && <span className="text-zinc-300">-</span>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}