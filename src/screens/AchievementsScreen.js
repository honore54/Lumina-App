import React, { useState, useCallback } from 'react';
import {
  View, Text, ScrollView, StyleSheet, Dimensions, TouchableOpacity,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useFocusEffect } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, radius } from '../theme';
import { ACHIEVEMENTS } from '../data/achievements';
import { loadAchievements } from '../utils/storage';

const { width } = Dimensions.get('window');
const CARD_SIZE = (width - 54) / 3;

export default function AchievementsScreen() {
  const [unlocked, setUnlocked] = useState([]);

  useFocusEffect(useCallback(() => {
    (async () => {
      const ids = await loadAchievements();
      setUnlocked(ids);
    })();
  }, []));

  const unlockedCount = ACHIEVEMENTS.filter(a => unlocked.includes(a.id)).length;

  return (
    <SafeAreaView style={s.safe} edges={['top']}>
      <ScrollView style={s.scroll} showsVerticalScrollIndicator={false}>

        {/* Header */}
        <View style={s.header}>
          <Text style={s.title}>Achievements</Text>
          <Text style={s.sub}>{unlockedCount} of {ACHIEVEMENTS.length} unlocked</Text>
        </View>

        {/* Progress bar */}
        <View style={s.progCard}>
          <View style={s.progRow}>
            <Text style={s.progLabel}>Your collection</Text>
            <Text style={s.progVal}>{Math.round((unlockedCount / ACHIEVEMENTS.length) * 100)}%</Text>
          </View>
          <View style={s.progTrack}>
            <View style={[s.progFill, { width: `${(unlockedCount / ACHIEVEMENTS.length) * 100}%` }]} />
          </View>
          {unlockedCount === 0 && (
            <Text style={s.progHint}>Start journaling, building habits and chatting with your coach to unlock badges!</Text>
          )}
        </View>

        {/* Unlocked */}
        {unlockedCount > 0 && (
          <>
            <Text style={s.sectionLabel}>UNLOCKED 🔓</Text>
            <View style={s.grid}>
              {ACHIEVEMENTS.filter(a => unlocked.includes(a.id)).map(badge => (
                <BadgeCard key={badge.id} badge={badge} unlocked={true} />
              ))}
            </View>
          </>
        )}

        {/* Locked */}
        <Text style={s.sectionLabel}>LOCKED 🔒</Text>
        <View style={s.grid}>
          {ACHIEVEMENTS.filter(a => !unlocked.includes(a.id)).map(badge => (
            <BadgeCard key={badge.id} badge={badge} unlocked={false} />
          ))}
        </View>

        <View style={{ height: 30 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

function BadgeCard({ badge, unlocked }) {
  return (
    <View style={[s.card, !unlocked && s.cardLocked]}>
      <LinearGradient
        colors={unlocked
          ? [badge.color + '30', badge.color + '10']
          : ['rgba(255,255,255,0.03)', 'transparent']}
        style={s.cardGradient}
      >
        <Text style={[s.cardIcon, !unlocked && s.iconLocked]}>
          {unlocked ? badge.icon : '🔒'}
        </Text>
        <Text style={[s.cardTitle, !unlocked && s.textLocked]} numberOfLines={2}>
          {unlocked ? badge.title : '???'}
        </Text>
        <Text style={[s.cardDesc, !unlocked && s.textLocked]} numberOfLines={3}>
          {unlocked ? badge.desc : 'Keep going to unlock'}
        </Text>
        {unlocked && (
          <View style={[s.unlockedDot, { backgroundColor: badge.color }]} />
        )}
      </LinearGradient>
    </View>
  );
}

const s = StyleSheet.create({
  safe:         { flex: 1, backgroundColor: colors.void },
  scroll:       { flex: 1, paddingHorizontal: 18 },
  header:       { paddingTop: 20, marginBottom: 20 },
  title:        { fontSize: 28, fontWeight: '700', color: colors.t1, marginBottom: 2 },
  sub:          { fontSize: 13, color: colors.t2 },
  progCard:     { backgroundColor: colors.s2, borderWidth: 1, borderColor: colors.border, borderRadius: radius.lg, padding: 18, marginBottom: 22 },
  progRow:      { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
  progLabel:    { fontSize: 13, color: colors.t2 },
  progVal:      { fontSize: 13, fontWeight: '700', color: colors.gold },
  progTrack:    { height: 6, backgroundColor: colors.s3, borderRadius: 3, overflow: 'hidden', marginBottom: 10 },
  progFill:     { height: '100%', backgroundColor: colors.gold, borderRadius: 3 },
  progHint:     { fontSize: 12, color: colors.t3, lineHeight: 18, marginTop: 4 },
  sectionLabel: { fontSize: 10, color: colors.t2, letterSpacing: 1.2, textTransform: 'uppercase', fontWeight: '600', marginBottom: 14 },
  grid:         { flexDirection: 'row', flexWrap: 'wrap', gap: 9, marginBottom: 24 },
  card:         { width: CARD_SIZE, borderRadius: radius.lg, borderWidth: 1, borderColor: 'rgba(242,201,76,0.2)', overflow: 'hidden' },
  cardLocked:   { borderColor: colors.border, opacity: 0.55 },
  cardGradient: { padding: 14, alignItems: 'center', minHeight: 130 },
  cardIcon:     { fontSize: 32, marginBottom: 8 },
  iconLocked:   { opacity: 0.4 },
  cardTitle:    { fontSize: 11, fontWeight: '700', color: colors.t1, textAlign: 'center', marginBottom: 4 },
  cardDesc:     { fontSize: 10, color: colors.t2, textAlign: 'center', lineHeight: 14 },
  textLocked:   { color: colors.t3 },
  unlockedDot:  { width: 6, height: 6, borderRadius: 3, marginTop: 8 },
});
