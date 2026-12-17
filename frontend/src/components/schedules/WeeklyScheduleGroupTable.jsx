import { Users } from 'lucide-react';
import { DAYS_OF_WEEK } from '@backend/services/doctorScheduleServices';
import { getDayNameFromDate } from '../../utils/scheduleDate';

const parseDoctorId = (rawId) => {
  const str = String(rawId ?? '').trim().toLowerCase();
  const match = str.match(/^([a-z]+(?:-[a-z]+)*)-(\d+)$/i);

  if (match) {
    return {
      prefix: match[1],
      num: Number(match[2]),
      raw: str,
    };
  }

  return {
    prefix: str,
    num: Number.MAX_SAFE_INTEGER,
    raw: str,
  };
};

const compareDoctorId = (a, b) => {
  const pa = parseDoctorId(a?.id);
  const pb = parseDoctorId(b?.id);

  if (pa.prefix !== pb.prefix) {
    return pa.prefix.localeCompare(pb.prefix, 'id', { sensitivity: 'base' });
  }

  if (pa.num !== pb.num) {
    return pa.num - pb.num;
  }

  return pa.raw.localeCompare(pb.raw, 'id', {
    numeric: true,
    sensitivity: 'base',
  });
};

export default function WeeklyScheduleGroupTable({
  title,
  badgeStyle,
  doctors,
  selectedDate,
}) {
  if (!Array.isArray(doctors) || doctors.length === 0) return null;

  const sortedDoctors = [...doctors].sort(compareDoctorId);
  const selectedDay = selectedDate ? getDayNameFromDate(selectedDate) : '';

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
          {sortedDoctors.length} nama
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
            {sortedDoctors.map((doc, idx) => (
              <tr key={doc.id} className="align-top hover:bg-orange-50/25">
                <td className="border-r border-zinc-100 px-3 py-3 text-center font-medium text-zinc-500">
                  {idx + 1}
                </td>
                <td className="border-r border-zinc-100 px-3 py-3 font-medium text-zinc-900">
                  <div>{doc.name}</div>
                  {doc.clinic && (
                    <div className="mt-0.5 text-[11px] font-normal text-zinc-500">
                      {doc.clinic}
                    </div>
                  )}
                </td>
                {DAYS_OF_WEEK.map((day) => {
                  const slots = doc.scheduleByDay?.[day] || [];
                  const hasTumbang =
                    Array.isArray(doc.tumbangDays) &&
                    doc.tumbangDays.includes(day);

                  const isSelectedDay = selectedDate && day === selectedDay;
                  const inactiveOnSelectedDay =
                    isSelectedDay && Array.isArray(doc.inactiveSlots)
                      ? doc.inactiveSlots
                      : [];
                  const leaveOnSelectedDay = Boolean(
                    isSelectedDay && doc.isOnLeave
                  );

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

                      {leaveOnSelectedDay && (
                        <div className="mb-1 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-900">
                          CUTI ({selectedDate})
                        </div>
                      )}

                      {slots.length > 0 ? (
                        <div className="space-y-1">
                          {slots.map((slot) => {
                            const isSlotInactive =
                              leaveOnSelectedDay ||
                              inactiveOnSelectedDay.includes(slot);

                            return (
                              <div
                                key={slot}
                                className={`rounded px-1.5 py-0.5 font-medium ${
                                  isSlotInactive
                                    ? 'bg-rose-50 text-rose-700 line-through'
                                    : 'bg-orange-50/90 text-zinc-800'
                                }`}
                              >
                                {slot}
                              </div>
                            );
                          })}
                        </div>
                      ) : (
                        !hasTumbang &&
                        !leaveOnSelectedDay && (
                          <span className="text-zinc-300">-</span>
                        )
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