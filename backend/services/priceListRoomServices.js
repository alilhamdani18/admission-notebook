import { supabase } from '../config/supabaseClient';

export const ROOM_CUTOFF_TIME = '18.00 WITA';

export const GENERAL_UPGRADE_TERMS = [
  'Penambahan biaya dapat disebabkan oleh komplikasi pada ibu saat persalinan/operasi yang memerlukan tambahan obat dan pemeriksaan laboratorium tambahan.',
  'Tindakan induksi persalinan, pemasangan AKDR, kehamilan kembar, transfusi, atau fototerapi.',
  'Konsultasi ke dokter spesialis lain (spesialis jantung, penyakit dalam, dll).',
  'Operasi Darurat / CITO terdapat penambahan 30% dari tarif.',
  'Perhitungan harga kamar berpedoman pada pukul 18.00 WITA.',
];

export const INITIAL_ROOM_PRICELIST = [
  {
    id: 'room-vvip',
    code: 'VVIP',
    name: 'VVIP',
    nightlyRate: 1200000,
    facilityNote: 'Pedoman perhitungan kamar pukul 18.00 WITA',
    packages: {
      persalinanNormal: { label: 'Persalinan Normal', stay: '2 hari', amount: 12000000 },
      bedahSesar: { label: 'Bedah Cesar', stay: '3 hari', amount: 23000000 },
      kistaKet: { label: 'Kista / KET', stay: '3 hari', amount: 19000000 },
      tumorRahim: { label: 'Tumor Rahim', stay: '3 hari', amount: 21000000 },
      kuretase: { label: 'Kuretase', stay: 'ODC', amount: 3500000 },
    },
  },
  {
    id: 'room-vip-a',
    code: 'VIP A',
    name: 'VIP A',
    nightlyRate: 850000,
    facilityNote: 'Pedoman perhitungan kamar pukul 18.00 WITA',
    packages: {
      persalinanNormal: { label: 'Persalinan Normal', stay: '2 hari', amount: 10000000 },
      bedahSesar: { label: 'Bedah Cesar', stay: '3 hari', amount: 20000000 },
      kistaKet: { label: 'Kista / KET', stay: '3 hari', amount: 16000000 },
      tumorRahim: { label: 'Tumor Rahim', stay: '3 hari', amount: 19000000 },
      kuretase: { label: 'Kuretase', stay: 'ODC', amount: 3500000 },
    },
  },
  {
    id: 'room-vip-b',
    code: 'VIP B',
    name: 'VIP B',
    nightlyRate: 650000,
    facilityNote: 'Pedoman perhitungan kamar pukul 18.00 WITA',
    packages: {
      persalinanNormal: { label: 'Persalinan Normal', stay: '2 hari', amount: 9000000 },
      bedahSesar: { label: 'Bedah Cesar', stay: '3 hari', amount: 19000000 },
      kistaKet: { label: 'Kista / KET', stay: '3 hari', amount: 15000000 },
      tumorRahim: { label: 'Tumor Rahim', stay: '3 hari', amount: 17000000 },
      kuretase: { label: 'Kuretase', stay: 'ODC', amount: 3500000 },
    },
  },
  {
    id: 'room-kls-1',
    code: 'I',
    name: 'Kelas I',
    nightlyRate: 400000,
    facilityNote: 'Pedoman perhitungan kamar pukul 18.00 WITA',
    packages: {
      persalinanNormal: { label: 'Persalinan Normal', stay: '2 hari', amount: 8000000 },
      bedahSesar: { label: 'Bedah Cesar', stay: '3 hari', amount: 16000000 },
      kistaKet: { label: 'Kista / KET', stay: '3 hari', amount: 13000000 },
      tumorRahim: { label: 'Tumor Rahim', stay: '3 hari', amount: 15000000 },
      kuretase: { label: 'Kuretase', stay: 'ODC', amount: 3500000 },
    },
  },
  {
    id: 'room-kls-2',
    code: 'II',
    name: 'Kelas II',
    nightlyRate: 325000,
    facilityNote: 'Pedoman perhitungan kamar pukul 18.00 WITA',
    packages: {
      persalinanNormal: { label: 'Persalinan Normal', stay: '2 hari', amount: 7000000 },
      bedahSesar: { label: 'Bedah Cesar', stay: '3 hari', amount: 14000000 },
      kistaKet: { label: 'Kista / KET', stay: '3 hari', amount: 12000000 },
      tumorRahim: { label: 'Tumor Rahim', stay: '3 hari', amount: 14000000 },
      kuretase: { label: 'Kuretase', stay: 'ODC', amount: 3500000 },
    },
  },
  {
    id: 'room-kls-3',
    code: 'III',
    name: 'Kelas III',
    nightlyRate: 200000,
    facilityNote: 'Pedoman perhitungan kamar pukul 18.00 WITA',
    packages: {
      persalinanNormal: { label: 'Persalinan Normal', stay: '2 hari', amount: 5000000 },
      bedahSesar: { label: 'Bedah Cesar', stay: '3 hari', amount: 11000000 },
      kistaKet: { label: 'Kista / KET', stay: '3 hari', amount: 10000000 },
      tumorRahim: { label: 'Tumor Rahim', stay: '3 hari', amount: 11000000 },
      kuretase: { label: 'Kuretase', stay: 'ODC', amount: 3500000 },
    },
  },
];

// Setiap kasus pada lembar kedua memiliki matriks kenaikan kelas: I-VIP, II-I, II-VIP
export const INITIAL_CASE_UPGRADES = [
  {
    id: 'case-bakteri-infeksi',
    caseName: 'BAKTERI INFEKSI',
    rates: { 'I-VIP': 2286675, 'II-I': 378300, 'II-VIP': 2664975 },
  },
  {
    id: 'case-dhf-df',
    caseName: 'DENGUE HEMMORAGE FEVER (DHF) & DENGUE FEVER (DF)',
    rates: { 'I-VIP': 1954200, 'II-I': 323300, 'II-VIP': 2277500 },
  },
  {
    id: 'case-pneumonia',
    caseName: 'PNEUMONIA & BRONCHOPNEUMONIA',
    rates: { 'I-VIP': 3641775, 'II-I': 602400, 'II-VIP': 4244175 },
  },
  {
    id: 'case-gea-vomiting',
    caseName: 'GEA (DISENTRI, DIARE) & VOMITING',
    rates: { 'I-VIP': 1647825, 'II-I': 272600, 'II-VIP': 1920425 },
  },
  {
    id: 'case-spontan',
    caseName: 'SPONTAN',
    rates: { 'I-VIP': 2190825, 'II-I': 362400, 'II-VIP': 2553225 },
  },
  {
    id: 'case-asma-bronchitis',
    caseName: 'ASMA, BRONCHITIS, BRONCHIOLITIS',
    rates: { 'I-VIP': 2243475, 'II-I': 371100, 'II-VIP': 2614575 },
  },
  {
    id: 'case-ibu-hamil-kpd-peb',
    caseName: 'PERAWATAN IBU HAMIL (KPD/PEB)',
    rates: { 'I-VIP': 2186325, 'II-I': 361600, 'II-VIP': 2547925 },
  },
  {
    id: 'case-sc',
    caseName: 'SC',
    rates: { 'I-VIP': 5279475, 'II-I': 873300, 'II-VIP': 6152775 },
  },
  {
    id: 'case-hfmd',
    caseName: 'HFMD',
    rates: { 'I-VIP': 2325775, 'II-I': 330100, 'II-VIP': 2325775 },
  },
  {
    id: 'case-myomectomy-ket',
    caseName: 'MYOMECTOMY, KET TINDAKAN SALPINGO, HYSTERECTOMI',
    rates: { 'I-VIP': 6705450, 'II-I': 1109100, 'II-VIP': 7814550 },
  },
  {
    id: 'case-ppi-ibu-hamil',
    caseName: 'PERAWATAN PPI (KONTRAKSI PALSU) IBU HAMIL',
    rates: { 'I-VIP': 1642500, 'II-I': 271600, 'II-VIP': 1914100 },
  },
  {
    id: 'case-typoid',
    caseName: 'TYPOID',
    rates: { 'I-VIP': 2286675, 'II-I': 2286675, 'II-VIP': 2664975 },
  },
  {
    id: 'case-kdk',
    caseName: 'KDK (KEJANG DEMAM KOMPLEK)',
    rates: { 'I-VIP': 2759625, 'II-I': 456400, 'II-VIP': 3216025 },
  },
];

const mapRoomFromDb = (row) => ({
  id: row.id,
  code: row.code ?? '',
  name: row.name ?? '',
  nightlyRate: Number(row.nightly_rate ?? 0),
  facilityNote: row.facility_note ?? '',
  packages:
    row.package_rates && typeof row.package_rates === 'object'
      ? row.package_rates
      : {},
});

const mapRoomToDb = (item) => ({
  id: item.id ?? `room-${Date.now()}`,
  code: item.code?.trim() ?? '',
  name: item.name?.trim() ?? '',
  nightly_rate: Number(item.nightlyRate ?? 0),
  facility_note: item.facilityNote?.trim() ?? '',
  package_rates:
    item.packages && typeof item.packages === 'object' ? item.packages : {},
  updated_at: new Date().toISOString(),
});

const mapCaseFromDb = (row) => ({
  id: row.id,
  caseName: row.case_name ?? '',
  rates: {
    'I-VIP': Number(row.rates?.['I-VIP'] ?? 0),
    'II-I': Number(row.rates?.['II-I'] ?? 0),
    'II-VIP': Number(row.rates?.['II-VIP'] ?? 0),
  },
});

const mapCaseToDb = (item) => ({
  id: item.id ?? `case-${Date.now()}`,
  case_name: item.caseName?.trim().toUpperCase() ?? '',
  rates: {
    'I-VIP': Number(item.rates?.['I-VIP'] ?? 0),
    'II-I': Number(item.rates?.['II-I'] ?? 0),
    'II-VIP': Number(item.rates?.['II-VIP'] ?? 0),
  },
  updated_at: new Date().toISOString(),
});

export const getRoomPricelist = async () => {
  const { data, error } = await supabase
    .from('care_classes')
    .select('*')
    .order('nightly_rate', { ascending: false });

  if (error) throw error;
  return (data ?? []).map(mapRoomFromDb);
};

export const upsertRoomPricelist = async (roomItem) => {
  const { data, error } = await supabase
    .from('care_classes')
    .upsert([mapRoomToDb(roomItem)], { onConflict: 'id' })
    .select()
    .single();

  if (error) throw error;
  return mapRoomFromDb(data);
};

export const seedRoomPricelist = async (rows = INITIAL_ROOM_PRICELIST) => {
  const { data, error } = await supabase
    .from('care_classes')
    .upsert(rows.map(mapRoomToDb), { onConflict: 'id' })
    .select();

  if (error) throw error;
  return (data ?? []).map(mapRoomFromDb);
};

export const getCaseUpgradeRates = async () => {
  const { data, error } = await supabase
    .from('class_upgrade_rates')
    .select('*')
    .order('case_name', { ascending: true });

  if (error) throw error;
  return (data ?? []).map(mapCaseFromDb);
};

export const upsertCaseUpgradeRate = async (caseItem) => {
  const { data, error } = await supabase
    .from('class_upgrade_rates')
    .upsert([mapCaseToDb(caseItem)], { onConflict: 'id' })
    .select()
    .single();

  if (error) throw error;
  return mapCaseFromDb(data);
};

export const deleteCaseUpgradeRate = async (id) => {
  const { error } = await supabase
    .from('class_upgrade_rates')
    .delete()
    .eq('id', id);

  if (error) throw error;
  return true;
};

export const seedCaseUpgradeRates = async (rows = INITIAL_CASE_UPGRADES) => {
  const { data, error } = await supabase
    .from('class_upgrade_rates')
    .upsert(rows.map(mapCaseToDb), { onConflict: 'id' })
    .select();

  if (error) throw error;
  return (data ?? []).map(mapCaseFromDb);
};