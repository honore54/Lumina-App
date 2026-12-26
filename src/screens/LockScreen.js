import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet,
  Animated, Vibration, Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius } from '../theme';
import { verifyPin, authenticateWithBiometric, isBiometricEnabled, getBiometricType } from '../utils/lock';

const { width } = Dimensions.get('window');

const KEYS = [
  ['1','2','3'],
  ['4','5','6'],
  ['7','8','9'],
  ['bio','0','del'],
];

export default function LockScreen({ onUnlock }) {
  const [pin, setPin]           = useState('');
  const [error, setError]       = useState('');
  const [bioType, setBioType]   = useState('');
  const [bioOn, setBioOn]       = useState(false);
  const shakeAnim               = useRef(new Animated.Value(0)).current;
  const dotAnims                = useRef([0,1,2,3].map(() => new Animated.Value(1))).current;

  useEffect(() => {
    (async () => {
      const bio = await isBiometricEnabled();
      setBioOn(bio);
      if (bio) {
        const t = await getBiometricType();
        setBioType(t);
        setTimeout(() => tryBiometric(), 400);
      }
    })();
  }, []);

  async function tryBiometric() {
    const ok = await authenticateWithBiometric();
    if (ok) onUnlock();
  }

  function shake() {
    Vibration.vibrate(400);
    Animated.sequence([
      Animated.timing(shakeAnim, { toValue: 12,  duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: -12, duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 8,   duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: -8,  duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 0,   duration: 60, useNativeDriver: true }),
    ]).start();
  }

  async function pressKey(key) {
    if (key === 'bio') { tryBiometric(); return; }
    if (key === 'del') {
      setPin(p => p.slice(0, -1));
      setError('');
      return;
    }
    const newPin = pin + key;
    setPin(newPin);

    // Animate the dot
    const idx = newPin.length - 1;
    if (idx < 4) {
      Animated.sequence([
        Animated.timing(dotAnims[idx], { toValue: 1.4, duration: 80, useNativeDriver: true }),
        Animated.timing(dotAnims[idx], { toValue: 1,   duration: 80, useNativeDriver: true }),
      ]).start();
    }

    if (newPin.length === 4) {
      const ok = await verifyPin(newPin);
      if (ok) {
        onUnlock();
      } else {
        shake();
        setError('Wrong PIN. Try again.');
        setPin('');
      }
    }
  }

  return (
    <SafeAreaView style={s.safe}>
      <LinearGradient colors={['#07070d', '#0f0f1a']} style={s.gradient}>

        {/* Logo */}
        <View style={s.logoWrap}>
          <Text style={s.logo}>✦ LUMINA</Text>
          <Text style={s.logoSub}>Your safe space</Text>
        </View>

        {/* PIN dots */}
        <Animated.View style={[s.dotsRow, { transform: [{ translateX: shakeAnim }] }]}>
          {[0,1,2,3].map(i => (
            <Animated.View
              key={i}
              style={[
                s.dot,
                pin.length > i && s.dotFilled,
                { transform: [{ scale: dotAnims[i] }] },
              ]}
            />
          ))}
        </Animated.View>

        {/* Error */}
        {error ? (
          <Text style={s.error}>{error}</Text>
        ) : (
          <Text style={s.prompt}>Enter your PIN</Text>
        )}

        {/* Keypad */}
        <View style={s.keypad}>
          {KEYS.map((row, ri) => (
            <View key={ri} style={s.keyRow}>
              {row.map(key => (
                <TouchableOpacity
                  key={key}
                  style={[
                    s.key,
                    key === 'bio' && !bioOn && s.keyHidden,
                  ]}
                  onPress={() => pressKey(key)}
                  activeOpacity={0.7}
                  disabled={key === 'bio' && !bioOn}
                >
                  {key === 'del' ? (
                    <Ionicons name="backspace-outline" size={24} color={colors.t1} />
                  ) : key === 'bio' ? (
                    <Ionicons
                      name={bioType === 'Face ID' ? 'scan-outline' : 'finger-print-outline'}
                      size={26}
                      color={bioOn ? colors.sage : 'transparent'}
                    />
                  ) : (
                    <Text style={s.keyText}>{key}</Text>
                  )}
                </TouchableOpacity>
              ))}
            </View>
          ))}
        </View>

        {bioOn && (
          <TouchableOpacity style={s.bioBtn} onPress={tryBiometric}>
            <Text style={s.bioBtnText}>Use {bioType}</Text>
          </TouchableOpacity>
        )}

      </LinearGradient>
    </SafeAreaView>
  );
}

const KEY_SIZE = (width - 96) / 3;

const s = StyleSheet.create({
  safe:      { flex: 1, backgroundColor: '#07070d' },
  gradient:  { flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 32 },
  logoWrap:  { alignItems: 'center', marginBottom: 52 },
  logo:      { fontSize: 22, fontWeight: '700', color: colors.gold, letterSpacing: 6, marginBottom: 4 },
  logoSub:   { fontSize: 12, color: colors.t2 },
  dotsRow:   { flexDirection: 'row', gap: 20, marginBottom: 16 },
  dot:       { width: 16, height: 16, borderRadius: 8, borderWidth: 2, borderColor: colors.t2, backgroundColor: 'transparent' },
  dotFilled: { backgroundColor: colors.gold, borderColor: colors.gold },
  prompt:    { fontSize: 14, color: colors.t2, marginBottom: 48 },
  error:     { fontSize: 13, color: colors.rose, marginBottom: 48 },
  keypad:    { gap: 16, width: '100%' },
  keyRow:    { flexDirection: 'row', justifyContent: 'center', gap: 16 },
  key:       { width: KEY_SIZE, height: KEY_SIZE, borderRadius: KEY_SIZE / 2, backgroundColor: colors.s2, borderWidth: 1, borderColor: colors.border, alignItems: 'center', justifyContent: 'center' },
  keyHidden: { backgroundColor: 'transparent', borderColor: 'transparent' },
  keyText:   { fontSize: 24, fontWeight: '300', color: colors.t1 },
  bioBtn:    { marginTop: 28, padding: 12 },
  bioBtnText:{ fontSize: 14, color: colors.sage, fontWeight: '600' },
});
