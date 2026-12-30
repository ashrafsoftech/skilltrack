/* Pure display helpers for Dashboard (Phase 4). No invented data; all helpers
   only select, sort, limit or format values already stored in the app. */

export function getWelcomeMessage(settings) {
  const name = typeof settings?.profile?.name === 'string' ? settings.profile.name.trim() : '';
  return name ? `Welcome back, ${name}` : 'Welcome to SkillTrack';
}

export function sortByUpdatedThenCreatedDesc(items) {
  return items.slice().sort((a, b) => {
    const updated = String(b.updatedAt ?? '').localeCompare(String(a.updatedAt ?? ''));
    if (updated !== 0) return updated;
    return String(b.createdAt ?? '').localeCompare(String(a.createdAt ?? ''));
  });
}

export function getDashboardActivePlans(plans) {
  return sortByUpdatedThenCreatedDesc(plans.filter((plan) => plan.status === 'active')).slice(0, 4);
}

export function getDashboardProjects(projects) {
  return sortByUpdatedThenCreatedDesc(
    projects.filter((project) => project.status !== 'completed')
  ).slice(0, 4);
}

export function getDashboardRecentActivity(activity) {
  return activity
    .slice()
    .sort((a, b) => String(b.timestamp).localeCompare(String(a.timestamp)))
    .slice(0, 5);
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function formatShortDate(dateString) {
  if (!dateString) return '';
  const [year, month, day] = dateString.split('-').map(Number);
  return `${MONTHS[month - 1]} ${day}, ${year}`;
}

export function formatActivityTimestamp(timestamp) {
  const date = new Date(timestamp);
  if (Number.isNaN(date.getTime())) return timestamp;
  const month = MONTHS[date.getMonth()];
  const day = date.getDate();
  const year = date.getFullYear();
  const hours24 = date.getHours();
  const hours12 = hours24 % 12 === 0 ? 12 : hours24 % 12;
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const period = hours24 >= 12 ? 'PM' : 'AM';
  return `${month} ${day}, ${year}, ${hours12}:${minutes} ${period}`;
}
