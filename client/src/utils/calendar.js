export const WEEK_DAYS = ["日", "一", "二", "三", "四", "五", "六"];

export function parseDateKey(value) {
  if (!value) return "";
  const match = String(value).match(/^(\d{4}-\d{2}-\d{2})/);
  if (match) return match[1];
  return formatDateKey(value);
}

export function formatDateKey(value) {
  const date = value instanceof Date ? value : new Date(value);
  const month = `${date.getMonth() + 1}`.padStart(2, "0");
  const day = `${date.getDate()}`.padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

export function formatDateLabel(dateKey) {
  if (!dateKey) return "";
  const [year, month, day] = dateKey.split("-");
  return `${year}年${Number(month)}月${Number(day)}日`;
}

export function buildCalendarCells(year, month, entryDateKeys = new Set()) {
  const firstDay = new Date(year, month - 1, 1).getDay();
  const daysInMonth = new Date(year, month, 0).getDate();
  const todayKey = formatDateKey(new Date());
  const cells = [];

  for (let i = 0; i < firstDay; i += 1) {
    cells.push({ date: "", dateKey: "", hasEntry: false, isToday: false });
  }

  for (let day = 1; day <= daysInMonth; day += 1) {
    const dateKey = `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    cells.push({
      date: day,
      dateKey,
      hasEntry: entryDateKeys.has(dateKey),
      isToday: dateKey === todayKey,
    });
  }

  return cells;
}

export function monthPickerValue(year, month) {
  return `${year}-${String(month).padStart(2, "0")}`;
}
