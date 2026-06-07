import { DEFAULT_SETTINGS } from './data.js';

const KEYS = {
  settings: 'bp_settings',
  stats:    'bp_stats',
};

// ─── Settings ─────────────────────────────────────────────────────────────────

export function loadSettings() {
  try {
    const raw = localStorage.getItem(KEYS.settings);
    return raw ? { ...DEFAULT_SETTINGS, ...JSON.parse(raw) } : { ...DEFAULT_SETTINGS };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function saveSettings(settings) {
  localStorage.setItem(KEYS.settings, JSON.stringify(settings));
}

// ─── Stats ────────────────────────────────────────────────────────────────────

export function loadStats() {
  try {
    const raw = localStorage.getItem(KEYS.stats);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function addStatEntry(entry) {
  const stats = loadStats();
  stats.push(entry);
  localStorage.setItem(KEYS.stats, JSON.stringify(stats));
}

export function clearStats() {
  localStorage.removeItem(KEYS.stats);
}
