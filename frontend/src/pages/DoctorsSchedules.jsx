import { useState, useMemo, useEffect } from 'react';
import {
  Search,
  Calendar,
  UserCheck,
  UserX,
  Plane,
  Clock,
  MapPin,
  X,
  Trash2,
  Users,
  CalendarDays,
  ListFilter,
} from 'lucide-react';
import {
  DAYS_OF_WEEK,
  getDoctorSchedules,
  updateDoctorSchedule,
  seedDoctorSchedules,
} from '@backend/services/doctorScheduleServices';
import { INITIAL_DOCTOR_SCHEDULES } from '../data/doctorScheduleData';

function getDayNameFromDate(dateString) {
  const [year, month, day] = dateString.split('-').map(Number);
  const dateObj = new Date(year, month - 1, day);
  if (dateObj.getDay() === 0) return 'Minggu';
  return DAYS_OF_WEEK[dateObj.getDay() - 1];
}

function getTodayDateString() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function isDoctorOnLeave(leave, targetDate) {
  if (!leave || !leave.from || !leave.to) return false;
  return targetDate >= leave.from && targetDate <= leave.to;
}

function DoctorGroupTable({
  title,
  subtitle,
  badgeStyle,
  doctors,
  activeDay,
  selectedDate,
  onOpenInactiveModal,
  onClearInactiveDate,
  onOpenLeaveModal,
}) {
  if (doctors.length === 0) return null;

  return (
    <section className="overflow-hidden rounded-xl border border-zinc-200/80 bg-white shadow-2xs">
      {/* Header Kelompok */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-200/80 bg-orange-50/60 px-4 py-3">
        <div className="flex items-center gap-2.5">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${badgeStyle}`}
          >
            <Users size={12} />
            {title}
          </span>
          {subtitle && <span className="text-xs text-zinc-500">{subtitle}</span>}
        </div>
        <span className="text-xs font-medium text-zinc-600">
          {doctors.length} tenaga medis
        </span>
      </div>

      {/* Tabel Kelompok */}
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-zinc-100 bg-zinc-50/70 text-[11px] font-semibold tracking-wider text-zinc-500 uppercase">
              <th className="w-12 px-4 py-2.5 text-center">No</th>
              <th className="min-w-55 px-4 py-2.5">Nama & Spesialis</th>
              <th className="min-w-42.5 px-4 py-2.5">Unit / Poli</th>
              <th className="min-w-55 px-4 py-2.5">Jam Hari {activeDay}</th>
              <th className="min-w-65 px-4 py-2.5">Status & Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100">
            {doctors.map((doc, idx) => {
              const statusBadgeStyle =
                doc.status === 'Sedang Praktek'
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : doc.status === 'Praktek Sebagian'
                    ? 'bg-sky-50 text-sky-800 border-sky-200'
                    : doc.status === 'Cuti'
                      ? 'bg-amber-50 text-amber-800 border-amber-200'
                      : 'bg-zinc-100 text-zinc-600 border-zinc-200';

              return (
                <tr
                  key={doc.id}
                  className="align-top transition-colors hover:bg-orange-50/30"
                >
                  <td className="px-4 py-3.5 text-center font-medium text-zinc-500">
                    {idx + 1}
                  </td>
                  <td className="px-4 py-3.5">
                    <p className="font-medium text-zinc-900">{doc.name}</p>
                    <p className="text-xs text-zinc-500">{doc.specialty}</p>
                  </td>
                  <td className="px-4 py-3.5 text-zinc-700">
                    <div className="inline-flex items-center gap-1.5 text-xs">
                      <MapPin size={13} className="shrink-0 text-orange-700" />
                      <span>{doc.clinic}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3.5">
                    {doc.daySlots.length > 0 ? (
                      <div className="space-y-1">
                        {doc.daySlots.map((slot) => {
                          const slotInactive =
                            doc.isOnLeave || doc.inactiveSlots.includes(slot);

                          return (
                            <div
                              key={slot}
                              className={`inline-flex items-center gap-1.5 rounded px-2 py-0.5 text-xs font-medium ${
                                slotInactive
                                  ? 'bg-rose-50 text-rose-700 line-through'
                                  : 'bg-orange-50 text-orange-950'
                              }`}
                            >
                              <Clock
                                size={12}
                                className={
                                  slotInactive ? 'text-rose-500' : 'text-orange-700'
                                }
                              />
                              <span>{slot}</span>
                              {!doc.isOnLeave && doc.inactiveSlots.includes(slot) && (
                                <span className="text-[10px] font-semibold text-rose-700 no-underline">
                                  (Tidak praktek)
                                </span>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <span className="text-xs text-zinc-400">Tidak ada jam praktek</span>
                    )}

                    {doc.isTumbangToday && (
                      <p className="mt-1.5 text-[11px] font-medium text-purple-700">
                        Info jadwal: TUMBANG hari {activeDay}
                      </p>
                    )}
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${statusBadgeStyle}`}
                      >
                        {doc.status}
                      </span>

                      {!doc.isOnLeave && doc.hasRegularSchedule && (
                        <>
                          <button
                            type="button"
                            onClick={() => onOpenInactiveModal(doc)}
                            className="rounded-md border border-zinc-200 px-2 py-0.5 text-[11px] text-zinc-700 hover:bg-zinc-100"
                          >
                            {doc.inactiveSlots.length > 0
                              ? 'Atur Tidak Praktek'
                              : 'Set Tidak Praktek'}
                          </button>

                          {doc.inactiveSlots.length > 0 && (
                            <button
                              type="button"
                              onClick={() => onClearInactiveDate(doc.id)}
                              className="rounded-md border border-emerald-200 bg-emerald-50/70 px-2 py-0.5 text-[11px] font-medium text-emerald-800 hover:bg-emerald-100"
                            >
                              Aktifkan Semua
                            </button>
                          )}
                        </>
                      )}

                      <button
                        type="button"
                        onClick={() => onOpenLeaveModal(doc)}
                        className="rounded-md border border-amber-200 bg-amber-50/70 px-2 py-0.5 text-[11px] font-medium text-amber-900 hover:bg-amber-100"
                      >
                        {doc.leave ? 'Edit Cuti' : 'Jadwal Cuti'}
                      </button>
                    </div>

                    {doc.isOnLeave && doc.leave && (
                      <p className="mt-1.5 text-xs text-amber-800">
                        Cuti {doc.leave.from} s.d. {doc.leave.to}
                        {doc.leave.note ? ` — ${doc.leave.note}` : ''}
                      </p>
                    )}

                    {!doc.isOnLeave && doc.inactiveSlots.length > 0 && (
                      <p className="mt-1.5 text-xs text-rose-700">
                        Tidak praktek ({selectedDate}): {doc.inactiveSlots.join(', ')}
                      </p>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function WeeklyScheduleGroupTable({ title, badgeStyle, doctors }) {
  if (doctors.length === 0) return null;

  return (
    <section className="overflow-hidden rounded-xl border border-zinc-200/80 bg-white shadow-2xs">
      <div className="flex items-center justify-between border-b border-zinc-200/80 bg-orange-50/60 px-4 py-3">
        <span
          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${badgeStyle}`}
        >
          <Users size={12} />
          {title}
        </span>
        <span className="text-xs font-medium text-zinc-600">
          {doctors.length} nama
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-zinc-200/80 bg-zinc-50 text-xs font-semibold text-zinc-700">
              <th className="w-12 border-r border-zinc-100 px-3 py-2.5 text-center">No</th>
              <th className="min-w-52 border-r border-zinc-100 px-3 py-2.5">Nama</th>
              {DAYS_OF_WEEK.map((day) => (
                <th
                  key={day}
                  className="min-w-36 border-r border-zinc-100 px-3 py-2.5 text-center last:border-r-0"
                >
                  {day}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100">
            {doctors.map((doc, idx) => (
              <tr key={doc.id} className="align-top hover:bg-orange-50/25">
                <td className="border-r border-zinc-100 px-3 py-3 text-center font-medium text-zinc-500">
                  {idx + 1}
                </td>
                <td className="border-r border-zinc-100 px-3 py-3 font-medium text-zinc-900">
                  {doc.name}
                </td>
                {DAYS_OF_WEEK.map((day) => {
                  const slots = doc.scheduleByDay?.[day] || [];
                  const hasTumbang =
                    Array.isArray(doc.tumbangDays) && doc.tumbangDays.includes(day);

                  return (
                    <td
                      key={day}
                      className="border-r border-zinc-100 px-3 py-3 text-center text-xs last:border-r-0"
                    >
                      {hasTumbang && (
                        <div className="mb-1 rounded bg-purple-100 px-1.5 py-0.5 text-[11px] font-semibold text-purple-900">
                          TUMBANG
                        </div>
                      )}
                      {slots.length > 0 ? (
                        <div className="space-y-1">
                          {slots.map((slot) => (
                            <div
                              key={slot}
                              className="rounded bg-orange-50/90 px-1.5 py-0.5 font-medium text-zinc-800"
                            >
                              {slot}
                            </div>
                          ))}
                        </div>
                      ) : (
                        !hasTumbang && <span className="text-zinc-300">-</span>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default function DoctorsSchedules() {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // 'today' | 'weekly'
  const [viewMode, setViewMode] = useState('today');
  const [selectedDate, setSelectedDate] = useState(() => getTodayDateString());
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('Semua');
  const [groupFilter, setGroupFilter] = useState('Semua');

  // Modal pilih jadwal/sesi tidak praktek pada tanggal aktif
  const [inactiveModalDoc, setInactiveModalDoc] = useState(null);
  const [selectedInactiveSlots, setSelectedInactiveSlots] = useState([]);

  // Modal atur rentang tanggal cuti
  const [leaveModalDoc, setLeaveModalDoc] = useState(null);
  const [leaveForm, setLeaveForm] = useState({
    from: '',
    to: '',
    note: '',
  });

  useEffect(() => {
    let isMounted = true;

    const loadSchedules = async () => {
      try {
        setLoading(true);
        setErrorMsg('');
        const rows = await getDoctorSchedules();

        if (rows.length === 0) {
          const seeded = await seedDoctorSchedules(INITIAL_DOCTOR_SCHEDULES);
          if (isMounted) setDoctors(seeded);
        } else if (isMounted) {
          setDoctors(rows);
        }
      } catch (err) {
        if (isMounted) {
          setErrorMsg(err.message || 'Gagal memuat jadwal dokter dari Supabase.');
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    loadSchedules();
    return () => {
      isMounted = false;
    };
  }, []);

  const activeDay = useMemo(() => getDayNameFromDate(selectedDate), [selectedDate]);

  const doctorsWithStatus = useMemo(() => {
    return doctors.map((doc) => {
      const onLeave = isDoctorOnLeave(doc.leave, selectedDate);
      const daySlots = doc.scheduleByDay?.[activeDay] || [];
      const inactiveSlots = Array.isArray(doc.inactiveSlotsByDate?.[selectedDate])
        ? doc.inactiveSlotsByDate[selectedDate].filter((s) => daySlots.includes(s))
        : [];
      const isTumbangToday =
        Array.isArray(doc.tumbangDays) && doc.tumbangDays.includes(activeDay);
      const hasRegularSchedule = daySlots.length > 0;
      const activeSlotsCount = Math.max(0, daySlots.length - inactiveSlots.length);

      let status = 'Tidak Praktek';
      if (onLeave) {
        status = 'Cuti';
      } else if (hasRegularSchedule && activeSlotsCount === daySlots.length) {
        status = 'Sedang Praktek';
      } else if (hasRegularSchedule && activeSlotsCount > 0) {
        status = 'Praktek Sebagian';
      }

      let groupKey = 'Lainnya';
      if (doc.specialty === 'Spesialis Obstetri dan Ginekologi') {
        groupKey = 'Obgyn';
      } else if (doc.specialty === 'Spesialis Anak') {
        groupKey = 'Anak';
      }

      return {
        ...doc,
        groupKey,
        daySlots,
        inactiveSlots,
        isTumbangToday,
        hasRegularSchedule,
        status,
        isOnLeave: onLeave,
      };
    });
  }, [doctors, selectedDate, activeDay]);

  const summary = useMemo(() => {
    return doctorsWithStatus.reduce(
      (acc, doc) => {
        if (doc.status === 'Sedang Praktek' || doc.status === 'Praktek Sebagian') {
          acc.practicing += 1;
        } else if (doc.status === 'Cuti') {
          acc.onLeave += 1;
        } else {
          acc.notPracticing += 1;
        }
        return acc;
      },
      { practicing: 0, onLeave: 0, notPracticing: 0 }
    );
  }, [doctorsWithStatus]);

  const filteredDoctors = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return doctorsWithStatus.filter((doc) => {
      const matchStatus =
        viewMode === 'weekly' ||
        statusFilter === 'Semua' ||
        (statusFilter === 'Sedang Praktek' &&
          (doc.status === 'Sedang Praktek' || doc.status === 'Praktek Sebagian')) ||
        doc.status === statusFilter;

      const matchGroup = groupFilter === 'Semua' || doc.groupKey === groupFilter;
      const matchQuery =
        !q ||
        doc.name.toLowerCase().includes(q) ||
        doc.specialty.toLowerCase().includes(q) ||
        doc.clinic.toLowerCase().includes(q);

      return matchStatus && matchGroup && matchQuery;
    });
  }, [doctorsWithStatus, viewMode, statusFilter, groupFilter, searchQuery]);

  const groupedDoctors = useMemo(() => {
    return {
      obgyn: filteredDoctors.filter((d) => d.groupKey === 'Obgyn'),
      anak: filteredDoctors.filter((d) => d.groupKey === 'Anak'),
      lainnya: filteredDoctors.filter((d) => d.groupKey === 'Lainnya'),
    };
  }, [filteredDoctors]);

  const handleOpenInactiveModal = (doc) => {
    setInactiveModalDoc(doc);
    setSelectedInactiveSlots(
      doc.inactiveSlots.length > 0 ? doc.inactiveSlots : [...doc.daySlots]
    );
  };

  const handleToggleSlotSelection = (slot) => {
    setSelectedInactiveSlots((prev) =>
      prev.includes(slot) ? prev.filter((item) => item !== slot) : [...prev, slot]
    );
  };

  const handleSaveInactiveSlots = async (e) => {
    e.preventDefault();
    if (!inactiveModalDoc || saving) return;

    const currentDoc = doctors.find((d) => d.id === inactiveModalDoc.id);
    const nextMap = { ...(currentDoc?.inactiveSlotsByDate || {}) };

    if (selectedInactiveSlots.length === 0) {
      delete nextMap[selectedDate];
    } else {
      nextMap[selectedDate] = selectedInactiveSlots;
    }

    try {
      setSaving(true);
      const updated = await updateDoctorSchedule(inactiveModalDoc.id, {
        inactiveSlotsByDate: nextMap,
      });
      setDoctors((prev) =>
        prev.map((doc) => (doc.id === updated.id ? updated : doc))
      );
      setInactiveModalDoc(null);
    } catch (err) {
      alert(`Gagal menyimpan status tidak praktek: ${err.message}`);
    } finally {
      setSaving(false);
    }
  };

  const handleClearInactiveDate = async (doctorId) => {
    if (saving) return;
    const currentDoc = doctors.find((d) => d.id === doctorId);
    const nextMap = { ...(currentDoc?.inactiveSlotsByDate || {}) };
    delete nextMap[selectedDate];

    try {
      setSaving(true);
      const updated = await updateDoctorSchedule(doctorId, {
        inactiveSlotsByDate: nextMap,
      });
      setDoctors((prev) =>
        prev.map((doc) => (doc.id === updated.id ? updated : doc))
      );
    } catch (err) {
      alert(`Gagal mengaktifkan jadwal: ${err.message}`);
    } finally {
      setSaving(false);
    }
  };

  const handleOpenLeaveModal = (doc) => {
    setLeaveModalDoc(doc);
    setLeaveForm({
      from: doc.leave?.from || selectedDate,
      to: doc.leave?.to || selectedDate,
      note: doc.leave?.note || '',
    });
  };

  const handleSaveLeave = async (e) => {
    e.preventDefault();
    if (!leaveModalDoc || !leaveForm.from || !leaveForm.to || saving) return;

    const startDate = leaveForm.from <= leaveForm.to ? leaveForm.from : leaveForm.to;
    const endDate = leaveForm.from <= leaveForm.to ? leaveForm.to : leaveForm.from;

    try {
      setSaving(true);
      const updated = await updateDoctorSchedule(leaveModalDoc.id, {
        leave: {
          from: startDate,
          to: endDate,
          note: leaveForm.note.trim(),
        },
      });
      setDoctors((prev) =>
        prev.map((doc) => (doc.id === updated.id ? updated : doc))
      );
      setLeaveModalDoc(null);
    } catch (err) {
      alert(`Gagal menyimpan jadwal cuti: ${err.message}`);
    } finally {
      setSaving(false);
    }
  };

  const handleClearLeave = async (doctorId) => {
    if (saving) return;
    try {
      setSaving(true);
      const updated = await updateDoctorSchedule(doctorId, { leave: null });
      setDoctors((prev) =>
        prev.map((doc) => (doc.id === updated.id ? updated : doc))
      );
      setLeaveModalDoc(null);
    } catch (err) {
      alert(`Gagal menghapus cuti: ${err.message}`);
    } finally {
      setSaving(false);
    }
  };

  const hasAnyResult =
    groupedDoctors.obgyn.length > 0 ||
    groupedDoctors.anak.length > 0 ||
    groupedDoctors.lainnya.length > 0;

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-12 text-center text-sm text-zinc-500">
        Memuat jadwal dokter dari Supabase...
      </div>
    );
  }

  if (errorMsg) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-6">
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          {errorMsg}
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {/* Header & Tombol Mode Tampilan */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-zinc-900">
            Jadwal Dokter
          </h1>
          <p className="mt-1 text-sm text-zinc-500">
            {viewMode === 'today' ? (
              <>
                Jadwal praktek pada hari{' '}
                <span className="font-medium text-zinc-800">{activeDay}</span> (
                {selectedDate}).
              </>
            ) : (
              <>Jadwal lengkap mingguan (Senin – Sabtu) berdasarkan nama & jam per hari.</>
            )}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-lg border border-zinc-200 bg-white p-0.5 shadow-2xs">
            <button
              type="button"
              onClick={() => setViewMode('today')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition ${
                viewMode === 'today'
                  ? 'bg-orange-900 text-white'
                  : 'text-zinc-600 hover:text-zinc-900'
              }`}
            >
              <ListFilter size={13} />
              <span>Jadwal Hari Ini</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('weekly')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition ${
                viewMode === 'weekly'
                  ? 'bg-orange-900 text-white'
                  : 'text-zinc-600 hover:text-zinc-900'
              }`}
            >
              <CalendarDays size={13} />
              <span>Jadwal Lengkap</span>
            </button>
          </div>

          {viewMode === 'today' && (
            <>
              <label className="inline-flex items-center gap-2 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-sm text-zinc-700 shadow-2xs">
                <Calendar size={15} className="text-orange-700" />
                <input
                  type="date"
                  value={selectedDate}
                  onChange={(e) =>
                    setSelectedDate(e.target.value || getTodayDateString())
                  }
                  className="bg-transparent text-sm text-zinc-800 focus:outline-none"
                />
              </label>

              <button
                type="button"
                onClick={() => setSelectedDate(getTodayDateString())}
                className="rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50"
              >
                Hari Ini
              </button>
            </>
          )}
        </div>
      </div>

      {/* Ringkasan & Filter Mode Jadwal Hari Ini */}
      {viewMode === 'today' && (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-emerald-200/80 bg-white p-4 shadow-2xs">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-zinc-500">Sedang Praktek</span>
                <span className="rounded-lg bg-emerald-50 p-2 text-emerald-700">
                  <UserCheck size={16} />
                </span>
              </div>
              <p className="mt-2 text-2xl font-semibold text-zinc-900">
                {summary.practicing}
              </p>
              <p className="mt-0.5 text-xs text-zinc-500">
                Memiliki jadwal praktek aktif pada {selectedDate}
              </p>
            </div>

            <div className="rounded-xl border border-amber-200/80 bg-white p-4 shadow-2xs">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-zinc-500">Cuti</span>
                <span className="rounded-lg bg-amber-50 p-2 text-amber-700">
                  <Plane size={16} />
                </span>
              </div>
              <p className="mt-2 text-2xl font-semibold text-zinc-900">
                {summary.onLeave}
              </p>
              <p className="mt-0.5 text-xs text-zinc-500">
                Dalam rentang cuti pada {selectedDate}
              </p>
            </div>

            <div className="rounded-xl border border-zinc-200/80 bg-white p-4 shadow-2xs">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-zinc-500">
                  Tidak Praktek Hari Ini
                </span>
                <span className="rounded-lg bg-zinc-100 p-2 text-zinc-600">
                  <UserX size={16} />
                </span>
              </div>
              <p className="mt-2 text-2xl font-semibold text-zinc-900">
                {summary.notPracticing}
              </p>
              <p className="mt-0.5 text-xs text-zinc-500">
                Tidak ada sesi aktif pada {selectedDate}
              </p>
            </div>
          </div>

          <div className="space-y-3 rounded-xl border border-orange-200/70 bg-white p-4 shadow-2xs">
            <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <div className="relative flex-1">
                <Search
                  size={16}
                  className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-zinc-400"
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari nama dokter, spesialis, atau unit..."
                  className="w-full rounded-lg border border-zinc-200 bg-[#FAFAFA] py-2 pr-4 pl-10 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-orange-400 focus:bg-white focus:ring-2 focus:ring-orange-100 focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap gap-1.5">
                {['Semua', 'Sedang Praktek', 'Cuti', 'Tidak Praktek'].map((tab) => {
                  const active = statusFilter === tab;
                  return (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => setStatusFilter(tab)}
                      className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${
                        active
                          ? 'bg-orange-900 text-white'
                          : 'bg-zinc-100 text-zinc-600 hover:bg-orange-50 hover:text-orange-900'
                      }`}
                    >
                      {tab}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 border-t border-zinc-100 pt-3">
              {[
                { key: 'Semua', label: 'Semua Kelompok' },
                { key: 'Obgyn', label: 'Dokter Obgyn' },
                { key: 'Anak', label: 'Dokter Anak' },
                { key: 'Lainnya', label: 'Dokter Spesialis Lain & Terapis' },
              ].map((grp) => {
                const active = groupFilter === grp.key;
                return (
                  <button
                    key={grp.key}
                    type="button"
                    onClick={() => setGroupFilter(grp.key)}
                    className={`rounded-md px-3 py-1 text-xs transition ${
                      active
                        ? 'bg-orange-100 font-semibold text-orange-950'
                        : 'bg-zinc-50 text-zinc-600 hover:bg-orange-50/70'
                    }`}
                  >
                    {grp.label}
                  </button>
                );
              })}
            </div>
          </div>
        </>
      )}

      {/* Filter Mode Jadwal Lengkap */}
      {viewMode === 'weekly' && (
        <div className="flex flex-col gap-3 rounded-xl border border-orange-200/70 bg-white p-4 shadow-2xs sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1">
            <Search
              size={16}
              className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-zinc-400"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari nama dokter atau terapis..."
              className="w-full rounded-lg border border-zinc-200 bg-[#FAFAFA] py-2 pr-4 pl-10 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-orange-400 focus:bg-white focus:ring-2 focus:ring-orange-100 focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            {[
              { key: 'Semua', label: 'Semua' },
              { key: 'Obgyn', label: 'Obgyn' },
              { key: 'Anak', label: 'dr. Anak' },
              { key: 'Lainnya', label: 'Lainnya' },
            ].map((grp) => {
              const active = groupFilter === grp.key;
              return (
                <button
                  key={grp.key}
                  type="button"
                  onClick={() => setGroupFilter(grp.key)}
                  className={`rounded-md px-3 py-1.5 text-xs transition ${
                    active
                      ? 'bg-orange-100 font-semibold text-orange-950'
                      : 'bg-zinc-50 text-zinc-600 hover:bg-orange-50/70'
                  }`}
                >
                  {grp.label}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Konten Utama */}
      {hasAnyResult ? (
        viewMode === 'today' ? (
          <div className="space-y-6">
            <DoctorGroupTable
              title="Dokter Spesialis Obgyn"
              subtitle="Obstetri & Ginekologi"
              badgeStyle="bg-rose-50 text-rose-800 border-rose-200"
              doctors={groupedDoctors.obgyn}
              activeDay={activeDay}
              selectedDate={selectedDate}
              onOpenInactiveModal={handleOpenInactiveModal}
              onClearInactiveDate={handleClearInactiveDate}
              onOpenLeaveModal={handleOpenLeaveModal}
            />

            <DoctorGroupTable
              title="Dokter Spesialis Anak"
              subtitle="Kesehatan Anak & Tumbuh Kembang"
              badgeStyle="bg-sky-50 text-sky-800 border-sky-200"
              doctors={groupedDoctors.anak}
              activeDay={activeDay}
              selectedDate={selectedDate}
              onOpenInactiveModal={handleOpenInactiveModal}
              onClearInactiveDate={handleClearInactiveDate}
              onOpenLeaveModal={handleOpenLeaveModal}
            />

            <DoctorGroupTable
              title="Spesialis Lainnya & Terapis"
              subtitle="THT-KL, Jiwa, Bedah, KFR, Penyakit Dalam & Unit Terapis"
              badgeStyle="bg-zinc-100 text-zinc-700 border-zinc-200"
              doctors={groupedDoctors.lainnya}
              activeDay={activeDay}
              selectedDate={selectedDate}
              onOpenInactiveModal={handleOpenInactiveModal}
              onClearInactiveDate={handleClearInactiveDate}
              onOpenLeaveModal={handleOpenLeaveModal}
            />
          </div>
        ) : (
          <div className="space-y-6">
            <WeeklyScheduleGroupTable
              title="Dokter Spesialis Obgyn"
              badgeStyle="bg-rose-50 text-rose-800 border-rose-200"
              doctors={groupedDoctors.obgyn}
            />
            <WeeklyScheduleGroupTable
              title="Dokter Spesialis Anak"
              badgeStyle="bg-sky-50 text-sky-800 border-sky-200"
              doctors={groupedDoctors.anak}
            />
            <WeeklyScheduleGroupTable
              title="Spesialis Lainnya & Terapis"
              badgeStyle="bg-zinc-100 text-zinc-700 border-zinc-200"
              doctors={groupedDoctors.lainnya}
            />
          </div>
        )
      ) : (
        <div className="rounded-xl border border-zinc-200/80 bg-white px-4 py-12 text-center text-sm text-zinc-500">
          Tidak ada data jadwal dokter yang sesuai dengan filter.
        </div>
      )}

      {/* Modal Set / Atur Tidak Praktek per Sesi */}
      {inactiveModalDoc && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-900/40 p-4 backdrop-blur-xs"
          onClick={() => setInactiveModalDoc(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-xl border border-zinc-200 bg-white p-5 shadow-lg"
          >
            <div className="flex items-center justify-between border-b border-zinc-100 pb-3">
              <div>
                <h2 className="text-base font-semibold text-zinc-900">
                  Sesi Tidak Praktek
                </h2>
                <p className="text-xs text-zinc-500">
                  {inactiveModalDoc.name} — {activeDay} ({selectedDate})
                </p>
              </div>
              <button
                type="button"
                onClick={() => setInactiveModalDoc(null)}
                className="rounded-md p-1 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveInactiveSlots} className="mt-4 space-y-4">
              <div className="space-y-2">
                {inactiveModalDoc.daySlots.map((slot) => {
                  const checked = selectedInactiveSlots.includes(slot);
                  return (
                    <label
                      key={slot}
                      className="flex cursor-pointer items-center justify-between rounded-lg border border-zinc-200 px-3 py-2 text-sm hover:bg-zinc-50"
                    >
                      <span className="font-medium text-zinc-800">{slot}</span>
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => handleToggleSlotSelection(slot)}
                        className="h-4 w-4 rounded border-zinc-300 text-orange-900 focus:ring-orange-500"
                      />
                    </label>
                  );
                })}
              </div>

              <div className="flex justify-end gap-2 border-t border-zinc-100 pt-3">
                <button
                  type="button"
                  onClick={() => setInactiveModalDoc(null)}
                  disabled={saving}
                  className="rounded-lg border border-zinc-200 px-3.5 py-2 text-xs font-medium text-zinc-600 hover:bg-zinc-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-orange-900 px-4 py-2 text-xs font-medium text-white hover:bg-orange-800 disabled:opacity-60"
                >
                  {saving ? 'Menyimpan...' : 'Simpan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Jadwal Cuti */}
      {leaveModalDoc && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-900/40 p-4 backdrop-blur-xs"
          onClick={() => setLeaveModalDoc(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-xl border border-zinc-200 bg-white p-5 shadow-lg"
          >
            <div className="flex items-center justify-between border-b border-zinc-100 pb-3">
              <div>
                <h2 className="text-base font-semibold text-zinc-900">
                  Jadwal Cuti Dokter
                </h2>
                <p className="text-xs text-zinc-500">{leaveModalDoc.name}</p>
              </div>
              <button
                type="button"
                onClick={() => setLeaveModalDoc(null)}
                className="rounded-md p-1 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveLeave} className="mt-4 space-y-3.5">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-zinc-700">
                    Dari Tanggal *
                  </label>
                  <input
                    type="date"
                    required
                    value={leaveForm.from}
                    onChange={(e) =>
                      setLeaveForm({ ...leaveForm, from: e.target.value })
                    }
                    className="w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm focus:border-orange-400 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-zinc-700">
                    Sampai Tanggal *
                  </label>
                  <input
                    type="date"
                    required
                    value={leaveForm.to}
                    onChange={(e) =>
                      setLeaveForm({ ...leaveForm, to: e.target.value })
                    }
                    className="w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm focus:border-orange-400 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-zinc-700">
                  Keterangan Cuti (Opsional)
                </label>
                <input
                  type="text"
                  placeholder="Contoh: Cuti tahunan / seminar medis"
                  value={leaveForm.note}
                  onChange={(e) =>
                    setLeaveForm({ ...leaveForm, note: e.target.value })
                  }
                  className="w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm focus:border-orange-400 focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-between border-t border-zinc-100 pt-3">
                {leaveModalDoc.leave ? (
                  <button
                    type="button"
                    onClick={() => handleClearLeave(leaveModalDoc.id)}
                    disabled={saving}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700 hover:bg-rose-100 disabled:opacity-60"
                  >
                    <Trash2 size={13} />
                    <span>Hapus Cuti</span>
                  </button>
                ) : (
                  <span />
                )}

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setLeaveModalDoc(null)}
                    disabled={saving}
                    className="rounded-lg border border-zinc-200 px-3.5 py-2 text-xs font-medium text-zinc-600 hover:bg-zinc-50"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="rounded-lg bg-orange-900 px-4 py-2 text-xs font-medium text-white hover:bg-orange-800 disabled:opacity-60"
                  >
                    {saving ? 'Menyimpan...' : 'Simpan Cuti'}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}