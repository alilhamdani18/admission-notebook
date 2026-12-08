import { supabase } from '../config/supabaseClient';

export const DAYS_OF_WEEK = [
  'Senin',
  'Selasa',
  'Rabu',
  'Kamis',
  'Jumat',
  'Sabtu',
];

const mapFromDb = (row) => ({
  id: row.id,
  name: row.name ?? '',
  specialty: row.specialty ?? '',
  clinic: row.clinic ?? '',
  scheduleByDay:
    row.schedule_by_day && typeof row.schedule_by_day === 'object'
      ? row.schedule_by_day
      : {},
  tumbangDays: Array.isArray(row.tumbang_days) ? row.tumbang_days : [],
  leave: row.leave && typeof row.leave === 'object' ? row.leave : null,
  inactiveSlotsByDate:
    row.inactive_slots_by_date && typeof row.inactive_slots_by_date === 'object'
      ? row.inactive_slots_by_date
      : {},
});

const mapToDb = (item) => ({
  id: item.id ?? `doc-${Date.now()}`,
  name: item.name?.trim() ?? '',
  specialty: item.specialty?.trim() ?? '',
  clinic: item.clinic?.trim() ?? '',
  schedule_by_day:
    item.scheduleByDay && typeof item.scheduleByDay === 'object'
      ? item.scheduleByDay
      : {},
  tumbang_days: Array.isArray(item.tumbangDays) ? item.tumbangDays : [],
  leave: item.leave && typeof item.leave === 'object' ? item.leave : null,
  inactive_slots_by_date:
    item.inactiveSlotsByDate && typeof item.inactiveSlotsByDate === 'object'
      ? item.inactiveSlotsByDate
      : {},
  updated_at: new Date().toISOString(),
});

// Ambil semua jadwal dokter & terapis
export const getDoctorSchedules = async () => {
  const { data, error } = await supabase
    .from('doctor_schedules')
    .select('*')
    .order('created_at', { ascending: true });

  if (error) throw error;
  return (data ?? []).map(mapFromDb);
};

// Tambah jadwal dokter/terapis baru
export const createDoctorSchedule = async (scheduleItem) => {
  const payload = mapToDb(scheduleItem);

  const { data, error } = await supabase
    .from('doctor_schedules')
    .insert([payload])
    .select()
    .single();

  if (error) throw error;
  return mapFromDb(data);
};

// Update jadwal, cuti, atau sesi tidak praktek per tanggal
export const updateDoctorSchedule = async (id, updatedFields) => {
  const dbFields = {
    updated_at: new Date().toISOString(),
  };

  if (updatedFields.name !== undefined) {
    dbFields.name = updatedFields.name.trim();
  }
  if (updatedFields.specialty !== undefined) {
    dbFields.specialty = updatedFields.specialty.trim();
  }
  if (updatedFields.clinic !== undefined) {
    dbFields.clinic = updatedFields.clinic.trim();
  }
  if (updatedFields.scheduleByDay !== undefined) {
    dbFields.schedule_by_day =
      updatedFields.scheduleByDay && typeof updatedFields.scheduleByDay === 'object'
        ? updatedFields.scheduleByDay
        : {};
  }
  if (updatedFields.tumbangDays !== undefined) {
    dbFields.tumbang_days = Array.isArray(updatedFields.tumbangDays)
      ? updatedFields.tumbangDays
      : [];
  }
  if (updatedFields.leave !== undefined) {
    dbFields.leave =
      updatedFields.leave && typeof updatedFields.leave === 'object'
        ? updatedFields.leave
        : null;
  }
  if (updatedFields.inactiveSlotsByDate !== undefined) {
    dbFields.inactive_slots_by_date =
      updatedFields.inactiveSlotsByDate &&
      typeof updatedFields.inactiveSlotsByDate === 'object'
        ? updatedFields.inactiveSlotsByDate
        : {};
  }

  const { data, error } = await supabase
    .from('doctor_schedules')
    .update(dbFields)
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  return mapFromDb(data);
};

// Hapus data jadwal dokter/terapis berdasarkan id
export const deleteDoctorSchedule = async (id) => {
  const { error } = await supabase
    .from('doctor_schedules')
    .delete()
    .eq('id', id);

  if (error) throw error;
  return true;
};

// Seed / unggah sekaligus data awal ke tabel doctor_schedules
export const seedDoctorSchedules = async (initialSchedules) => {
  if (!Array.isArray(initialSchedules) || initialSchedules.length === 0) {
    return [];
  }

  const rows = initialSchedules.map(mapToDb);

  const { data, error } = await supabase
    .from('doctor_schedules')
    .upsert(rows, { onConflict: 'id' })
    .select();

  if (error) throw error;
  return (data ?? []).map(mapFromDb);
};