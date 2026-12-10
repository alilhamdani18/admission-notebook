import { LogOut, Loader2 } from 'lucide-react';
import Modal from './Modal';

export default function LogoutConfirmModal({
  isOpen,
  isSubmitting = false,
  onClose,
  onConfirm,
}) {
  return (
    <Modal
      isOpen={isOpen}
      title="Konfirmasi Logout"
      onClose={isSubmitting ? () => {} : onClose}
      maxWidthClass="max-w-sm"
    >
      <div className="space-y-4">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-orange-100 text-orange-700">
            <LogOut size={18} />
          </div>
          <div>
            <p className="text-sm font-medium text-zinc-900">
              Akhiri sesi aktif Anda saat ini?
            </p>
            <p className="mt-1 text-xs leading-relaxed text-zinc-500">
              Anda perlu memasukkan kembali username dan password untuk mengakses aplikasi setelah keluar.
            </p>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 border-t border-zinc-100 pt-4">
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="rounded-xl border border-zinc-200 bg-white px-3.5 py-2 text-xs font-medium text-zinc-700 transition hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isSubmitting}
            className="inline-flex items-center gap-1.5 rounded-xl bg-linear-to-r from-orange-500 to-amber-600 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:from-orange-600 hover:to-amber-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? (
              <>
                <Loader2 size={14} className="animate-spin" />
                <span>Keluar...</span>
              </>
            ) : (
              <>
                <LogOut size={14} />
                <span>Ya, Logout</span>
              </>
            )}
          </button>
        </div>
      </div>
    </Modal>
  );
}