import React, { useState, useEffect } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet,
  Switch, Alert, TextInput, ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, radius } from '../theme';
import {
  savePin, getPin, deletePin, setLockEnabled, isLockEnabled,
  setBiometricEnabled, isBiometricEnabled, isBiometricAvailable, getBiometricType,
} from '../utils/lock';
import * as Haptics from 'expo-haptics';

export default function SecurityScreen({ onClose }) {
  const [lockOn, setLockOn]       = useState(false);
  const [bioOn, setBioOn]         = useState(false);
  const [bioAvail, setBioAvail]   = useState(false);
  const [bioType, setBioType]     = useState('');
  const [hasPin, setHasPin]       = useState(false);
  const [phase, setPhase]         = useState('main'); // main | setpin | changepin
  const [pin1, setPin1]           = useState('');
  const [pin2, setPin2]           = useState('');
  const [pinError, setPinError]   = useState('');
  const [saved, setSaved]         = useState(false);

  useEffect(() => {
    (async () => {
      const [lo, bo, ba, bt, p] = await Promise.all([
        isLockEnabled(), isBiometricEnabled(), isBiometricAvailable(), getBiometricType(), getPin(),
      ]);
      setLockOn(lo);
      setBioOn(bo);
      setBioAvail(ba);
      setBioType(bt);
      setHasPin(!!p);
    })();
  }, []);

  async function toggleLock(val) {
    if (val && !hasPin) {
      setPhase('setpin');
      return;
    }
    await setLockEnabled(val);
    setLockOn(val);
    if (!val) {
      await setBiometricEnabled(false);
      setBioOn(false);
    }
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  }

  async function toggleBiometric(val) {
    await setBiometricEnabled(val);
    setBioOn(val);
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  }

  async function saveNewPin() {
    if (pin1.length !== 4) { setPinError('PIN must be 4 digits'); return; }
    if (pin1 !== pin2)     { setPinError('PINs do not match'); return; }
    await savePin(pin1);
    await setLockEnabled(true);
    setHasPin(true);
    setLockOn(true);
    setPin1('');
    setPin2('');
    setPinError('');
    setPhase('main');
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  }

  async function removePin() {
    Alert.alert('Remove PIN', 'This will disable the lock on Lumina. Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Remove', style: 'destructive', onPress: async () => {
        await deletePin();
        await setLockEnabled(false);
        await setBiometricEnabled(false);
        setHasPin(false);
        setLockOn(false);
        setBioOn(false);
      }},
    ]);
  }

  if (phase === 'setpin' || phase === 'changepin') {
    return (
      <SafeAreaView style={s.safe} edges={['top']}>
        <View style={s.pinHeader}>
          <TouchableOpacity onPress={() => { setPhase('main'); setPin1(''); setPin2(''); setPinError(''); }}>
            <Ionicons name="arrow-back" size={24} color={colors.t2} />
          </TouchableOpacity>
          <Text style={s.pinHeaderTitle}>{phase === 'changepin' ? 'Change PIN' : 'Set PIN'}</Text>
          <View style={{ width: 24 }} />
        </View>

        <ScrollView style={s.scroll}>
          <View style={s.pinCard}>
            <Text style={s.fieldLabel}>ENTER NEW 4-DIGIT PIN</Text>
            <TextInput
              style={s.pinInput}
              value={pin1}
              onChangeText={v => { setPin1(v.replace(/[^0-9]/g,'')); setPinError(''); }}
              keyboardType="numeric"
              maxLength={4}
              secureTextEntry
              placeholder="••••"
              placeholderTextColor={colors.t3}
            />

            <Text style={[s.fieldLabel, { marginTop: 18 }]}>CONFIRM PIN</Text>
            <TextInput
              style={s.pinInput}
              value={pin2}
              onChangeText={v => { setPin2(v.replace(/[^0-9]/g,'')); setPinError(''); }}
              keyboardType="numeric"
              maxLength={4}
              secureTextEntry
              placeholder="••••"
              placeholderTextColor={colors.t3}
            />

            {pinError ? <Text style={s.pinError}>{pinError}</Text> : null}

            <TouchableOpacity
              style={[s.btn, (pin1.length !== 4 || pin2.length !== 4) && { opacity: 0.5 }]}
              onPress={saveNewPin}
              disabled={pin1.length !== 4 || pin2.length !== 4}
            >
              <Text style={s.btnText}>Save PIN ✓</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={s.safe} edges={['top']}>
      <View style={s.header}>
        <TouchableOpacity onPress={onClose}>
          <Ionicons name="arrow-back" size={24} color={colors.t2} />
        </TouchableOpacity>
        <Text style={s.headerTitle}>Privacy & Security</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView style={s.scroll}>

        <LinearGradient colors={['rgba(242,201,76,0.07)','transparent']} style={s.infoCard}>
          <Text style={s.infoIcon}>🔐</Text>
          <Text style={s.infoText}>Your journal is personal. Lock Lumina so only you can access your thoughts.</Text>
        </LinearGradient>

        <View style={s.section}>
          <View style={s.row}>
            <View style={{ flex: 1 }}>
              <Text style={s.rowTitle}>App Lock</Text>
              <Text style={s.rowSub}>{hasPin ? 'PIN is set — app is protected' : 'Set a PIN to lock the app'}</Text>
            </View>
            <Switch
              value={lockOn}
              onValueChange={toggleLock}
              trackColor={{ false: colors.s3, true: colors.gold }}
              thumbColor="#fff"
            />
          </View>

          {lockOn && bioAvail && (
            <View style={[s.row, { borderTopWidth: 1, borderTopColor: colors.border, marginTop: 0, paddingTop: 16 }]}>
              <View style={{ flex: 1 }}>
                <Text style={s.rowTitle}>{bioType}</Text>
                <Text style={s.rowSub}>Unlock with {bioType.toLowerCase()}</Text>
              </View>
              <Switch
                value={bioOn}
                onValueChange={toggleBiometric}
                trackColor={{ false: colors.s3, true: colors.sage }}
                thumbColor="#fff"
              />
            </View>
          )}
        </View>

        {hasPin && (
          <View style={s.section}>
            <TouchableOpacity style={s.row} onPress={() => setPhase('changepin')}>
              <View style={{ flex: 1 }}>
                <Text style={s.rowTitle}>Change PIN</Text>
                <Text style={s.rowSub}>Update your 4-digit PIN</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={colors.t3} />
            </TouchableOpacity>
            <TouchableOpacity style={[s.row, { borderTopWidth: 1, borderTopColor: colors.border, paddingTop: 16 }]} onPress={removePin}>
              <View style={{ flex: 1 }}>
                <Text style={[s.rowTitle, { color: colors.rose }]}>Remove PIN</Text>
                <Text style={s.rowSub}>Disable app lock completely</Text>
              </View>
              <Ionicons name="trash-outline" size={18} color={colors.rose} />
            </TouchableOpacity>
          </View>
        )}

        {saved && (
          <View style={s.savedBanner}>
            <Text style={s.savedText}>✓ PIN saved — Lumina is now locked</Text>
          </View>
        )}

        <View style={s.section}>
          <Text style={s.sectionNote}>
            Your journal, habits and coaching data are stored only on this device. Nothing is sent to any server. Your privacy is absolute.
          </Text>
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe:          { flex: 1, backgroundColor: colors.void },
  header:        { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 18, paddingTop: 16, paddingBottom: 14, borderBottomWidth: 1, borderBottomColor: colors.border },
  headerTitle:   { fontSize: 16, fontWeight: '700', color: colors.t1 },
  scroll:        { flex: 1, paddingHorizontal: 18 },
  infoCard:      { flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: radius.lg, borderWidth: 1, borderColor: 'rgba(242,201,76,0.15)', padding: 16, marginTop: 18, marginBottom: 18 },
  infoIcon:      { fontSize: 28 },
  infoText:      { flex: 1, fontSize: 13, color: colors.t2, lineHeight: 20 },
  section:       { backgroundColor: colors.s2, borderWidth: 1, borderColor: colors.border, borderRadius: radius.lg, padding: 18, marginBottom: 14 },
  row:           { flexDirection: 'row', alignItems: 'center', gap: 12 },
  rowTitle:      { fontSize: 14, fontWeight: '600', color: colors.t1, marginBottom: 2 },
  rowSub:        { fontSize: 12, color: colors.t2 },
  sectionNote:   { fontSize: 12, color: colors.t3, lineHeight: 20 },
  savedBanner:   { backgroundColor: 'rgba(92,184,122,0.12)', borderWidth: 1, borderColor: 'rgba(92,184,122,0.25)', borderRadius: radius.md, padding: 14, marginBottom: 14, alignItems: 'center' },
  savedText:     { fontSize: 13, color: colors.sage, fontWeight: '600' },
  pinHeader:     { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 18, paddingTop: 16, paddingBottom: 14, borderBottomWidth: 1, borderBottomColor: colors.border },
  pinHeaderTitle:{ fontSize: 16, fontWeight: '700', color: colors.t1 },
  pinCard:       { margin: 18, backgroundColor: colors.s2, borderWidth: 1, borderColor: colors.border, borderRadius: radius.lg, padding: 20 },
  fieldLabel:    { fontSize: 10, color: colors.t2, letterSpacing: 1.2, textTransform: 'uppercase', fontWeight: '600', marginBottom: 10 },
  pinInput:      { backgroundColor: colors.s3, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, padding: 16, color: colors.t1, fontSize: 28, letterSpacing: 16, textAlign: 'center' },
  pinError:      { fontSize: 12, color: colors.rose, marginTop: 10, textAlign: 'center' },
  btn:           { backgroundColor: colors.gold, padding: 16, borderRadius: radius.md, alignItems: 'center', marginTop: 22 },
  btnText:       { fontSize: 15, fontWeight: '700', color: '#07070d' },
});
