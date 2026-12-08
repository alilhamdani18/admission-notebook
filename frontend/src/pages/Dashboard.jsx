import { useState, useMemo, useEffect } from 'react';
import { Link } from 'react-router';
import {
  UserCheck,
  Plane,
  UserX,
  AlertCircle,
  CheckCircle2,
  Clock,
  ArrowRight,
  Pin,
} from 'lucide-react';
import {
  DAYS_OF_WEEK,
  getDoctorSchedules,
  seedDoctorSchedules,
} from '@backend/services/doctorScheduleServices';
import { INITIAL_DOCTOR_SCHEDULES } from '../data/doctorScheduleData';
import {
  getPersonalNotes,
  updatePersonalNote,
} from '@backend/services/personalNoteServices';

function getTodayDateString() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getDayNameFromDate(dateString) {
  const [year, month, day] = dateString.split('-').map(Number);
  const dateObj = new Date(year, month - 1, day);
  if (dateObj.getDay() === 0) return 'Minggu';
  return DAYS_OF_WEEK[dateObj.getDay() - 1];
}

function isDoctorOnLeave(leave, targetDate) {
  if (!leave || !leave.from || !leave.to) return false;
  return targetDate >= leave.from && targetDate <= leave.to;
}

function sortByPinAndUpdated(a, b) {
  const aPinned = Boolean(a.isPinned);
  const bPinned = Boolean(b.isPinned);
  if (aPinned !== bPinned) {
    return aPinned ? -1 : 1;
  }
  return (b.updatedAt || '').localeCompare(a.updatedAt || '');
}

function PracticingGroupBlock({ label, badgeClass, items }) {
  if (items.length === 0) return null;

  return (
    <div>
      <div className="flex items-center justify-between bg-zinc-50/90 px-5 py-2">
        <span
          className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${badgeClass}`}
        >
          {label}
        </span>
        <span className="text-[11px] text-zinc-500">{items.length} dokter</span>
      </div>
      <div className="divide-y divide-zinc-100">
        {items.map((doc) => (
          <div
            key={doc.id}
            className="flex flex-col justify-between gap-2 px-5 py-3 sm:flex-row sm:items-center"
          >
            <span className="text-sm font-medium text-zinc-900">{doc.name}</span>
            <div className="flex flex-wrap gap-1.5">
              {doc.activeSlots.map((slot) => (
                <span
                  key={slot}
                  className="inline-flex items-center gap-1 rounded bg-orange-50 px-2.5 py-0.5 text-xs font-medium text-orange-950"
                >
                  <Clock size={12} className="text-orange-700" />
                  {slot}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Dashboard({ title = 'Dashboard' }) {
  const todayDate = useMemo(() => getTodayDateString(), []);
  const todayDay = useMemo(() => getDayNameFromDate(todayDate), [todayDate]);

  const [doctors, setDoctors] = useState([]);
  const [loadingDoctors, setLoadingDoctors] = useState(true);
  const [doctorsError, setDoctorsError] = useState('');

  const [notes, setNotes] = useState([]);
  const [loadingNotes, setLoadingNotes] = useState(true);
  const [notesError, setNotesError] = useState('');
  const [updatingNoteId, setUpdatingNoteId] = useState(null);

  useEffect(() => {
    let isMounted = true;

    const loadDoctors = async () => {
      try {
        setLoadingDoctors(true);
        setDoctorsError('');
        const rows = await getDoctorSchedules();

        if (rows.length === 0) {
          const seeded = await seedDoctorSchedules(INITIAL_DOCTOR_SCHEDULES);
          if (isMounted) setDoctors(seeded);
        } else if (isMounted) {
          setDoctors(rows);
        }
      } catch (err) {
        if (isMounted) {
          setDoctorsError(
            err.message || 'Gagal memuat jadwal dokter dari Supabase.'
          );
        }
      } finally {
        if (isMounted) setLoadingDoctors(false);
      }
    };

    const loadNotes = async () => {
      try {
        setLoadingNotes(true);
        setNotesError('');
        const rows = await getPersonalNotes();
        if (isMounted) setNotes(rows);
      } catch (err) {
        if (isMounted) {
          setNotesError(
            err.message || 'Gagal memuat catatan personal dari Supabase.'
          );
        }
      } finally {
        if (isMounted) setLoadingNotes(false);
      }
    };

    loadDoctors();
    loadNotes();

    return () => {
      isMounted = false;
    };
  }, []);

  const doctorOverview = useMemo(() => {
    const practicing = [];
    const onLeave = [];
    const notPracticing = [];

    doctors.forEach((doc) => {
      const leaveActive = isDoctorOnLeave(doc.leave, todayDate);
      const daySlots = doc.scheduleByDay?.[todayDay] || [];
      const inactiveSlots = Array.isArray(doc.inactiveSlotsByDate?.[todayDate])
        ? doc.inactiveSlotsByDate[todayDate].filter((slot) =>
            daySlots.includes(slot)
          )
        : [];
      const activeSlots = daySlots.filter((slot) => !inactiveSlots.includes(slot));

      let groupKey = 'other';
      if (doc.specialty === 'Spesialis Anak') {
        groupKey = 'anak';
      } else if (doc.specialty === 'Spesialis Obstetri dan Ginekologi') {
        groupKey = 'obgyn';
      }

      if (leaveActive) {
        onLeave.push({
          id: doc.id,
          name: doc.name,
          leave: doc.leave,
        });
      } else if (activeSlots.length > 0) {
        practicing.push({
          id: doc.id,
          name: doc.name,
          activeSlots,
          groupKey,
        });

        if (inactiveSlots.length > 0) {
          notPracticing.push({
            id: `${doc.id}-partial`,
            name: doc.name,
            reason: `Tidak praktek sesi ${inactiveSlots.join(', ')}`,
          });
        }
      } else {
        notPracticing.push({
          id: doc.id,
          name: doc.name,
          reason:
            daySlots.length > 0
              ? 'Semua sesi hari ini diatur tidak praktek'
              : `Tidak ada jadwal hari ${todayDay}`,
        });
      }
    });

    return { practicing, onLeave, notPracticing };
  }, [doctors, todayDate, todayDay]);

  const practicingByGroup = useMemo(() => {
    return {
      anak: doctorOverview.practicing.filter((d) => d.groupKey === 'anak'),
      obgyn: doctorOverview.practicing.filter((d) => d.groupKey === 'obgyn'),
      other: doctorOverview.practicing.filter((d) => d.groupKey === 'other'),
    };
  }, [doctorOverview.practicing]);

  // 1. Operan yang bisa diselesaikan (isImportantHandover = true, belum diarsipkan).
  const resolvableHandovers = useMemo(() => {
    return notes
      .filter((n) => !n.isArchived && Boolean(n.isImportantHandover))
      .sort(sortByPinAndUpdated);
  }, [notes]);

  // 2. Catatan yang di-pin (isPinned = true, belum diarsipkan),
  const pinnedOnlyNotes = useMemo(() => {
    return notes
      .filter(
        (n) =>
          !n.isArchived &&
          (n.isPinned) &&
          !(n.isImportantHandover)
      )
      .sort(sortByPinAndUpdated);
  }, [notes]);

  const handleMarkHandoverDone = async (noteId) => {
    if (updatingNoteId) return;
    try {
      setUpdatingNoteId(noteId);
      const updated = await updatePersonalNote(noteId, {
        isImportantHandover: false,
      });
      setNotes((prev) =>
        prev.map((item) => (item.id === updated.id ? updated : item))
      );
    } catch (err) {
      alert(`Gagal menandai operan selesai: ${err.message}`);
    } finally {
      setUpdatingNoteId(null);
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {/* Header Halaman */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-orange-900">
            {title}
          </h1>
          <p className="mt-1 text-sm text-zinc-500">
            Ringkasan shift hari{' '}
            <span className="font-medium text-zinc-800">{todayDay}</span> ({todayDate})
            — jadwal dokter & catatan personal.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link
            to="/doctors-schedules"
            className="inline-flex items-center gap-1.5 rounded-lg border border-orange-200 bg-white px-3.5 py-2 text-xs font-medium text-orange-900 transition hover:bg-orange-50"
          >
            <span>Detail Jadwal Dokter</span>
            <ArrowRight size={14} />
          </Link>
          <Link
            to="/personal-notes"
            className="inline-flex items-center gap-1.5 rounded-lg bg-orange-900 px-3.5 py-2 text-xs font-medium text-white transition hover:bg-orange-800"
          >
            <span>Buka Personal Notes</span>
            <ArrowRight size={14} />
          </Link>
        </div>
      </div>

      {/* Ringkasan Cepat 4 Kartu */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-xl border border-rose-200/80 bg-white p-4 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-zinc-500">
              Operan Bisa Diselesaikan
            </span>
            <span className="rounded-lg bg-rose-50 p-2 text-rose-700">
              <AlertCircle size={16} />
            </span>
          </div>
          <p className="mt-2 text-2xl font-semibold text-rose-700">
            {loadingNotes ? '...' : resolvableHandovers.length}
          </p>
          <p className="mt-0.5 text-xs text-zinc-500">Operan penting aktif</p>
        </div>

        <div className="rounded-xl border border-orange-200/80 bg-white p-4 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-zinc-500">
              Catatan Di-Pin
            </span>
            <span className="rounded-lg bg-orange-50 p-2 text-orange-900">
              <Pin size={16} />
            </span>
          </div>
          <p className="mt-2 text-2xl font-semibold text-orange-900">
            {loadingNotes ? '...' : pinnedOnlyNotes.length}
          </p>
          <p className="mt-0.5 text-xs text-zinc-500">Dipin (non-operan aktif)</p>
        </div>

        <div className="rounded-xl border border-emerald-200/80 bg-white p-4 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-zinc-500">Dokter Praktek</span>
            <span className="rounded-lg bg-emerald-50 p-2 text-emerald-700">
              <UserCheck size={16} />
            </span>
          </div>
          <p className="mt-2 text-2xl font-semibold text-zinc-900">
            {loadingDoctors ? '...' : doctorOverview.practicing.length}
          </p>
          <p className="mt-0.5 text-xs text-zinc-500">Aktif hari {todayDay}</p>
        </div>

        <div className="rounded-xl border border-amber-200/80 bg-white p-4 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-zinc-500">Dokter Cuti</span>
            <span className="rounded-lg bg-amber-50 p-2 text-amber-700">
              <Plane size={16} />
            </span>
          </div>
          <p className="mt-2 text-2xl font-semibold text-zinc-900">
            {loadingDoctors ? '...' : doctorOverview.onLeave.length}
          </p>
          <p className="mt-0.5 text-xs text-zinc-500">Sedang cuti hari ini</p>
        </div>
      </div>

      {/* Bagian 1: Dua Kolom Terpisah — Operan Bisa Diselesaikan & Catatan Di-Pin */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Kolom Kiri: Operan yang Bisa Diselesaikan */}
        <section className="overflow-hidden rounded-xl border border-rose-200/80 bg-white shadow-2xs">
          <div className="flex items-center justify-between border-b border-rose-100 bg-rose-50/60 px-5 py-3.5">
            <div className="flex items-center gap-2">
              <AlertCircle size={16} className="text-rose-700" />
              <h2 className="text-sm font-semibold text-zinc-900">
                Operan yang Bisa Diselesaikan
              </h2>
            </div>
            <div className="flex items-center gap-2">
              <span className="rounded-full bg-rose-100 px-2.5 py-0.5 text-xs font-semibold text-rose-800">
                {loadingNotes ? '...' : resolvableHandovers.length}
              </span>
              <Link
                to="/personal-notes"
                className="text-xs font-medium text-orange-900 hover:underline"
              >
                Personal Notes
              </Link>
            </div>
          </div>

          {loadingNotes ? (
            <div className="px-5 py-8 text-center text-sm text-zinc-500">
              Memuat operan dari Supabase...
            </div>
          ) : notesError ? (
            <div className="px-5 py-6 text-center text-sm text-rose-700">
              {notesError}
            </div>
          ) : resolvableHandovers.length > 0 ? (
            <div className="divide-y divide-zinc-100">
              {resolvableHandovers.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-col justify-between gap-3 px-5 py-4 sm:flex-row sm:items-start"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-zinc-100 px-2.5 py-0.5 text-[11px] font-medium text-zinc-700">
                        {item.category || 'Umum'}
                      </span>

                      {item.isPinned && (
                        <span className="inline-flex items-center gap-1 rounded-full border border-orange-200 bg-orange-50 px-2.5 py-0.5 text-[11px] font-medium text-orange-900">
                          <Pin size={11} />
                          <span>Juga Di-pin</span>
                        </span>
                      )}

                      <span className="text-[11px] text-zinc-400">
                        {item.updatedAt || '-'}
                      </span>
                    </div>
                    <p className="text-sm font-semibold text-zinc-900">{item.title}</p>
                    {item.content && (
                      <p className="text-xs leading-relaxed whitespace-pre-line text-zinc-600">
                        {item.content}
                      </p>
                    )}
                  </div>

                  <button
                    type="button"
                    disabled={updatingNoteId === item.id}
                    onClick={() => handleMarkHandoverDone(item.id)}
                    className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-800 transition hover:bg-emerald-100 disabled:opacity-50"
                  >
                    <CheckCircle2 size={14} />
                    <span>
                      {updatingNoteId === item.id
                        ? 'Menyimpan...'
                        : 'Tandai Selesai'}
                    </span>
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="px-5 py-8 text-center text-sm text-zinc-500">
              Tidak ada operan aktif yang perlu diselesaikan.
            </div>
          )}
        </section>

        {/* Kolom Kanan: Catatan yang Di-Pin */}
        <section className="overflow-hidden rounded-xl border border-orange-200/80 bg-white shadow-2xs">
          <div className="flex items-center justify-between border-b border-orange-100 bg-orange-50/60 px-5 py-3.5">
            <div className="flex items-center gap-2">
              <Pin size={16} className="text-orange-900" />
              <h2 className="text-sm font-semibold text-zinc-900">
                Catatan Di-Pin
              </h2>
            </div>
            <div className="flex items-center gap-2">
              <span className="rounded-full bg-orange-100 px-2.5 py-0.5 text-xs font-semibold text-orange-900">
                {loadingNotes ? '...' : pinnedOnlyNotes.length}
              </span>
              <Link
                to="/personal-notes"
                className="text-xs font-medium text-orange-900 hover:underline"
              >
                Personal Notes
              </Link>
            </div>
          </div>

          {loadingNotes ? (
            <div className="px-5 py-8 text-center text-sm text-zinc-500">
              Memuat catatan pin dari Supabase...
            </div>
          ) : notesError ? (
            <div className="px-5 py-6 text-center text-sm text-rose-700">
              {notesError}
            </div>
          ) : pinnedOnlyNotes.length > 0 ? (
            <div className="divide-y divide-zinc-100">
              {pinnedOnlyNotes.map((item) => (
                <div key={item.id} className="space-y-1 px-5 py-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-orange-50 px-2.5 py-0.5 text-[11px] font-medium text-orange-900">
                      {item.category || 'Umum'}
                    </span>
                    <span className="text-[11px] text-zinc-400">
                      {item.updatedAt || '-'}
                    </span>
                  </div>
                  <p className="text-sm font-semibold text-zinc-900">{item.title}</p>
                  {item.content && (
                    <p className="text-xs leading-relaxed whitespace-pre-line text-zinc-600">
                      {item.content}
                    </p>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="px-5 py-8 text-center text-sm text-zinc-500">
              Tidak ada catatan pin di luar operan aktif.
            </div>
          )}
        </section>
      </div>

      {/* Bagian 2: Jadwal Dokter Praktek vs Info Cuti & Tidak Praktek */}
      {doctorsError ? (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          {doctorsError}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Kolom Kiri (2/3): Dokter Praktek Hari Ini (Dipisah Anak, Obgyn, Lain-lain) */}
          <section className="overflow-hidden rounded-xl border border-zinc-200/80 bg-white shadow-2xs lg:col-span-2">
            <div className="flex items-center justify-between border-b border-zinc-100 bg-orange-50/60 px-5 py-3.5">
              <div className="flex items-center gap-2">
                <UserCheck size={16} className="text-emerald-700" />
                <h2 className="text-sm font-semibold text-zinc-900">
                  Dokter Praktek Hari Ini ({todayDay})
                </h2>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-xs font-medium text-zinc-500">
                  {loadingDoctors ? '...' : `${doctorOverview.practicing.length} dokter`}
                </span>
                <Link
                  to="/doctors-schedules"
                  className="text-xs font-medium text-orange-900 hover:underline"
                >
                  Atur Jadwal
                </Link>
              </div>
            </div>

            {loadingDoctors ? (
              <div className="px-5 py-8 text-center text-sm text-zinc-500">
                Memuat jadwal dokter dari Supabase...
              </div>
            ) : doctorOverview.practicing.length > 0 ? (
              <div className="divide-y divide-zinc-100">
                <PracticingGroupBlock
                  label="Dokter Anak"
                  badgeClass="border-sky-200 bg-sky-50 text-sky-800"
                  items={practicingByGroup.anak}
                />
                <PracticingGroupBlock
                  label="Obgyn"
                  badgeClass="border-rose-200 bg-rose-50 text-rose-800"
                  items={practicingByGroup.obgyn}
                />
                <PracticingGroupBlock
                  label="Lain-lain"
                  badgeClass="border-zinc-200 bg-zinc-100 text-zinc-700"
                  items={practicingByGroup.other}
                />
              </div>
            ) : (
              <div className="px-5 py-8 text-center text-sm text-zinc-500">
                Tidak ada dokter yang terjadwal praktek hari ini.
              </div>
            )}
          </section>

          {/* Kolom Kanan (1/3): Dokter Cuti & Tidak Praktek */}
          <div className="space-y-6">
            {/* Info Dokter Cuti */}
            <section className="overflow-hidden rounded-xl border border-amber-200/80 bg-white shadow-2xs">
              <div className="flex items-center justify-between border-b border-amber-100 bg-amber-50/70 px-4 py-3">
                <div className="flex items-center gap-2">
                  <Plane size={15} className="text-amber-700" />
                  <h2 className="text-sm font-semibold text-zinc-900">Dokter Cuti</h2>
                </div>
                <span className="text-xs font-medium text-amber-900">
                  {loadingDoctors ? '...' : doctorOverview.onLeave.length}
                </span>
              </div>

              {loadingDoctors ? (
                <p className="px-4 py-6 text-center text-xs text-zinc-500">
                  Memuat data cuti...
                </p>
              ) : doctorOverview.onLeave.length > 0 ? (
                <ul className="divide-y divide-zinc-100">
                  {doctorOverview.onLeave.map((doc) => (
                    <li key={doc.id} className="px-4 py-3">
                      <p className="text-sm font-medium text-zinc-900">{doc.name}</p>
                      <p className="mt-0.5 text-xs text-amber-800">
                        {doc.leave.from} s.d. {doc.leave.to}
                        {doc.leave.note ? ` — ${doc.leave.note}` : ''}
                      </p>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="px-4 py-6 text-center text-xs text-zinc-500">
                  Tidak ada dokter yang sedang cuti hari ini.
                </p>
              )}
            </section>

            {/* Info Dokter Tidak Praktek */}
            <section className="overflow-hidden rounded-xl border border-zinc-200/80 bg-white shadow-2xs">
              <div className="flex items-center justify-between border-b border-zinc-100 bg-zinc-50 px-4 py-3">
                <div className="flex items-center gap-2">
                  <UserX size={15} className="text-zinc-600" />
                  <h2 className="text-sm font-semibold text-zinc-900">
                    Dokter Tidak Praktek
                  </h2>
                </div>
                <span className="text-xs font-medium text-zinc-600">
                  {loadingDoctors ? '...' : doctorOverview.notPracticing.length}
                </span>
              </div>

              {loadingDoctors ? (
                <p className="px-4 py-6 text-center text-xs text-zinc-500">
                  Memuat status tidak praktek...
                </p>
              ) : doctorOverview.notPracticing.length > 0 ? (
                <ul className="max-h-72 divide-y divide-zinc-100 overflow-y-auto">
                  {doctorOverview.notPracticing.map((doc) => (
                    <li key={doc.id} className="px-4 py-2.5">
                      <p className="text-sm font-medium text-zinc-800">{doc.name}</p>
                      <p className="text-xs text-zinc-500">{doc.reason}</p>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="px-4 py-6 text-center text-xs text-zinc-500">
                  Semua dokter memiliki jadwal praktek hari ini.
                </p>
              )}
            </section>
          </div>
        </div>
      )}
    </div>
  );
}