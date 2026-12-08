import { AlertCircle, Pin, UserCheck, Plane } from 'lucide-react';

export default function DashboardSummaryCards({
  loadingNotes,
  loadingDoctors,
  todayDay,
  handoverCount,
  pinnedCount,
  practicingCount,
  onLeaveCount,
}) {
  return (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      <div className="rounded-xl border border-rose-200/80 bg-white p-4 shadow-2xs">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-zinc-500">
            Operan Bisa Diselesaikan
          </span>
          <span className="rounded-lg bg-rose-50 p-2 text-rose-700">
            <AlertCircle size={16} />
          </span>
        </div>
        <p className="mt-2 text-2xl font-semibold text-rose-700">
          {loadingNotes ? '...' : handoverCount}
        </p>
        <p className="mt-0.5 text-xs text-zinc-500">Operan penting aktif</p>
      </div>

      <div className="rounded-xl border border-orange-200/80 bg-white p-4 shadow-2xs">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-zinc-500">
            Catatan Di-Pin
          </span>
          <span className="rounded-lg bg-orange-50 p-2 text-orange-900">
            <Pin size={16} />
          </span>
        </div>
        <p className="mt-2 text-2xl font-semibold text-orange-900">
          {loadingNotes ? '...' : pinnedCount}
        </p>
        <p className="mt-0.5 text-xs text-zinc-500">Dipin (non-operan aktif)</p>
      </div>

      <div className="rounded-xl border border-emerald-200/80 bg-white p-4 shadow-2xs">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-zinc-500">
            Dokter Praktek
          </span>
          <span className="rounded-lg bg-emerald-50 p-2 text-emerald-700">
            <UserCheck size={16} />
          </span>
        </div>
        <p className="mt-2 text-2xl font-semibold text-zinc-900">
          {loadingDoctors ? '...' : practicingCount}
        </p>
        <p className="mt-0.5 text-xs text-zinc-500">Aktif hari {todayDay}</p>
      </div>

      <div className="rounded-xl border border-amber-200/80 bg-white p-4 shadow-2xs">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-zinc-500">
            Dokter Cuti
          </span>
          <span className="rounded-lg bg-amber-50 p-2 text-amber-700">
            <Plane size={16} />
          </span>
        </div>
        <p className="mt-2 text-2xl font-semibold text-zinc-900">
          {loadingDoctors ? '...' : onLeaveCount}
        </p>
        <p className="mt-0.5 text-xs text-zinc-500">Sedang cuti hari ini</p>
      </div>
    </div>
  );
}