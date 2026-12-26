import React, { useState, useCallback } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity,
  StyleSheet, Dimensions, Modal, Animated,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';

import { colors, radius } from '../theme';
import { loadHabits, loadJournals, updateStreak, getTodayLog, loadSettings, getHabitLog, loadAchievements, saveAchievements, loadDailyMessage, saveDailyMessage, loadCoachCount } from '../utils/storage';
import { MOODS } from '../data/habits';
import { ACHIEVEMENTS, checkNewAchievements } from '../data/achievements';
import { getDailyLuminaMessage } from '../utils/api';

const { width } = Dimensions.get('window');

const QUOTES = [
  { text: "The secret of getting ahead is getting started.", author: "Mark Twain" },
  { text: "You don't have to be great to start, but you have to start to be great.", author: "Zig Ziglar" },
  { text: "In the middle of every difficulty lies opportunity.", author: "Albert Einstein" },
  { text: "It always seems impossible until it is done.", author: "Nelson Mandela" },
  { text: "Do what you can, with what you have, where you are.", author: "Theodore Roosevelt" },
  { text: "The best time to plant a tree was 20 years ago. The second best is now.", author: "Chinese Proverb" },
  { text: "Growth is not linear, and that's okay. Keep showing up.", author: "Lumina" },
];

export default function HomeScreen({ navigation }) {
  const [userName, setUserName]           = useState('Friend');
  const [streak, setStreak]               = useState(0);
  const [habitCount, setHabitCount]       = useState({ done: 0, total: 0 });
  const [journalCount, setJournalCount]   = useState(0);
  const [todayMood, setTodayMood]         = useState(null);
  const [dailyMessage, setDailyMessage]   = useState('');
  const [newBadges, setNewBadges]         = useState([]);
  const [showBadge, setShowBadge]         = useState(false);
  const [currentBadge, setCurrentBadge]  = useState(null);
  const [totalBadges, setTotalBadges]     = useState(0);

  const quote = QUOTES[new Date().getDay() % QUOTES.length];

  const greeting = () => {
    const h = new Date().getHours();
    if (h >= 5  && h < 12) return "Good morning";
    if (h >= 12 && h < 14) return "Good afternoon";
    if (h >= 14 && h < 17) return "Good evening";
    if (h >= 17 && h < 21) return "Good evening";
    if (h >= 21 || h < 2)  return "Good night";
    return "Up late!";
  };

  useFocusEffect(useCallback(() => {
    (async () => {
      const [habits, journals, newStreak, todayLog, settings, habitLog, unlockedIds, coachCount] = await Promise.all([
        loadHabits(), loadJournals(), updateStreak(), getTodayLog(),
        loadSettings(), getHabitLog(), loadAchievements(), loadCoachCount(),
      ]);

      setStreak(newStreak);
      setJournalCount(journals.length);
      setUserName(settings.name || 'Friend');
      setTotalBadges(unlockedIds.length);

      const done = habits.filter(h => todayLog[h.id]).length;
      setHabitCount({ done, total: habits.length });

      // ─── Check perfect days ────────────────────────────
      const days = Object.keys(habitLog);
      let perfectDays = 0;
      days.forEach(day => {
        const dayLog = habitLog[day] || {};
        const allDone = habits.every(h => {
          const v = dayLog[h.id];
          return v && (h.type === 'boolean' ? v : v >= h.target);
        });
        if (habits.length > 0 && allDone) perfectDays++;
      });

      // ─── Check unique moods ────────────────────────────
      const uniqueMoods = new Set(journals.map(j => j.mood).filter(Boolean)).size;
      const gratefulCount = journals.filter(j => j.mood === 'grateful').length;

      // ─── Check early/night journal ─────────────────────
      const hours = journals.map(j => new Date(j.timestamp).getHours());
      const nightJournal = hours.some(h => h >= 22);
      const earlyJournal = hours.some(h => h < 7);

      // ─── Run achievement check ─────────────────────────
      const achievementData = {
        journalCount:  journals.length,
        habitCount:    habits.length,
        streak:        newStreak,
        coachMessages: coachCount,
        perfectDays,
        uniqueMoods,
        gratefulCount,
        nightJournal,
        earlyJournal,
      };

      const newlyUnlocked = checkNewAchievements(achievementData, unlockedIds);
      if (newlyUnlocked.length > 0) {
        const allIds = [...unlockedIds, ...newlyUnlocked.map(b => b.id)];
        await saveAchievements(allIds);
        setTotalBadges(allIds.length);
        setNewBadges(newlyUnlocked);
        setTimeout(() => showNextBadge(newlyUnlocked, 0), 800);
      }

      // ─── Daily Lumina Message ──────────────────────────
      const today = new Date().toISOString().split('T')[0];
      const savedMsg = await loadDailyMessage();
      if (savedMsg && savedMsg.date === today) {
        setDailyMessage(savedMsg.text);
      } else {
        const msg = await getDailyLuminaMessage({
          streak:       newStreak,
          mood:         journals[0]?.mood || 'unknown',
          habitsDone:   done,
          habitsTotal:  habits.length,
          journalCount: journals.length,
          name:         settings.name || 'Friend',
        });
        if (msg) {
          setDailyMessage(msg);
          await saveDailyMessage({ date: today, text: msg });
        }
      }
    })();
  }, []));

  function showNextBadge(badges, index) {
    if (index >= badges.length) return;
    setCurrentBadge(badges[index]);
    setShowBadge(true);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  }

  function closeBadge() {
    setShowBadge(false);
    const nextIndex = newBadges.indexOf(currentBadge) + 1;
    if (nextIndex < newBadges.length) {
      setTimeout(() => showNextBadge(newBadges, nextIndex), 400);
    }
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>

        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>{greeting()},</Text>
            <Text style={styles.name}>{userName} ✦</Text>
          </View>
          <View style={styles.headerRight}>
            <TouchableOpacity
              style={styles.badgeBtn}
              onPress={() => navigation.navigate('Achievements')}
            >
              <Text style={styles.badgeBtnIcon}>🏅</Text>
              <Text style={styles.badgeBtnCount}>{totalBadges}</Text>
            </TouchableOpacity>
            <View style={styles.streakBadge}>
              <Text style={styles.streakFire}>🔥</Text>
              <Text style={styles.streakNum}>{streak}</Text>
            </View>
          </View>
        </View>

        {/* Daily Lumina Message */}
        {dailyMessage ? (
          <LinearGradient colors={['rgba(92,184,122,0.1)', 'rgba(79,174,232,0.05)']} style={styles.luminaMsg}>
            <View style={styles.luminaMsgHead}>
              <View style={styles.luminaAva}><Text style={styles.luminaAvaText}>L</Text></View>
              <View>
                <Text style={styles.luminaMsgTitle}>Lumina · Today</Text>
                <Text style={styles.luminaMsgSub}>Your personal morning message</Text>
              </View>
            </View>
            <Text style={styles.luminaMsgText}>{dailyMessage}</Text>
          </LinearGradient>
        ) : (
          <LinearGradient colors={['rgba(242,201,76,0.1)', 'rgba(92,184,122,0.05)']} style={styles.quoteCard}>
            <Text style={styles.quoteMark}>"</Text>
            <Text style={styles.quoteText}>{quote.text}</Text>
            <Text style={styles.quoteAuthor}>— {quote.author}</Text>
          </LinearGradient>
        )}

        {/* Streak milestone */}
        {streak >= 3 && (
          <LinearGradient colors={['rgba(242,201,76,0.1)', 'rgba(255,159,67,0.06)']} style={styles.milestoneCard}>
            <Text style={styles.milestoneEmoji}>
              {streak >= 30 ? '🏆' : streak >= 14 ? '⭐' : streak >= 7 ? '💪' : '🔥'}
            </Text>
            <View style={{ flex: 1 }}>
              <Text style={styles.milestoneTitle}>
                {streak >= 30 ? 'Monthly Master!' : streak >= 14 ? 'Two Week Warrior!' : streak >= 7 ? 'One Week Strong!' : `${streak} days and counting!`}
              </Text>
              <Text style={styles.milestoneSub}>
                {streak >= 30 ? "30 days — you've built a real habit now."
                 : streak >= 14 ? "Two weeks straight — most people quit before this."
                 : streak >= 7 ? "A full week! You're building something real."
                 : `${7 - streak} more days to reach your first milestone!`}
              </Text>
            </View>
          </LinearGradient>
        )}

        {/* Stats */}
        <View style={styles.statsRow}>
          <StatCard value={journalCount}  label="Journals"   color={colors.gold}   icon="journal" />
          <StatCard
            value={habitCount.total ? `${Math.round((habitCount.done / habitCount.total) * 100)}%` : '0%'}
            label="Habits"
            color={colors.sage}
            icon="checkmark-circle"
          />
          <StatCard value={streak} label="Streak" color={colors.rose} icon="flame" />
        </View>

        {/* Mood */}
        <Text style={styles.sectionTitle}>How are you feeling right now?</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.moodScroll}>
          {MOODS.map(m => (
            <TouchableOpacity
              key={m.key}
              style={[styles.moodBtn, todayMood === m.key && { borderColor: m.color, backgroundColor: m.color + '22' }]}
              onPress={() => setTodayMood(m.key)}
              activeOpacity={0.75}
            >
              <Text style={styles.moodEmoji}>{m.emoji}</Text>
              <Text style={styles.moodLabel}>{m.label}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Quick actions */}
        <Text style={styles.sectionTitle}>Jump right in</Text>
        <View style={styles.quickGrid}>
          <QuickCard icon="journal-outline"             iconColor={colors.gold}   title="Journal"      desc="Express yourself & get AI insight"  onPress={() => navigation.navigate('Journal')} />
          <QuickCard icon="checkmark-circle-outline"    iconColor={colors.sage}   title="Habits"       desc="Build the life you want, daily"     onPress={() => navigation.navigate('Habits')} />
          <QuickCard icon="chatbubble-ellipses-outline" iconColor={colors.sky}    title="Coach"        desc="Your AI life coach is listening"    onPress={() => navigation.navigate('Coach')} />
          <QuickCard icon="trophy-outline"              iconColor={colors.gold}   title="Achievements" desc={`${totalBadges} badges unlocked`}   onPress={() => navigation.navigate('Achievements')} />
        </View>

        {/* Habit progress */}
        {habitCount.total > 0 && (
          <TouchableOpacity style={styles.progressCard} onPress={() => navigation.navigate('Habits')} activeOpacity={0.85}>
            <View style={styles.progressHeader}>
              <Text style={styles.progressTitle}>Today's Habits</Text>
              <Text style={styles.progressSub}>{habitCount.done}/{habitCount.total} done</Text>
            </View>
            <View style={styles.progressTrack}>
              <View style={[styles.progressFill, {
                width: `${Math.round((habitCount.done / habitCount.total) * 100)}%`,
              }]} />
            </View>
            <Text style={styles.progressCta}>
              {habitCount.done === habitCount.total
                ? '🎉 All habits done — you are absolutely crushing it!'
                : `${habitCount.total - habitCount.done} habits left today — keep going ›`}
            </Text>
          </TouchableOpacity>
        )}

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerEmoji}>✦</Text>
          <Text style={styles.footerText}>Every day you show up is a day that counts. Lumina is with you, always.</Text>
        </View>
        <View style={{ height: 20 }} />
      </ScrollView>

      {/* ── BADGE UNLOCK POPUP ── */}
      <Modal visible={showBadge} transparent animationType="fade">
        <View style={styles.badgeOverlay}>
          <View style={styles.badgePopup}>
            <Text style={styles.badgePopupNew}>✦ NEW ACHIEVEMENT UNLOCKED</Text>
            <Text style={styles.badgePopupIcon}>{currentBadge?.icon}</Text>
            <Text style={styles.badgePopupTitle}>{currentBadge?.title}</Text>
            <Text style={styles.badgePopupDesc}>{currentBadge?.desc}</Text>
            <TouchableOpacity style={styles.badgePopupBtn} onPress={closeBadge}>
              <Text style={styles.badgePopupBtnText}>Awesome! 🎉</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

function StatCard({ value, label, color, icon }) {
  return (
    <View style={styles.statCard}>
      <Ionicons name={icon} size={18} color={color} style={{ marginBottom: 6 }} />
      <Text style={[styles.statValue, { color }]}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

function QuickCard({ icon, iconColor, title, desc, onPress }) {
  return (
    <TouchableOpacity style={styles.quickCard} onPress={onPress} activeOpacity={0.8}>
      <Ionicons name={icon} size={26} color={iconColor} style={{ marginBottom: 8 }} />
      <Text style={styles.quickTitle}>{title}</Text>
      <Text style={styles.quickDesc}>{desc}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  safe:             { flex: 1, backgroundColor: colors.void },
  scroll:           { flex: 1, paddingHorizontal: 18 },
  header:           { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingTop: 20, marginBottom: 22 },
  greeting:         { fontSize: 14, color: colors.t2, letterSpacing: 0.5, marginBottom: 2 },
  name:             { fontSize: 30, fontWeight: '700', color: colors.t1, letterSpacing: -0.5 },
  headerRight:      { flexDirection: 'row', alignItems: 'center', gap: 10 },
  badgeBtn:         { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: 'rgba(242,201,76,0.1)', borderWidth: 1, borderColor: colors.border, paddingHorizontal: 12, paddingVertical: 8, borderRadius: radius.full },
  badgeBtnIcon:     { fontSize: 16 },
  badgeBtnCount:    { fontSize: 14, fontWeight: '700', color: colors.gold },
  streakBadge:      { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: 'rgba(242,201,76,0.12)', borderWidth: 1, borderColor: colors.border, paddingHorizontal: 12, paddingVertical: 8, borderRadius: radius.full },
  streakFire:       { fontSize: 16 },
  streakNum:        { fontSize: 16, fontWeight: '700', color: colors.gold2 },
  luminaMsg:        { borderRadius: radius.lg, borderWidth: 1, borderColor: 'rgba(92,184,122,0.22)', padding: 18, marginBottom: 18 },
  luminaMsgHead:    { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 12 },
  luminaAva:        { width: 34, height: 34, borderRadius: 17, backgroundColor: colors.sage, alignItems: 'center', justifyContent: 'center' },
  luminaAvaText:    { fontSize: 14, fontWeight: '700', color: '#fff' },
  luminaMsgTitle:   { fontSize: 13, fontWeight: '700', color: colors.sage },
  luminaMsgSub:     { fontSize: 10, color: colors.t2 },
  luminaMsgText:    { fontSize: 15, color: colors.t1, lineHeight: 24, fontStyle: 'italic' },
  quoteCard:        { borderRadius: radius.lg, borderWidth: 1, borderColor: 'rgba(242,201,76,0.18)', padding: 20, marginBottom: 20 },
  quoteMark:        { fontSize: 60, lineHeight: 48, color: 'rgba(242,201,76,0.2)', marginBottom: 6 },
  quoteText:        { fontSize: 16, fontStyle: 'italic', color: colors.t1, lineHeight: 26, marginBottom: 10 },
  quoteAuthor:      { fontSize: 11, color: colors.t2, letterSpacing: 0.8 },
  milestoneCard:    { borderRadius: radius.lg, borderWidth: 1, borderColor: 'rgba(242,201,76,0.25)', padding: 16, marginBottom: 16, flexDirection: 'row', alignItems: 'center', gap: 12 },
  milestoneEmoji:   { fontSize: 32 },
  milestoneTitle:   { fontSize: 14, fontWeight: '700', color: colors.gold, marginBottom: 3 },
  milestoneSub:     { fontSize: 12, color: colors.t2, lineHeight: 18 },
  statsRow:         { flexDirection: 'row', gap: 10, marginBottom: 22 },
  statCard:         { flex: 1, backgroundColor: colors.s2, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, padding: 14, alignItems: 'center' },
  statValue:        { fontSize: 24, fontWeight: '700', marginBottom: 2 },
  statLabel:        { fontSize: 10, color: colors.t2, letterSpacing: 0.5, textTransform: 'uppercase', textAlign: 'center' },
  sectionTitle:     { fontSize: 11, color: colors.t2, letterSpacing: 1.2, textTransform: 'uppercase', fontWeight: '600', marginBottom: 12 },
  moodScroll:       { marginBottom: 22, marginHorizontal: -18 },
  moodBtn:          { paddingHorizontal: 14, paddingVertical: 12, backgroundColor: colors.s2, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, marginLeft: 18, alignItems: 'center', minWidth: 72 },
  moodEmoji:        { fontSize: 22, marginBottom: 4 },
  moodLabel:        { fontSize: 10, color: colors.t2, fontWeight: '500' },
  quickGrid:        { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginBottom: 20 },
  quickCard:        { width: (width - 48) / 2, backgroundColor: colors.s2, borderWidth: 1, borderColor: colors.border, borderRadius: radius.lg, padding: 18 },
  quickTitle:       { fontSize: 14, fontWeight: '600', color: colors.t1, marginBottom: 4 },
  quickDesc:        { fontSize: 11, color: colors.t2, lineHeight: 17 },
  progressCard:     { backgroundColor: colors.s2, borderWidth: 1, borderColor: colors.border, borderRadius: radius.lg, padding: 18, marginBottom: 20 },
  progressHeader:   { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
  progressTitle:    { fontSize: 14, fontWeight: '600', color: colors.t1 },
  progressSub:      { fontSize: 13, fontWeight: '600', color: colors.sage },
  progressTrack:    { height: 6, backgroundColor: colors.s3, borderRadius: 3, overflow: 'hidden', marginBottom: 12 },
  progressFill:     { height: '100%', backgroundColor: colors.sage, borderRadius: 3 },
  progressCta:      { fontSize: 12, color: colors.t2 },
  footer:           { alignItems: 'center', paddingVertical: 24, gap: 10 },
  footerEmoji:      { fontSize: 20, color: colors.gold },
  footerText:       { fontSize: 13, color: colors.t2, textAlign: 'center', lineHeight: 20 },
  badgeOverlay:     { flex: 1, backgroundColor: 'rgba(0,0,0,0.75)', justifyContent: 'center', alignItems: 'center', padding: 32 },
  badgePopup:       { backgroundColor: colors.s2, borderRadius: radius.xl, padding: 32, alignItems: 'center', borderWidth: 1, borderColor: 'rgba(242,201,76,0.3)', width: '100%' },
  badgePopupNew:    { fontSize: 10, color: colors.gold, letterSpacing: 1.5, fontWeight: '700', marginBottom: 20 },
  badgePopupIcon:   { fontSize: 64, marginBottom: 16 },
  badgePopupTitle:  { fontSize: 22, fontWeight: '700', color: colors.t1, marginBottom: 8, textAlign: 'center' },
  badgePopupDesc:   { fontSize: 14, color: colors.t2, textAlign: 'center', lineHeight: 22, marginBottom: 24 },
  badgePopupBtn:    { backgroundColor: colors.gold, paddingHorizontal: 32, paddingVertical: 14, borderRadius: radius.full },
  badgePopupBtnText:{ fontSize: 15, fontWeight: '700', color: '#07070d' },
});
