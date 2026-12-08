import { useState, useMemo, useEffect, useCallback } from 'react';
import {
  getDoctorSchedules,
  updateDoctorSchedule,
  seedDoctorSchedules,
} from '@backend/services/doctorScheduleServices';
import { INITIAL_DOCTOR_SCHEDULES } from '../data/doctorScheduleData';
import {
  getDayNameFromDate,
  getTodayDateString,
  isDoctorOnLeave,
} from '../utils/scheduleDate';

export function useDoctorSchedules() {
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

  const activeDay = useMemo(
    () => getDayNameFromDate(selectedDate),
    [selectedDate]
  );

  const doctorsWithStatus = useMemo(() => {
    return doctors.map((doc) => {
      const onLeave = isDoctorOnLeave(doc.leave, selectedDate);
      const daySlots = doc.scheduleByDay?.[activeDay] || [];
      const inactiveSlots = Array.isArray(doc.inactiveSlotsByDate?.[selectedDate])
        ? doc.inactiveSlotsByDate[selectedDate].filter((s) =>
            daySlots.includes(s)
          )
        : [];
      const isTumbangToday =
        Array.isArray(doc.tumbangDays) && doc.tumbangDays.includes(activeDay);
      const hasRegularSchedule = daySlots.length > 0;
      const activeSlotsCount = Math.max(
        0,
        daySlots.length - inactiveSlots.length
      );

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
        if (
          doc.status === 'Sedang Praktek' ||
          doc.status === 'Praktek Sebagian'
        ) {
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
          (doc.status === 'Sedang Praktek' ||
            doc.status === 'Praktek Sebagian')) ||
        doc.status === statusFilter;

      const matchGroup =
        groupFilter === 'Semua' || doc.groupKey === groupFilter;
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

  const saveInactiveSlots = useCallback(
    async (doctorId, nextSlots) => {
      const currentDoc = doctors.find((d) => d.id === doctorId);
      const nextMap = { ...(currentDoc?.inactiveSlotsByDate || {}) };

      if (nextSlots.length === 0) {
        delete nextMap[selectedDate];
      } else {
        nextMap[selectedDate] = nextSlots;
      }

      setSaving(true);
      try {
        const updated = await updateDoctorSchedule(doctorId, {
          inactiveSlotsByDate: nextMap,
        });
        setDoctors((prev) =>
          prev.map((doc) => (doc.id === updated.id ? updated : doc))
        );
      } finally {
        setSaving(false);
      }
    },
    [doctors, selectedDate]
  );

  const clearInactiveDate = useCallback(
    async (doctorId) => {
      const currentDoc = doctors.find((d) => d.id === doctorId);
      const nextMap = { ...(currentDoc?.inactiveSlotsByDate || {}) };
      delete nextMap[selectedDate];

      setSaving(true);
      try {
        const updated = await updateDoctorSchedule(doctorId, {
          inactiveSlotsByDate: nextMap,
        });
        setDoctors((prev) =>
          prev.map((doc) => (doc.id === updated.id ? updated : doc))
        );
      } finally {
        setSaving(false);
      }
    },
    [doctors, selectedDate]
  );

  const saveLeave = useCallback(async (doctorId, leaveForm) => {
    const startDate =
      leaveForm.from <= leaveForm.to ? leaveForm.from : leaveForm.to;
    const endDate =
      leaveForm.from <= leaveForm.to ? leaveForm.to : leaveForm.from;

    setSaving(true);
    try {
      const updated = await updateDoctorSchedule(doctorId, {
        leave: {
          from: startDate,
          to: endDate,
          note: leaveForm.note.trim(),
        },
      });
      setDoctors((prev) =>
        prev.map((doc) => (doc.id === updated.id ? updated : doc))
      );
    } finally {
      setSaving(false);
    }
  }, []);

  const clearLeave = useCallback(async (doctorId) => {
    setSaving(true);
    try {
      const updated = await updateDoctorSchedule(doctorId, { leave: null });
      setDoctors((prev) =>
        prev.map((doc) => (doc.id === updated.id ? updated : doc))
      );
    } finally {
      setSaving(false);
    }
  }, []);

  const resetFilters = useCallback(() => {
    setSearchQuery('');
    setStatusFilter('Semua');
    setGroupFilter('Semua');
  }, []);

  return {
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
    hasAnyResult:
      groupedDoctors.obgyn.length > 0 ||
      groupedDoctors.anak.length > 0 ||
      groupedDoctors.lainnya.length > 0,
    saveInactiveSlots,
    clearInactiveDate,
    saveLeave,
    clearLeave,
    resetFilters,
  };
}