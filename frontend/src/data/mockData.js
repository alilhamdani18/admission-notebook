import {
  LayoutGrid,
  FileCodeCorner,
  ClipboardPenLine,
  CalendarCheck2,
  // Settings,
  Hospital
} from 'lucide-react';

export const menuItems = [
  { name: 'Dashboard', path: '/', icon: LayoutGrid },
  { name: 'Jadwal Dokter', path: '/doctors-schedules', icon: CalendarCheck2 },
  { name: 'Kode Diagnosa', path: '/diagnose-codes', icon: FileCodeCorner },
  { name: 'Harga Kamar', path: '/price-room', icon: Hospital },
  { name: 'Personal Notes', path: '/personal-notes', icon: ClipboardPenLine },
  // { name: 'Pengaturan', path: '/settings', icon: Settings },
];

