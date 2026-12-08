import { AlertTriangle } from 'lucide-react';
import SearchInput from '../ui/SearchInput';

export default function NoteFilterBar({
  categories,
  searchQuery,
  onSearchChange,
  selectedCategory,
  onSelectCategory,
  onlyImportant,
  onToggleImportant,
}) {
  return (
    <div className="space-y-3 rounded-xl border border-orange-200/70 bg-white p-3.5 shadow-2xs sm:p-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <SearchInput
          value={searchQuery}
          onChange={onSearchChange}
          placeholder="Cari judul, isi catatan, atau kategori..."
          ariaLabel="Cari catatan"
        />

        <button
          type="button"
          onClick={onToggleImportant}
          className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
            onlyImportant
              ? 'border-amber-300 bg-amber-50 text-amber-900'
              : 'border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-50'
          }`}
        >
          <AlertTriangle size={14} className="text-amber-600" />
          <span>Handover Penting</span>
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-1.5 border-t border-zinc-100 pt-3">
        {categories.map((cat) => {
          const active = selectedCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => onSelectCategory(cat)}
              className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                active
                  ? 'bg-orange-900 text-white'
                  : 'bg-zinc-100 text-zinc-600 hover:bg-orange-50 hover:text-orange-900'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>
    </div>
  );
}