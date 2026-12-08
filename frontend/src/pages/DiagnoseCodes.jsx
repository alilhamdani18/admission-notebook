import { useState, useMemo, useEffect, useRef } from 'react';
import {
  Search,
  X,
  Copy,
  Check,
  Plus,
  FileSpreadsheet,
  Pencil,
  ShieldCheck,
} from 'lucide-react';
import { INITIAL_ICD_CODES } from '../data/icd10Data';
import {
  getIcdCodes,
  createIcdCode,
  updateIcdCode,
  seedIcdCodes,
} from '@backend/services/diagnoseCodeServices';

const EMPTY_FORM = {
  code: '',
  category: 'Umum',
  name: '',
  description: '',
  bpjsNote: '',
};

export default function DiagnoseCode() {
  const [icdList, setIcdList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const [searchQuery, setSearchQuery] = useState('');
  const [bpjsOnly, setBpjsOnly] = useState(false);
  const [copiedCode, setCopiedCode] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [formData, setFormData] = useState(EMPTY_FORM);

  const codeInputRef = useRef(null);

  // Ambil data dari tabel icd10_codes di Supabase
  useEffect(() => {
    let isMounted = true;

    const loadIcdData = async () => {
      try {
        setLoading(true);
        setErrorMsg('');
        const rows = await getIcdCodes();

        if (rows.length === 0) {
          const seeded = await seedIcdCodes(INITIAL_ICD_CODES);
          if (isMounted) setIcdList(seeded);
        } else if (isMounted) {
          setIcdList(rows);
        }
      } catch (err) {
        if (isMounted) {
          setErrorMsg(err.message || 'Gagal memuat data ICD-10 dari Supabase.');
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    loadIcdData();
    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    if (!isModalOpen) return;

    const timer = setTimeout(() => {
      codeInputRef.current?.focus();
    }, 50);

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      setIsModalOpen(false);
      setEditingItem(null);
      setFormData(EMPTY_FORM);
    }
  };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isModalOpen]);

  // Filter berdasarkan kata kunci pencarian & filter BPJS
  const filteredCodes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return icdList.filter((item) => {
      const hasBpjsNote = Boolean(item.bpjsNote && item.bpjsNote.trim());
      if (bpjsOnly && !hasBpjsNote) return false;

      if (!q) return true;

      return (
        item.code.toLowerCase().includes(q) ||
        item.name.toLowerCase().includes(q) ||
        (item.description || '').toLowerCase().includes(q) ||
        (item.bpjsNote || '').toLowerCase().includes(q)
      );
    });
  }, [icdList, searchQuery, bpjsOnly]);

  const handleCopyCode = async (code) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(code);
      setTimeout(() => setCopiedCode(null), 1500);
    } catch {
      // Abaikan jika izin clipboard dibatasi
    }
  };

  const handleOpenAddModal = () => {
    setEditingItem(null);
    setFormData(EMPTY_FORM);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (item) => {
    setEditingItem(item);
    setFormData({
      code: item.code,
      category: item.category || 'Umum',
      name: item.name,
      description: item.description === '-' ? '' : item.description || '',
      bpjsNote: item.bpjsNote || '',
    });
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingItem(null);
    setFormData(EMPTY_FORM);
  };

  // Simpan kode ICD-10 baru atau hasil edit ke Supabase
  const handleSaveIcd = async (e) => {
    e.preventDefault();
    if (!formData.code.trim() || !formData.name.trim() || saving) return;

    const normalizedData = {
      code: formData.code.trim().toUpperCase(),
      category: (formData.category || 'Umum').trim(),
      name: formData.name.trim(),
      description: formData.description.trim() || '-',
      bpjsNote: formData.bpjsNote.trim(),
    };

    try {
      setSaving(true);

      if (editingItem) {
        const updated = await updateIcdCode(editingItem.id, normalizedData);
        setIcdList((prev) =>
          prev.map((item) => (item.id === updated.id ? updated : item))
        );
      } else {
        const created = await createIcdCode({
          id: Date.now(),
          ...normalizedData,
        });
        setIcdList((prev) => [created, ...prev]);
      }

      handleCloseModal();
    } catch (err) {
      alert(`Gagal menyimpan data ICD-10: ${err.message}`);
    } finally {
      setSaving(false);
    }
  };

  const renderCodeBadge = (code) => (
    <div className="inline-flex shrink-0 items-center gap-1.5 rounded-md border border-orange-200 bg-orange-50 px-2.5 py-1 font-mono text-xs font-semibold text-orange-900">
      <span>{code}</span>
      <button
        type="button"
        onClick={() => handleCopyCode(code)}
        title={copiedCode === code ? 'Tersalin' : 'Salin kode ICD-10'}
        aria-label={`Salin kode ${code}`}
        className="ml-0.5 rounded p-1 text-orange-600 transition hover:bg-orange-200/70 hover:text-orange-950"
      >
        {copiedCode === code ? (
          <Check size={13} className="text-emerald-600" />
        ) : (
          <Copy size={13} />
        )}
      </button>
    </div>
  );

  const renderBpjsBadge = (bpjsNote) => {
    if (!bpjsNote || !bpjsNote.trim()) {
      return <span className="text-xs text-zinc-400">-</span>;
    }

    return (
      <div className="inline-flex items-start gap-1.5 rounded-lg border border-emerald-200/90 bg-emerald-50/80 px-2.5 py-1.5 text-xs leading-relaxed text-emerald-900">
        <ShieldCheck size={14} className="mt-0.5 shrink-0 text-emerald-700" />
        <span>{bpjsNote}</span>
      </div>
    );
  };

  const renderEmptyState = () => (
    <div className="mx-auto flex max-w-sm flex-col items-center px-4 py-12 text-center">
      <FileSpreadsheet size={28} className="text-zinc-300" />
      <p className="mt-2 text-sm font-medium text-zinc-700">
        Kode diagnosa tidak ditemukan
      </p>
      <p className="mt-1 text-xs text-zinc-500">
        Coba ubah kata kunci pencarian, matikan filter BPJS, atau tambahkan kode baru.
      </p>
      {(searchQuery || bpjsOnly) && (
        <button
          type="button"
          onClick={() => {
            setSearchQuery('');
            setBpjsOnly(false);
          }}
          className="mt-3 rounded-lg border border-orange-200 bg-orange-50/70 px-3 py-1.5 text-xs font-medium text-orange-900 transition hover:bg-orange-100"
        >
          Reset filter
        </button>
      )}
    </div>
  );

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-12 text-center text-sm text-zinc-500">
        Memuat data kode ICD-10 & BPJS dari Supabase...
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

  return (
    <div className="mx-auto max-w-6xl space-y-4 px-3 py-4 sm:space-y-6 sm:px-6 sm:py-6">
      {/* Header Halaman */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center sm:gap-4">
        <div className="min-w-0">
          <h1 className="text-lg font-semibold tracking-tight text-zinc-900 sm:text-xl">
            Kode Diagnosa ICD-10 & BPJS
          </h1>
          <p className="mt-1 text-xs text-zinc-500 sm:text-sm">
            Referensi kode diagnosis rawat inap, IGD, dan catatan penjaminan BPJS dari database.
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenAddModal}
          className="inline-flex w-full shrink-0 items-center justify-center gap-2 rounded-lg bg-orange-900 px-4 py-2.5 text-sm font-medium text-white shadow-xs transition hover:bg-orange-800 sm:w-auto sm:py-2"
        >
          <Plus size={16} />
          <span>Tambah Kode</span>
        </button>
      </div>

      {/* Bar Pencarian & Filter BPJS */}
      <div className="rounded-xl border border-orange-200/70 bg-white p-3 shadow-2xs sm:p-4">
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
          <div className="relative flex-1">
            <Search
              size={16}
              className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-zinc-400"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari kode ICD-10, diagnosa, deskripsi, atau catatan BPJS..."
              aria-label="Cari kode ICD-10"
              className="w-full rounded-lg border border-zinc-200 bg-[#FAFAFA] py-2 pr-9 pl-10 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-orange-400 focus:bg-white focus:ring-2 focus:ring-orange-100 focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Hapus pencarian"
                className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-md p-1 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700"
              >
                <X size={14} />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 sm:justify-end">
            <button
              type="button"
              onClick={() => setBpjsOnly((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                bpjsOnly
                  ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
                  : 'border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-50'
              }`}
            >
              <ShieldCheck size={14} className="text-emerald-700" />
              <span>Catatan BPJS</span>
            </button>

            <span className="text-xs text-zinc-500">
              Menampilkan{' '}
              <span className="font-semibold text-zinc-800">{filteredCodes.length}</span>{' '}
              dari {icdList.length} kode
            </span>
          </div>
        </div>
      </div>

      {/* Daftar Mobile (Card View < md) */}
      <div className="space-y-2.5 md:hidden">
        {filteredCodes.length > 0 ? (
          filteredCodes.map((item, index) => (
            <div
              key={item.id}
              className="rounded-xl border border-zinc-200/80 bg-white p-3.5 shadow-2xs"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-medium text-zinc-400">
                    #{index + 1}
                  </span>
                  {renderCodeBadge(item.code)}
                </div>

                <button
                  type="button"
                  onClick={() => handleOpenEditModal(item)}
                  title="Edit diagnosa"
                  aria-label={`Edit diagnosa ${item.code}`}
                  className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-zinc-200 px-2.5 py-1.5 text-xs font-medium text-zinc-600 transition hover:border-orange-200 hover:bg-orange-50 hover:text-orange-900"
                >
                  <Pencil size={13} />
                  <span>Edit</span>
                </button>
              </div>

              <p className="mt-2.5 text-sm font-semibold text-zinc-900">
                {item.name}
              </p>

              {item.description && item.description !== '-' && (
                <p className="mt-1 text-xs leading-relaxed text-zinc-600">
                  {item.description}
                </p>
              )}

              {item.bpjsNote && item.bpjsNote.trim() && (
                <div className="mt-2.5">{renderBpjsBadge(item.bpjsNote)}</div>
              )}
            </div>
          ))
        ) : (
          <div className="rounded-xl border border-zinc-200/80 bg-white shadow-2xs">
            {renderEmptyState()}
          </div>
        )}
      </div>

      {/* Tabel Data ICD-10 & BPJS (Desktop / Tablet >= md) */}
      <div className="hidden overflow-hidden rounded-xl border border-zinc-200/80 bg-white shadow-2xs md:block">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-zinc-200/80 bg-orange-50/60 text-xs font-semibold tracking-wider text-orange-900 uppercase">
                <th className="w-14 px-4 py-3.5 text-center">No</th>
                <th className="w-36 px-4 py-3.5">Kode ICD-10</th>
                <th className="min-w-52 px-4 py-3.5">Nama Diagnosa</th>
                <th className="min-w-56 px-4 py-3.5">Deskripsi Diagnosa</th>
                <th className="min-w-56 px-4 py-3.5">Ketentuan / Catatan BPJS</th>
                <th className="w-20 px-4 py-3.5 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {filteredCodes.length > 0 ? (
                filteredCodes.map((item, index) => (
                  <tr
                    key={item.id}
                    className="align-top transition-colors hover:bg-orange-50/40"
                  >
                    <td className="px-4 py-3.5 text-center font-medium text-zinc-500">
                      {index + 1}
                    </td>
                    <td className="px-4 py-3.5">{renderCodeBadge(item.code)}</td>
                    <td className="px-4 py-3.5 font-medium text-zinc-900">
                      {item.name}
                    </td>
                    <td className="px-4 py-3.5 leading-relaxed text-zinc-600">
                      {item.description}
                    </td>
                    <td className="px-4 py-3.5">{renderBpjsBadge(item.bpjsNote)}</td>
                    <td className="px-4 py-3.5 text-center">
                      <button
                        type="button"
                        onClick={() => handleOpenEditModal(item)}
                        title="Edit diagnosa"
                        aria-label={`Edit diagnosa ${item.code}`}
                        className="inline-flex items-center justify-center rounded-md p-1.5 text-zinc-500 transition hover:bg-orange-100/70 hover:text-orange-900"
                      >
                        <Pencil size={15} />
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6}>{renderEmptyState()}</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Tambah / Edit Kode ICD-10 & Catatan BPJS */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-900/40 p-3 backdrop-blur-xs sm:p-4"
          onClick={handleCloseModal}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="icd-modal-title"
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[90vh] w-full max-w-md flex-col overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-lg"
          >
            <div className="flex shrink-0 items-center justify-between border-b border-zinc-100 px-4 py-3.5 sm:px-6">
              <h2
                id="icd-modal-title"
                className="text-base font-semibold text-zinc-900"
              >
                {editingItem ? 'Edit Kode ICD-10 & BPJS' : 'Tambah Kode ICD-10 Baru'}
              </h2>
              <button
                type="button"
                onClick={handleCloseModal}
                aria-label="Tutup modal"
                className="rounded-md p-1 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700"
              >
                <X size={18} />
              </button>
            </div>

            <form
              onSubmit={handleSaveIcd}
              className="flex flex-1 flex-col justify-between overflow-y-auto px-4 py-4 sm:px-6"
            >
              <div className="space-y-4">
                <div>
                  <label className="mb-1 block text-xs font-medium text-zinc-700">
                    Kode ICD-10 *
                  </label>
                  <input
                    ref={codeInputRef}
                    type="text"
                    required
                    placeholder="Contoh: A09"
                    value={formData.code}
                    onChange={(e) =>
                      setFormData({ ...formData, code: e.target.value })
                    }
                    className="w-full rounded-lg border border-zinc-200 px-3 py-2 font-mono text-sm uppercase focus:border-orange-400 focus:ring-2 focus:ring-orange-100 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-zinc-700">
                    Nama Diagnosa *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: Dengue haemorrhagic fever"
                    value={formData.name}
                    onChange={(e) =>
                      setFormData({ ...formData, name: e.target.value })
                    }
                    className="w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm focus:border-orange-400 focus:ring-2 focus:ring-orange-100 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-zinc-700">
                    Deskripsi Diagnosa / Catatan Admisi
                  </label>
                  <textarea
                    rows={2}
                    placeholder="Catatan tambahan, istilah lokal dokter, atau syarat berkas..."
                    value={formData.description}
                    onChange={(e) =>
                      setFormData({ ...formData, description: e.target.value })
                    }
                    className="w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm focus:border-orange-400 focus:ring-2 focus:ring-orange-100 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-emerald-900">
                    Catatan / Ketentuan BPJS
                  </label>
                  <textarea
                    rows={2}
                    placeholder="Contoh: Wajib rujukan/SEP sesuai ketentuan, cek indikasi rawat inap..."
                    value={formData.bpjsNote}
                    onChange={(e) =>
                      setFormData({ ...formData, bpjsNote: e.target.value })
                    }
                    className="w-full rounded-lg border border-emerald-200 bg-emerald-50/30 px-3 py-2 text-sm focus:border-emerald-500 focus:bg-white focus:ring-2 focus:ring-emerald-100 focus:outline-none"
                  />
                </div>
              </div>

              <div className="mt-5 flex flex-col-reverse gap-2 border-t border-zinc-100 pt-3.5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  disabled={saving}
                  className="w-full rounded-lg border border-zinc-200 px-4 py-2 text-sm font-medium text-zinc-600 transition hover:bg-zinc-50 sm:w-auto"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="w-full rounded-lg bg-orange-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-orange-800 disabled:opacity-60 sm:w-auto"
                >
                  {saving
                    ? 'Menyimpan...'
                    : editingItem
                      ? 'Simpan Perubahan'
                      : 'Simpan Kode'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}