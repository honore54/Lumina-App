// src/screens/HabitsScreen.js — Full Habit Management System
import React, { useState, useCallback, useRef } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, TextInput,
  StyleSheet, Modal, FlatList, Alert, Dimensions, Animated,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';

import { colors, radius, spacing } from '../theme';
import { HABIT_CATEGORIES, PRESET_HABITS, CATEGORY_COLORS } from '../data/habits';
import { loadHabits, saveHabits, getTodayLog, logHabitCompletion, getHabitLog, last7Days } from '../utils/storage';
import { getHabitAdvice } from '../utils/api';

const { width } = Dimensions.get('window');

const ICONS = ['💪','💧','🧘','📚','🏃','🎯','💰','❤️','🎨','🌱','🔥','⚡','🌙','☀️','🍎','🏋️','🚴','🧠','✏️','🎵','📝','🙏','💬','🌍','🎶','🤝','🦁','💕','🌳','📷'];

export default function HabitsScreen() {
  const [habits, setHabits]           = useState([]);
  const [todayLog, setTodayLog]       = useState({});
  const [fullLog, setFullLog]         = useState({});
  const [activeCategory, setActiveCategory] = useState('all');
  const [showAdd, setShowAdd]         = useState(false);
  const [showPresets, setShowPresets] = useState(false);
  const [presetCategory, setPresetCategory] = useState(null);
  const [aiAdvice, setAiAdvice]       = useState('');
  const [loadingAdvice, setLoadingAdvice] = useState(false);
  const [countModal, setCountModal]   = useState(null); // { habit, current }

  // New habit form
  const [form, setForm] = useState({ name: '', icon: '💪', category: 'health', type: 'boolean', target: 1, unit: '' });

  useFocusEffect(useCallback(() => {
    loadAll();
  }, []));

  async function loadAll() {
    const [h, tl, fl] = await Promise.all([loadHabits(), getTodayLog(), getHabitLog()]);
    setHabits(h);
    setTodayLog(tl);
    setFullLog(fl);
  }

  // ─── Completion ──────────────────────────────────────────
  async function handleComplete(habit) {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    if (habit.type === 'boolean') {
      const newVal = !todayLog[habit.id];
      await logHabitCompletion(habit.id, newVal);
      setTodayLog(prev => ({ ...prev, [habit.id]: newVal }));
    } else {
      setCountModal({ habit, current: todayLog[habit.id] || 0 });
    }
  }

  async function handleCountSave(habit, value) {
    const numVal = Math.min(Number(value), habit.target);
    await logHabitCompletion(habit.id, numVal);
    setTodayLog(prev => ({ ...prev, [habit.id]: numVal }));
    setCountModal(null);
  }

  // ─── Add Habit ───────────────────────────────────────────
  async function addHabit(habitData) {
    const newHabit = {
      id:        Date.now().toString(),
      name:      habitData.name.trim(),
      icon:      habitData.icon,
      category:  habitData.category,
      type:      habitData.type,
      target:    Number(habitData.target) || 1,
      unit:      habitData.unit || '',
      createdAt: new Date().toISOString(),
    };
    const updated = [...habits, newHabit];
    await saveHabits(updated);
    setHabits(updated);
    setShowAdd(false);
    setForm({ name: '', icon: '💪', category: 'health', type: 'boolean', target: 1, unit: '' });
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  }

  async function addPresetHabit(preset) {
    await addHabit({ ...preset, category: presetCategory });
  }

  async function deleteHabit(id) {
    Alert.alert('Remove Habit', 'Are you sure you want to remove this habit?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Remove', style: 'destructive', onPress: async () => {
        const updated = habits.filter(h => h.id !== id);
        await saveHabits(updated);
        setHabits(updated);
      }},
    ]);
  }

  // ─── Stats ───────────────────────────────────────────────
  function getHabitStats(habit) {
    const days = last7Days();
    let completed = 0;
    days.forEach(day => {
      const val = fullLog[day]?.[habit.id];
      if (val && val >= (habit.type === 'boolean' ? 1 : habit.target)) completed++;
    });
    return {
      weekRate:    Math.round((completed / 7) * 100),
      streak:      calcStreak(habit.id),
      weekDots:    days.map(day => {
        const val = fullLog[day]?.[habit.id];
        if (!val) return 'empty';
        if (habit.type === 'boolean') return val ? 'done' : 'empty';
        return val >= habit.target ? 'done' : val > 0 ? 'partial' : 'empty';
      }),
    };
  }

  function calcStreak(habitId) {
    const days = last7Days().reverse();
    let s = 0;
    for (const day of days) {
      if (fullLog[day]?.[habitId]) s++;
      else break;
    }
    return s;
  }

  function getTodayProgress() {
    if (!habits.length) return { done: 0, total: 0, pct: 0 };
    const done = habits.filter(h => {
      const val = todayLog[h.id];
      if (!val) return false;
      return h.type === 'boolean' ? val : val >= h.target;
    }).length;
    return { done, total: habits.length, pct: Math.round((done / habits.length) * 100) };
  }

  async function fetchAIAdvice() {
    if (!habits.length) return;
    setLoadingAdvice(true);
    const habitData = habits.map(h => ({
      icon: h.icon,
      name: h.name,
      completionRate: getHabitStats(h).weekRate,
      streak: getHabitStats(h).streak,
    }));
    const advice = await getHabitAdvice(habitData);
    setAiAdvice(advice || 'Keep showing up every day. Small, consistent actions compound into massive results. You\'re building something real here. 🌱');
    setLoadingAdvice(false);
  }

  const filtered = (activeCategory === 'all' ? habits : habits.filter(h => h.category === activeCategory)).filter(h => h && h.id);
  const progress = getTodayProgress();

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>

        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.headerTitle}>Daily Habits</Text>
            <Text style={styles.headerSub}>Build the life you want, one day at a time</Text>
          </View>
          <TouchableOpacity style={styles.addBtn} onPress={() => setShowAdd(true)}>
            <Ionicons name="add" size={22} color={colors.gold} />
          </TouchableOpacity>
        </View>

        {/* Overall progress ring (text-based) */}
        <LinearGradient colors={['rgba(242,201,76,0.08)', 'rgba(92,184,122,0.05)']} style={styles.progressCard}>
          <View style={styles.progressTop}>
            <View>
              <Text style={styles.progressTitle}>Today's Progress</Text>
              <Text style={styles.progressFraction}>{progress.done} of {progress.total} habits done</Text>
            </View>
            <View style={styles.ringWrap}>
              <Text style={styles.ringPct}>{progress.pct}%</Text>
              <Text style={styles.ringLabel}>done</Text>
            </View>
          </View>
          <View style={styles.track}>
            <View style={[styles.fill, { width: `${progress.pct}%` }]} />
          </View>
          {progress.pct === 100 && (
            <Text style={styles.congrats}>🎉 All habits done today — you're absolutely incredible!</Text>
          )}
        </LinearGradient>

        {/* Category filter */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.catScroll}>
          <TouchableOpacity
            style={[styles.catChip, activeCategory === 'all' && styles.catChipActive]}
            onPress={() => setActiveCategory('all')}
          >
            <Text style={[styles.catLabel, activeCategory === 'all' && styles.catLabelActive]}>All ({habits.length})</Text>
          </TouchableOpacity>
          {HABIT_CATEGORIES.map(cat => {
            const count = habits.filter(h => h.category === cat.id).length;
            if (!count) return null;
            return (
              <TouchableOpacity
                key={cat.id}
                style={[styles.catChip, activeCategory === cat.id && { ...styles.catChipActive, borderColor: cat.color, backgroundColor: cat.color + '18' }]}
                onPress={() => setActiveCategory(cat.id)}
              >
                <Text style={styles.catChipIcon}>{cat.icon}</Text>
                <Text style={[styles.catLabel, activeCategory === cat.id && { color: cat.color }]}>
                  {cat.label.split(' ')[0]} ({count})
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Habits list */}
        {filtered.length === 0 ? (
          <View style={styles.empty}>
            <Text style={styles.emptyIcon}>✦</Text>
            <Text style={styles.emptyTitle}>No habits yet!</Text>
            <Text style={styles.emptySub}>Tap the + button to add your first habit,{'\n'}or browse our library of 100+ options below.</Text>
            <TouchableOpacity style={styles.browseBtn} onPress={() => { setPresetCategory('health'); setShowPresets(true); }}>
              <Text style={styles.browseBtnText}>Browse Habit Library</Text>
            </TouchableOpacity>
          </View>
        ) : (
          filtered.map(habit => (
            <HabitCard
              key={habit.id}
              habit={habit}
              stats={getHabitStats(habit)}
              completed={(() => {
                const val = todayLog[habit.id];
                if (!val) return false;
                return habit.type === 'boolean' ? val : val >= habit.target;
              })()}
              currentCount={todayLog[habit.id] || 0}
              onPress={() => handleComplete(habit)}
              onDelete={() => deleteHabit(habit.id)}
            />
          ))
        )}

        {/* Add from library */}
        <Text style={styles.sectionTitle}>Explore Habit Library</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.libScroll}>
          {HABIT_CATEGORIES.map(cat => (
            <TouchableOpacity
              key={cat.id}
              style={[styles.libCard, { borderColor: cat.color + '44' }]}
              onPress={() => { setPresetCategory(cat.id); setShowPresets(true); }}
            >
              <Text style={styles.libIcon}>{cat.icon}</Text>
              <Text style={styles.libLabel}>{cat.label}</Text>
              <Text style={styles.libCount}>{PRESET_HABITS[cat.id]?.length || 0} habits</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* AI Advice */}
        {habits.length > 0 && (
          <View style={styles.adviceWrap}>
            <View style={styles.adviceHeader}>
              <Text style={styles.sectionTitle}>Lumina's Advice</Text>
              <TouchableOpacity onPress={fetchAIAdvice} style={styles.refreshBtn} disabled={loadingAdvice}>
                <Ionicons name={loadingAdvice ? 'hourglass' : 'refresh'} size={16} color={colors.sage} />
              </TouchableOpacity>
            </View>
            {aiAdvice ? (
              <LinearGradient colors={['rgba(92,184,122,0.1)', 'rgba(79,174,232,0.05)']} style={styles.adviceCard}>
                <View style={styles.adviceAva}>
                  <Text style={styles.adviceAvaText}>L</Text>
                </View>
                <Text style={styles.adviceText}>{aiAdvice}</Text>
              </LinearGradient>
            ) : (
              <TouchableOpacity style={styles.adviceCta} onPress={fetchAIAdvice}>
                <Text style={styles.adviceCtaText}>✦ Get personalized AI advice on your habits →</Text>
              </TouchableOpacity>
            )}
          </View>
        )}

        <View style={{ height: 20 }} />
      </ScrollView>

      {/* ─── COUNT INPUT MODAL ─── */}
      <Modal visible={!!countModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.countModal}>
            <Text style={styles.countModalTitle}>
              {countModal?.habit.icon} {countModal?.habit.name}
            </Text>
            <Text style={styles.countModalSub}>
              Target: {countModal?.habit.target} {countModal?.habit.unit}
            </Text>
            <CountInput
              habit={countModal?.habit}
              current={countModal?.current || 0}
              onSave={(val) => countModal && handleCountSave(countModal.habit, val)}
              onClose={() => setCountModal(null)}
            />
          </View>
        </View>
      </Modal>

      {/* ─── ADD CUSTOM HABIT MODAL ─── */}
      <Modal visible={showAdd} animationType="slide" presentationStyle="pageSheet">
        <SafeAreaView style={styles.modalSheet}>
          <View style={styles.sheetHeader}>
            <TouchableOpacity onPress={() => setShowAdd(false)}>
              <Ionicons name="close" size={24} color={colors.t2} />
            </TouchableOpacity>
            <Text style={styles.sheetTitle}>Create Habit</Text>
            <TouchableOpacity
              onPress={() => form.name.trim() && addHabit(form)}
              style={[styles.sheetSave, !form.name.trim() && { opacity: 0.4 }]}
            >
              <Text style={styles.sheetSaveText}>Save</Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.sheetScroll}>
            {/* Name */}
            <Text style={styles.fieldLabel}>HABIT NAME</Text>
            <TextInput
              style={styles.textInput}
              value={form.name}
              onChangeText={t => setForm(f => ({ ...f, name: t }))}
              placeholder="e.g. Read for 20 minutes..."
              placeholderTextColor={colors.t3}
              maxLength={50}
            />

            {/* Icon picker */}
            <Text style={styles.fieldLabel}>CHOOSE AN ICON</Text>
            <View style={styles.iconGrid}>
              {ICONS.map(ic => (
                <TouchableOpacity
                  key={ic}
                  style={[styles.iconBtn, form.icon === ic && styles.iconBtnActive]}
                  onPress={() => setForm(f => ({ ...f, icon: ic }))}
                >
                  <Text style={styles.iconBtnText}>{ic}</Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Category */}
            <Text style={styles.fieldLabel}>CATEGORY</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 18 }}>
              {HABIT_CATEGORIES.map(cat => (
                <TouchableOpacity
                  key={cat.id}
                  style={[styles.catChip, form.category === cat.id && { ...styles.catChipActive, borderColor: cat.color, backgroundColor: cat.color + '20' }]}
                  onPress={() => setForm(f => ({ ...f, category: cat.id }))}
                >
                  <Text style={styles.catChipIcon}>{cat.icon}</Text>
                  <Text style={[styles.catLabel, form.category === cat.id && { color: cat.color }]}>{cat.label.split(' ')[0]}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            {/* Type */}
            <Text style={styles.fieldLabel}>TRACKING TYPE</Text>
            <View style={styles.typeRow}>
              {[
                { key: 'boolean', label: 'Yes / No', desc: 'Did it or didn\'t', icon: '✓' },
                { key: 'count',   label: 'Count',    desc: 'Track a number',   icon: '🔢' },
                { key: 'duration',label: 'Duration', desc: 'Track minutes',    icon: '⏱️' },
              ].map(t => (
                <TouchableOpacity
                  key={t.key}
                  style={[styles.typeCard, form.type === t.key && styles.typeCardActive]}
                  onPress={() => setForm(f => ({ ...f, type: t.key }))}
                >
                  <Text style={styles.typeIcon}>{t.icon}</Text>
                  <Text style={[styles.typeLabel, form.type === t.key && { color: colors.gold }]}>{t.label}</Text>
                  <Text style={styles.typeDesc}>{t.desc}</Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Target (if not boolean) */}
            {form.type !== 'boolean' && (
              <>
                <Text style={styles.fieldLabel}>DAILY TARGET</Text>
                <View style={styles.targetRow}>
                  <TextInput
                    style={[styles.textInput, { flex: 1 }]}
                    value={String(form.target)}
                    onChangeText={t => setForm(f => ({ ...f, target: t }))}
                    keyboardType="numeric"
                    placeholderTextColor={colors.t3}
                  />
                  <TextInput
                    style={[styles.textInput, { flex: 1 }]}
                    value={form.unit}
                    onChangeText={t => setForm(f => ({ ...f, unit: t }))}
                    placeholder={form.type === 'duration' ? 'min' : 'times'}
                    placeholderTextColor={colors.t3}
                  />
                </View>
              </>
            )}

            <View style={{ height: 40 }} />
          </ScrollView>
        </SafeAreaView>
      </Modal>

      {/* ─── PRESET LIBRARY MODAL ─── */}
      <Modal visible={showPresets} animationType="slide" presentationStyle="pageSheet">
        <SafeAreaView style={styles.modalSheet}>
          <View style={styles.sheetHeader}>
            <TouchableOpacity onPress={() => setShowPresets(false)}>
              <Ionicons name="close" size={24} color={colors.t2} />
            </TouchableOpacity>
            <Text style={styles.sheetTitle}>Habit Library</Text>
            <View style={{ width: 60 }} />
          </View>

          {/* Category tabs */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.catScroll}>
            {HABIT_CATEGORIES.map(cat => (
              <TouchableOpacity
                key={cat.id}
                style={[styles.catChip, presetCategory === cat.id && { ...styles.catChipActive, borderColor: cat.color, backgroundColor: cat.color + '20' }]}
                onPress={() => setPresetCategory(cat.id)}
              >
                <Text style={styles.catChipIcon}>{cat.icon}</Text>
                <Text style={[styles.catLabel, presetCategory === cat.id && { color: cat.color }]}>{cat.label.split(' ')[0]}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          <FlatList
            data={PRESET_HABITS[presetCategory] || []}
            keyExtractor={(_, i) => i.toString()}
            style={{ flex: 1 }}
            contentContainerStyle={{ padding: 18 }}
            renderItem={({ item }) => {
              const alreadyAdded = habits.some(h => h.name === item.name);
              return (
                <View style={styles.presetItem}>
                  <Text style={styles.presetIcon}>{item.icon}</Text>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.presetName}>{item.name}</Text>
                    <Text style={styles.presetMeta}>
                      {item.type === 'boolean' ? 'Daily check-in' : `${item.target} ${item.unit} daily`}
                    </Text>
                  </View>
                  <TouchableOpacity
                    style={[styles.addPresetBtn, alreadyAdded && { backgroundColor: colors.s3, borderColor: 'transparent' }]}
                    onPress={() => !alreadyAdded && addPresetHabit(item)}
                    disabled={alreadyAdded}
                  >
                    <Text style={[styles.addPresetText, alreadyAdded && { color: colors.t3 }]}>
                      {alreadyAdded ? '✓ Added' : '+ Add'}
                    </Text>
                  </TouchableOpacity>
                </View>
              );
            }}
          />
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

// ─── HABIT CARD COMPONENT ────────────────────────────────────
function HabitCard({ habit, stats, completed, currentCount, onPress, onDelete }) {
  if (!habit || !habit.id) return null; // Safety check

  const catColor = CATEGORY_COLORS[habit.category] || colors.gold;

  return (
    <View style={[styles.habitCard, completed && { borderColor: catColor + '44', backgroundColor: catColor + '08' }]}>
      <TouchableOpacity style={styles.habitMain} onPress={onPress} activeOpacity={0.75}>
        <View style={[styles.checkCircle, completed && { backgroundColor: catColor, borderColor: catColor }]}>
          {completed ? (
            <Ionicons name="checkmark" size={16} color="#fff" />
          ) : (
            <View style={[styles.checkInner, { borderColor: catColor + '66' }]} />
          )}
        </View>
        <Text style={styles.habitIcon}>{habit.icon}</Text>
        <View style={{ flex: 1 }}>
          <Text style={[styles.habitName, completed && { textDecorationLine: 'line-through', opacity: 0.55 }]}>
            {habit.name}
          </Text>
          <View style={styles.habitMeta}>
            {habit.type !== 'boolean' && (
              <Text style={styles.habitCount}>
                {currentCount}/{habit.target} {habit.unit}
              </Text>
            )}
            <Text style={styles.habitStreak}>🔥 {stats.streak}d streak</Text>
            <Text style={styles.habitRate}>{stats.weekRate}% this week</Text>
          </View>
          {/* Weekly dots */}
          <View style={styles.weekDots}>
            {stats.weekDots.map((dot, i) => (
              <View
                key={i}
                style={[
                  styles.dot,
                  dot === 'done'    && { backgroundColor: catColor },
                  dot === 'partial' && { backgroundColor: catColor + '66' },
                ]}
              />
            ))}
          </View>
        </View>
      </TouchableOpacity>
      <TouchableOpacity onPress={onDelete} style={styles.deleteBtn} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
        <Ionicons name="trash-outline" size={14} color={colors.t3} />
      </TouchableOpacity>
    </View>
  );
}

// ─── COUNT INPUT ─────────────────────────────────────────────
function CountInput({ habit, current, onSave, onClose }) {
  const [val, setVal] = useState(String(current));
  return (
    <View>
      <TextInput
        style={styles.countInput}
        value={val}
        onChangeText={setVal}
        keyboardType="numeric"
        autoFocus
      />
      <Text style={styles.countUnit}>{habit?.unit}</Text>
      <View style={styles.countBtns}>
        <TouchableOpacity style={styles.countCancel} onPress={onClose}>
          <Text style={{ color: colors.t2, fontWeight: '600' }}>Cancel</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.countSave} onPress={() => onSave(val)}>
          <Text style={{ color: '#07070d', fontWeight: '700' }}>Save</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  safe:           { flex: 1, backgroundColor: colors.void },
  scroll:         { flex: 1, paddingHorizontal: 18 },
  header:         { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingTop: 20, marginBottom: 20 },
  headerTitle:    { fontSize: 26, fontWeight: '700', color: colors.t1 },
  headerSub:      { fontSize: 12, color: colors.t2, marginTop: 2 },
  addBtn:         { width: 42, height: 42, backgroundColor: 'rgba(242,201,76,0.12)', borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  progressCard:   { borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border, padding: 18, marginBottom: 20 },
  progressTop:    { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  progressTitle:  { fontSize: 14, fontWeight: '600', color: colors.t1, marginBottom: 3 },
  progressFraction:{ fontSize: 12, color: colors.t2 },
  ringWrap:       { alignItems: 'center' },
  ringPct:        { fontSize: 28, fontWeight: '700', color: colors.gold },
  ringLabel:      { fontSize: 10, color: colors.t2, textTransform: 'uppercase', letterSpacing: 0.5 },
  track:          { height: 6, backgroundColor: colors.s3, borderRadius: 3, overflow: 'hidden' },
  fill:           { height: '100%', backgroundColor: colors.sage, borderRadius: 3 },
  congrats:       { fontSize: 12, color: colors.sage, marginTop: 10, textAlign: 'center' },
  catScroll:      { marginBottom: 16, marginHorizontal: -18 },
  catChip:        { flexDirection: 'row', alignItems: 'center', gap: 5, marginLeft: 18, paddingHorizontal: 14, paddingVertical: 8, backgroundColor: colors.s2, borderWidth: 1, borderColor: colors.border, borderRadius: radius.full },
  catChipActive:  { borderColor: colors.gold, backgroundColor: 'rgba(242,201,76,0.12)' },
  catChipIcon:    { fontSize: 14 },
  catLabel:       { fontSize: 12, fontWeight: '500', color: colors.t2 },
  catLabelActive: { color: colors.gold },
  habitCard:      { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.s2, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, padding: 14, marginBottom: 10 },
  habitMain:      { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12 },
  checkCircle:    { width: 28, height: 28, borderRadius: 14, borderWidth: 2, borderColor: colors.t3, alignItems: 'center', justifyContent: 'center' },
  checkInner:     { width: 10, height: 10, borderRadius: 5, borderWidth: 1.5 },
  habitIcon:      { fontSize: 20 },
  habitName:      { fontSize: 13, fontWeight: '600', color: colors.t1, marginBottom: 3 },
  habitMeta:      { flexDirection: 'row', gap: 8, marginBottom: 6 },
  habitCount:     { fontSize: 10, color: colors.sky },
  habitStreak:    { fontSize: 10, color: colors.t2 },
  habitRate:      { fontSize: 10, color: colors.sage },
  weekDots:       { flexDirection: 'row', gap: 4 },
  dot:            { width: 7, height: 7, borderRadius: 4, backgroundColor: colors.s4 },
  deleteBtn:      { padding: 6, marginLeft: 4 },
  empty:          { alignItems: 'center', padding: 36 },
  emptyIcon:      { fontSize: 32, color: colors.gold, marginBottom: 12 },
  emptyTitle:     { fontSize: 18, fontWeight: '700', color: colors.t1, marginBottom: 6 },
  emptySub:       { fontSize: 13, color: colors.t2, textAlign: 'center', lineHeight: 20, marginBottom: 20 },
  browseBtn:      { backgroundColor: colors.gold, paddingHorizontal: 24, paddingVertical: 12, borderRadius: radius.full },
  browseBtnText:  { fontSize: 14, fontWeight: '700', color: '#07070d' },
  sectionTitle:   { fontSize: 11, color: colors.t2, letterSpacing: 1.2, textTransform: 'uppercase', fontWeight: '600', marginBottom: 12 },
  libScroll:      { marginBottom: 22, marginHorizontal: -18 },
  libCard:        { width: 110, marginLeft: 18, backgroundColor: colors.s2, borderWidth: 1, borderRadius: radius.md, padding: 14, alignItems: 'center', gap: 6 },
  libIcon:        { fontSize: 26 },
  libLabel:       { fontSize: 11, fontWeight: '600', color: colors.t1, textAlign: 'center' },
  libCount:       { fontSize: 10, color: colors.t2 },
  adviceWrap:     { marginBottom: 16 },
  adviceHeader:   { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  refreshBtn:     { padding: 6, backgroundColor: 'rgba(92,184,122,0.1)', borderRadius: radius.sm },
  adviceCard:     { borderRadius: radius.lg, borderWidth: 1, borderColor: 'rgba(92,184,122,0.2)', padding: 18, flexDirection: 'row', gap: 12 },
  adviceAva:      { width: 34, height: 34, borderRadius: 17, backgroundColor: colors.sage, alignItems: 'center', justifyContent: 'center' },
  adviceAvaText:  { fontSize: 14, fontWeight: '700', color: '#fff' },
  adviceText:     { flex: 1, fontSize: 14, color: colors.t1, lineHeight: 22 },
  adviceCta:      { backgroundColor: colors.s2, borderWidth: 1, borderColor: 'rgba(92,184,122,0.2)', borderRadius: radius.md, padding: 16 },
  adviceCtaText:  { fontSize: 13, color: colors.sage, textAlign: 'center' },
  modalOverlay:   { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'center', padding: 24 },
  countModal:     { backgroundColor: colors.s2, borderRadius: radius.xl, padding: 24, alignItems: 'center' },
  countModalTitle:{ fontSize: 18, fontWeight: '700', color: colors.t1, marginBottom: 4, textAlign: 'center' },
  countModalSub:  { fontSize: 13, color: colors.t2, marginBottom: 20 },
  countInput:     { fontSize: 40, fontWeight: '700', color: colors.gold, textAlign: 'center', borderBottomWidth: 2, borderBottomColor: colors.gold, paddingBottom: 4, minWidth: 100 },
  countUnit:      { fontSize: 13, color: colors.t2, textAlign: 'center', marginTop: 6, marginBottom: 20 },
  countBtns:      { flexDirection: 'row', gap: 12 },
  countCancel:    { flex: 1, padding: 14, backgroundColor: colors.s3, borderRadius: radius.md, alignItems: 'center' },
  countSave:      { flex: 1, padding: 14, backgroundColor: colors.gold, borderRadius: radius.md, alignItems: 'center' },
  modalSheet:     { flex: 1, backgroundColor: colors.s1 },
  sheetHeader:    { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 18, borderBottomWidth: 1, borderBottomColor: colors.border },
  sheetTitle:     { fontSize: 16, fontWeight: '700', color: colors.t1 },
  sheetSave:      { backgroundColor: colors.gold, paddingHorizontal: 18, paddingVertical: 8, borderRadius: radius.full },
  sheetSaveText:  { fontSize: 14, fontWeight: '700', color: '#07070d' },
  sheetScroll:    { flex: 1, padding: 18 },
  fieldLabel:     { fontSize: 10, color: colors.t2, letterSpacing: 1.2, textTransform: 'uppercase', fontWeight: '600', marginBottom: 8, marginTop: 6 },
  textInput:      { backgroundColor: colors.s2, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, padding: 14, color: colors.t1, fontSize: 15, marginBottom: 18 },
  iconGrid:       { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 18 },
  iconBtn:        { width: 44, height: 44, borderRadius: radius.sm, backgroundColor: colors.s2, borderWidth: 1, borderColor: colors.border, alignItems: 'center', justifyContent: 'center' },
  iconBtnActive:  { borderColor: colors.gold, backgroundColor: 'rgba(242,201,76,0.15)' },
  iconBtnText:    { fontSize: 22 },
  typeRow:        { flexDirection: 'row', gap: 10, marginBottom: 18 },
  typeCard:       { flex: 1, backgroundColor: colors.s2, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, padding: 12, alignItems: 'center', gap: 4 },
  typeCardActive: { borderColor: colors.gold, backgroundColor: 'rgba(242,201,76,0.1)' },
  typeIcon:       { fontSize: 20 },
  typeLabel:      { fontSize: 12, fontWeight: '600', color: colors.t1 },
  typeDesc:       { fontSize: 10, color: colors.t2, textAlign: 'center' },
  targetRow:      { flexDirection: 'row', gap: 10 },
  presetItem:     { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: colors.s2, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, padding: 14, marginBottom: 10 },
  presetIcon:     { fontSize: 22 },
  presetName:     { fontSize: 13, fontWeight: '600', color: colors.t1, marginBottom: 2 },
  presetMeta:     { fontSize: 11, color: colors.t2 },
  addPresetBtn:   { backgroundColor: 'rgba(242,201,76,0.15)', borderWidth: 1, borderColor: 'rgba(242,201,76,0.3)', paddingHorizontal: 14, paddingVertical: 7, borderRadius: radius.full },
  addPresetText:  { fontSize: 12, fontWeight: '600', color: colors.gold },
  CATEGORY_COLORS: null,
});

// Expose for other screens
const CATEGORY_COLORS_MAP = {};
HABIT_CATEGORIES.forEach(c => CATEGORY_COLORS_MAP[c.id] = c.color);
