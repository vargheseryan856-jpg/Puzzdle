// LocalStorage utility functions for user accounts and leaderboards

export function getUser() {
  if (typeof window === 'undefined') return null;
  const userStr = localStorage.getItem('puzzledle_user');
  return userStr ? JSON.parse(userStr) : null;
}

export function setUser(user) {
  if (typeof window === 'undefined') return;
  localStorage.setItem('puzzledle_user', JSON.stringify(user));
}

export function getLeaderboard(mode = 'daily') {
  if (typeof window === 'undefined') return [];
  const key = mode === 'daily' ? 'puzzledle_leaderboard' : 'puzzledle_leaderboard_infinite';
  const leaderboardStr = localStorage.getItem(key);
  return leaderboardStr ? JSON.parse(leaderboardStr) : [];
}

export function updateLeaderboard(date, username, attempts, timeTaken, mode = 'daily', valid = true) {
  if (typeof window === 'undefined') return;
  
  // Only add if valid (answer not shown)
  if (!valid) return;
  
  const leaderboard = getLeaderboard(mode);
  const dateStr = date ? date.toISOString().split('T')[0] : 'infinite';
  
  // Remove old entry for this user/date if exists
  const filtered = leaderboard.filter(
    entry => !(entry.date === dateStr && entry.username === username && entry.mode === mode)
  );
  
  // Add new entry
  filtered.push({
    date: dateStr,
    username,
    attempts,
    timeTaken,
    mode,
    timestamp: Date.now()
  });
  
  // Sort by attempts (ascending), then by time (ascending)
  filtered.sort((a, b) => {
    if (a.attempts !== b.attempts) return a.attempts - b.attempts;
    return a.timeTaken - b.timeTaken;
  });
  
  // Keep top 100 entries
  const topEntries = filtered.slice(0, 100);
  
  const key = mode === 'daily' ? 'puzzledle_leaderboard' : 'puzzledle_leaderboard_infinite';
  localStorage.setItem(key, JSON.stringify(topEntries));
}

export function getDailyStats(date) {
  if (typeof window === 'undefined') return null;
  const statsStr = localStorage.getItem(`puzzledle_stats_${date.toISOString().split('T')[0]}`);
  return statsStr ? JSON.parse(statsStr) : null;
}

export function setDailyStats(date, solved, attempts) {
  if (typeof window === 'undefined') return;
  const dateStr = date.toISOString().split('T')[0];
  localStorage.setItem(`puzzledle_stats_${dateStr}`, JSON.stringify({
    solved,
    attempts,
    timestamp: Date.now()
  }));
}

// Track infinite puzzle history to prevent repeats
export function getPuzzleHistory() {
  if (typeof window === 'undefined') return [];
  const historyStr = localStorage.getItem('puzzledle_infinite_history');
  return historyStr ? JSON.parse(historyStr) : [];
}

export function addPuzzleToHistory(puzzleKey) {
  if (typeof window === 'undefined') return;
  const history = getPuzzleHistory();
  if (!history.includes(puzzleKey)) {
    history.push(puzzleKey);
    // Keep last 1000 puzzles to prevent memory issues
    const limitedHistory = history.slice(-1000);
    localStorage.setItem('puzzledle_infinite_history', JSON.stringify(limitedHistory));
  }
}

export function clearPuzzleHistory() {
  if (typeof window === 'undefined') return;
  localStorage.removeItem('puzzledle_infinite_history');
}

// Get next midnight time
export function getNextMidnight() {
  const now = new Date();
  const midnight = new Date();
  midnight.setHours(24, 0, 0, 0);
  return midnight;
}

