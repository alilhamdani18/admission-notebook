import { Clock } from 'lucide-react';

export default function PracticingGroupBlock({ label, badgeClass, items }) {
  if (items.length === 0) return null;

  return (
    <div>
      <div className="flex items-center justify-between bg-zinc-50/90 px-5 py-2">
        <span
          className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${badgeClass}`}
        >
          {label}
        </span>
        <span className="text-[11px] text-zinc-500">{items.length} dokter</span>
      </div>
      <div className="divide-y divide-zinc-100">
        {items.map((doc) => (
          <div
            key={doc.id}
            className="flex flex-col justify-between gap-2 px-5 py-3 sm:flex-row sm:items-center"
          >
            <span className="text-sm font-medium text-zinc-900">
              {doc.name}
            </span>
            <div className="flex flex-wrap gap-1.5">
              {doc.activeSlots.map((slot) => (
                <span
                  key={slot}
                  className="inline-flex items-center gap-1 rounded bg-orange-50 px-2.5 py-0.5 text-xs font-medium text-orange-950"
                >
                  <Clock size={12} className="text-orange-700" />
                  {slot}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}