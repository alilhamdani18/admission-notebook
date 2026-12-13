import { supabase } from '../config/supabaseClient';

export const NOTE_CATEGORIES = [
  'Umum',
  'Handover / Operan',
  'Prosedur & Alur',
  'Kontak & Unit',
  'Pengingat',
  'Asuransi',
];

export const formatNoteTimestamp = (date = new Date()) => {
  const pad = (n) => String(n).padStart(2, '0');
  const year = date.getFullYear();
  const month = pad(date.getMonth() + 1);
  const day = pad(date.getDate());
  const hours = pad(date.getHours());
  const minutes = pad(date.getMinutes());
  return `${year}-${month}-${day} ${hours}:${minutes}`;
};

const mapFromDb = (row) => ({
  id: String(row.id),
  title: row.title ?? '',
  content: row.content ?? '',
  category: row.category ?? 'Umum',
  isImportantHandover: Boolean(row.is_important_handover),
  isPinned: Boolean(row.is_pinned),
  isArchived: Boolean(row.is_archived),
  updatedAt: row.updated_at ?? '',
});

const mapToDb = (item) => ({
  id: String(item.id ?? `note-${Date.now()}`),
  title: item.title?.trim() ?? '',
  content: item.content?.trim() ?? '',
  category: item.category?.trim() || 'Umum',
  is_important_handover: Boolean(item.isImportantHandover),
  is_pinned: Boolean(item.isPinned),
  is_archived: Boolean(item.isArchived),
  updated_at: item.updatedAt ?? formatNoteTimestamp(),
});

// Ambil semua catatan personal dari Supabase
export const getPersonalNotes = async () => {
  const { data, error } = await supabase
    .from('personal_notes')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) throw error;
  return (data ?? []).map(mapFromDb);
};

// Tambah catatan personal baru
export const createPersonalNote = async (noteItem) => {
  const payload = mapToDb({
    ...noteItem,
    id: noteItem.id ?? `note-${Date.now()}`,
    updatedAt: formatNoteTimestamp(),
  });

  const { data, error } = await supabase
    .from('personal_notes')
    .insert([payload])
    .select()
    .single();

  if (error) throw error;
  return mapFromDb(data);
};

// Perbarui catatan personal (termasuk status pin, handover penting, atau arsip)
export const updatePersonalNote = async (id, updatedFields) => {
  const dbFields = {
    updated_at: formatNoteTimestamp(),
  };

  if (updatedFields.title !== undefined) {
    dbFields.title = updatedFields.title.trim();
  }
  if (updatedFields.content !== undefined) {
    dbFields.content = updatedFields.content.trim();
  }
  if (updatedFields.category !== undefined) {
    dbFields.category = updatedFields.category.trim() || 'Umum';
  }
  if (updatedFields.isImportantHandover !== undefined) {
    dbFields.is_important_handover = Boolean(updatedFields.isImportantHandover);
  }
  if (updatedFields.isPinned !== undefined) {
    dbFields.is_pinned = Boolean(updatedFields.isPinned);
  }
  if (updatedFields.isArchived !== undefined) {
    dbFields.is_archived = Boolean(updatedFields.isArchived);
  }

  const { data, error } = await supabase
    .from('personal_notes')
    .update(dbFields)
    .eq('id', String(id))
    .select()
    .single();

  if (error) throw error;
  return mapFromDb(data);
};

// Hapus permanen catatan personal
export const deletePersonalNote = async (id) => {
  const { error } = await supabase
    .from('personal_notes')
    .delete()
    .eq('id', String(id));

  if (error) throw error;
  return true;
};

// Seed / unggah sekaligus data awal catatan ke Supabase
export const seedPersonalNotes = async (initialNotes) => {
  if (!Array.isArray(initialNotes) || initialNotes.length === 0) {
    return [];
  }

  const rows = initialNotes.map((item) =>
    mapToDb({
      ...item,
      updatedAt: item.updatedAt ?? formatNoteTimestamp(),
    })
  );

  const { data, error } = await supabase
    .from('personal_notes')
    .upsert(rows, { onConflict: 'id' })
    .select();

  if (error) throw error;
  return (data ?? []).map(mapFromDb);
};