import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import * as Secure from 'expo-secure-store';
import * as Crypto from 'expo-crypto';
import * as Auth from 'expo-local-authentication';
import { type Journal } from './model';
export type Key = Crypto.AESEncryptionKey;
// Keep existing journal and keychain identifiers across app renames.
const store = 'mallow.journal.v1',
  secret = 'mallow.secret',
  bio = 'mallow.quick',
  blocked = 'mallow.retry';
const native = Platform.OS !== 'web';
const options = { keychainAccessible: Secure.WHEN_UNLOCKED_THIS_DEVICE_ONLY };
const gated = {
  ...options,
  keychainService: 'mallow.unlock',
  requireAuthentication: true,
  authenticationPrompt: 'Unlock Ascend',
};
export const exists = async () => !!(await AsyncStorage.getItem(store));
export const quickEnabled = async () => native && (await AsyncStorage.getItem(bio)) === 'yes';
export async function setQuick(key: Key, enabled: boolean) {
  if (!native) return;
  if (!enabled) {
    await AsyncStorage.removeItem(bio);
    await Secure.deleteItemAsync(bio, gated);
    return;
  }
  if (!(await Auth.isEnrolledAsync()) || !Secure.canUseBiometricAuthentication())
    throw Error('Set up Face ID or a fingerprint on this device first.');
  const result = await Auth.authenticateAsync({
    promptMessage: 'Enable biometric unlock',
    disableDeviceFallback: true,
  });
  if (!result.success) throw Error('Biometric setup canceled.');
  await Secure.setItemAsync(bio, await key.encoded('hex'), gated);
  await AsyncStorage.setItem(bio, 'yes');
}
async function pinKey(pin: string, create = false) {
  if (!/^\d{6}$/.test(pin)) throw Error('Enter all six digits.');
  if (native) {
    const seed = create
      ? await (await Crypto.AESEncryptionKey.generate()).encoded('hex')
      : await Secure.getItemAsync(secret, options);
    if (!seed) throw Error('This device can no longer read the local key.');
    if (create) await Secure.setItemAsync(secret, seed, options);
    const hex = await Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, seed + ':' + pin);
    return Crypto.AESEncryptionKey.import(hex, 'hex');
  }
  const salt = create ? Crypto.randomUUID() : await AsyncStorage.getItem(secret);
  if (!salt) throw Error('Browser storage is unavailable.');
  if (create) await AsyncStorage.setItem(secret, salt);
  const subtle = globalThis.crypto.subtle;
  const base = await subtle.importKey('raw', new TextEncoder().encode(pin), 'PBKDF2', false, [
    'deriveBits',
  ]);
  const bits = await subtle.deriveBits(
    { name: 'PBKDF2', hash: 'SHA-256', iterations: 600000, salt: new TextEncoder().encode(salt) },
    base,
    256,
  );
  return Crypto.AESEncryptionKey.import(new Uint8Array(bits));
}
export async function save(data: Journal, key: Key) {
  const bytes = new TextEncoder().encode(JSON.stringify(data));
  const sealed = await Crypto.aesEncryptAsync(bytes, key);
  await AsyncStorage.setItem(store, await sealed.combined('base64'));
}
export async function createVault(pin: string, data: Journal) {
  if (await exists()) throw Error('A journal already exists. Unlock it to continue.');
  const key = await pinKey(pin, true);
  await save(data, key);
  await AsyncStorage.multiRemove([bio, blocked]);
  return key;
}
export async function unlock(pin?: string) {
  const raw = await AsyncStorage.getItem(store);
  if (!raw) throw Error('No local journal found.');
  const attempts = JSON.parse((await AsyncStorage.getItem(blocked)) ?? '{"n":0,"until":0}') as {
    n: number;
    until: number;
  };
  if (pin !== undefined && Date.now() < attempts.until)
    throw Error('Try again in ' + Math.ceil((attempts.until - Date.now()) / 1000) + ' seconds.');
  let key: Key;
  if (pin === undefined) {
    const cached = await Secure.getItemAsync(bio, gated);
    if (!cached) throw Error('Use your PIN to unlock Ascend.');
    key = await Crypto.AESEncryptionKey.import(cached, 'hex');
  } else key = await pinKey(pin);
  let plain: Uint8Array;
  try {
    plain = await Crypto.aesDecryptAsync(Crypto.AESSealedData.fromCombined(raw), key);
  } catch {
    if (pin === undefined) throw Error('Use your PIN to unlock Ascend.');
    const n = attempts.n + 1,
      delay = n < 5 ? 0 : Math.min(900, 30 * 2 ** (n - 5));
    await AsyncStorage.setItem(blocked, JSON.stringify({ n, until: Date.now() + delay * 1000 }));
    throw Error(delay ? 'Try again in ' + delay + ' seconds.' : 'That PIN didn’t unlock your journal.');
  }
  await AsyncStorage.removeItem(blocked);
  return { key, data: JSON.parse(new TextDecoder().decode(plain)) as Journal };
}
export async function rekey(oldPin: string, pin: string, data: Journal) {
  await unlock(oldPin);
  const key = await pinKey(pin);
  if (await quickEnabled()) await setQuick(key, false);
  await save(data, key);
  return key;
}
export async function erase() {
  if (native) {
    await Secure.deleteItemAsync(bio, gated);
    await Secure.deleteItemAsync(secret, options);
  }
  await AsyncStorage.multiRemove([store, secret, bio, blocked]);
}
