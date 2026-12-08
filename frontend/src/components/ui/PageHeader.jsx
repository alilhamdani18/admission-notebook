import { Plus } from 'lucide-react';

export default function PageHeader({
  title,
  subtitle,
  primaryActionLabel,
  onPrimaryAction,
  actions,
}) {
  return (
    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center sm:gap-4">
      <div className="min-w-0">
        <h1 className="text-lg font-semibold tracking-tight text-zinc-900 sm:text-xl">
          {title}
        </h1>
        {subtitle && (
          <p className="mt-1 text-xs text-zinc-500 sm:text-sm">{subtitle}</p>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {actions}

        {primaryActionLabel && onPrimaryAction && (
          <button
            type="button"
            onClick={onPrimaryAction}
            className="inline-flex w-full shrink-0 items-center justify-center gap-2 rounded-lg bg-orange-900 px-4 py-2.5 text-sm font-medium text-white shadow-xs transition hover:bg-orange-800 sm:w-auto sm:py-2"
          >
            <Plus size={16} />
            <span>{primaryActionLabel}</span>
          </button>
        )}
      </div>
    </div>
  );
}