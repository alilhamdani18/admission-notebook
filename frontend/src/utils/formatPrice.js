export const UPGRADE_TIERS = ['I-VIP', 'II-I', 'II-VIP'];

export const PACKAGE_KEYS = [
  { key: 'persalinanNormal', label: 'Persalinan Normal', defaultStay: '2 hari' },
  { key: 'bedahSesar', label: 'Bedah Cesar', defaultStay: '3 hari' },
  { key: 'kistaKet', label: 'Kista / KET', defaultStay: '3 hari' },
  { key: 'tumorRahim', label: 'Tumor Rahim', defaultStay: '3 hari' },
  { key: 'kuretase', label: 'Kuretase', defaultStay: 'ODC' },
];

export function formatPriceText(rawValue) {
  const text = String(rawValue ?? '').trim();
  if (!text) return '-';

  return text.replace(/\d{4,}/g, (digits) =>
    new Intl.NumberFormat('id-ID', {
      maximumFractionDigits: 0,
    }).format(Number(digits))
  );
}

export function normalizePriceInput(rawValue) {
  const formatted = formatPriceText(rawValue);
  return formatted === '-' ? '' : formatted;
}