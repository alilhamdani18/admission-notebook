import { useState, useMemo, useEffect, useCallback } from 'react';
import {
  getDoctorSchedules,
  seedDoctorSchedules,
} from '@backend/services/doctorScheduleServices';
import { INITIAL_DOCTOR_SCHEDULES } from '../data/doctorScheduleData';
import {
  getPersonalNotes,
  updatePersonalNote,
} from '@backend/services/personalNoteServices';
import {
  getTodayDateString,
  getDayNameFromDate,
  isDoctorOnLeave,
} from '../utils/scheduleDate';

function sortByPinAndUpdated(a, b) {
  const aPinned = Boolean(a.isPinned);
  const bPinned = Boolean(b.isPinned);
  if (aPinned !== bPinned) {
    return aPinned ? -1 : 1;
  }
  return (b.updatedAt || '').localeCompare(a.updatedAt || '');
}

export function useDashboardData() {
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
      const activeSlots = daySlots.filter(
        (slot) => !inactiveSlots.includes(slot)
      );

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

  const resolvableHandovers = useMemo(() => {
    return notes
      .filter((n) => !n.isArchived && Boolean(n.isImportantHandover))
      .sort(sortByPinAndUpdated);
  }, [notes]);

  const pinnedOnlyNotes = useMemo(() => {
    return notes
      .filter(
        (n) =>
          !n.isArchived && (n.isPinned) && !(n.isImportantHandover)
      )
      .sort(sortByPinAndUpdated);
  }, [notes]);

  const markHandoverDone = useCallback(
    async (noteId) => {
      if (updatingNoteId) return;
      setUpdatingNoteId(noteId);
      try {
        const updated = await updatePersonalNote(noteId, {
          isImportantHandover: false,
        });
        setNotes((prev) =>
          prev.map((item) => (item.id === updated.id ? updated : item))
        );
      } finally {
        setUpdatingNoteId(null);
      }
    },
    [updatingNoteId]
  );

  return {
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
  };
}