import { useState, useMemo, useEffect, useRef } from 'react';
import {
  Search,
  Plus,
  X,
  Pencil,
  Trash2,
  Pin,
  AlertTriangle,
  Archive,
  StickyNote,
} from 'lucide-react';
import {
  NOTE_CATEGORIES,
  getPersonalNotes,
  createPersonalNote,
  updatePersonalNote,
  deletePersonalNote,
  seedPersonalNotes,
} from '@backend/services/personalNoteServices';

const EMPTY_FORM = {
  title: '',
  content: '',
  category: 'Umum',
  isImportantHandover: false,
  isPinned: false,
  isArchived: false,
};

export default function PersonalNotes() {
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Semua');
  const [onlyImportant, setOnlyImportant] = useState(false);
  const [showArchived, setShowArchived] = useState(false);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingNote, setEditingNote] = useState(null);
  const [formData, setFormData] = useState(EMPTY_FORM);

  const titleInputRef = useRef(null);

  useEffect(() => {
    let isMounted = true;

    const loadNotes = async () => {
      try {
        setLoading(true);
        setErrorMsg('');
        const rows = await getPersonalNotes();

        if (rows.length === 0) {
          const defaultSeed = [
            {
              id: 'note-welcome-1',
              title: 'Catatan Operan & Alur Admisi',
              content:
                'Gunakan menu ini untuk menyimpan catatan singkat shift, info unit/poli, atau pengingat tugas harian.',
              category: 'Handover / Operan',
              isImportantHandover: true,
              isPinned: true,
              isArchived: false,
            },
          ];
          const seeded = await seedPersonalNotes(defaultSeed);
          if (isMounted) setNotes(seeded);
        } else if (isMounted) {
          setNotes(rows);
        }
      } catch (err) {
        if (isMounted) {
          setErrorMsg(err.message || 'Gagal memuat catatan personal dari Supabase.');
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    loadNotes();
    return () => {
      isMounted = false;
    };
  }, []);

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingNote(null);
    setFormData(EMPTY_FORM);
  };

  useEffect(() => {
    if (!isModalOpen) return;

    const timer = setTimeout(() => {
      titleInputRef.current?.focus();
    }, 50);

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        handleCloseModal();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isModalOpen]);

  const handleOpenAddModal = () => {
    setEditingNote(null);
    setFormData({
      ...EMPTY_FORM,
      isArchived: showArchived,
    });
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (note) => {
    setEditingNote(note);
    setFormData({
      title: note.title,
      content: note.content,
      category: note.category || 'Umum',
      isImportantHandover: Boolean(note.isImportantHandover),
      isPinned: Boolean(note.isPinned),
      isArchived: Boolean(note.isArchived),
    });
    setIsModalOpen(true);
  };

  const handleSaveNote = async (e) => {
    e.preventDefault();
    if (!formData.title.trim() && !formData.content.trim()) return;
    if (saving) return;

    const payload = {
      title: formData.title.trim() || 'Catatan Tanpa Judul',
      content: formData.content.trim(),
      category: formData.category || 'Umum',
      isImportantHandover: Boolean(formData.isImportantHandover),
      isPinned: Boolean(formData.isPinned),
      isArchived: Boolean(formData.isArchived),
    };

    try {
      setSaving(true);
      if (editingNote) {
        const updated = await updatePersonalNote(editingNote.id, payload);
        setNotes((prev) =>
          prev.map((item) => (item.id === updated.id ? updated : item))
        );
      } else {
        const created = await createPersonalNote({
          id: `note-${Date.now()}`,
          ...payload,
        });
        setNotes((prev) => [created, ...prev]);
      }
      handleCloseModal();
    } catch (err) {
      alert(`Gagal menyimpan catatan: ${err.message}`);
    } finally {
      setSaving(false);
    }
  };

  const handleTogglePin = async (note) => {
    if (saving) return;
    try {
      setSaving(true);
      const updated = await updatePersonalNote(note.id, {
        isPinned: !note.isPinned,
      });
      setNotes((prev) =>
        prev.map((item) => (item.id === updated.id ? updated : item))
      );
    } catch (err) {
      alert(`Gagal mengubah status pin: ${err.message}`);
    } finally {
      setSaving(false);
    }
  };

  const handleToggleImportant = async (note) => {
    if (saving) return;
    try {
      setSaving(true);
      const updated = await updatePersonalNote(note.id, {
        isImportantHandover: !note.isImportantHandover,
      });
      setNotes((prev) =>
        prev.map((item) => (item.id === updated.id ? updated : item))
      );
    } catch (err) {
      alert(`Gagal mengubah status handover penting: ${err.message}`);
    } finally {
      setSaving(false);
    }
  };

  const handleToggleArchive = async (note) => {
    if (saving) return;
    try {
      setSaving(true);
      const nextArchived = !note.isArchived;
      const updated = await updatePersonalNote(note.id, {
        isArchived: nextArchived,
        isPinned: nextArchived ? false : note.isPinned,
        isImportantHandover: nextArchived ? false : note.isImportantHandover,
      });
      setNotes((prev) =>
        prev.map((item) => (item.id === updated.id ? updated : item))
      );
    } catch (err) {
      alert(`Gagal mengarsipkan catatan: ${err.message}`);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteNote = async (note) => {
    if (saving) return;
    const confirmed = window.confirm(
      `Hapus catatan "${note.title}" secara permanen?`
    );
    if (!confirmed) return;

    try {
      setSaving(true);
      await deletePersonalNote(note.id);
      setNotes((prev) => prev.filter((item) => item.id !== note.id));
    } catch (err) {
      alert(`Gagal menghapus catatan: ${err.message}`);
    } finally {
      setSaving(false);
    }
  };

  const filteredNotes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return notes
      .filter((note) => {
        if (Boolean(note.isArchived) !== showArchived) return false;
        if (onlyImportant && !note.isImportantHandover) return false;
        if (
          selectedCategory !== 'Semua' &&
          (note.category || 'Umum') !== selectedCategory
        ) {
          return false;
        }
        if (!q) return true;

        return (
          (note.title || '').toLowerCase().includes(q) ||
          (note.content || '').toLowerCase().includes(q) ||
          (note.category || '').toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        if (Boolean(a.isPinned) !== Boolean(b.isPinned)) {
          return a.isPinned ? -1 : 1;
        }
        return (b.updatedAt || '').localeCompare(a.updatedAt || '');
      });
  }, [notes, searchQuery, selectedCategory, onlyImportant, showArchived]);

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-12 text-center text-sm text-zinc-500">
        Memuat catatan personal dari Supabase...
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
    <div className="mx-auto max-w-6xl space-y-5 px-3 py-4 sm:space-y-6 sm:px-6 sm:py-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-lg font-semibold tracking-tight text-zinc-900 sm:text-xl">
            Catatan Personal
          </h1>
          <p className="mt-1 text-xs text-zinc-500 sm:text-sm">
            Simpan catatan harian, operan tugas, dan pengingat kerja langsung ke database.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowArchived((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition ${
              showArchived
                ? 'border-zinc-800 bg-zinc-800 text-white'
                : 'border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50'
            }`}
          >
            <Archive size={14} />
            <span>{showArchived ? 'Lihat Catatan Aktif' : 'Arsip'}</span>
          </button>

          <button
            type="button"
            onClick={handleOpenAddModal}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-orange-900 px-4 py-2 text-sm font-medium text-white shadow-xs transition hover:bg-orange-800"
          >
            <Plus size={16} />
            <span>Catatan Baru</span>
          </button>
        </div>
      </div>

      {/* Pencarian & Filter */}
      <div className="space-y-3 rounded-xl border border-orange-200/70 bg-white p-3.5 shadow-2xs sm:p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1">
            <Search
              size={16}
              className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-zinc-400"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari judul, isi catatan, atau kategori..."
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

          <button
            type="button"
            onClick={() => setOnlyImportant((prev) => !prev)}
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
          {['Semua', ...NOTE_CATEGORIES].map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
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

      {/* Daftar Catatan */}
      {filteredNotes.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredNotes.map((note) => (
            <article
              key={note.id}
              className={`flex flex-col justify-between rounded-xl border bg-white p-4 shadow-2xs transition ${
                note.isPinned
                  ? 'border-orange-300 ring-1 ring-orange-100'
                  : 'border-zinc-200/80 hover:border-orange-200'
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="rounded-md bg-orange-50 px-2 py-0.5 text-[11px] font-semibold text-orange-900">
                      {note.category || 'Umum'}
                    </span>

                    {note.isImportantHandover && (
                      <span className="inline-flex items-center gap-1 rounded-md border border-amber-200 bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-800">
                        <AlertTriangle size={11} />
                        <span>Penting</span>
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => handleTogglePin(note)}
                      disabled={saving}
                      title={note.isPinned ? 'Lepas pin' : 'Pin catatan'}
                      className={`rounded-md p-1.5 transition ${
                        note.isPinned
                          ? 'bg-orange-100 text-orange-900'
                          : 'text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700'
                      }`}
                    >
                      <Pin size={14} />
                    </button>

                    <button
                      type="button"
                      onClick={() => handleOpenEditModal(note)}
                      disabled={saving}
                      title="Edit catatan"
                      className="rounded-md p-1.5 text-zinc-400 transition hover:bg-orange-50 hover:text-orange-900"
                    >
                      <Pencil size={14} />
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDeleteNote(note)}
                      disabled={saving}
                      title="Hapus catatan"
                      className="rounded-md p-1.5 text-zinc-400 transition hover:bg-rose-50 hover:text-rose-700"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>

                <h2 className="mt-2.5 text-sm font-semibold text-zinc-900">
                  {note.title}
                </h2>

                {note.content && (
                  <p className="mt-1.5 text-xs leading-relaxed whitespace-pre-line text-zinc-600">
                    {note.content}
                  </p>
                )}
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-zinc-100 pt-2.5 text-[11px] text-zinc-400">
                <span>{note.updatedAt || '-'}</span>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleToggleImportant(note)}
                    disabled={saving}
                    className="font-medium text-zinc-500 hover:text-amber-700"
                  >
                    {note.isImportantHandover ? 'Batal Penting' : 'Tandai Penting'}
                  </button>
                  <span>•</span>
                  <button
                    type="button"
                    onClick={() => handleToggleArchive(note)}
                    disabled={saving}
                    className="font-medium text-zinc-500 hover:text-zinc-800"
                  >
                    {note.isArchived ? 'Pulihkan' : 'Arsipkan'}
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center rounded-xl border border-zinc-200/80 bg-white px-4 py-12 text-center shadow-2xs">
          <StickyNote size={28} className="text-zinc-300" />
          <p className="mt-2 text-sm font-medium text-zinc-700">
            {showArchived ? 'Tidak ada catatan arsip' : 'Belum ada catatan'}
          </p>
          <p className="mt-1 text-xs text-zinc-500">
            Klik tombol “Catatan Baru” untuk menambahkan catatan ke Supabase.
          </p>
        </div>
      )}

      {/* Modal Tambah / Edit Catatan */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-900/40 p-3 backdrop-blur-xs sm:p-4"
          onClick={handleCloseModal}
        >
          <div
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-lg"
          >
            <div className="flex items-center justify-between border-b border-zinc-100 px-5 py-3.5">
              <h2 className="text-base font-semibold text-zinc-900">
                {editingNote ? 'Edit Catatan' : 'Tambah Catatan Baru'}
              </h2>
              <button
                type="button"
                onClick={handleCloseModal}
                className="rounded-md p-1 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700"
              >
                <X size={18} />
              </button>
            </div>

            <form
              onSubmit={handleSaveNote}
              className="flex-1 space-y-4 overflow-y-auto px-5 py-4"
            >
              <div>
                <label className="mb-1 block text-xs font-medium text-zinc-700">
                  Judul Catatan *
                </label>
                <input
                  ref={titleInputRef}
                  type="text"
                  required
                  placeholder="Contoh: Operan shift sore / Catatan alur admisi"
                  value={formData.title}
                  onChange={(e) =>
                    setFormData({ ...formData, title: e.target.value })
                  }
                  className="w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm focus:border-orange-400 focus:ring-2 focus:ring-orange-100 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-zinc-700">
                  Kategori
                </label>
                <select
                  value={formData.category}
                  onChange={(e) =>
                    setFormData({ ...formData, category: e.target.value })
                  }
                  className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm focus:border-orange-400 focus:ring-2 focus:ring-orange-100 focus:outline-none"
                >
                  {NOTE_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-zinc-700">
                  Isi Catatan
                </label>
                <textarea
                  rows={4}
                  placeholder="Tulis detail catatan atau pengingat..."
                  value={formData.content}
                  onChange={(e) =>
                    setFormData({ ...formData, content: e.target.value })
                  }
                  className="w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm focus:border-orange-400 focus:ring-2 focus:ring-orange-100 focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap gap-4 pt-1 text-xs text-zinc-700">
                <label className="inline-flex cursor-pointer items-center gap-2">
                  <input
                    type="checkbox"
                    checked={formData.isPinned}
                    onChange={(e) =>
                      setFormData({ ...formData, isPinned: e.target.checked })
                    }
                    className="h-4 w-4 rounded border-zinc-300 text-orange-900 focus:ring-orange-500"
                  />
                  <span>Pin di atas</span>
                </label>

                <label className="inline-flex cursor-pointer items-center gap-2">
                  <input
                    type="checkbox"
                    checked={formData.isImportantHandover}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        isImportantHandover: e.target.checked,
                      })
                    }
                    className="h-4 w-4 rounded border-zinc-300 text-orange-900 focus:ring-orange-500"
                  />
                  <span>Handover penting</span>
                </label>
              </div>

              <div className="flex justify-end gap-2 border-t border-zinc-100 pt-3.5">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  disabled={saving}
                  className="rounded-lg border border-zinc-200 px-4 py-2 text-sm font-medium text-zinc-600 hover:bg-zinc-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-orange-900 px-4 py-2 text-sm font-medium text-white hover:bg-orange-800 disabled:opacity-60"
                >
                  {saving
                    ? 'Menyimpan...'
                    : editingNote
                      ? 'Simpan Perubahan'
                      : 'Simpan Catatan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}