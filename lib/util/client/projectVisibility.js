const STORAGE_KEY = 'joinedProjects';

export function hasJoinedProject(level) {
  if (typeof window === 'undefined') return false;
  const joined = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
  return joined[level] === true;
}

export function markProjectJoined(level) {
  if (typeof window === 'undefined') return;
  const joined = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
  joined[level] = true;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(joined));
}