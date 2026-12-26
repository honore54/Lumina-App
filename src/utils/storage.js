// src/utils/storage.js — AsyncStorage Helpers
import AsyncStorage from '@react-native-async-storage/async-storage';

const KEYS = {
  HABITS:   'lumina_habits_v2',
  JOURNALS: 'lumina_journals_v2',
  STREAK:   'lumina_streak_v2',
  SETTINGS: 'lumina_settings_v2',
  GOALS:    'lumina_goals_v2',
  LOG:      'lumina_habit_log_v2', // { "2024-01-15": { habitId: value } }
};

// ─── HABITS ──────────────────────────────────────────────────
export async function saveHabits(habits) {
  await AsyncStorage.setItem(KEYS.HABITS, JSON.stringify(habits));
}

export async function loadHabits() {
  const raw = await AsyncStorage.getItem(KEYS.HABITS);
  return raw ? JSON.parse(raw) : [];
}

// ─── HABIT LOG (daily completions) ──────────────────────────
export async function logHabitCompletion(habitId, value, date = todayKey()) {
  const raw = await AsyncStorage.getItem(KEYS.LOG);
  const log = raw ? JSON.parse(raw) : {};
  if (!log[date]) log[date] = {};
  log[date][habitId] = value;
  await AsyncStorage.setItem(KEYS.LOG, JSON.stringify(log));
}

export async function getHabitLog() {
  const raw = await AsyncStorage.getItem(KEYS.LOG);
  return raw ? JSON.parse(raw) : {};
}

export async function getTodayLog() {
  const log = await getHabitLog();
  return log[todayKey()] || {};
}

// ─── JOURNALS ────────────────────────────────────────────────
export async function saveJournals(journals) {
  await AsyncStorage.setItem(KEYS.JOURNALS, JSON.stringify(journals));
}

export async function loadJournals() {
  const raw = await AsyncStorage.getItem(KEYS.JOURNALS);
  return raw ? JSON.parse(raw) : [];
}

// ─── STREAK ──────────────────────────────────────────────────
export async function getStreak() {
  const raw = await AsyncStorage.getItem(KEYS.STREAK);
  return raw ? JSON.parse(raw) : { count: 0, lastDate: null };
}

export async function updateStreak() {
  const streak = await getStreak();
  const today = todayKey();
  const yesterday = yesterdayKey();
  if (streak.lastDate === today) return streak.count;
  const newCount = streak.lastDate === yesterday ? streak.count + 1 : 1;
  await AsyncStorage.setItem(KEYS.STREAK, JSON.stringify({ count: newCount, lastDate: today }));
  return newCount;
}

// ─── GOALS ───────────────────────────────────────────────────
export async function saveGoals(goals) {
  await AsyncStorage.setItem(KEYS.GOALS, JSON.stringify(goals));
}

export async function loadGoals() {
  const raw = await AsyncStorage.getItem(KEYS.GOALS);
  return raw ? JSON.parse(raw) : [];
}

// ─── SETTINGS ────────────────────────────────────────────────
export async function saveSettings(settings) {
  await AsyncStorage.setItem(KEYS.SETTINGS, JSON.stringify(settings));
}

export async function loadSettings() {
  const raw = await AsyncStorage.getItem(KEYS.SETTINGS);
  return raw ? JSON.parse(raw) : { name: 'Friend', notifications: true };
}

// ─── UTILS ───────────────────────────────────────────────────
export function todayKey() {
  return new Date().toISOString().split('T')[0];
}

export function yesterdayKey() {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return d.toISOString().split('T')[0];
}

export function last7Days() {
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    return d.toISOString().split('T')[0];
  });
}

export async function clearAll() {
  await AsyncStorage.multiRemove(Object.values(KEYS));
}

// ─── ACHIEVEMENTS ─────────────────────────────────────────────
export async function loadAchievements() {
  const raw = await AsyncStorage.getItem('lumina_achievements_v1');
  return raw ? JSON.parse(raw) : [];
}

export async function saveAchievements(ids) {
  await AsyncStorage.setItem('lumina_achievements_v1', JSON.stringify(ids));
}

// ─── LUMINA DAILY MESSAGE ──────────────────────────────────────
export async function loadDailyMessage() {
  const raw = await AsyncStorage.getItem('lumina_daily_msg_v1');
  return raw ? JSON.parse(raw) : null;
}

export async function saveDailyMessage(msg) {
  await AsyncStorage.setItem('lumina_daily_msg_v1', JSON.stringify(msg));
}

// ─── COACH MESSAGE COUNT ───────────────────────────────────────
export async function incrementCoachCount() {
  const raw = await AsyncStorage.getItem('lumina_coach_count_v1');
  const count = raw ? parseInt(raw) + 1 : 1;
  await AsyncStorage.setItem('lumina_coach_count_v1', String(count));
  return count;
}

export async function loadCoachCount() {
  const raw = await AsyncStorage.getItem('lumina_coach_count_v1');
  return raw ? parseInt(raw) : 0;
}
