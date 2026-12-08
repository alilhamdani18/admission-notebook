import { supabase } from '../config/supabaseClient';

export const ROOM_CUTOFF_TIME = '18.00 WITA';

export const GENERAL_UPGRADE_TERMS = [
  'Penambahan biaya dapat disebabkan oleh komplikasi pada ibu saat persalinan/operasi yang memerlukan tambahan obat dan pemeriksaan laboratorium tambahan.',
  'Tindakan induksi persalinan, pemasangan AKDR, kehamilan kembar, transfusi, atau fototerapi.',
  'Konsultasi ke dokter spesialis lain (spesialis jantung, penyakit dalam, dll).',
  'Operasi Darurat / CITO terdapat penambahan 30% dari tarif.',
  'Perhitungan harga kamar berpedoman pada pukul 18.00 WITA.',
];

const toPriceString = (value, fallback = '') => {
  if (value === null || value === undefined || value === '') return fallback;
  return String(value).trim();
};

export const INITIAL_ROOM_PRICELIST = [
  {
    id: 'room-vvip',
    code: 'VVIP',
    name: 'VVIP',
    nightlyRate: 'Rp 1.200.000 / malam',
    facilityNote: 'Pedoman perhitungan kamar pukul 18.00 WITA',
    packages: {
      persalinanNormal: { label: 'Persalinan Normal', stay: '2 hari', amount: 'Rp 12.000.000' },
      bedahSesar: { label: 'Bedah Cesar', stay: '3 hari', amount: 'Rp 23.000.000' },
      kistaKet: { label: 'Kista / KET', stay: '3 hari', amount: 'Rp 19.000.000' },
      tumorRahim: { label: 'Tumor Rahim', stay: '3 hari', amount: 'Rp 21.000.000' },
      kuretase: { label: 'Kuretase', stay: 'ODC', amount: 'Rp 3.500.000' },
    },
  },
  {
    id: 'room-vip-a',
    code: 'VIP A',
    name: 'VIP A',
    nightlyRate: 'Rp 850.000 / malam',
    facilityNote: 'Pedoman perhitungan kamar pukul 18.00 WITA',
    packages: {
      persalinanNormal: { label: 'Persalinan Normal', stay: '2 hari', amount: 'Rp 10.000.000' },
      bedahSesar: { label: 'Bedah Cesar', stay: '3 hari', amount: 'Rp 20.000.000' },
      kistaKet: { label: 'Kista / KET', stay: '3 hari', amount: 'Rp 16.000.000' },
      tumorRahim: { label: 'Tumor Rahim', stay: '3 hari', amount: 'Rp 19.000.000' },
      kuretase: { label: 'Kuretase', stay: 'ODC', amount: 'Rp 3.500.000' },
    },
  },
  {
    id: 'room-vip-b',
    code: 'VIP B',
    name: 'VIP B',
    nightlyRate: 'Rp 650.000 / malam',
    facilityNote: 'Pedoman perhitungan kamar pukul 18.00 WITA',
    packages: {
      persalinanNormal: { label: 'Persalinan Normal', stay: '2 hari', amount: 'Rp 9.000.000' },
      bedahSesar: { label: 'Bedah Cesar', stay: '3 hari', amount: 'Rp 19.000.000' },
      kistaKet: { label: 'Kista / KET', stay: '3 hari', amount: 'Rp 15.000.000' },
      tumorRahim: { label: 'Tumor Rahim', stay: '3 hari', amount: 'Rp 17.000.000' },
      kuretase: { label: 'Kuretase', stay: 'ODC', amount: 'Rp 3.500.000' },
    },
  },
  {
    id: 'room-kls-1',
    code: 'I',
    name: 'Kelas I',
    nightlyRate: 'Rp 400.000 / malam',
    facilityNote: 'Pedoman perhitungan kamar pukul 18.00 WITA',
    packages: {
      persalinanNormal: { label: 'Persalinan Normal', stay: '2 hari', amount: 'Rp 8.000.000' },
      bedahSesar: { label: 'Bedah Cesar', stay: '3 hari', amount: 'Rp 16.000.000' },
      kistaKet: { label: 'Kista / KET', stay: '3 hari', amount: 'Rp 13.000.000' },
      tumorRahim: { label: 'Tumor Rahim', stay: '3 hari', amount: 'Rp 15.000.000' },
      kuretase: { label: 'Kuretase', stay: 'ODC', amount: 'Rp 3.500.000' },
    },
  },
  {
    id: 'room-kls-2',
    code: 'II',
    name: 'Kelas II',
    nightlyRate: 'Rp 325.000 / malam',
    facilityNote: 'Pedoman perhitungan kamar pukul 18.00 WITA',
    packages: {
      persalinanNormal: { label: 'Persalinan Normal', stay: '2 hari', amount: 'Rp 7.000.000' },
      bedahSesar: { label: 'Bedah Cesar', stay: '3 hari', amount: 'Rp 14.000.000' },
      kistaKet: { label: 'Kista / KET', stay: '3 hari', amount: 'Rp 12.000.000' },
      tumorRahim: { label: 'Tumor Rahim', stay: '3 hari', amount: 'Rp 14.000.000' },
      kuretase: { label: 'Kuretase', stay: 'ODC', amount: 'Rp 3.500.000' },
    },
  },
  {
    id: 'room-kls-3',
    code: 'III',
    name: 'Kelas III',
    nightlyRate: 'Rp 200.000 / malam',
    facilityNote: 'Pedoman perhitungan kamar pukul 18.00 WITA',
    packages: {
      persalinanNormal: { label: 'Persalinan Normal', stay: '2 hari', amount: 'Rp 5.000.000' },
      bedahSesar: { label: 'Bedah Cesar', stay: '3 hari', amount: 'Rp 11.000.000' },
      kistaKet: { label: 'Kista / KET', stay: '3 hari', amount: 'Rp 10.000.000' },
      tumorRahim: { label: 'Tumor Rahim', stay: '3 hari', amount: 'Rp 11.000.000' },
      kuretase: { label: 'Kuretase', stay: 'ODC', amount: 'Rp 3.500.000' },
    },
  },
];

// Setiap kasus pada lembar kedua memiliki matriks kenaikan kelas: I-VIP, II-I, II-VIP
export const INITIAL_CASE_UPGRADES = [
  {
    id: 'case-bakteri-infeksi',
    caseName: 'BAKTERI INFEKSI',
    rates: { 'I-VIP': '2.286.675', 'II-I': '378.300', 'II-VIP': '2.664.975' },
  },
  {
    id: 'case-dhf-df',
    caseName: 'DENGUE HEMMORAGE FEVER (DHF) & DENGUE FEVER (DF)',
    rates: { 'I-VIP': '1.954.200', 'II-I': '323.300', 'II-VIP': '2.277.500' },
  },
  {
    id: 'case-pneumonia',
    caseName: 'PNEUMONIA & BRONCHOPNEUMONIA',
    rates: { 'I-VIP': '3.641.775', 'II-I': '602.400', 'II-VIP': '4.244.175' },
  },
  {
    id: 'case-gea-vomiting',
    caseName: 'GEA (DISENTRI, DIARE) & VOMITING',
    rates: { 'I-VIP': '1.647.825', 'II-I': '272.600', 'II-VIP': '1.920.425' },
  },
  {
    id: 'case-spontan',
    caseName: 'SPONTAN',
    rates: { 'I-VIP': '2.190.825', 'II-I': '362.400', 'II-VIP': '2.553.225' },
  },
  {
    id: 'case-asma-bronchitis',
    caseName: 'ASMA, BRONCHITIS, BRONCHIOLITIS',
    rates: { 'I-VIP': '2.243.475', 'II-I': '371.100', 'II-VIP': '2.614.575' },
  },
  {
    id: 'case-ibu-hamil-kpd-peb',
    caseName: 'PERAWATAN IBU HAMIL (KPD/PEB)',
    rates: { 'I-VIP': '2.186.325', 'II-I': '361.600', 'II-VIP': '2.547.925' },
  },
  {
    id: 'case-sc',
    caseName: 'SC',
    rates: { 'I-VIP': '5.279.475', 'II-I': '873.300', 'II-VIP': '6.152.775' },
  },
  {
    id: 'case-hfmd',
    caseName: 'HFMD',
    rates: { 'I-VIP': '2.325.775', 'II-I': '330.100', 'II-VIP': '2.325.775' },
  },
  {
    id: 'case-myomectomy-ket',
    caseName: 'MYOMECTOMY, KET TINDAKAN SALPINGO, HYSTERECTOMI',
    rates: { 'I-VIP': '6.705.450', 'II-I': '1.109.100', 'II-VIP': '7.814.550' },
  },
  {
    id: 'case-ppi-ibu-hamil',
    caseName: 'PERAWATAN PPI (KONTRAKSI PALSU) IBU HAMIL',
    rates: { 'I-VIP': '1.642.500', 'II-I': '271.600', 'II-VIP': '1.914.100' },
  },
  {
    id: 'case-typoid',
    caseName: 'TYPOID',
    rates: { 'I-VIP': '2.286.675', 'II-I': '2.286.675', 'II-VIP': '2.664.975' },
  },
  {
    id: 'case-kdk',
    caseName: 'KDK (KEJANG DEMAM KOMPLEK)',
    rates: { 'I-VIP': '2.759.625', 'II-I': '456.400', 'II-VIP': '3.216.025' },
  },
];

const normalizePackagesToString = (packagesObj) => {
  if (!packagesObj || typeof packagesObj !== 'object') return {};

  const result = {};
  for (const [key, pkg] of Object.entries(packagesObj)) {
    if (!pkg || typeof pkg !== 'object') continue;
    result[key] = {
      ...pkg,
      label: toPriceString(pkg.label),
      stay: toPriceString(pkg.stay),
      amount: toPriceString(pkg.amount, '0'),
    };
  }
  return result;
};

const mapRoomFromDb = (row) => ({
  id: row.id,
  code: toPriceString(row.code),
  name: toPriceString(row.name),
  nightlyRate: toPriceString(row.nightly_rate),
  facilityNote: toPriceString(row.facility_note),
  packages: normalizePackagesToString(row.package_rates),
});

const mapRoomToDb = (item) => ({
  id: item.id ?? `room-${Date.now()}`,
  code: toPriceString(item.code),
  name: toPriceString(item.name),
  nightly_rate: toPriceString(item.nightlyRate),
  facility_note: toPriceString(item.facilityNote),
  package_rates: normalizePackagesToString(item.packages),
  updated_at: new Date().toISOString(),
});

const mapCaseFromDb = (row) => ({
  id: row.id,
  caseName: toPriceString(row.case_name),
  rates: {
    'I-VIP': toPriceString(row.rates?.['I-VIP'], '0'),
    'II-I': toPriceString(row.rates?.['II-I'], '0'),
    'II-VIP': toPriceString(row.rates?.['II-VIP'], '0'),
  },
});

const mapCaseToDb = (item) => ({
  id: item.id ?? `case-${Date.now()}`,
  case_name: toPriceString(item.caseName).toUpperCase(),
  rates: {
    'I-VIP': toPriceString(item.rates?.['I-VIP'], '0'),
    'II-I': toPriceString(item.rates?.['II-I'], '0'),
    'II-VIP': toPriceString(item.rates?.['II-VIP'], '0'),
  },
  updated_at: new Date().toISOString(),
});

export const getRoomPricelist = async () => {
  const { data, error } = await supabase
    .from('care_classes')
    .select('*')
    .order('id', { ascending: true });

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