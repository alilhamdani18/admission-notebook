import { Pencil, Trash2, Layers } from 'lucide-react';
import { UPGRADE_TIERS, formatPriceText } from '../../utils/formatPrice';
import EmptyState from '../ui/EmptyState';

export default function CaseUpgradeGrid({
  cases,
  hasSearch,
  onEditCase,
  onDeleteCase,
  onResetSearch,
}) {
  if (cases.length === 0) {
    return (
      <div className="rounded-xl border border-zinc-200 bg-white shadow-2xs">
        <EmptyState
          icon={Layers}
          title="Kasus kenaikan kelas tidak ditemukan"
          description="Tidak ada kasus kenaikan kelas yang cocok dengan pencarian."
          onReset={hasSearch ? onResetSearch : undefined}
        />
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
      {cases.map((item) => (
        <div
          key={item.id}
          className="overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-2xs"
        >
          <div className="flex items-start justify-between gap-2 border-b border-zinc-200 bg-sky-50/70 px-3.5 py-2.5">
            <h2 className="text-xs font-bold tracking-wide text-zinc-900 uppercase">
              {item.caseName}
            </h2>
            <div className="flex shrink-0 items-center gap-1">
              <button
                type="button"
                onClick={() => onEditCase(item)}
                title="Edit tarif kasus"
                className="rounded p-1 text-zinc-500 hover:bg-white hover:text-orange-900"
              >
                <Pencil size={13} />
              </button>
              <button
                type="button"
                onClick={() => onDeleteCase(item)}
                title="Hapus kasus"
                className="rounded p-1 text-zinc-500 hover:bg-white hover:text-rose-700"
              >
                <Trash2 size={13} />
              </button>
            </div>
          </div>

          <table className="w-full border-collapse text-xs">
            <thead>
              <tr className="border-b border-zinc-200 bg-zinc-50/80 text-[11px] font-semibold text-zinc-600">
                <th className="w-28 border-r border-zinc-200 px-3 py-2 text-left">
                  KLS.
                </th>
                <th className="px-3 py-2 text-right">TARIF NAIK KELAS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200">
              {UPGRADE_TIERS.map((tier) => (
                <tr key={tier} className="hover:bg-orange-50/30">
                  <td className="border-r border-zinc-200 px-3 py-2 font-semibold text-zinc-800">
                    {tier}
                  </td>
                  <td className="px-3 py-2 text-right font-semibold text-zinc-900">
                    {formatPriceText(item.rates?.[tier])}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ))}
    </div>
  );
}