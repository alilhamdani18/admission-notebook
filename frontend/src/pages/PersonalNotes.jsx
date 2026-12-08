import { useState, useCallback } from 'react';
import { Archive, StickyNote } from 'lucide-react';
import { NOTE_CATEGORIES } from '@backend/services/personalNoteServices';
import { usePersonalNotes } from '../hooks/usePersonalNotes';
import AsyncPageState from '../components/ui/AsyncPageState';
import PageHeader from '../components/ui/PageHeader';
import EmptyState from '../components/ui/EmptyState';
import NoteFilterBar from '../components/notes/NoteFilterBar';
import NoteCard from '../components/notes/NoteCard';
import NoteFormModal from '../components/notes/NoteFormModal';

const CATEGORY_TABS = ['Semua', ...NOTE_CATEGORIES];

export default function PersonalNotes() {
  const {
    filteredNotes,
    loading,
    saving,
    errorMsg,
    searchQuery,
    setSearchQuery,
    selectedCategory,
    setSelectedCategory,
    onlyImportant,
    setOnlyImportant,
    showArchived,
    setShowArchived,
    saveNote,
    togglePin,
    toggleImportant,
    toggleArchive,
    deleteNote,
    resetFilters,
  } = usePersonalNotes();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingNote, setEditingNote] = useState(null);

  const handleOpenAdd = useCallback(() => {
    setEditingNote(null);
    setIsModalOpen(true);
  }, []);

  const handleOpenEdit = useCallback((note) => {
    setEditingNote(note);
    setIsModalOpen(true);
  }, []);

  const handleCloseModal = useCallback(() => {
    setIsModalOpen(false);
    setEditingNote(null);
  }, []);

  const handleSaveModal = useCallback(
    async (formData, currentEditingNote) => {
      try {
        await saveNote(formData, currentEditingNote);
        handleCloseModal();
      } catch (err) {
        alert(`Gagal menyimpan catatan: ${err.message}`);
      }
    },
    [saveNote, handleCloseModal]
  );

  const handleDeleteNote = useCallback(
    async (note) => {
      if (saving) return;
      const confirmed = window.confirm(
        `Hapus catatan "${note.title}" secara permanen?`
      );
      if (!confirmed) return;

      try {
        await deleteNote(note.id);
      } catch (err) {
        alert(`Gagal menghapus catatan: ${err.message}`);
      }
    },
    [deleteNote, saving]
  );

  const hasActiveFilter =
    Boolean(searchQuery.trim()) ||
    selectedCategory !== 'Semua' ||
    onlyImportant;

  return (
    <AsyncPageState
      loading={loading}
      errorMsg={errorMsg}
      loadingText="Memuat catatan personal dari Supabase..."
    >
      <div className="mx-auto max-w-6xl space-y-5 px-3 py-4 sm:space-y-6 sm:px-6 sm:py-6">
        <PageHeader
          title="Catatan Personal"
          subtitle="Simpan catatan harian, operan tugas, dan pengingat kerja langsung ke database."
          primaryActionLabel="Catatan Baru"
          onPrimaryAction={handleOpenAdd}
          actions={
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
          }
        />

        <NoteFilterBar
          categories={CATEGORY_TABS}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
          onlyImportant={onlyImportant}
          onToggleImportant={() => setOnlyImportant((prev) => !prev)}
        />

        {filteredNotes.length > 0 ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filteredNotes.map((note) => (
              <NoteCard
                key={note.id}
                note={note}
                disabled={saving}
                onTogglePin={togglePin}
                onEdit={handleOpenEdit}
                onDelete={handleDeleteNote}
                onToggleImportant={toggleImportant}
                onToggleArchive={toggleArchive}
              />
            ))}
          </div>
        ) : (
          <div className="rounded-xl border border-zinc-200/80 bg-white shadow-2xs">
            <EmptyState
              icon={StickyNote}
              title={showArchived ? 'Tidak ada catatan arsip' : 'Belum ada catatan'}
              description="Klik tombol “Catatan Baru” untuk menambahkan catatan ke Supabase."
              onReset={hasActiveFilter ? resetFilters : undefined}
            />
          </div>
        )}

        <NoteFormModal
          key={editingNote ? `edit-${editingNote.id}` : `new-${showArchived}`}
          isOpen={isModalOpen}
          editingNote={editingNote}
          defaultArchived={showArchived}
          saving={saving}
          onClose={handleCloseModal}
          onSubmit={handleSaveModal}
        />
      </div>
    </AsyncPageState>
  );
}