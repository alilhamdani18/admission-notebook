import { Link } from 'react-router';
import { UserCheck, Plane, UserX } from 'lucide-react';
import PracticingGroupBlock from './PracticingGroupBlock';

export default function DoctorStatusOverview({
  todayDay,
  loading,
  errorMsg,
  doctorOverview,
  practicingByGroup,
}) {
  if (errorMsg) {
    return (
      <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
        {errorMsg}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      {/* Kolom Kiri (2/3): Dokter Praktek Hari Ini */}
      <section className="overflow-hidden rounded-xl border border-zinc-200/80 bg-white shadow-2xs lg:col-span-2">
        <div className="flex items-center justify-between border-b border-zinc-100 bg-orange-50/60 px-5 py-3.5">
          <div className="flex items-center gap-2">
            <UserCheck size={16} className="text-emerald-700" />
            <h2 className="text-sm font-semibold text-zinc-900">
              Dokter Praktek Hari Ini ({todayDay})
            </h2>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xs font-medium text-zinc-500">
              {loading ? '...' : `${doctorOverview.practicing.length} dokter`}
            </span>
            <Link
              to="/doctors-schedules"
              className="text-xs font-medium text-orange-900 hover:underline"
            >
              Atur Jadwal
            </Link>
          </div>
        </div>

        {loading ? (
          <div className="px-5 py-8 text-center text-sm text-zinc-500">
            Memuat jadwal dokter dari Supabase...
          </div>
        ) : doctorOverview.practicing.length > 0 ? (
          <div className="divide-y divide-zinc-100">
            <PracticingGroupBlock
              label="Dokter Anak"
              badgeClass="border-sky-200 bg-sky-50 text-sky-800"
              items={practicingByGroup.anak}
            />
            <PracticingGroupBlock
              label="Obgyn"
              badgeClass="border-rose-200 bg-rose-50 text-rose-800"
              items={practicingByGroup.obgyn}
            />
            <PracticingGroupBlock
              label="Lain-lain"
              badgeClass="border-zinc-200 bg-zinc-100 text-zinc-700"
              items={practicingByGroup.other}
            />
          </div>
        ) : (
          <div className="px-5 py-8 text-center text-sm text-zinc-500">
            Tidak ada dokter yang terjadwal praktek hari ini.
          </div>
        )}
      </section>

      {/* Kolom Kanan (1/3): Dokter Cuti & Tidak Praktek */}
      <div className="space-y-6">
        <section className="overflow-hidden rounded-xl border border-amber-200/80 bg-white shadow-2xs">
          <div className="flex items-center justify-between border-b border-amber-100 bg-amber-50/70 px-4 py-3">
            <div className="flex items-center gap-2">
              <Plane size={15} className="text-amber-700" />
              <h2 className="text-sm font-semibold text-zinc-900">
                Dokter Cuti
              </h2>
            </div>
            <span className="text-xs font-medium text-amber-900">
              {loading ? '...' : doctorOverview.onLeave.length}
            </span>
          </div>

          {loading ? (
            <p className="px-4 py-6 text-center text-xs text-zinc-500">
              Memuat data cuti...
            </p>
          ) : doctorOverview.onLeave.length > 0 ? (
            <ul className="divide-y divide-zinc-100">
              {doctorOverview.onLeave.map((doc) => (
                <li key={doc.id} className="px-4 py-3">
                  <p className="text-sm font-medium text-zinc-900">
                    {doc.name}
                  </p>
                  <p className="mt-0.5 text-xs text-amber-800">
                    {doc.leave.from} s.d. {doc.leave.to}
                    {doc.leave.note ? ` — ${doc.leave.note}` : ''}
                  </p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="px-4 py-6 text-center text-xs text-zinc-500">
              Tidak ada dokter yang sedang cuti hari ini.
            </p>
          )}
        </section>

        <section className="overflow-hidden rounded-xl border border-zinc-200/80 bg-white shadow-2xs">
          <div className="flex items-center justify-between border-b border-zinc-100 bg-zinc-50 px-4 py-3">
            <div className="flex items-center gap-2">
              <UserX size={15} className="text-zinc-600" />
              <h2 className="text-sm font-semibold text-zinc-900">
                Dokter Tidak Praktek
              </h2>
            </div>
            <span className="text-xs font-medium text-zinc-600">
              {loading ? '...' : doctorOverview.notPracticing.length}
            </span>
          </div>

          {loading ? (
            <p className="px-4 py-6 text-center text-xs text-zinc-500">
              Memuat status tidak praktek...
            </p>
          ) : doctorOverview.notPracticing.length > 0 ? (
            <ul className="max-h-72 divide-y divide-zinc-100 overflow-y-auto">
              {doctorOverview.notPracticing.map((doc) => (
                <li key={doc.id} className="px-4 py-2.5">
                  <p className="text-sm font-medium text-zinc-800">
                    {doc.name}
                  </p>
                  <p className="text-xs text-zinc-500">{doc.reason}</p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="px-4 py-6 text-center text-xs text-zinc-500">
              Semua dokter memiliki jadwal praktek hari ini.
            </p>
          )}
        </section>
      </div>
    </div>
  );
}