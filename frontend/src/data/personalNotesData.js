export const PERSONAL_NOTES_STORAGE_KEY = 'admission_notebook_personal_notes_v1';

export const NOTE_CATEGORIES = ['Umum', 'BPJS', 'Asuransi'];

export const DEFAULT_INSURANCE_PROVIDERS = [
  'AdMedika',
  'Prudential',
  'Allianz',
  'Manulife',
  'AXA Mandiri',
];

export const INITIAL_PERSONAL_NOTES = [
  {
    id: 'note-1',
    title: 'Follow up GL rawat inap pasien Kamar 302',
    category: 'Asuransi',
    insuranceProvider: 'Prudential',
    content:
      'Estimasi biaya operasi sudah dikirim ke pihak asuransi pukul 13.00, tunggu balasan Guarantee Letter (GL) sebelum tindakan besok pagi.',
    isImportantHandover: true,
    isHandoverDone: false,
    updatedAt: '2026-12-02 13:15',
  },
  {
    id: 'note-2',
    title: 'Konfirmasi SEP & surat kontrol BPJS pasien IGD',
    category: 'BPJS',
    insuranceProvider: '',
    content:
      'Keluarga pasien masih mengurus pembaruan rujukan FKTP; cek ulang status SEP sebelum pergantian shift malam.',
    isImportantHandover: true,
    isHandoverDone: false,
    updatedAt: '2026-12-02 14:20',
  },
  {
    id: 'note-3',
    title: 'Cek ulang alur surat jaminan rawat inap',
    category: 'Umum',
    insuranceProvider: '',
    content:
      'Pastikan form persetujuan umum dan konfirmasi kelas perawatan ditandatangani sebelum pasien naik ke ruangan.',
    isImportantHandover: false,
    isHandoverDone: false,
    updatedAt: '2026-12-01 08:15',
  },
];