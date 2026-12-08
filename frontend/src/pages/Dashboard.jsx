import { useCallback } from 'react';
import { Link } from 'react-router';
import { ArrowRight } from 'lucide-react';
import { useDashboardData } from '../hooks/useDashboardData';
import PageHeader from '../components/ui/PageHeader';
import DashboardSummaryCards from '../components/dashboard/DashboardSummaryCards';
import HandoverSection from '../components/dashboard/HandOverSection';
import PinnedNotesSection from '../components/dashboard/PinnedNotesSection';
import DoctorStatusOverview from '../components/dashboard/DoctorStatusOverview';

export default function Dashboard({ title = 'Dashboard' }) {
  const {
    todayDate,
    todayDay,
    loadingDoctors,
    doctorsError,
    loadingNotes,
    notesError,
    updatingNoteId,
    doctorOverview,
    practicingByGroup,
    resolvableHandovers,
    pinnedOnlyNotes,
    markHandoverDone,
  } = useDashboardData();

  const handleMarkHandoverDone = useCallback(
    async (noteId) => {
      try {
        await markHandoverDone(noteId);
      } catch (err) {
        alert(`Gagal menandai operan selesai: ${err.message}`);
      }
    },
    [markHandoverDone]
  );

  const quickLinks = (
    <>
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
    </>
  );

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <PageHeader
        title={title}
        subtitle={`Ringkasan shift hari ${todayDay} (${todayDate}) — jadwal dokter & catatan personal.`}
        actions={quickLinks}
      />

      <DashboardSummaryCards
        loadingNotes={loadingNotes}
        loadingDoctors={loadingDoctors}
        todayDay={todayDay}
        handoverCount={resolvableHandovers.length}
        pinnedCount={pinnedOnlyNotes.length}
        practicingCount={doctorOverview.practicing.length}
        onLeaveCount={doctorOverview.onLeave.length}
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <HandoverSection
          items={resolvableHandovers}
          loading={loadingNotes}
          errorMsg={notesError}
          updatingId={updatingNoteId}
          onMarkDone={handleMarkHandoverDone}
        />

        <PinnedNotesSection
          items={pinnedOnlyNotes}
          loading={loadingNotes}
          errorMsg={notesError}
        />
      </div>

      <DoctorStatusOverview
        todayDay={todayDay}
        loading={loadingDoctors}
        errorMsg={doctorsError}
        doctorOverview={doctorOverview}
        practicingByGroup={practicingByGroup}
      />
    </div>
  );
}