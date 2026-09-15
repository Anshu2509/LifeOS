/**
 * Returns the user's local date formatted as "YYYY-MM-DD" matching their local midnight.
 * Crucial for night owls and timezones (e.g. IST UTC+5:30) where toISOString() lags
 * behind by several hours and fails to flip the day at sharp 12:00 AM midnight.
 */
export function getLocalDateString(d: Date = new Date()): string {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Safely shift a "YYYY-MM-DD" date string by `days` (+1 or -1) in local time.
 */
export function addDaysToDateString(dateStr: string, days: number): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  date.setDate(date.getDate() + days);
  return getLocalDateString(date);
}

/**
 * Returns formatted readable date e.g. "Tue, Sep 15, 2026"
 */
export function formatReadableDate(dateStr: string): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  return date.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });
}
