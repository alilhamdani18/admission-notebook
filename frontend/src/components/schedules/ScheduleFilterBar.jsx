import { Search, X } from 'lucide-react';

const STATUS_TABS = ['Semua', 'Sedang Praktek', 'Cuti', 'Tidak Praktek'];

const TODAY_GROUP_TABS = [
  { key: 'Semua', label: 'Semua Kelompok' },
  { key: 'Obgyn', label: 'Dokter Obgyn' },
  { key: 'Anak', label: 'Dokter Anak' },
  { key: 'Lainnya', label: 'Dokter Spesialis Lain & Terapis' },
];

const WEEKLY_GROUP_TABS = [
  { key: 'Semua', label: 'Semua' },
  { key: 'Obgyn', label: 'Obgyn' },
  { key: 'Anak', label: 'dr. Anak' },
  { key: 'Lainnya', label: 'Lainnya' },
];

export default function ScheduleFilterBar({
  viewMode = 'today',
  searchQuery = '',
  onSearchChange = () => {},
  statusFilter = 'Semua',
  onStatusFilterChange = () => {},
  groupFilter = 'Semua',
  onGroupFilterChange = () => {},
}) {
  if (viewMode === 'weekly') {
    return (
      <div className="flex flex-col gap-3 rounded-xl border border-orange-200/70 bg-white p-4 shadow-2xs sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1">
          <Search
            size={16}
            className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-zinc-400"
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Cari nama dokter atau terapis..."
            aria-label="Cari nama dokter atau terapis"
            className="w-full rounded-lg border border-zinc-200 bg-[#FAFAFA] py-2 pr-9 pl-10 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-orange-400 focus:bg-white focus:ring-2 focus:ring-orange-100 focus:outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="Hapus pencarian"
              className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-md p-1 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700"
            >
              <X size={14} />
            </button>
          )}
        </div>

        <div className="flex flex-wrap gap-1.5">
          {WEEKLY_GROUP_TABS.map((grp) => {
            const active = groupFilter === grp.key;
            return (
              <button
                key={grp.key}
                type="button"
                onClick={() => onGroupFilterChange(grp.key)}
                className={`rounded-md px-3 py-1.5 text-xs transition ${
                  active
                    ? 'bg-orange-100 font-semibold text-orange-950'
                    : 'bg-zinc-50 text-zinc-600 hover:bg-orange-50/70'
                }`}
              >
                {grp.label}
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3 rounded-xl border border-orange-200/70 bg-white p-4 shadow-2xs">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="relative flex-1">
          <Search
            size={16}
            className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-zinc-400"
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Cari nama dokter, spesialis, atau unit..."
            aria-label="Cari nama dokter, spesialis, atau unit"
            className="w-full rounded-lg border border-zinc-200 bg-[#FAFAFA] py-2 pr-9 pl-10 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-orange-400 focus:bg-white focus:ring-2 focus:ring-orange-100 focus:outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="Hapus pencarian"
              className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-md p-1 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700"
            >
              <X size={14} />
            </button>
          )}
        </div>

        <div className="flex flex-wrap gap-1.5">
          {STATUS_TABS.map((tab) => {
            const active = statusFilter === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => onStatusFilterChange(tab)}
                className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${
                  active
                    ? 'bg-orange-900 text-white'
                    : 'bg-zinc-100 text-zinc-600 hover:bg-orange-50 hover:text-orange-900'
                }`}
              >
                {tab}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-1.5 border-t border-zinc-100 pt-3">
        {TODAY_GROUP_TABS.map((grp) => {
          const active = groupFilter === grp.key;
          return (
            <button
              key={grp.key}
              type="button"
              onClick={() => onGroupFilterChange(grp.key)}
              className={`rounded-md px-3 py-1 text-xs transition ${
                active
                  ? 'bg-orange-100 font-semibold text-orange-950'
                  : 'bg-zinc-50 text-zinc-600 hover:bg-orange-50/70'
              }`}
            >
              {grp.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}