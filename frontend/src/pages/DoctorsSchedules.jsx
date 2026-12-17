import { useState, useCallback } from 'react';
import {
  Calendar,
  UserCheck,
  UserX,
  Plane,
  CalendarDays,
  ListFilter,
} from 'lucide-react';
import { useDoctorSchedules } from '../hooks/useDoctorSchedules';
import { getTodayDateString } from '../utils/scheduleDate';
import AsyncPageState from '../components/ui/AsyncPageState';
import EmptyState from '../components/ui/EmptyState';
import ScheduleFilterBar from '../components/schedules/ScheduleFilterBar';
import DoctorGroupTable from '../components/schedules/DoctorGroupTable';
import WeeklyScheduleGroupTable from '../components/schedules/WeeklyScheduleGroupTable';
import InactiveSlotsModal from '../components/schedules/InactiveSlotsModal';
import LeaveFormModal from '../components/schedules/LeaveFormModal';

export default function DoctorsSchedules() {
  const {
    loading,
    saving,
    errorMsg,
    viewMode,
    setViewMode,
    selectedDate,
    setSelectedDate,
    activeDay,
    searchQuery,
    setSearchQuery,
    statusFilter,
    setStatusFilter,
    groupFilter,
    setGroupFilter,
    summary,
    groupedDoctors,
    hasAnyResult,
    getDoctorScheduleForDate,
    saveInactiveSlots,
    clearInactiveDate,
    saveLeave,
    clearLeave,
    resetFilters,
  } = useDoctorSchedules();

  const [inactiveModalDoc, setInactiveModalDoc] = useState(null);
  const [leaveModalDoc, setLeaveModalDoc] = useState(null);

  const handleSaveInactive = useCallback(
    async (doctorId, nextSlots, targetDate = selectedDate) => {
      try {
        await saveInactiveSlots(doctorId, nextSlots, targetDate);
        setInactiveModalDoc(null);
      } catch (err) {
        alert(`Gagal menyimpan status tidak praktek: ${err.message}`);
      }
    },
    [saveInactiveSlots, selectedDate]
  );

  const handleClearInactive = useCallback(
    async (doctorId, targetDate = selectedDate) => {
      try {
        await clearInactiveDate(doctorId, targetDate);
      } catch (err) {
        alert(`Gagal mengaktifkan jadwal: ${err.message}`);
      }
    },
    [clearInactiveDate, selectedDate]
  );

  const handleSaveLeaveModal = useCallback(
    async (doctorId, leaveForm) => {
      try {
        await saveLeave(doctorId, leaveForm);
        setLeaveModalDoc(null);
      } catch (err) {
        alert(`Gagal menyimpan jadwal cuti: ${err.message}`);
      }
    },
    [saveLeave]
  );

  const handleClearLeaveModal = useCallback(
    async (doctorId) => {
      try {
        await clearLeave(doctorId);
        setLeaveModalDoc(null);
      } catch (err) {
        alert(`Gagal menghapus cuti: ${err.message}`);
      }
    },
    [clearLeave]
  );

  const hasActiveFilter =
    Boolean(searchQuery.trim()) ||
    groupFilter !== 'Semua' ||
    (viewMode === 'today' && statusFilter !== 'Semua');

  return (
    <AsyncPageState
      loading={loading}
      errorMsg={errorMsg}
      loadingText="Memuat jadwal dokter dari Supabase..."
    >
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
                  <span className="font-medium text-zinc-800">{activeDay}</span>{' '}
                  ({selectedDate}).
                </>
              ) : (
                <>
                  Jadwal lengkap mingguan (Senin – Sabtu) berdasarkan nama & jam
                  per hari.
                </>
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

        {/* Kartu Ringkasan Mode Jadwal Hari Ini */}
        {viewMode === 'today' && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-emerald-200/80 bg-white p-4 shadow-2xs">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-zinc-500">
                  Sedang Praktek
                </span>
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
        )}

        {/* Filter Pencarian, Status & Kelompok */}
        <ScheduleFilterBar
          viewMode={viewMode}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          statusFilter={statusFilter}
          onStatusFilterChange={setStatusFilter}
          groupFilter={groupFilter}
          onGroupFilterChange={setGroupFilter}
        />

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
                onOpenInactiveModal={setInactiveModalDoc}
                onClearInactiveDate={handleClearInactive}
                onOpenLeaveModal={setLeaveModalDoc}
              />

              <DoctorGroupTable
                title="Dokter Spesialis Anak"
                subtitle="Kesehatan Anak & Tumbuh Kembang"
                badgeStyle="bg-sky-50 text-sky-800 border-sky-200"
                doctors={groupedDoctors.anak}
                activeDay={activeDay}
                selectedDate={selectedDate}
                onOpenInactiveModal={setInactiveModalDoc}
                onClearInactiveDate={handleClearInactive}
                onOpenLeaveModal={setLeaveModalDoc}
              />

              <DoctorGroupTable
                title="Spesialis Lainnya & Terapis"
                subtitle="THT-KL, Jiwa, Bedah, KFR, Penyakit Dalam & Unit Terapis"
                badgeStyle="bg-zinc-100 text-zinc-700 border-zinc-200"
                doctors={groupedDoctors.lainnya}
                activeDay={activeDay}
                selectedDate={selectedDate}
                onOpenInactiveModal={setInactiveModalDoc}
                onClearInactiveDate={handleClearInactive}
                onOpenLeaveModal={setLeaveModalDoc}
              />
            </div>
          ) : (
            <div className="space-y-6">
              <WeeklyScheduleGroupTable
                title="Dokter Spesialis Obgyn"
                badgeStyle="bg-rose-50 text-rose-800 border-rose-200"
                doctors={groupedDoctors.obgyn}
                selectedDate={selectedDate}
              />
              <WeeklyScheduleGroupTable
                title="Dokter Spesialis Anak"
                badgeStyle="bg-sky-50 text-sky-800 border-sky-200"
                doctors={groupedDoctors.anak}
                selectedDate={selectedDate}
              />
              <WeeklyScheduleGroupTable
                title="Spesialis Lainnya & Terapis"
                badgeStyle="bg-zinc-100 text-zinc-700 border-zinc-200"
                doctors={groupedDoctors.lainnya}
                selectedDate={selectedDate}
              />
            </div>
          )
        ) : (
          <div className="rounded-xl border border-zinc-200/80 bg-white shadow-2xs">
            <EmptyState
              icon={Calendar}
              title="Data jadwal dokter tidak ditemukan"
              description="Tidak ada data jadwal dokter yang sesuai dengan filter."
              onReset={hasActiveFilter ? resetFilters : undefined}
            />
          </div>
        )}

        {/* Modal Sesi Tidak Praktek */}
        <InactiveSlotsModal
          key={
            inactiveModalDoc
              ? `inactive-${inactiveModalDoc.id}-${selectedDate}`
              : 'inactive-closed'
          }
          doctor={inactiveModalDoc}
          selectedDate={selectedDate}
          activeDay={activeDay}
          saving={saving}
          getScheduleForDate={getDoctorScheduleForDate}
          onClose={() => setInactiveModalDoc(null)}
          onSubmit={handleSaveInactive}
        />

        {/* Modal Jadwal Cuti */}
        <LeaveFormModal
          key={leaveModalDoc ? `leave-${leaveModalDoc.id}` : 'leave-closed'}
          doctor={leaveModalDoc}
          defaultDate={selectedDate}
          saving={saving}
          onClose={() => setLeaveModalDoc(null)}
          onSubmit={handleSaveLeaveModal}
          onClearLeave={handleClearLeaveModal}
        />
      </div>
    </AsyncPageState>
  );
}