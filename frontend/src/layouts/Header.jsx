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
  Loader2,
  LogOut,
} from 'lucide-react';
import { menuItems } from '../data/mockData';
import { supabase } from '../../../backend/config/supabaseClient';
import { useAuth } from '../hooks/useAuth';
import LogoutConfirmModal from '../components/ui/LogoutConfirmModal';

const ROUTES = {
  dashboard: '/',
  doctorsSchedules: '/doctors-schedules',
  diagnoseCodes: '/diagnose-codes',
  personalNotes: '/personal-notes',
  settings: '/settings',
  login: '/login',
};

const TABLES = {
  icd: 'icd10_codes',
  doctors: 'doctor_schedules',
  notes: 'personal_notes',
};

const normalizeDoctor = (doc) => ({
  id: doc.id,
  name: String(doc.name || ''),
  specialty: String(doc.specialty || ''),
  clinic: String(doc.clinic || ''),
  slotsText: Object.values(doc.schedule_by_day || doc.scheduleByDay || {})
    .flat()
    .join(' ')
    .toLowerCase(),
});

const normalizeNote = (note) => ({
  id: note.id,
  title: String(note.title || ''),
  content: String(note.content || ''),
  category: String(note.category || ''),
  insuranceProvider: String(
    note.insurance_provider ?? note.insuranceProvider ?? ''
  ),
  isPendingHandover:
    (note.is_important_handover ?? note.isImportantHandover) &&
    !(note.is_handover_done ?? note.isHandoverDone),
});

export default function Header({ onOpenMobileMenu, onToggleMobileMenu }) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { signOut } = useAuth();
  const containerRef = useRef(null);
  const inputRef = useRef(null);

  const [query, setQuery] = useState('');
  const [activePanel, setActivePanel] = useState(null); // 'search' | 'notif' | null
  const [isLoading, setIsLoading] = useState(true);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);
  const [data, setData] = useState({ icd: [], doctors: [], notes: [] });

  const currentMenu =
    menuItems.find((item) => item.path === pathname)?.name ||
    (pathname === ROUTES.settings ? 'Pengaturan' : 'Dashboard');

  useEffect(() => {
    let active = true;

    async function loadHeaderData() {
      setIsLoading(true);
      try {
        const [icdRes, doctorsRes, notesRes] = await Promise.all([
          supabase.from(TABLES.icd).select('*'),
          supabase.from(TABLES.doctors).select('*'),
          supabase.from(TABLES.notes).select('*'),
        ]);

        if (!active) return;

        setData({
          icd: icdRes.data || [],
          doctors: (doctorsRes.data || []).map(normalizeDoctor),
          notes: (notesRes.data || []).map(normalizeNote),
        });
      } catch (err) {
        console.error('Gagal memuat data header:', err);
      } finally {
        if (active) setIsLoading(false);
      }
    }

    loadHeaderData();
    return () => {
      active = false;
    };
  }, [pathname]);

  useEffect(() => {
    if (activePanel === 'search') {
      const timer = setTimeout(() => {
        inputRef.current?.focus();
      }, 30);
      return () => clearTimeout(timer);
    }
  }, [activePanel]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setActivePanel((prev) => (prev === 'search' ? null : 'search'));
      } else if (e.key === 'Escape') {
        setActivePanel(null);
      }
    };

    const onClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setActivePanel(null);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onClickOutside);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onClickOutside);
    };
  }, []);

  const pendingHandovers = useMemo(
    () => data.notes.filter((n) => n.isPendingHandover),
    [data.notes]
  );

  const searchResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return { icd: [], doctors: [], notes: [], total: 0 };

    const icd = data.icd
      .filter((item) =>
        [item.code, item.name, item.description].some((v) =>
          String(v || '').toLowerCase().includes(q)
        )
      )
      .slice(0, 5);

    const doctors = data.doctors
      .filter(
        (doc) =>
          [doc.name, doc.specialty, doc.clinic].some((v) =>
            v.toLowerCase().includes(q)
          ) || doc.slotsText.includes(q)
      )
      .slice(0, 5);

    const notes = data.notes
      .filter((note) =>
        [note.title, note.content, note.category, note.insuranceProvider].some(
          (v) => v.toLowerCase().includes(q)
        )
      )
      .slice(0, 5);

    return {
      icd,
      doctors,
      notes,
      total: icd.length + doctors.length + notes.length,
    };
  }, [query, data]);

  const handleMenuButtonClick = () => {
    setActivePanel(null);
    if (typeof onToggleMobileMenu === 'function') {
      onToggleMobileMenu();
    } else if (typeof onOpenMobileMenu === 'function') {
      onOpenMobileMenu();
    }
  };

  const goTo = (path, searchFromHeader = '') => {
    setActivePanel(null);
    setQuery('');
    navigate(path, {
      state: searchFromHeader ? { searchFromHeader } : undefined,
    });
  };

  const handleConfirmLogout = async () => {
    if (isLoggingOut) return;

    setIsLoggingOut(true);

    try {
      if (typeof signOut === 'function') {
        await signOut();
      }
    } finally {
      setIsLoggingOut(false);
      setIsLogoutModalOpen(false);
      navigate('/login', { replace: true });
    }
  };

  const renderSection = (title, Icon, items, renderItem) => {
    if (!items.length) return null;
    return (
      <div>
        <div className="mb-1 flex items-center gap-1.5 px-2 text-[11px] font-semibold tracking-wider text-zinc-400 uppercase">
          <Icon size={12} className="text-orange-700" />
          <span>{title}</span>
        </div>
        <div className="space-y-1">{items.map(renderItem)}</div>
      </div>
    );
  };

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-2 border-b border-orange-200/60 bg-white/95 px-3 shadow-2xs backdrop-blur-md sm:px-4 lg:px-8">
      {/* Kiri: Tombol Sidebar Mobile & Judul Halaman */}
      <div className="relative z-40 flex min-w-0 items-center gap-2.5 sm:gap-3">
        <button
          type="button"
          onClick={handleMenuButtonClick}
          aria-label="Buka atau tutup menu navigasi"
          className="relative z-40 shrink-0 rounded-xl border border-zinc-200/90 bg-zinc-50 p-2 text-zinc-700 transition hover:border-orange-200 hover:bg-orange-50 hover:text-orange-900 active:scale-95 lg:hidden"
        >
          <Menu size={18} />
        </button>

        <div className="flex min-w-0 items-center gap-2 text-sm">
          <span className="hidden shrink-0 rounded-md bg-orange-50 px-2 py-0.5 text-xs font-medium text-orange-900 sm:inline-block">
            Admission Notebook
          </span>
          <span className="hidden text-zinc-300 sm:inline">/</span>
          <h2 className="truncate text-sm font-semibold tracking-tight text-zinc-900 sm:text-base">
            {currentMenu}
          </h2>
        </div>
      </div>

      {/* Kanan: Ikon Pencarian (+ Fly Form), Notifikasi, Logout */}
      <div ref={containerRef} className="relative z-40 flex shrink-0 items-center gap-1.5 sm:gap-2.5">
        <button
          type="button"
          onClick={() =>
            setActivePanel((prev) => (prev === 'search' ? null : 'search'))
          }
          aria-label="Cari ICD-10, dokter, atau note"
          title="Cari (Ctrl + K)"
          className={`rounded-xl border p-2 shadow-2xs transition ${
            activePanel === 'search'
              ? 'border-orange-400 bg-orange-50 text-orange-900'
              : 'border-zinc-200/90 bg-white text-zinc-600 hover:border-orange-200 hover:bg-orange-50/60 hover:text-orange-900'
          }`}
        >
          {isLoading ? (
            <Loader2 size={16} className="animate-spin text-orange-700" />
          ) : (
            <Search size={16} />
          )}
        </button>

        <button
          type="button"
          onClick={() =>
            setActivePanel((prev) => (prev === 'notif' ? null : 'notif'))
          }
          aria-label="Notifikasi operan penting"
          className={`relative rounded-xl border p-2 shadow-2xs transition ${
            activePanel === 'notif'
              ? 'border-orange-400 bg-orange-50 text-orange-900'
              : 'border-zinc-200/90 bg-white text-zinc-600 hover:border-orange-200 hover:bg-orange-50/60 hover:text-orange-900'
          }`}
        >
          <Bell size={16} />
          {pendingHandovers.length > 0 && (
            <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-semibold text-white">
              {pendingHandovers.length}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => {
            setActivePanel(null);
            setIsLogoutModalOpen(true);
          }}
          disabled={isLoggingOut}
          aria-label="Logout"
          title="Logout"
          className="inline-flex items-center gap-1.5 rounded-xl border border-orange-200/90 bg-orange-50/80 px-2.5 py-2 text-xs font-semibold text-orange-900 shadow-2xs transition hover:border-orange-400 hover:bg-orange-500 hover:text-white disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isLoggingOut ? (
            <Loader2 size={15} className="animate-spin" />
          ) : (
            <LogOut size={15} />
          )}
          <span className="hidden sm:inline">
            {isLoggingOut ? 'Keluar...' : 'Logout'}
          </span>
        </button>

        {/* Fly Form Pencarian */}
        {activePanel === 'search' && (
          <div className="fixed top-18 right-3 left-3 z-50 max-h-[80vh] overflow-y-auto rounded-2xl border border-orange-200/90 bg-white p-3 shadow-xl sm:absolute sm:top-12 sm:right-0 sm:left-auto sm:w-96 lg:w-md">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!query.trim()) return;
                if (searchResults.icd[0]) {
                  goTo(ROUTES.diagnoseCodes, searchResults.icd[0].code);
                } else if (searchResults.doctors[0]) {
                  goTo(ROUTES.doctorsSchedules, searchResults.doctors[0].name);
                } else if (searchResults.notes[0]) {
                  goTo(ROUTES.personalNotes, searchResults.notes[0].title);
                }
              }}
              className="flex items-center gap-2 rounded-xl border border-orange-300 bg-orange-50/30 px-3 py-2 focus-within:border-orange-500 focus-within:bg-white focus-within:ring-2 focus-within:ring-orange-100"
            >
              <Search size={15} className="shrink-0 text-orange-700" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Ketik kode ICD-10, nama dokter, atau note..."
                className="w-full bg-transparent text-xs text-zinc-900 outline-none placeholder:text-zinc-400 sm:text-sm"
              />
              <button
                type="button"
                onClick={() => {
                  if (query) {
                    setQuery('');
                    inputRef.current?.focus();
                  } else {
                    setActivePanel(null);
                  }
                }}
                aria-label={query ? 'Hapus teks pencarian' : 'Tutup pencarian'}
                className="rounded-md p-1 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700"
              >
                <X size={14} />
              </button>
            </form>

            {query.trim() !== '' ? (
              <div className="mt-3">
                <div className="mb-2 flex items-center justify-between border-b border-zinc-100 px-2 pb-2">
                  <span className="text-xs font-medium text-zinc-500">
                    Hasil untuk{' '}
                    <span className="font-semibold text-zinc-900">
                      "{query.trim()}"
                    </span>
                  </span>
                  <span className="rounded-full bg-orange-50 px-2 py-0.5 text-[11px] font-medium text-orange-900">
                    {searchResults.total} ditemukan
                  </span>
                </div>

                {searchResults.total > 0 ? (
                  <div className="space-y-3">
                    {renderSection(
                      'Kode Diagnosa ICD-10',
                      Stethoscope,
                      searchResults.icd,
                      (item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => goTo(ROUTES.diagnoseCodes, item.code)}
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
                      )
                    )}

                    {renderSection(
                      'Jadwal Dokter',
                      Calendar,
                      searchResults.doctors,
                      (doc) => (
                        <button
                          key={doc.id}
                          type="button"
                          onClick={() => goTo(ROUTES.doctorsSchedules, doc.name)}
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
                      )
                    )}

                    {renderSection(
                      'Note Pribadi & Operan',
                      StickyNote,
                      searchResults.notes,
                      (note) => (
                        <button
                          key={note.id}
                          type="button"
                          onClick={() => goTo(ROUTES.personalNotes, note.title)}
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
                      )
                    )}
                  </div>
                ) : (
                  <div className="px-3 py-6 text-center">
                    <p className="text-xs font-medium text-zinc-700">
                      {isLoading
                        ? 'Memuat data dari server...'
                        : `Tidak ada data yang cocok dengan "${query.trim()}"`}
                    </p>
                    {!isLoading && (
                      <p className="mt-1 text-[11px] text-zinc-400">
                        Coba cari kode ICD-10, nama dokter, asuransi, atau kata
                        kunci note.
                      </p>
                    )}
                  </div>
                )}
              </div>
            ) : (
              <p className="mt-2.5 px-1 text-[11px] text-zinc-400">
                Tekan <kbd className="rounded border border-zinc-200 px-1">Esc</kbd>{' '}
                untuk menutup atau <kbd className="rounded border border-zinc-200 px-1">Ctrl + K</kbd>{' '}
                untuk membuka cepat.
              </p>
            )}
          </div>
        )}

        {/* Panel Notifikasi Operan */}
        {activePanel === 'notif' && (
          <div className="fixed top-18 right-3 left-3 z-50 rounded-2xl border border-orange-200/80 bg-white p-3 shadow-xl sm:absolute sm:top-12 sm:right-0 sm:left-auto sm:w-88">
            <div className="flex items-center justify-between border-b border-zinc-100 px-2 pb-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-900">
                <AlertCircle size={14} className="text-rose-600" />
                Operan Belum Selesai ({pendingHandovers.length})
              </span>
              <button
                type="button"
                onClick={() => goTo(ROUTES.personalNotes)}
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
                    onClick={() => goTo(ROUTES.personalNotes, item.title)}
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

      <LogoutConfirmModal
        isOpen={isLogoutModalOpen}
        isSubmitting={isLoggingOut}
        onClose={() => setIsLogoutModalOpen(false)}
        onConfirm={handleConfirmLogout}
      />
    </header>
  );
}