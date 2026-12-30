/* Local date helpers for SkillTrack.
   Date-only values are "YYYY-MM-DD" strings in the user's local calendar.
   getWeekRange returns the current Monday to Sunday week, which the weekly goal
   and weekly activity chart will share in later phases. */

function formatLocalDate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

// Returns { start, end } as "YYYY-MM-DD" strings for the Monday-Sunday week
// containing todayString. Sunday belongs to the week beginning the previous Monday.
export function getWeekRange(todayString) {
  const [year, month, day] = todayString.split('-').map(Number);
  const today = new Date(year, month - 1, day);

  // getDay(): 0 = Sunday, 1 = Monday, ... 6 = Saturday.
  // Days since Monday: Monday 0, ..., Saturday 5, Sunday 6.
  const daysSinceMonday = (today.getDay() + 6) % 7;

  const monday = new Date(year, month - 1, day - daysSinceMonday);
  // Using the Date constructor for the Sunday handles month and year boundaries.
  const sunday = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + 6);

  return {
    start: formatLocalDate(monday),
    end: formatLocalDate(sunday),
  };
}

// Today's local date as "YYYY-MM-DD".
export function getTodayString(now = new Date()) {
  return formatLocalDate(now);
}

// Converts a full ISO timestamp (for example Task.completedAt) to the local
// calendar date "YYYY-MM-DD" so weekly rules use the user's local date rather
// than the UTC date slice. Returns null for an invalid timestamp.
export function getLocalDateStringFromTimestamp(timestamp) {
  const date = new Date(timestamp);
  if (Number.isNaN(date.getTime())) {
    return null;
  }
  return formatLocalDate(date);
}

// Add (or subtract) whole days to a "YYYY-MM-DD" date using the local calendar.
// The Date constructor handles month and year boundaries.
export function addDays(dateString, days) {
  const [year, month, day] = dateString.split('-').map(Number);
  const date = new Date(year, month - 1, day + days);
  return formatLocalDate(date);
}
