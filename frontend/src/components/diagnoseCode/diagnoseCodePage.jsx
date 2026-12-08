import { Plus } from 'lucide-react';

export default function IcdPageHeader({ onAddClick }) {
  return (
    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center sm:gap-4">
      <div className="min-w-0">
        <h1 className="text-lg font-semibold tracking-tight text-zinc-900 sm:text-xl">
          Kode Diagnosa ICD-10
        </h1>
        <p className="mt-1 text-xs text-zinc-500 sm:text-sm">
          Referensi kode diagnosis rawat inap, IGD, dan catatan admisi dari database.
        </p>
      </div>

      <button
        type="button"
        onClick={onAddClick}
        className="inline-flex w-full shrink-0 items-center justify-center gap-2 rounded-lg bg-orange-900 px-4 py-2.5 text-sm font-medium text-white shadow-xs transition hover:bg-orange-800 sm:w-auto sm:py-2"
      >
        <Plus size={16} />
        <span>Tambah Kode</span>
      </button>
    </div>
  );
}