import { request } from "../utils/request";

export function fetchJournals(year, month) {
  const parts = [];
  if (year) parts.push(`year=${encodeURIComponent(year)}`);
  if (month) parts.push(`month=${encodeURIComponent(month)}`);
  const query = parts.length ? `?${parts.join("&")}` : "";
  return request({ url: `/api/journals${query}` });
}

export function fetchCategories() {
  return request({ url: "/api/categories" });
}

export function fetchJournalDetail(id) {
  return request({ url: `/api/journals/${id}` });
}

export function fetchJournalEntry(journalId, date) {
  return request({ url: `/api/journals/${journalId}/entries?date=${date}` });
}

export function createJournal(payload) {
  return request({
    url: "/api/journals",
    method: "POST",
    data: payload,
  });
}

export function saveEntry(payload) {
  return request({
    url: "/api/entries",
    method: "POST",
    data: payload,
  });
}

export function fetchMonthEntries(year, month) {
  return request({
    url: `/api/entries/month?year=${year}&month=${month}`,
  });
}
