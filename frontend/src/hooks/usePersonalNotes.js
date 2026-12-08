import { useState, useMemo, useCallback } from 'react';
import {
  getPersonalNotes,
  createPersonalNote,
  updatePersonalNote,
  deletePersonalNote,
  seedPersonalNotes,
} from '@backend/services/personalNoteServices';
import { useSupabaseCollection } from './useSupabaseCollection';

const DEFAULT_SEED_NOTES = [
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

export function usePersonalNotes() {
  const seedFn = useCallback(() => seedPersonalNotes(DEFAULT_SEED_NOTES), []);

  const {
    items: notes,
    loading,
    saving,
    errorMsg,
    addItem,
    editItem,
    removeItem,
  } = useSupabaseCollection({
    fetchAll: getPersonalNotes,
    seedInitial: seedFn,
    createItem: createPersonalNote,
    updateItem: updatePersonalNote,
    deleteItem: deletePersonalNote,
    defaultErrorMessage: 'Gagal memuat catatan personal dari Supabase.',
  });

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Semua');
  const [onlyImportant, setOnlyImportant] = useState(false);
  const [showArchived, setShowArchived] = useState(false);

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

  const saveNote = useCallback(
    async (rawFormData, editingNote) => {
      const payload = {
        title: rawFormData.title.trim() || 'Catatan Tanpa Judul',
        content: rawFormData.content.trim(),
        category: rawFormData.category || 'Umum',
        isImportantHandover: Boolean(rawFormData.isImportantHandover),
        isPinned: Boolean(rawFormData.isPinned),
        isArchived: Boolean(rawFormData.isArchived),
      };

      if (editingNote) {
        return editItem(editingNote.id, payload);
      }
      return addItem({ id: `note-${Date.now()}`, ...payload });
    },
    [addItem, editItem]
  );

  const togglePin = useCallback(
    (note) => editItem(note.id, { isPinned: !note.isPinned }),
    [editItem]
  );

  const toggleImportant = useCallback(
    (note) =>
      editItem(note.id, { isImportantHandover: !note.isImportantHandover }),
    [editItem]
  );

  const toggleArchive = useCallback(
    (note) => {
      const nextArchived = !note.isArchived;
      return editItem(note.id, {
        isArchived: nextArchived,
        isPinned: nextArchived ? false : note.isPinned,
        isImportantHandover: nextArchived ? false : note.isImportantHandover,
      });
    },
    [editItem]
  );

  const resetFilters = useCallback(() => {
    setSearchQuery('');
    setSelectedCategory('Semua');
    setOnlyImportant(false);
  }, []);

  return {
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
    deleteNote: removeItem,
    resetFilters,
  };
}