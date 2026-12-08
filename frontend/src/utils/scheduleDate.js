import { DAYS_OF_WEEK } from '@backend/services/doctorScheduleServices';

export function getDayNameFromDate(dateString) {
  const [year, month, day] = dateString.split('-').map(Number);
  const dateObj = new Date(year, month - 1, day);
  if (dateObj.getDay() === 0) return 'Minggu';
  return DAYS_OF_WEEK[dateObj.getDay() - 1];
}

export function getTodayDateString() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function isDoctorOnLeave(leave, targetDate) {
  if (!leave || !leave.from || !leave.to) return false;
  return targetDate >= leave.from && targetDate <= leave.to;
}