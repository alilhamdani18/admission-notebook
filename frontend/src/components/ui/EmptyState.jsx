import { Inbox } from 'lucide-react';

export default function EmptyState({
  icon: Icon = Inbox,
  title,
  description,
  resetLabel = 'Reset pencarian',
  onReset,
}) {
  return (
    <div className="mx-auto flex max-w-sm flex-col items-center px-4 py-12 text-center">
      <Icon size={28} className="text-zinc-300" />
      <p className="mt-2 text-sm font-medium text-zinc-700">{title}</p>
      {description && (
        <p className="mt-1 text-xs text-zinc-500">{description}</p>
      )}
      {onReset && (
        <button
          type="button"
          onClick={onReset}
          className="mt-3 rounded-lg border border-orange-200 bg-orange-50/70 px-3 py-1.5 text-xs font-medium text-orange-900 transition hover:bg-orange-100"
        >
          {resetLabel}
        </button>
      )}
    </div>
  );
}