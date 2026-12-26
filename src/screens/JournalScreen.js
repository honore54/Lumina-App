import React, { useState, useCallback, useRef } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, TextInput,
  StyleSheet, Animated, KeyboardAvoidingView, Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';

import { colors, radius } from '../theme';
import { JOURNAL_PROMPTS, JOURNAL_STARTERS, MOODS } from '../data/habits';
import { loadJournals, saveJournals } from '../utils/storage';
import { getJournalReflection } from '../utils/api';

const TAGS = ['Reflection 🌙', 'Gratitude 🙏', 'Goals 🎯', 'Challenge 🌊', 'Win 🏆', 'Love ❤️', 'Learning 💡', 'Venting 💭'];

export default function JournalScreen() {
  const [journals, setJournals]   = useState([]);
  const [text, setText]           = useState('');
  const [selectedMood, setMood]   = useState(null);
  const [selectedTag, setTag]     = useState('Reflection 🌙');
  const [aiReply, setAiReply]     = useState(null);
  const [loading, setLoading]     = useState(false);
  const [view, setView]           = useState('write');
  const [prompt] = useState(JOURNAL_PROMPTS[new Date().getDay() % JOURNAL_PROMPTS.length]);
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useFocusEffect(useCallback(() => {
    (async () => {
      const j = await loadJournals();
      setJournals(j);
    })();
  }, []));

  function useStarter(starter) {
    setText(prev => prev ? prev + '\n' + starter.text : starter.text);
  }

  async function handleSubmit() {
    if (text.trim().length < 10) return;
    setLoading(true);
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const moodObj = MOODS.find(m => m.key === selectedMood);
    const reply = await getJournalReflection(text.trim(), moodObj?.label || 'unspecified', selectedTag);
    const entry = {
      id:        Date.now().toString(),
      text:      text.trim(),
      mood:      selectedMood,
      tag:       selectedTag,
      reply:     reply || "That was real. I see you. What you just wrote matters more than you think — what's one thing you want to carry forward from today? 💛",
      date:      new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' }),
      time:      new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
      timestamp: Date.now(),
    };
    setAiReply(entry.reply);
    Animated.timing(fadeAnim, { toValue: 1, duration: 500, useNativeDriver: true }).start();
    const updated = [entry, ...journals];
    setJournals(updated);
    await saveJournals(updated);
    setLoading(false);
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  }

  function resetWrite() {
    setText('');
    setAiReply(null);
    setMood(null);
    fadeAnim.setValue(0);
  }

  async function handleDelete(id) {
    const updated = journals.filter(j => j.id !== id);
    setJournals(updated);
    await saveJournals(updated);
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
  }

  const moodObj = MOODS.find(m => m.key === selectedMood);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.tabs}>
        <TouchableOpacity
          style={[styles.tab, view === 'write' && styles.tabActive]}
          onPress={() => setView('write')}
        >
          <Text style={[styles.tabText, view === 'write' && styles.tabTextActive]}>Write ✏️</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, view === 'history' && styles.tabActive]}
          onPress={() => setView('history')}
        >
          <Text style={[styles.tabText, view === 'history' && styles.tabTextActive]}>
            My Entries ({journals.length})
          </Text>
        </TouchableOpacity>
      </View>

      {view === 'write' ? (
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          keyboardVerticalOffset={100}
        >
          <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
            <LinearGradient colors={['rgba(242,201,76,0.09)', 'rgba(92,184,122,0.04)']} style={styles.promptCard}>
              <Text style={styles.promptEmoji}>💬</Text>
              <Text style={styles.promptText}>{prompt}</Text>
              <Text style={styles.promptSub}>Your words are safe here. No judgment, just you.</Text>
            </LinearGradient>

            <Text style={styles.label}>NEED A STARTING POINT?</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.starterScroll}>
              {JOURNAL_STARTERS.map((s, i) => (
                <TouchableOpacity key={i} style={styles.starterChip} onPress={() => useStarter(s)}>
                  <Text style={styles.starterEmoji}>{s.emoji}</Text>
                  <Text style={styles.starterLabel}>{s.label}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            {!aiReply ? (
              <>
                <TextInput
                  style={styles.journalInput}
                  value={text}
                  onChangeText={setText}
                  multiline
                  placeholder="Just start writing... or pick a starter above 👆"
                  placeholderTextColor={colors.t3}
                  textAlignVertical="top"
                />

                <Text style={styles.label}>HOW ARE YOU FEELING?</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.moodScroll}>
                  {MOODS.map(m => (
                    <TouchableOpacity
                      key={m.key}
                      style={[styles.moodBtn, selectedMood === m.key && { borderColor: m.color, backgroundColor: m.color + '20' }]}
                      onPress={() => setMood(m.key)}
                    >
                      <Text style={styles.moodEmoji}>{m.emoji}</Text>
                      <Text style={styles.moodLabel}>{m.label}</Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>

                <Text style={styles.label}>TAG THIS ENTRY</Text>
                <View style={styles.tagWrap}>
                  {TAGS.map(t => (
                    <TouchableOpacity
                      key={t}
                      style={[styles.tagBtn, selectedTag === t && styles.tagBtnActive]}
                      onPress={() => setTag(t)}
                    >
                      <Text style={[styles.tagText, selectedTag === t && styles.tagTextActive]}>{t}</Text>
                    </TouchableOpacity>
                  ))}
                </View>

                <TouchableOpacity
                  style={[styles.submitBtn, text.trim().length < 10 && { opacity: 0.5 }]}
                  onPress={handleSubmit}
                  disabled={loading || text.trim().length < 10}
                  activeOpacity={0.8}
                >
                  <Text style={styles.submitText}>
                    {loading ? 'Lumina is reading... ✨' : '✦ Get My Reflection'}
                  </Text>
                </TouchableOpacity>
              </>
            ) : (
              <Animated.View style={{ opacity: fadeAnim }}>
                <View style={styles.entryPreview}>
                  <View style={styles.entryMeta}>
                    <Text style={styles.entryDate}>{new Date().toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}</Text>
                    {moodObj && <Text style={styles.entryMoodChip}>{moodObj.emoji} {moodObj.label}</Text>}
                    <Text style={styles.entryTagChip}>{selectedTag}</Text>
                  </View>
                  <Text style={styles.entryText}>{text}</Text>
                </View>

                <LinearGradient colors={['rgba(92,184,122,0.1)', 'rgba(79,174,232,0.05)']} style={styles.replyCard}>
                  <View style={styles.replyHead}>
                    <View style={styles.replyAva}>
                      <Text style={styles.replyAvaText}>L</Text>
                    </View>
                    <View>
                      <Text style={styles.replyName}>Lumina</Text>
                      <Text style={styles.replyTag}>Your AI coach replies</Text>
                    </View>
                  </View>
                  <Text style={styles.replyText}>{aiReply}</Text>
                </LinearGradient>

                <TouchableOpacity style={styles.writeAgainBtn} onPress={resetWrite}>
                  <Ionicons name="create-outline" size={18} color={colors.gold} />
                  <Text style={styles.writeAgainText}>Write another entry</Text>
                </TouchableOpacity>
              </Animated.View>
            )}
            <View style={{ height: 40 }} />
          </ScrollView>
        </KeyboardAvoidingView>
      ) : (
        <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
          {journals.length === 0 ? (
            <View style={styles.empty}>
              <Text style={styles.emptyEmoji}>📖</Text>
              <Text style={styles.emptyTitle}>Your story starts here</Text>
              <Text style={styles.emptySub}>Every great journal starts with a single honest entry. What's on your mind today?</Text>
              <TouchableOpacity style={styles.startJournalBtn} onPress={() => setView('write')}>
                <Text style={styles.startJournalText}>Write First Entry →</Text>
              </TouchableOpacity>
            </View>
          ) : (
            journals.map(entry => (
              <JournalCard key={entry.id} entry={entry} onDelete={handleDelete} />
            ))
          )}
          <View style={{ height: 30 }} />
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

function JournalCard({ entry, onDelete }) {
  const [expanded, setExpanded]       = useState(false);
  const [confirmDelete, setConfirm]   = useState(false);
  const moodObj = MOODS.find(m => m.key === entry.mood);

  return (
    <View style={styles.jCard}>
      <TouchableOpacity onPress={() => setExpanded(e => !e)} activeOpacity={0.85}>
        <View style={styles.jCardMeta}>
          <View style={{ flex: 1 }}>
            <Text style={styles.jCardDate}>{entry.date} · {entry.time}</Text>
            <View style={styles.jCardPills}>
              {moodObj && <Text style={styles.pill}>{moodObj.emoji} {moodObj.label}</Text>}
              <Text style={styles.pill}>{entry.tag}</Text>
            </View>
          </View>
          <Ionicons name={expanded ? 'chevron-up' : 'chevron-down'} size={16} color={colors.t3} />
        </View>
        <Text style={styles.jCardPreview} numberOfLines={expanded ? undefined : 2}>
          {entry.text}
        </Text>
      </TouchableOpacity>

      {expanded && entry.reply && (
        <View style={styles.jCardReply}>
          <Text style={styles.jCardReplyLabel}>✦ Lumina replied</Text>
          <Text style={styles.jCardReplyText}>{entry.reply}</Text>
        </View>
      )}

      {expanded && (
        <View style={styles.jCardActions}>
          {!confirmDelete ? (
            <TouchableOpacity style={styles.deleteBtn} onPress={() => setConfirm(true)}>
              <Ionicons name="trash-outline" size={14} color={colors.rose} />
              <Text style={styles.deleteBtnText}>Delete this entry</Text>
            </TouchableOpacity>
          ) : (
            <View style={styles.confirmRow}>
              <Text style={styles.confirmText}>Delete forever?</Text>
              <TouchableOpacity style={styles.confirmYes} onPress={() => onDelete(entry.id)}>
                <Text style={styles.confirmYesText}>Yes, delete</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.confirmNo} onPress={() => setConfirm(false)}>
                <Text style={styles.confirmNoText}>Keep it</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  safe:             { flex: 1, backgroundColor: colors.void },
  tabs:             { flexDirection: 'row', paddingHorizontal: 18, paddingTop: 16, paddingBottom: 12, gap: 10 },
  tab:              { flex: 1, paddingVertical: 10, backgroundColor: colors.s2, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, alignItems: 'center' },
  tabActive:        { backgroundColor: 'rgba(242,201,76,0.12)', borderColor: 'rgba(242,201,76,0.3)' },
  tabText:          { fontSize: 13, fontWeight: '500', color: colors.t2 },
  tabTextActive:    { color: colors.gold, fontWeight: '700' },
  scroll:           { flex: 1, paddingHorizontal: 18 },
  promptCard:       { borderRadius: radius.lg, borderWidth: 1, borderColor: 'rgba(242,201,76,0.18)', padding: 20, marginBottom: 20, marginTop: 4 },
  promptEmoji:      { fontSize: 28, marginBottom: 8 },
  promptText:       { fontSize: 17, fontWeight: '600', color: colors.t1, lineHeight: 26, marginBottom: 6 },
  promptSub:        { fontSize: 12, color: colors.t2, lineHeight: 18 },
  label:            { fontSize: 10, color: colors.t2, letterSpacing: 1.2, textTransform: 'uppercase', fontWeight: '600', marginBottom: 10, marginTop: 4 },
  starterScroll:    { marginBottom: 16, marginHorizontal: -18 },
  starterChip:      { marginLeft: 18, paddingHorizontal: 14, paddingVertical: 10, backgroundColor: colors.s2, borderWidth: 1, borderColor: colors.border, borderRadius: radius.full, flexDirection: 'row', alignItems: 'center', gap: 6 },
  starterEmoji:     { fontSize: 16 },
  starterLabel:     { fontSize: 12, fontWeight: '500', color: colors.t2 },
  journalInput:     { backgroundColor: colors.s2, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, padding: 16, color: colors.t1, fontSize: 15, lineHeight: 26, minHeight: 160, marginBottom: 20, textAlignVertical: 'top' },
  moodScroll:       { marginBottom: 20, marginHorizontal: -18 },
  moodBtn:          { marginLeft: 18, paddingHorizontal: 12, paddingVertical: 10, backgroundColor: colors.s2, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, alignItems: 'center', minWidth: 68 },
  moodEmoji:        { fontSize: 20, marginBottom: 3 },
  moodLabel:        { fontSize: 9, color: colors.t2, fontWeight: '500' },
  tagWrap:          { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 20 },
  tagBtn:           { paddingHorizontal: 13, paddingVertical: 7, backgroundColor: colors.s2, borderWidth: 1, borderColor: colors.border, borderRadius: radius.full },
  tagBtnActive:     { backgroundColor: 'rgba(242,201,76,0.14)', borderColor: 'rgba(242,201,76,0.4)' },
  tagText:          { fontSize: 12, fontWeight: '500', color: colors.t2 },
  tagTextActive:    { color: colors.gold2 },
  submitBtn:        { backgroundColor: colors.gold, padding: 16, borderRadius: radius.md, alignItems: 'center', marginBottom: 10 },
  submitText:       { fontSize: 15, fontWeight: '700', color: '#07070d', letterSpacing: 0.3 },
  entryPreview:     { backgroundColor: colors.s2, borderWidth: 1, borderColor: colors.border, borderRadius: radius.lg, padding: 18, marginBottom: 14 },
  entryMeta:        { flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 10 },
  entryDate:        { fontSize: 11, color: colors.t2 },
  entryMoodChip:    { fontSize: 11, backgroundColor: colors.s3, paddingHorizontal: 8, paddingVertical: 3, borderRadius: radius.full, color: colors.t1 },
  entryTagChip:     { fontSize: 11, backgroundColor: 'rgba(242,201,76,0.1)', paddingHorizontal: 8, paddingVertical: 3, borderRadius: radius.full, color: colors.gold2 },
  entryText:        { fontSize: 14, color: colors.t1, lineHeight: 24 },
  replyCard:        { borderRadius: radius.lg, borderWidth: 1, borderColor: 'rgba(92,184,122,0.22)', padding: 18, marginBottom: 16 },
  replyHead:        { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 12 },
  replyAva:         { width: 36, height: 36, borderRadius: 18, backgroundColor: colors.sage, alignItems: 'center', justifyContent: 'center' },
  replyAvaText:     { fontSize: 15, fontWeight: '700', color: '#fff' },
  replyName:        { fontSize: 14, fontWeight: '700', color: colors.sage },
  replyTag:         { fontSize: 11, color: colors.t2 },
  replyText:        { fontSize: 15, color: colors.t1, lineHeight: 26 },
  writeAgainBtn:    { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, padding: 14, borderWidth: 1, borderColor: 'rgba(242,201,76,0.25)', borderRadius: radius.md, backgroundColor: 'rgba(242,201,76,0.05)' },
  writeAgainText:   { fontSize: 14, fontWeight: '600', color: colors.gold },
  empty:            { alignItems: 'center', padding: 40 },
  emptyEmoji:       { fontSize: 48, marginBottom: 16 },
  emptyTitle:       { fontSize: 20, fontWeight: '700', color: colors.t1, marginBottom: 8 },
  emptySub:         { fontSize: 13, color: colors.t2, textAlign: 'center', lineHeight: 22, marginBottom: 24 },
  startJournalBtn:  { backgroundColor: colors.gold, paddingHorizontal: 28, paddingVertical: 14, borderRadius: radius.full },
  startJournalText: { fontSize: 15, fontWeight: '700', color: '#07070d' },
  jCard:            { backgroundColor: colors.s2, borderWidth: 1, borderColor: colors.border, borderRadius: radius.lg, padding: 16, marginBottom: 12 },
  jCardMeta:        { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 8 },
  jCardDate:        { fontSize: 11, color: colors.t2, marginBottom: 5 },
  jCardPills:       { flexDirection: 'row', gap: 6, flexWrap: 'wrap' },
  pill:             { fontSize: 10, backgroundColor: colors.s3, paddingHorizontal: 8, paddingVertical: 3, borderRadius: radius.full, color: colors.t2 },
  jCardPreview:     { fontSize: 14, color: colors.t1, lineHeight: 22 },
  jCardReply:       { marginTop: 14, paddingTop: 14, borderTopWidth: 1, borderTopColor: colors.border },
  jCardReplyLabel:  { fontSize: 11, color: colors.sage, fontWeight: '600', marginBottom: 6 },
  jCardReplyText:   { fontSize: 13, color: colors.t1, lineHeight: 21, fontStyle: 'italic' },
  jCardActions:     { marginTop: 12, paddingTop: 12, borderTopWidth: 1, borderTopColor: colors.border },
  deleteBtn:        { flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start', paddingHorizontal: 14, paddingVertical: 8, borderRadius: radius.full, borderWidth: 1, borderColor: 'rgba(232,112,138,0.3)', backgroundColor: 'rgba(232,112,138,0.08)' },
  deleteBtnText:    { fontSize: 12, color: colors.rose, fontWeight: '600' },
  confirmRow:       { flexDirection: 'row', alignItems: 'center', gap: 8 },
  confirmText:      { fontSize: 12, color: colors.t2, flex: 1 },
  confirmYes:       { paddingHorizontal: 14, paddingVertical: 7, backgroundColor: 'rgba(232,112,138,0.15)', borderWidth: 1, borderColor: 'rgba(232,112,138,0.3)', borderRadius: radius.full },
  confirmYesText:   { fontSize: 12, color: colors.rose, fontWeight: '700' },
  confirmNo:        { paddingHorizontal: 14, paddingVertical: 7, backgroundColor: colors.s3, borderRadius: radius.full },
  confirmNoText:    { fontSize: 12, color: colors.t2, fontWeight: '600' },
});
