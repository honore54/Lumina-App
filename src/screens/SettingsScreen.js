import React, { useState, useEffect } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity,
  StyleSheet, Switch, TextInput, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius } from '../theme';
import { scheduleAllReminders, sendTestNotification, cancelAll } from '../utils/notifications';
import { loadSettings, saveSettings } from '../utils/storage';

export default function SettingsScreen() {
  const navigation = useNavigation();
  const [name, setName]               = useState('Friend');
  const [notifOn, setNotifOn]         = useState(true);
  const [morningTime, setMorning]     = useState({ hour: 8,  minute: 0 });
  const [eveningTime, setEvening]     = useState({ hour: 20, minute: 0 });
  const [habitTime, setHabit]         = useState({ hour: 12, minute: 0 });
  const [saved, setSaved]             = useState(false);

  useEffect(() => {
    (async () => {
      const s = await loadSettings();
      if (s.name)         setName(s.name);
      if (s.notifOn !== undefined) setNotifOn(s.notifOn);
      if (s.morningTime)  setMorning(s.morningTime);
      if (s.eveningTime)  setEvening(s.eveningTime);
      if (s.habitTime)    setHabit(s.habitTime);
    })();
  }, []);

  async function save() {
    const settings = { name, notifOn, morningTime, eveningTime, habitTime };
    await saveSettings(settings);

    if (notifOn) {
      const ok = await scheduleAllReminders({
        name,
        morningHour:   morningTime.hour,
        morningMinute: morningTime.minute,
        eveningHour:   eveningTime.hour,
        eveningMinute: eveningTime.minute,
        habitHour:     habitTime.hour,
        habitMinute:   habitTime.minute,
      });
      if (!ok) {
        Alert.alert('Permission needed', 'Please allow notifications in your phone settings to get reminders.');
        return;
      }
    } else {
      await cancelAll();
    }

    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  }

  async function testNotif() {
    await sendTestNotification();
    Alert.alert('✦ Test sent!', 'You should get a notification in 3 seconds.');
  }

  return (
    <SafeAreaView style={s.safe} edges={['top']}>
      <ScrollView style={s.scroll} showsVerticalScrollIndicator={false}>

        <Text style={s.title}>Settings</Text>
        <Text style={s.sub}>Make Lumina yours</Text>

        {/* Name */}
        <View style={s.card}>
          <Text style={s.cardTitle}>👤 Your Name</Text>
          <Text style={s.cardSub}>Lumina will greet you personally every day</Text>
          <TextInput
            style={s.input}
            value={name}
            onChangeText={setName}
            placeholder="What should Lumina call you?"
            placeholderTextColor={colors.t3}
            maxLength={20}
          />
        </View>

        {/* Notifications toggle */}
        <View style={s.card}>
          <View style={s.row}>
            <View style={{ flex: 1 }}>
              <Text style={s.cardTitle}>🔔 Daily Reminders</Text>
              <Text style={s.cardSub}>Get nudged to journal, do habits & reflect</Text>
            </View>
            <Switch
              value={notifOn}
              onValueChange={setNotifOn}
              trackColor={{ false: colors.s3, true: colors.sage }}
              thumbColor={notifOn ? '#fff' : colors.t3}
            />
          </View>
        </View>

        {/* Time pickers */}
        {notifOn && (
          <>
            <TimePicker
              label="🌅 Morning check-in"
              desc="Start your day with Lumina"
              time={morningTime}
              onChange={setMorning}
            />
            <TimePicker
              label="☀️ Midday habit nudge"
              desc="Stay on track through the day"
              time={habitTime}
              onChange={setHabit}
            />
            <TimePicker
              label="🌙 Evening journal"
              desc="Reflect before you sleep"
              time={eveningTime}
              onChange={setEvening}
            />

            {/* Notification previews */}
            <View style={s.card}>
              <Text style={s.cardTitle}>📱 What you'll receive</Text>
              <View style={s.previewList}>
                <NotifPreview
                  icon="🌅"
                  title={`Good morning, ${name || 'Friend'} ✦`}
                  body="Your habits are waiting. Let's make today count."
                />
                <NotifPreview
                  icon="✅"
                  title="Habit check-in"
                  body="You're halfway through the day — how are your habits going? 🔥"
                />
                <NotifPreview
                  icon="📝"
                  title="How was your day?"
                  body="Take 2 minutes to write it down. Lumina is listening."
                />
                <NotifPreview
                  icon="🌟"
                  title="Your weekly review is ready"
                  body="Come see how far you've come this week."
                />
                <NotifPreview
                  icon="🔥"
                  title="Your streak is at risk!"
                  body="Don't let it break tonight — just do one habit."
                />
              </View>
              <TouchableOpacity style={s.testBtn} onPress={testNotif}>
                <Text style={s.testBtnText}>Send test notification →</Text>
              </TouchableOpacity>
            </View>
          </>
        )}

        {/* Save button */}
        <TouchableOpacity style={[s.saveBtn, saved && s.saveBtnDone]} onPress={save}>
          <Text style={s.saveBtnText}>
            {saved ? '✓ Saved! Reminders are set' : '✦ Save Settings'}
          </Text>
        </TouchableOpacity>

        {/* About */}
        <View style={s.about}>
          <Text style={s.aboutTitle}>✦ LUMINA</Text>
          <Text style={s.aboutSub}>Version 1.0.0 · Built with love</Text>
          <Text style={s.aboutSub}>Your growth. Your story. Your life.</Text>
        </View>


        <TouchableOpacity
          style={s.securityBtn}
          onPress={() => navigation.navigate('Security')}
        >
          <Text style={s.securityIcon}>🔐</Text>
          <View style={{ flex: 1 }}>
            <Text style={s.securityTitle}>Privacy & Security</Text>
            <Text style={s.securitySub}>Set PIN or Face ID lock</Text>
          </View>
          <Text style={{ color: colors.t3, fontSize: 18 }}>›</Text>
        </TouchableOpacity>
        <View style={{ height: 30 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

function TimePicker({ label, desc, time, onChange }) {
  const hours   = Array.from({ length: 24 }, (_, i) => i);
  const minutes = [0, 15, 30, 45];

  return (
    <View style={s.card}>
      <Text style={s.cardTitle}>{label}</Text>
      <Text style={s.cardSub}>{desc}</Text>
      <View style={s.timeRow}>
        <View style={s.timeGroup}>
          <Text style={s.timeLabel}>Hour</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {hours.map(h => (
              <TouchableOpacity
                key={h}
                style={[s.timeChip, time.hour === h && s.timeChipActive]}
                onPress={() => onChange(t => ({ ...t, hour: h }))}
              >
                <Text style={[s.timeChipText, time.hour === h && s.timeChipTextActive]}>
                  {String(h).padStart(2, '0')}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
        <View style={s.timeGroup}>
          <Text style={s.timeLabel}>Minute</Text>
          <View style={s.minuteRow}>
            {minutes.map(m => (
              <TouchableOpacity
                key={m}
                style={[s.timeChip, time.minute === m && s.timeChipActive]}
                onPress={() => onChange(t => ({ ...t, minute: m }))}
              >
                <Text style={[s.timeChipText, time.minute === m && s.timeChipTextActive]}>
                  :{String(m).padStart(2, '0')}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </View>
      <Text style={s.timeDisplay}>
        Set for: {String(time.hour).padStart(2,'0')}:{String(time.minute).padStart(2,'0')}
      </Text>
    </View>
  );
}

function NotifPreview({ icon, title, body }) {
  return (
    <View style={s.preview}>
      <Text style={s.previewIcon}>{icon}</Text>
      <View style={{ flex: 1 }}>
        <Text style={s.previewTitle}>{title}</Text>
        <Text style={s.previewBody}>{body}</Text>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  safe:            { flex: 1, backgroundColor: colors.void },
  scroll:          { flex: 1, paddingHorizontal: 18 },
  title:           { fontSize: 28, fontWeight: '700', color: colors.t1, marginTop: 20, marginBottom: 2 },
  sub:             { fontSize: 13, color: colors.t2, marginBottom: 22 },
  card:            { backgroundColor: colors.s2, borderWidth: 1, borderColor: colors.border, borderRadius: radius.lg, padding: 18, marginBottom: 14 },
  cardTitle:       { fontSize: 14, fontWeight: '700', color: colors.t1, marginBottom: 3 },
  cardSub:         { fontSize: 12, color: colors.t2, marginBottom: 14 },
  row:             { flexDirection: 'row', alignItems: 'center' },
  input:           { backgroundColor: colors.s3, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, padding: 13, color: colors.t1, fontSize: 15 },
  timeRow:         { gap: 14 },
  timeGroup:       { gap: 8 },
  timeLabel:       { fontSize: 10, color: colors.t2, letterSpacing: 1, textTransform: 'uppercase', fontWeight: '600' },
  minuteRow:       { flexDirection: 'row', gap: 8 },
  timeChip:        { paddingHorizontal: 14, paddingVertical: 8, backgroundColor: colors.s3, borderWidth: 1, borderColor: colors.border, borderRadius: radius.full, marginRight: 6 },
  timeChipActive:  { backgroundColor: 'rgba(242,201,76,0.15)', borderColor: colors.gold },
  timeChipText:    { fontSize: 13, fontWeight: '500', color: colors.t2 },
  timeChipTextActive:{ color: colors.gold, fontWeight: '700' },
  timeDisplay:     { fontSize: 12, color: colors.sage, marginTop: 12, fontWeight: '600' },
  previewList:     { gap: 10, marginBottom: 16 },
  preview:         { flexDirection: 'row', alignItems: 'flex-start', gap: 10, backgroundColor: colors.s3, borderRadius: radius.md, padding: 12 },
  previewIcon:     { fontSize: 18, marginTop: 1 },
  previewTitle:    { fontSize: 12, fontWeight: '700', color: colors.t1, marginBottom: 2 },
  previewBody:     { fontSize: 11, color: colors.t2, lineHeight: 16 },
  testBtn:         { borderWidth: 1, borderColor: 'rgba(92,184,122,0.3)', borderRadius: radius.md, padding: 12, alignItems: 'center' },
  testBtnText:     { fontSize: 13, color: colors.sage, fontWeight: '600' },
  saveBtn:         { backgroundColor: colors.gold, padding: 16, borderRadius: radius.lg, alignItems: 'center', marginBottom: 14 },
  saveBtnDone:     { backgroundColor: colors.sage },
  saveBtnText:     { fontSize: 15, fontWeight: '700', color: '#07070d' },
  about:           { alignItems: 'center', paddingVertical: 20, gap: 6 },
  aboutTitle:      { fontSize: 16, fontWeight: '700', color: colors.gold, letterSpacing: 3 },
  aboutSub:        { fontSize: 12, color: colors.t3 },
});
