import { initFirebaseRuntime } from './firebase-config.js';

const DEVICE_ID_KEY = 'masks_device_id';
const DISPLAY_NAME_KEY = 'masks_display_name';

let currentDeviceId = null;
let identityMode = 'unknown';
let displayName = '';

function getLocalStorage() {
  if (typeof window === 'undefined' || !window.localStorage) return null;
  return window.localStorage;
}

function loadDisplayName() {
  const storage = getLocalStorage();
  if (!storage) return '';
  return storage.getItem(DISPLAY_NAME_KEY) || '';
}

function makeLocalDeviceId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `local-${crypto.randomUUID()}`;
  }
  return `local-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

function getOrCreateLocalDeviceId() {
  const storage = getLocalStorage();
  if (!storage) return makeLocalDeviceId();

  const existing = storage.getItem(DEVICE_ID_KEY);
  if (existing && existing.trim()) return existing;

  const created = makeLocalDeviceId();
  storage.setItem(DEVICE_ID_KEY, created);
  return created;
}

export async function initIdentity() {
  displayName = loadDisplayName();

  const runtime = await initFirebaseRuntime();
  if (!runtime) {
    currentDeviceId = getOrCreateLocalDeviceId();
    identityMode = 'local-fallback';
    return currentDeviceId;
  }

  try {
    await runtime.authSdk.signInAnonymously(runtime.auth);

    currentDeviceId = await new Promise((resolve) => {
      const unsubscribe = runtime.authSdk.onAuthStateChanged(runtime.auth, (user) => {
        if (!user) return;
        unsubscribe();
        resolve(user.uid);
      });
    });

    identityMode = 'firebase-anonymous';
    return currentDeviceId;
  } catch (error) {
    console.error('Anonymous Firebase auth failed, using local fallback identity', error);
    currentDeviceId = getOrCreateLocalDeviceId();
    identityMode = 'local-fallback';
    return currentDeviceId;
  }
}

export function getDeviceId() {
  return currentDeviceId;
}

export function getDisplayName() {
  return displayName;
}

export function setDisplayName(name) {
  const next = (name || '').toString().trim();
  displayName = next;
  const storage = getLocalStorage();
  if (storage) storage.setItem(DISPLAY_NAME_KEY, next);
}

export function getIdentityMode() {
  return identityMode;
}
