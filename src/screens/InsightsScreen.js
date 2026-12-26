// src/screens/InsightsScreen.js — Progress & Insights
import React, { useState, useCallback } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet, Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors, radius } from '../theme';
import { MOODS, HABIT_CATEGORIES } from '../data/habits';
import { loadHabits, loadJournals, getStreak, getHabitLog, last7Days } from '../utils/storage';
import { getWeeklyInsight } from '../utils/api';

const { width } = Dimensions.get('window');

export default function InsightsScreen() {
  const [habits, setHabits]         = useState([]);
  const [journals, setJournals]     = useState([]);
  const [streak, setStreak]         = useState(0);
  const [habitLog, setHabitLog]     = useState({});
  const [weeklyInsight, setInsight] = useState('');
  const [loadingInsight, setLI]     = useState(false);

  useFocusEffect(useCallback(() => {
    (async () => {
      const [h, j, s, hl] = await Promise.all([loadHabits(), loadJournals(), getStreak(), getHabitLog()]);
      setHabits(h);
      setJournals(j);
      setStreak(s.count);
      setHabitLog(hl);
    })();
  }, []));

  // ─── Week data ──────────────────────────────────────────
  const days = last7Days();
  const DAY_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  const journalsByDay = days.map(d =>
    journals.filter(j => new Date(j.timestamp).toISOString().split('T')[0] === d).length
  );
  const maxJournals = Math.max(...journalsByDay, 1);

  const habitCompletionByDay = days.map(d => {
    if (!habits.length) return 0;
    const dayLog = habitLog[d] || {};
    const done = habits.filter(h => {
      const v = dayLog[h.id];
      return v && (h.type === 'boolean' ? v : v >= h.target);
    }).length;
    return Math.round((done / habits.length) * 100);
  });

  // ─── Mood breakdown ─────────────────────────────────────
  const moodCounts = {};
  journals.forEach(j => {
    if (j.mood) moodCounts[j.mood] = (moodCounts[j.mood] || 0) + 1;
  });

  // ─── Habit category breakdown ────────────────────────────
  const catBreakdown = HABIT_CATEGORIES.map(cat => ({
    ...cat,
    count: habits.filter(h => h.category === cat.id).length,
  })).filter(c => c.count > 0);

  // ─── Life scores ─────────────────────────────────────────
  function calcLifeScore(category) {
    const catHabits = habits.filter(h => h.category === category);
    if (!catHabits.length) return 0;
    let totalRate = 0;
    catHabits.forEach(habit => {
      const doneCount = days.filter(d => {
        const v = habitLog[d]?.[habit.id];
        return v && (habit.type === 'boolean' ? v : v >= habit.target);
      }).length;
      totalRate += (doneCount / 7) * 100;
    });
    return Math.round(totalRate / catHabits.length);
  }

  const LIFE_AREAS = [
    { label: 'Health & Body',  cat: 'health',        color: colors.sage },
    { label: 'Mind & Soul',    cat: 'mind',           color: '#9b8ff5' },
    { label: 'Fitness',        cat: 'fitness',        color: '#fd79a8' },
    { label: 'Career',         cat: 'career',         color: colors.sky },
    { label: 'Finance',        cat: 'finance',        color: colors.gold },
    { label: 'Relationships',  cat: 'relationships',  color: colors.rose },
  ];

  async function fetchWeeklyInsight() {
    setLI(true);
    const weekData = {
      streak,
      totalHabits: habits.length,
      journalCount: journals.length,
      habitCompletion: `${Math.round(habitCompletionByDay.reduce((a, b) => a + b, 0) / 7)}% avg`,
      topMood: Object.entries(moodCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || 'untracked',
    };
    const insight = await getWeeklyInsight(weekData);
    setInsight(insight || 'You\'re building something real here. Every habit, every journal entry, every conversation is a brick in the life you\'re creating. Keep going — you\'re doing better than you think. 🌟');
    setLI(false);
  }

  // ─── Stats ───────────────────────────────────────────────
  const avgHabitCompletion = habitCompletionByDay.length
    ? Math.round(habitCompletionByDay.reduce((a, b) => a + b, 0) / habitCompletionByDay.length)
    : 0;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>

        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Your Insights</Text>
          <Text style={styles.headerSub}>7-day overview · updated live</Text>
        </View>

        {/* Big stats */}
        <View style={styles.bigStats}>
          <LinearGradient colors={['rgba(242,201,76,0.1)', 'rgba(242,201,76,0.02)']} style={styles.bigStat}>
            <Text style={styles.bigStatEmoji}>🔥</Text>
            <Text style={styles.bigStatVal}>{streak}</Text>
            <Text style={styles.bigStatLabel}>Day Streak</Text>
          </LinearGradient>
          <LinearGradient colors={['rgba(92,184,122,0.1)', 'rgba(92,184,122,0.02)']} style={styles.bigStat}>
            <Text style={styles.bigStatEmoji}>✅</Text>
            <Text style={styles.bigStatVal}>{avgHabitCompletion}%</Text>
            <Text style={styles.bigStatLabel}>Avg Habits</Text>
          </LinearGradient>
          <LinearGradient colors={['rgba(79,174,232,0.1)', 'rgba(79,174,232,0.02)']} style={styles.bigStat}>
            <Text style={styles.bigStatEmoji}>📝</Text>
            <Text style={styles.bigStatVal}>{journals.length}</Text>
            <Text style={styles.bigStatLabel}>Journals</Text>
          </LinearGradient>
        </View>

        {/* Habit completion chart */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Habit Completion — Last 7 Days</Text>
          <View style={styles.barChart}>
            {habitCompletionByDay.map((pct, i) => (
              <View key={i} style={styles.barCol}>
                <Text style={styles.barVal}>{pct > 0 ? `${pct}%` : ''}</Text>
                <View style={styles.barTrack}>
                  <View style={[styles.barFill, {
                    height: `${pct}%`,
                    backgroundColor: pct >= 80 ? colors.sage : pct >= 50 ? colors.sky : pct > 0 ? colors.rose : 'transparent',
                  }]} />
                </View>
                <Text style={styles.barDay}>{DAY_LABELS[i]}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Journal activity */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Journal Activity — Last 7 Days</Text>
          <View style={styles.barChart}>
            {journalsByDay.map((count, i) => (
              <View key={i} style={styles.barCol}>
                <Text style={styles.barVal}>{count > 0 ? count : ''}</Text>
                <View style={styles.barTrack}>
                  <View style={[styles.barFill, {
                    height: `${(count / maxJournals) * 100}%`,
                    backgroundColor: colors.gold,
                    opacity: count > 0 ? 1 : 0.1,
                  }]} />
                </View>
                <Text style={styles.barDay}>{DAY_LABELS[i]}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Life balance scores */}
        {habits.length > 0 && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Life Balance Score</Text>
            <Text style={styles.cardSub}>Based on your habit performance this week</Text>
            {LIFE_AREAS.map(area => {
              const score = calcLifeScore(area.cat);
              const habCount = habits.filter(h => h.category === area.cat).length;
              if (!habCount) return null;
              return (
                <View key={area.cat} style={styles.scoreRow}>
                  <View style={styles.scoreMeta}>
                    <Text style={styles.scoreLabel}>{area.label}</Text>
                    <Text style={[styles.scoreVal, { color: area.color }]}>{score}%</Text>
                  </View>
                  <View style={styles.scoreTrack}>
                    <View style={[styles.scoreFill, { width: `${score}%`, backgroundColor: area.color }]} />
                  </View>
                </View>
              );
            })}
          </View>
        )}

        {/* Mood breakdown */}
        {Object.keys(moodCounts).length > 0 && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Mood Patterns</Text>
            <Text style={styles.cardSub}>From all your journal entries</Text>
            <View style={styles.moodGrid}>
              {MOODS.filter(m => moodCounts[m.key]).map(m => (
                <View key={m.key} style={styles.moodCell}>
                  <Text style={styles.moodEmoji}>{m.emoji}</Text>
                  <Text style={[styles.moodCount, { color: m.color }]}>{moodCounts[m.key] || 0}</Text>
                  <Text style={styles.moodLabel}>{m.label}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Habit categories you track */}
        {catBreakdown.length > 0 && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Habit Categories</Text>
            <View style={styles.catBreakdown}>
              {catBreakdown.map(cat => (
                <View key={cat.id} style={[styles.catBadge, { borderColor: cat.color + '40', backgroundColor: cat.color + '12' }]}>
                  <Text style={styles.catBadgeIcon}>{cat.icon}</Text>
                  <Text style={[styles.catBadgeLabel, { color: cat.color }]}>{cat.label.split(' ')[0]}</Text>
                  <Text style={[styles.catBadgeCount, { color: cat.color }]}>{cat.count}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Weekly AI insight */}
        <View style={styles.insightWrap}>
          <View style={styles.insightHeader}>
            <Text style={styles.cardTitle}>Lumina's Weekly Take</Text>
            <TouchableOpacity style={styles.refreshBtn} onPress={fetchWeeklyInsight} disabled={loadingInsight}>
              <Ionicons name={loadingInsight ? 'hourglass' : 'sparkles'} size={16} color={colors.gold} />
            </TouchableOpacity>
          </View>
          {weeklyInsight ? (
            <LinearGradient colors={['rgba(242,201,76,0.08)', 'rgba(92,184,122,0.05)']} style={styles.insightCard}>
              <View style={styles.insightHead}>
                <View style={styles.insightAva}><Text style={styles.insightAvaText}>L</Text></View>
                <Text style={styles.insightAvaLabel}>Lumina · This week</Text>
              </View>
              <Text style={styles.insightText}>{weeklyInsight}</Text>
            </LinearGradient>
          ) : (
            <TouchableOpacity style={styles.insightCta} onPress={fetchWeeklyInsight}>
              <Text style={styles.insightCtaText}>✦ Get your personalized weekly insight from Lumina →</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Motivational footer */}
        <LinearGradient colors={['rgba(242,201,76,0.06)', 'rgba(92,184,122,0.03)']} style={styles.footer}>
          <Text style={styles.footerTitle}>Growth is not linear.</Text>
          <Text style={styles.footerSub}>
            The fact that you're tracking, reflecting, and growing every day means you're already ahead of most people. Trust the process. Lumina believes in you.
          </Text>
        </LinearGradient>

        <View style={{ height: 20 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:           { flex: 1, backgroundColor: colors.void },
  scroll:         { flex: 1, paddingHorizontal: 18 },
  header:         { paddingTop: 20, marginBottom: 20 },
  headerTitle:    { fontSize: 26, fontWeight: '700', color: colors.t1, marginBottom: 2 },
  headerSub:      { fontSize: 12, color: colors.t2 },
  bigStats:       { flexDirection: 'row', gap: 10, marginBottom: 16 },
  bigStat:        { flex: 1, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border, padding: 16, alignItems: 'center' },
  bigStatEmoji:   { fontSize: 22, marginBottom: 4 },
  bigStatVal:     { fontSize: 26, fontWeight: '700', color: colors.t1, marginBottom: 2 },
  bigStatLabel:   { fontSize: 10, color: colors.t2, textTransform: 'uppercase', letterSpacing: 0.5, textAlign: 'center' },
  card:           { backgroundColor: colors.s2, borderWidth: 1, borderColor: colors.border, borderRadius: radius.lg, padding: 18, marginBottom: 14 },
  cardTitle:      { fontSize: 14, fontWeight: '700', color: colors.t1, marginBottom: 4 },
  cardSub:        { fontSize: 11, color: colors.t2, marginBottom: 14 },
  barChart:       { flexDirection: 'row', alignItems: 'flex-end', height: 110, gap: 6, marginTop: 12 },
  barCol:         { flex: 1, alignItems: 'center', height: '100%', justifyContent: 'flex-end', gap: 4 },
  barVal:         { fontSize: 9, color: colors.t2, textAlign: 'center' },
  barTrack:       { flex: 1, width: '100%', backgroundColor: colors.s3, borderRadius: 4, overflow: 'hidden', justifyContent: 'flex-end' },
  barFill:        { width: '100%', borderRadius: 4, minHeight: 4 },
  barDay:         { fontSize: 9, color: colors.t3, letterSpacing: 0.3 },
  scoreRow:       { marginBottom: 12 },
  scoreMeta:      { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 5 },
  scoreLabel:     { fontSize: 13, color: colors.t1 },
  scoreVal:       { fontSize: 13, fontWeight: '700' },
  scoreTrack:     { height: 5, backgroundColor: colors.s3, borderRadius: 3, overflow: 'hidden' },
  scoreFill:      { height: '100%', borderRadius: 3 },
  moodGrid:       { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 10 },
  moodCell:       { backgroundColor: colors.s3, borderRadius: radius.md, padding: 12, alignItems: 'center', minWidth: 70, flex: 1 },
  moodEmoji:      { fontSize: 22, marginBottom: 4 },
  moodCount:      { fontSize: 20, fontWeight: '700' },
  moodLabel:      { fontSize: 9, color: colors.t2, textTransform: 'uppercase', letterSpacing: 0.4, marginTop: 2 },
  catBreakdown:   { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10 },
  catBadge:       { flexDirection: 'row', alignItems: 'center', gap: 6, borderWidth: 1, borderRadius: radius.full, paddingHorizontal: 12, paddingVertical: 7 },
  catBadgeIcon:   { fontSize: 14 },
  catBadgeLabel:  { fontSize: 12, fontWeight: '600' },
  catBadgeCount:  { fontSize: 11, fontWeight: '700' },
  insightWrap:    { marginBottom: 14 },
  insightHeader:  { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  refreshBtn:     { padding: 8, backgroundColor: 'rgba(242,201,76,0.1)', borderRadius: radius.sm },
  insightCard:    { borderRadius: radius.lg, borderWidth: 1, borderColor: 'rgba(242,201,76,0.18)', padding: 18 },
  insightHead:    { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 12 },
  insightAva:     { width: 34, height: 34, borderRadius: 17, backgroundColor: colors.gold, alignItems: 'center', justifyContent: 'center' },
  insightAvaText: { fontSize: 14, fontWeight: '700', color: '#07070d' },
  insightAvaLabel:{ fontSize: 12, fontWeight: '600', color: colors.gold2 },
  insightText:    { fontSize: 14, color: colors.t1, lineHeight: 23 },
  insightCta:     { backgroundColor: colors.s2, borderWidth: 1, borderColor: 'rgba(242,201,76,0.2)', borderRadius: radius.md, padding: 16 },
  insightCtaText: { fontSize: 13, color: colors.gold, textAlign: 'center' },
  footer:         { borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border, padding: 22, marginBottom: 10, alignItems: 'center' },
  footerTitle:    { fontSize: 18, fontWeight: '700', color: colors.t1, marginBottom: 8, textAlign: 'center' },
  footerSub:      { fontSize: 13, color: colors.t2, textAlign: 'center', lineHeight: 21 },
});
