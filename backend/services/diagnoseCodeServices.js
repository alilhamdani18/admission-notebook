import { supabase } from '../config/supabaseClient';

const mapFromDb = (row) => ({
  id: Number(row.id),
  code: row.code,
  category: row.category ?? 'Umum',
  name: row.name,
  description: row.description ?? '-',
  bpjsNote: row.bpjs_note ?? '',
});

const mapToDb = (item) => ({
  id: Number(item.id),
  code: item.code.trim().toUpperCase(),
  category: (item.category || 'Umum').trim(),
  name: item.name.trim(),
  description: item.description?.trim() || '-',
  bpjs_note: item.bpjsNote?.trim() ?? '',
});

// 1. Ambil semua kode ICD-10 dari Supabase
export const getIcdCodes = async () => {
  const { data, error } = await supabase
    .from('icd10_codes')
    .select('*')
    .order('id', { ascending: false });

  if (error) throw error;
  return (data ?? []).map(mapFromDb);
};

// 2. Tambah kode ICD-10 baru
export const createIcdCode = async (icdItem) => {
  const payload = mapToDb({
    ...icdItem,
    id: icdItem.id ?? Date.now(),
  });

  const { data, error } = await supabase
    .from('icd10_codes')
    .insert([payload])
    .select()
    .single();

  if (error) throw error;
  return mapFromDb(data);
};

// 3. Perbarui kode ICD-10 yang sudah ada
export const updateIcdCode = async (id, updatedFields) => {
  const dbFields = {
    updated_at: new Date().toISOString(),
  };

  if (updatedFields.code !== undefined) {
    dbFields.code = updatedFields.code.trim().toUpperCase();
  }
  if (updatedFields.category !== undefined) {
    dbFields.category = updatedFields.category.trim();
  }
  if (updatedFields.name !== undefined) {
    dbFields.name = updatedFields.name.trim();
  }
  if (updatedFields.description !== undefined) {
    dbFields.description = updatedFields.description.trim() || '-';
  }
  if (updatedFields.bpjsNote !== undefined) {
    dbFields.bpjs_note = updatedFields.bpjsNote.trim();
  }

  const { data, error } = await supabase
    .from('icd10_codes')
    .update(dbFields)
    .eq('id', Number(id))
    .select()
    .single();

  if (error) throw error;
  return mapFromDb(data);
};

// 4. Seed / unggah sekaligus INITIAL_ICD_CODES jika tabel masih kosong
export const seedIcdCodes = async (initialCodes) => {
  const rows = initialCodes.map((item) =>
    mapToDb({
      ...item,
      category: item.category ?? 'Umum',
      bpjsNote: item.bpjsNote ?? '',
    })
  );

  const { data, error } = await supabase
    .from('icd10_codes')
    .upsert(rows, { onConflict: 'id' })
    .select();

  if (error) throw error;
  return (data ?? []).map(mapFromDb);
};