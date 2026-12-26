import React, { useState, useEffect } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, KeyboardAvoidingView, Platform, ScrollView, Animated,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius } from '../theme';
import { getCoachReply } from '../utils/api';
import * as Haptics from 'expo-haptics';

const INTENTION_KEY = 'lumina_intentions_v1';
const QUESTIONS = [
  "What is your one intention for today?",
  "What would make today feel meaningful?",
  "What do you want to feel at the end of today?",
  "What is the most important thing you will do today?",
  "Who do you want to be today?",
];
const EVENING_QUESTIONS = [
  "Did you live your intention today?",
  "What went well today?",
  "What would you do differently?",
  "What are you proud of today?",
  "What did today teach you?",
];

export default function MorningIntentionScreen({ onClose }) {
  const [phase, setPhase]           = useState('loading'); // loading | morning | evening | done
  const [intention, setIntention]   = useState('');
  const [reflection, setReflection] = useState('');
  const [todayEntry, setTodayEntry] = useState(null);
  const [aiReply, setAiReply]       = useState('');
  const [loading, setLoading]       = useState(false);
  const [question] = useState(QUESTIONS[new Date().getDay() % QUESTIONS.length]);
  const [eQuestion] = useState(EVENING_QUESTIONS[new Date().getDay() % EVENING_QUESTIONS.length]);
  const fadeAnim = useState(new Animated.Value(0))[0];

  useEffect(() => {
    Animated.timing(fadeAnim, { toValue: 1, duration: 600, useNativeDriver: true }).start();
    checkTodayIntention();
  }, []);

  async function checkTodayIntention() {
    const today = new Date().toISOString().split('T')[0];
    const raw   = await AsyncStorage.getItem(INTENTION_KEY);
    const all   = raw ? JSON.parse(raw) : [];
    const entry = all.find(e => e.date === today);
    if (entry) {
      setTodayEntry(entry);
      const h = new Date().getHours();
      setPhase(h >= 17 && !entry.reflection ? 'evening' : 'done');
    } else {
      setPhase('morning');
    }
  }

  async function saveMorningIntention() {
    if (!intention.trim()) return;
    setLoading(true);
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    const today = new Date().toISOString().split('T')[0];
    const entry = {
      date:      today,
      intention: intention.trim(),
      time:      new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
      reflection: null,
      aiReply:   null,
    };

    const raw = await AsyncStorage.getItem(INTENTION_KEY);
    const all = raw ? JSON.parse(raw) : [];
    all.unshift(entry);
    await AsyncStorage.setItem(INTENTION_KEY, JSON.stringify(all));

    // Get AI response
    const reply = await getCoachReply([
      { role: 'user', content: `My intention for today is: "${intention.trim()}". Give me a warm, short 2-sentence encouragement to start my day with this intention. Be specific to what I said.` }
    ]);
    setAiReply(reply || `That intention is powerful. Hold it close today — every decision you make can align with it. You've got this! 🌟`);
    setTodayEntry({ ...entry, aiReply: reply });
    setLoading(false);
    setPhase('done');
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  }

  async function saveEveningReflection() {
    if (!reflection.trim()) return;
    setLoading(true);
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    const raw = await AsyncStorage.getItem(INTENTION_KEY);
    const all = raw ? JSON.parse(raw) : [];
    const idx = all.findIndex(e => e.date === todayEntry.date);
    if (idx !== -1) {
      all[idx].reflection = reflection.trim();
      await AsyncStorage.setItem(INTENTION_KEY, JSON.stringify(all));
      setTodayEntry(all[idx]);
    }

    const reply = await getCoachReply([
      { role: 'user', content: `This morning my intention was: "${todayEntry.intention}". Tonight reflecting: "${reflection.trim()}". Give me a warm 2-sentence reflection on how I did and what to carry into tomorrow.` }
    ]);
    setAiReply(reply || `Every day you reflect is a day you grow. Tomorrow you get to try again with everything you learned today. 🌙`);
    setLoading(false);
    setPhase('done');
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  }

  const h = new Date().getHours();
  const isMorning = h >= 5 && h < 12;

  return (
    <SafeAreaView style={s.safe} edges={['top', 'bottom']}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <ScrollView contentContainerStyle={s.scroll} keyboardShouldPersistTaps="handled">
          <Animated.View style={{ opacity: fadeAnim }}>

            {/* Header */}
            <View style={s.header}>
              <View>
                <Text style={s.headerLabel}>{isMorning ? '🌅 Morning' : '🌙 Evening'}</Text>
                <Text style={s.headerTitle}>{isMorning ? 'Set Your Intention' : 'Evening Reflection'}</Text>
              </View>
              <TouchableOpacity onPress={onClose} style={s.closeBtn}>
                <Ionicons name="close" size={22} color={colors.t2} />
              </TouchableOpacity>
            </View>

            {/* MORNING PHASE */}
            {phase === 'morning' && (
              <View>
                <LinearGradient colors={['rgba(242,201,76,0.08)', 'rgba(92,184,122,0.04)']} style={s.promptCard}>
                  <Text style={s.promptEmoji}>✦</Text>
                  <Text style={s.promptText}>{question}</Text>
                  <Text style={s.promptSub}>One clear intention shapes your whole day.</Text>
                </LinearGradient>

                <Text style={s.fieldLabel}>MY INTENTION TODAY IS...</Text>
                <TextInput
                  style={s.input}
                  value={intention}
                  onChangeText={setIntention}
                  placeholder="e.g. Be fully present with my family..."
                  placeholderTextColor={colors.t3}
                  multiline
                  maxLength={200}
                  autoFocus
                />

                <Text style={s.charCount}>{intention.length}/200</Text>

                <Text style={s.fieldLabel}>QUICK INTENTIONS</Text>
                <View style={s.quickWrap}>
                  {[
                    'Be present and focused',
                    'Show kindness to everyone I meet',
                    'Make progress on my most important goal',
                    'Take care of my body and mind',
                    'Be grateful for what I have',
                    'Step outside my comfort zone',
                  ].map(q => (
                    <TouchableOpacity key={q} style={s.quickChip} onPress={() => setIntention(q)}>
                      <Text style={s.quickChipText}>{q}</Text>
                    </TouchableOpacity>
                  ))}
                </View>

                <TouchableOpacity
                  style={[s.btn, !intention.trim() && { opacity: 0.5 }]}
                  onPress={saveMorningIntention}
                  disabled={loading || !intention.trim()}
                >
                  <Text style={s.btnText}>{loading ? 'Setting your intention... ✨' : '✦ Set My Intention'}</Text>
                </TouchableOpacity>
              </View>
            )}

            {/* EVENING PHASE */}
            {phase === 'evening' && todayEntry && (
              <View>
                <View style={s.intentionRecap}>
                  <Text style={s.recapLabel}>THIS MORNING YOU SAID</Text>
                  <Text style={s.recapText}>"{todayEntry.intention}"</Text>
                </View>

                <LinearGradient colors={['rgba(155,143,245,0.08)', 'transparent']} style={s.promptCard}>
                  <Text style={s.promptEmoji}>🌙</Text>
                  <Text style={s.promptText}>{eQuestion}</Text>
                  <Text style={s.promptSub}>Be honest with yourself. Growth lives in honesty.</Text>
                </LinearGradient>

                <Text style={s.fieldLabel}>MY REFLECTION...</Text>
                <TextInput
                  style={s.input}
                  value={reflection}
                  onChangeText={setReflection}
                  placeholder="Write freely about how your day aligned with your intention..."
                  placeholderTextColor={colors.t3}
                  multiline
                  maxLength={300}
                  autoFocus
                />

                <TouchableOpacity
                  style={[s.btn, { backgroundColor: '#9b8ff5' }, !reflection.trim() && { opacity: 0.5 }]}
                  onPress={saveEveningReflection}
                  disabled={loading || !reflection.trim()}
                >
                  <Text style={s.btnText}>{loading ? 'Reflecting with you... ✨' : '🌙 Save My Reflection'}</Text>
                </TouchableOpacity>
              </View>
            )}

            {/* DONE PHASE */}
            {phase === 'done' && todayEntry && (
              <View>
                {aiReply ? (
                  <LinearGradient colors={['rgba(92,184,122,0.1)', 'rgba(79,174,232,0.05)']} style={s.replyCard}>
                    <View style={s.replyHead}>
                      <View style={s.replyAva}><Text style={s.replyAvaText}>L</Text></View>
                      <Text style={s.replyName}>Lumina</Text>
                    </View>
                    <Text style={s.replyText}>{aiReply}</Text>
                  </LinearGradient>
                ) : null}

                <View style={s.doneCard}>
                  <Text style={s.doneLabel}>TODAY'S INTENTION</Text>
                  <Text style={s.doneIntention}>"{todayEntry.intention}"</Text>
                  {todayEntry.reflection && (
                    <>
                      <View style={s.divider} />
                      <Text style={s.doneLabel}>YOUR REFLECTION</Text>
                      <Text style={s.doneReflection}>{todayEntry.reflection}</Text>
                    </>
                  )}
                </View>

                {!todayEntry.reflection && new Date().getHours() >= 17 && (
                  <TouchableOpacity style={[s.btn, { backgroundColor: '#9b8ff5' }]} onPress={() => setPhase('evening')}>
                    <Text style={s.btnText}>🌙 Add Evening Reflection</Text>
                  </TouchableOpacity>
                )}

                <TouchableOpacity style={s.closeFullBtn} onPress={onClose}>
                  <Text style={s.closeFullBtnText}>Back to Lumina →</Text>
                </TouchableOpacity>
              </View>
            )}

          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe:            { flex: 1, backgroundColor: colors.void },
  scroll:          { flexGrow: 1, paddingHorizontal: 20, paddingBottom: 40 },
  header:          { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', paddingTop: 20, marginBottom: 24 },
  headerLabel:     { fontSize: 12, color: colors.t2, marginBottom: 4, letterSpacing: 0.5 },
  headerTitle:     { fontSize: 26, fontWeight: '700', color: colors.t1 },
  closeBtn:        { padding: 8, backgroundColor: colors.s2, borderRadius: radius.md },
  promptCard:      { borderRadius: radius.lg, borderWidth: 1, borderColor: 'rgba(242,201,76,0.18)', padding: 20, marginBottom: 22 },
  promptEmoji:     { fontSize: 28, marginBottom: 10, color: colors.gold },
  promptText:      { fontSize: 18, fontWeight: '600', color: colors.t1, lineHeight: 28, marginBottom: 6 },
  promptSub:       { fontSize: 12, color: colors.t2, lineHeight: 18 },
  fieldLabel:      { fontSize: 10, color: colors.t2, letterSpacing: 1.2, textTransform: 'uppercase', fontWeight: '600', marginBottom: 10 },
  input:           { backgroundColor: colors.s2, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, padding: 16, color: colors.t1, fontSize: 15, lineHeight: 26, minHeight: 120, textAlignVertical: 'top', marginBottom: 6 },
  charCount:       { fontSize: 11, color: colors.t3, textAlign: 'right', marginBottom: 18 },
  quickWrap:       { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 22 },
  quickChip:       { paddingHorizontal: 14, paddingVertical: 8, backgroundColor: colors.s2, borderWidth: 1, borderColor: colors.border, borderRadius: radius.full },
  quickChipText:   { fontSize: 12, color: colors.t2 },
  btn:             { backgroundColor: colors.gold, padding: 16, borderRadius: radius.md, alignItems: 'center', marginBottom: 14 },
  btnText:         { fontSize: 15, fontWeight: '700', color: '#07070d' },
  intentionRecap:  { backgroundColor: colors.s2, borderWidth: 1, borderColor: 'rgba(242,201,76,0.2)', borderRadius: radius.lg, padding: 18, marginBottom: 18 },
  recapLabel:      { fontSize: 10, color: colors.gold, letterSpacing: 1, fontWeight: '600', marginBottom: 6, textTransform: 'uppercase' },
  recapText:       { fontSize: 15, color: colors.t1, fontStyle: 'italic', lineHeight: 24 },
  replyCard:       { borderRadius: radius.lg, borderWidth: 1, borderColor: 'rgba(92,184,122,0.2)', padding: 18, marginBottom: 16 },
  replyHead:       { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 12 },
  replyAva:        { width: 32, height: 32, borderRadius: 16, backgroundColor: colors.sage, alignItems: 'center', justifyContent: 'center' },
  replyAvaText:    { fontSize: 13, fontWeight: '700', color: '#fff' },
  replyName:       { fontSize: 13, fontWeight: '700', color: colors.sage },
  replyText:       { fontSize: 14, color: colors.t1, lineHeight: 23 },
  doneCard:        { backgroundColor: colors.s2, borderWidth: 1, borderColor: colors.border, borderRadius: radius.lg, padding: 18, marginBottom: 16 },
  doneLabel:       { fontSize: 10, color: colors.gold, letterSpacing: 1, fontWeight: '600', marginBottom: 6, textTransform: 'uppercase' },
  doneIntention:   { fontSize: 15, color: colors.t1, fontStyle: 'italic', lineHeight: 24 },
  divider:         { height: 1, backgroundColor: colors.border, marginVertical: 14 },
  doneReflection:  { fontSize: 14, color: colors.t2, lineHeight: 22 },
  closeFullBtn:    { padding: 14, alignItems: 'center' },
  closeFullBtnText:{ fontSize: 14, color: colors.t2, fontWeight: '600' },
});
