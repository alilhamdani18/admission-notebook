export default function AsyncPageState({
  loading,
  errorMsg,
  loadingText = 'Memuat data...',
  children,
}) {
  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-12 text-center text-sm text-zinc-500">
        {loadingText}
      </div>
    );
  }

  if (errorMsg) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-6">
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          {errorMsg}
        </div>
      </div>
    );
  }

  return children;
}