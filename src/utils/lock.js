import * as LocalAuthentication from 'expo-local-authentication';
import * as SecureStore from 'expo-secure-store';

const PIN_KEY      = 'lumina_pin_v1';
const LOCK_KEY     = 'lumina_lock_enabled_v1';
const BIOMETRIC_KEY= 'lumina_biometric_v1';

// ─── PIN ─────────────────────────────────────────────────────
export async function savePin(pin) {
  await SecureStore.setItemAsync(PIN_KEY, pin);
}

export async function getPin() {
  return await SecureStore.getItemAsync(PIN_KEY);
}

export async function deletePin() {
  await SecureStore.deleteItemAsync(PIN_KEY);
}

export async function verifyPin(input) {
  const saved = await getPin();
  return saved === input;
}

// ─── LOCK SETTINGS ───────────────────────────────────────────
export async function setLockEnabled(val) {
  await SecureStore.setItemAsync(LOCK_KEY, val ? 'true' : 'false');
}

export async function isLockEnabled() {
  const val = await SecureStore.getItemAsync(LOCK_KEY);
  return val === 'true';
}

export async function setBiometricEnabled(val) {
  await SecureStore.setItemAsync(BIOMETRIC_KEY, val ? 'true' : 'false');
}

export async function isBiometricEnabled() {
  const val = await SecureStore.getItemAsync(BIOMETRIC_KEY);
  return val === 'true';
}

// ─── BIOMETRIC ───────────────────────────────────────────────
export async function isBiometricAvailable() {
  const compatible = await LocalAuthentication.hasHardwareAsync();
  const enrolled   = await LocalAuthentication.isEnrolledAsync();
  return compatible && enrolled;
}

export async function authenticateWithBiometric() {
  const result = await LocalAuthentication.authenticateAsync({
    promptMessage:   'Unlock Lumina',
    fallbackLabel:   'Use PIN instead',
    cancelLabel:     'Cancel',
    disableDeviceFallback: false,
  });
  return result.success;
}

export async function getBiometricType() {
  const types = await LocalAuthentication.supportedAuthenticationTypesAsync();
  if (types.includes(LocalAuthentication.AuthenticationType.FACIAL_RECOGNITION)) return 'Face ID';
  if (types.includes(LocalAuthentication.AuthenticationType.FINGERPRINT)) return 'Fingerprint';
  return 'Biometric';
}
