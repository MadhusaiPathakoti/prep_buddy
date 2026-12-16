/** Today as YYYY-MM-DD in the user's own time zone, optionally some days earlier. */
export function dayKey(daysAgo = 0, now = new Date()): string {
  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - daysAgo)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

/** "2026-11-17" -> "Tue, 17 Nov 2026" */
export function formatDay(date: string): string {
  return new Date(`${date}T00:00:00`).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })
}

export const isDayKey = (s: string) => /^20\d{2}-\d{2}-\d{2}$/.test(s)
