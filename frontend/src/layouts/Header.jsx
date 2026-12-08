import { useState, useEffect, useMemo, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router';
import {
  Menu,
  Bell,
  Search,
  X,
  Stethoscope,
  Calendar,
  StickyNote,
  AlertCircle,
  ArrowUpRight,
} from 'lucide-react';
import { menuItems } from '../data/mockData';
import {
  INITIAL_ICD_CODES,
  ICD10_STORAGE_KEY,
} from '../data/icd10Data';
import {
  INITIAL_DOCTOR_SCHEDULES,
  DOCTOR_SCHEDULE_STORAGE_KEY,
} from '../data/doctorScheduleData';
import {
  INITIAL_PERSONAL_NOTES,
  PERSONAL_NOTES_STORAGE_KEY,
} from '../data/personalNotesData';

const ROUTES = {
  dashboard: '/',
  doctorsSchedules: '/doctors-schedules',
  diagnoseCodes: '/diagnose-codes',
  personalNotes: '/personal-notes',
  settings: '/settings',
};

function readStorageArray(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

export default function Header({ onOpenMobileMenu }) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const searchContainerRef = useRef(null);
  const inputRef = useRef(null);

  const [query, setQuery] = useState('');
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isNotifOpen, setIsNotifOpen] = useState(false);

  const currentMenu =
    menuItems.find((item) => item.path === pathname)?.name ||
    (pathname === ROUTES.settings ? 'Pengaturan' : 'Dashboard');

  // Baca data terbaru saat berpindah rute atau membuka panel pencarian/notifikasi
  const { icdList, doctors, notes } = useMemo(() => {
    void pathname;
    void isSearchOpen;
    void isNotifOpen;

    return {
      icdList: readStorageArray(ICD10_STORAGE_KEY, INITIAL_ICD_CODES),
      doctors: readStorageArray(
        DOCTOR_SCHEDULE_STORAGE_KEY,
        INITIAL_DOCTOR_SCHEDULES
      ),
      notes: readStorageArray(PERSONAL_NOTES_STORAGE_KEY, INITIAL_PERSONAL_NOTES),
    };
  }, [pathname, isSearchOpen, isNotifOpen]);

  const pendingHandovers = useMemo(
    () => notes.filter((n) => n.isImportantHandover && !n.isHandoverDone),
    [notes]
  );

  // Pencarian lintas seluruh data aplikasi
  const searchResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      return { icd: [], doctors: [], notes: [], total: 0 };
    }

    const matchedIcd = icdList
      .filter(
        (item) =>
          String(item.code || '').toLowerCase().includes(q) ||
          String(item.name || '').toLowerCase().includes(q) ||
          String(item.description || '').toLowerCase().includes(q)
      )
      .slice(0, 5);

    const matchedDoctors = doctors
      .filter((doc) => {
        const allSlots = Object.values(doc.scheduleByDay || {})
          .flat()
          .join(' ')
          .toLowerCase();

        return (
          String(doc.name || '').toLowerCase().includes(q) ||
          String(doc.specialty || '').toLowerCase().includes(q) ||
          String(doc.clinic || '').toLowerCase().includes(q) ||
          allSlots.includes(q)
        );
      })
      .slice(0, 5);

    const matchedNotes = notes
      .filter(
        (note) =>
          String(note.title || '').toLowerCase().includes(q) ||
          String(note.content || '').toLowerCase().includes(q) ||
          String(note.category || '').toLowerCase().includes(q) ||
          String(note.insuranceProvider || '').toLowerCase().includes(q)
      )
      .slice(0, 5);

    return {
      icd: matchedIcd,
      doctors: matchedDoctors,
      notes: matchedNotes,
      total: matchedIcd.length + matchedDoctors.length + matchedNotes.length,
    };
  }, [query, icdList, doctors, notes]);

  // Shortcut Cmd/Ctrl + K dan Escape
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsNotifOpen(false);
        setIsSearchOpen(true);
        inputRef.current?.focus();
      } else if (e.key === 'Escape') {
        setIsSearchOpen(false);
        setIsNotifOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Tutup dropdown saat klik di luar area header search & notifikasi
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(e.target)
      ) {
        setIsSearchOpen(false);
        setIsNotifOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleNavigateResult = (targetPath, focusKeyword = '') => {
    setIsSearchOpen(false);
    setIsNotifOpen(false);
    setQuery('');
    navigate(targetPath, {
      state: focusKeyword ? { searchFromHeader: focusKeyword } : undefined,
    });
  };

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-orange-200/60 bg-white/90 px-4 shadow-2xs backdrop-blur-md lg:px-8">
      {/* Kiri: Tombol Mobile Menu + Breadcrumb Modern */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Buka menu navigasi"
          className="rounded-xl border border-zinc-200/80 bg-zinc-50 p-2 text-zinc-600 transition hover:border-orange-200 hover:bg-orange-50 hover:text-orange-900 lg:hidden"
        >
          <Menu size={18} />
        </button>

        <div className="flex items-center gap-2 text-sm">
          <span className="hidden rounded-md bg-orange-50 px-2 py-0.5 text-xs font-medium text-orange-900 sm:inline-block">
            Admission Notebook
          </span>
          <span className="hidden text-zinc-300 sm:inline">/</span>
          <h2 className="font-semibold tracking-tight text-zinc-900">
            {currentMenu}
          </h2>
        </div>
      </div>

      {/* Kanan: Pencarian Global + Notifikasi Operan */}
      <div ref={searchContainerRef} className="relative flex items-center gap-2.5">
        {/* Search Input Global */}
        <div className="relative flex items-center gap-2 rounded-xl border border-zinc-200/90 bg-zinc-50/80 px-3 py-1.5 text-sm transition-all focus-within:border-orange-400 focus-within:bg-white focus-within:ring-3 focus-within:ring-orange-100">
          <Search size={15} className="shrink-0 text-orange-700/80" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onFocus={() => {
              setIsSearchOpen(true);
              setIsNotifOpen(false);
            }}
            onChange={(e) => {
              setQuery(e.target.value);
              setIsSearchOpen(true);
            }}
            placeholder="Cari ICD-10, dokter, atau note..."
            className="w-36 bg-transparent text-xs text-zinc-900 outline-none placeholder:text-zinc-400 sm:w-52 lg:w-64"
          />
          {query ? (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Bersihkan pencarian"
              className="rounded-md p-0.5 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700"
            >
              <X size={13} />
            </button>
          ) : (
            <kbd className="hidden rounded-md border border-zinc-200 bg-white px-1.5 py-0.5 text-[10px] font-medium text-zinc-400 shadow-2xs md:inline-block">
              Ctrl + K
            </kbd>
          )}
        </div>

        {/* Tombol Notifikasi Operan Belum Selesai */}
        <button
          type="button"
          onClick={() => {
            setIsNotifOpen((prev) => !prev);
            setIsSearchOpen(false);
          }}
          aria-label="Notifikasi operan penting"
          className="relative rounded-xl border border-zinc-200/90 bg-white p-2 text-zinc-600 shadow-2xs transition hover:border-orange-200 hover:bg-orange-50/60 hover:text-orange-900"
        >
          <Bell size={16} />
          {pendingHandovers.length > 0 && (
            <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-semibold text-white">
              {pendingHandovers.length}
            </span>
          )}
        </button>

        {/* Dropdown Hasil Pencarian Global */}
        {isSearchOpen && query.trim() !== '' && (
          <div className="fixed top-18 right-4 left-4 z-50 max-h-[75vh] overflow-y-auto rounded-2xl border border-orange-200/80 bg-white p-3 shadow-xl sm:absolute sm:top-12 sm:right-0 sm:left-auto sm:w-96 lg:w-md">
            <div className="mb-2 flex items-center justify-between border-b border-zinc-100 px-2 pb-2">
              <span className="text-xs font-medium text-zinc-500">
                Hasil untuk{' '}
                <span className="font-semibold text-zinc-900">"{query.trim()}"</span>
              </span>
              <span className="rounded-full bg-orange-50 px-2 py-0.5 text-[11px] font-medium text-orange-900">
                {searchResults.total} ditemukan
              </span>
            </div>

            {searchResults.total > 0 ? (
              <div className="space-y-3">
                {/* 1. Kode ICD-10 */}
                {searchResults.icd.length > 0 && (
                  <div>
                    <div className="mb-1 flex items-center gap-1.5 px-2 text-[11px] font-semibold tracking-wider text-zinc-400 uppercase">
                      <Stethoscope size={12} className="text-orange-700" />
                      <span>Kode Diagnosa ICD-10</span>
                    </div>
                    <div className="space-y-1">
                      {searchResults.icd.map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() =>
                            handleNavigateResult(ROUTES.diagnoseCodes, item.code)
                          }
                          className="flex w-full items-start justify-between gap-2 rounded-xl px-2.5 py-2 text-left transition hover:bg-orange-50/70"
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="rounded bg-orange-100 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-orange-950">
                                {item.code}
                              </span>
                              <span className="truncate text-xs font-medium text-zinc-900">
                                {item.name}
                              </span>
                            </div>
                            <p className="mt-0.5 line-clamp-1 text-[11px] text-zinc-500">
                              {item.description}
                            </p>
                          </div>
                          <ArrowUpRight
                            size={14}
                            className="mt-0.5 shrink-0 text-zinc-400"
                          />
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* 2. Jadwal Dokter */}
                {searchResults.doctors.length > 0 && (
                  <div>
                    <div className="mb-1 flex items-center gap-1.5 px-2 text-[11px] font-semibold tracking-wider text-zinc-400 uppercase">
                      <Calendar size={12} className="text-orange-700" />
                      <span>Jadwal Dokter</span>
                    </div>
                    <div className="space-y-1">
                      {searchResults.doctors.map((doc) => (
                        <button
                          key={doc.id}
                          type="button"
                          onClick={() =>
                            handleNavigateResult(ROUTES.doctorsSchedules, doc.name)
                          }
                          className="flex w-full items-start justify-between gap-2 rounded-xl px-2.5 py-2 text-left transition hover:bg-orange-50/70"
                        >
                          <div className="min-w-0">
                            <p className="truncate text-xs font-medium text-zinc-900">
                              {doc.name}
                            </p>
                            <p className="mt-0.5 truncate text-[11px] text-zinc-500">
                              {doc.specialty} • {doc.clinic}
                            </p>
                          </div>
                          <ArrowUpRight
                            size={14}
                            className="mt-0.5 shrink-0 text-zinc-400"
                          />
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* 3. Note Pribadi & Operan */}
                {searchResults.notes.length > 0 && (
                  <div>
                    <div className="mb-1 flex items-center gap-1.5 px-2 text-[11px] font-semibold tracking-wider text-zinc-400 uppercase">
                      <StickyNote size={12} className="text-orange-700" />
                      <span>Note Pribadi & Operan</span>
                    </div>
                    <div className="space-y-1">
                      {searchResults.notes.map((note) => (
                        <button
                          key={note.id}
                          type="button"
                          onClick={() =>
                            handleNavigateResult(ROUTES.personalNotes, note.title)
                          }
                          className="flex w-full items-start justify-between gap-2 rounded-xl px-2.5 py-2 text-left transition hover:bg-orange-50/70"
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span className="truncate text-xs font-medium text-zinc-900">
                                {note.title}
                              </span>
                              <span className="shrink-0 rounded bg-zinc-100 px-1.5 py-0.5 text-[10px] text-zinc-600">
                                {note.category}
                              </span>
                            </div>
                            <p className="mt-0.5 line-clamp-1 text-[11px] text-zinc-500">
                              {note.content}
                            </p>
                          </div>
                          <ArrowUpRight
                            size={14}
                            className="mt-0.5 shrink-0 text-zinc-400"
                          />
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="px-3 py-8 text-center">
                <p className="text-xs font-medium text-zinc-700">
                  Tidak ada data yang cocok dengan "{query.trim()}"
                </p>
                <p className="mt-1 text-[11px] text-zinc-400">
                  Coba cari kode ICD-10, nama dokter, asuransi, atau kata kunci note.
                </p>
              </div>
            )}
          </div>
        )}

        {/* Dropdown Notifikasi Operan Penting */}
        {isNotifOpen && (
          <div className="fixed top-18 right-4 left-4 z-50 rounded-2xl border border-orange-200/80 bg-white p-3 shadow-xl sm:absolute sm:top-12 sm:right-0 sm:left-auto sm:w-88">
            <div className="flex items-center justify-between border-b border-zinc-100 px-2 pb-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-900">
                <AlertCircle size={14} className="text-rose-600" />
                Operan Belum Selesai ({pendingHandovers.length})
              </span>
              <button
                type="button"
                onClick={() => handleNavigateResult(ROUTES.personalNotes)}
                className="text-[11px] font-medium text-orange-900 hover:underline"
              >
                Lihat Semua
              </button>
            </div>

            {pendingHandovers.length > 0 ? (
              <div className="mt-2 max-h-64 divide-y divide-zinc-100 overflow-y-auto">
                {pendingHandovers.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() =>
                      handleNavigateResult(ROUTES.personalNotes, item.title)
                    }
                    className="w-full rounded-xl px-2.5 py-2 text-left transition hover:bg-rose-50/50"
                  >
                    <p className="truncate text-xs font-semibold text-zinc-900">
                      {item.title}
                    </p>
                    <p className="mt-0.5 line-clamp-2 text-[11px] text-zinc-500">
                      {item.content}
                    </p>
                  </button>
                ))}
              </div>
            ) : (
              <p className="px-3 py-6 text-center text-xs text-zinc-500">
                Tidak ada operan penting yang tertunda.
              </p>
            )}
          </div>
        )}
      </div>
    </header>
  );
}