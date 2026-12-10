import { initFirebaseRuntime } from './firebase-config.js';

const ACTIVE_SESSION_KEY = 'masks_active_session';
const SESSION_WORDS = [
  'NOVA', 'BULL', 'BEACON', 'DOOMED', 'JANUS', 'LEGACY',
  'PROTEGE', 'INNOCENT', 'OUTSIDER', 'DELINQUENT', 'BRAIN',
  'HARBINGER', 'NEWBORN', 'REFORMED', 'SCION', 'STAR',
  'SOLDIER', 'NOMAD',
];
const SESSION_CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

let activeSession = null;
let unsubscribers = [];
let eventsPrimed = false;
let seenEventIds = new Set();

function getStorage() {
  if (typeof window === 'undefined' || !window.localStorage) return null;
  return window.localStorage;
}

function normalizeSessionCode(input) {
  return (input || '').toString().trim().toUpperCase();
}

function persistActiveSession(sessionInfo) {
  const storage = getStorage();
  if (!storage) return;
  if (!sessionInfo) {
    storage.removeItem(ACTIVE_SESSION_KEY);
    return;
  }

  storage.setItem(ACTIVE_SESSION_KEY, JSON.stringify({
    code: sessionInfo.code,
    role: sessionInfo.role,
  }));
}

function randomSessionCode() {
  if (!globalThis.crypto?.getRandomValues) {
    throw new Error('Secure random generator is unavailable.');
  }

  const bytes = new Uint8Array(6);
  globalThis.crypto.getRandomValues(bytes);

  const firstWord = SESSION_WORDS[bytes[0] % SESSION_WORDS.length] || 'MASKS';
  const secondWord = SESSION_WORDS[bytes[1] % SESSION_WORDS.length] || 'HERO';
  const suffix = Array.from(bytes.slice(2), (byte) => SESSION_CODE_CHARS[byte % SESSION_CODE_CHARS.length]).join('');
  return `${firstWord}-${secondWord}-${suffix}`;
}

function resetRealtimeListeners() {
  for (const unsubscribe of unsubscribers) {
    try {
      unsubscribe();
    } catch (error) {
      console.error('Failed to unsubscribe session listener', error);
    }
  }
  unsubscribers = [];
  seenEventIds = new Set();
  eventsPrimed = false;
}

async function attachRealtimeListeners(options) {
  if (!activeSession || !activeSession.runtime) return;
  resetRealtimeListeners();

  const { firestoreSdk } = activeSession.runtime;
  const { code, deviceId } = activeSession;

  const playersRef = firestoreSdk.collection(activeSession.runtime.db, 'sessions', code, 'players');
  unsubscribers.push(
    firestoreSdk.onSnapshot(playersRef, (snapshot) => {
      const players = [];
      snapshot.forEach((doc) => {
        players.push({ id: doc.id, ...doc.data() });
      });
      options?.onPlayerCount?.(snapshot.size);
      options?.onPlayersUpdate?.(players);
    })
  );

  const sessionRef = firestoreSdk.doc(activeSession.runtime.db, 'sessions', code);
  unsubscribers.push(
    firestoreSdk.onSnapshot(sessionRef, (snapshot) => {
      if (!snapshot.exists()) {
        options?.onSessionStatus?.('ended');
        return;
      }
      const data = snapshot.data() || {};
      options?.onSessionStatus?.(data.status || 'active');
    })
  );

  const eventsRef = firestoreSdk.query(
    firestoreSdk.collection(activeSession.runtime.db, 'sessions', code, 'events'),
    firestoreSdk.orderBy('timestamp', 'desc'),
    firestoreSdk.limit(30)
  );

  unsubscribers.push(
    firestoreSdk.onSnapshot(eventsRef, (snapshot) => {
      const newEvents = [];
      for (const change of snapshot.docChanges()) {
        if (change.type !== 'added') continue;
        const id = change.doc.id;
        if (seenEventIds.has(id)) continue;
        seenEventIds.add(id);
        newEvents.push({ id, ...change.doc.data() });
      }

      if (!eventsPrimed) {
        eventsPrimed = true;
        return;
      }

      for (const event of newEvents) {
        if (event.fromDeviceId === deviceId) continue;
        options?.onEvent?.(event);
      }
    })
  );
}

export function getStoredSessionHint() {
  const storage = getStorage();
  if (!storage) return null;
  const raw = storage.getItem(ACTIVE_SESSION_KEY);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return null;
    if (!parsed.code) return null;
    return {
      code: normalizeSessionCode(parsed.code),
      role: parsed.role === 'gm' ? 'gm' : 'player',
    };
  } catch {
    return null;
  }
}

export function getActiveSession() {
  if (!activeSession) return null;
  return {
    code: activeSession.code,
    role: activeSession.role,
    deviceId: activeSession.deviceId,
    status: activeSession.status,
  };
}

export function inSession() {
  return Boolean(activeSession?.code);
}

export function isRealtimeEnabled() {
  return Boolean(activeSession?.runtime);
}

export async function createSession({ sessionName, deviceId, onPlayerCount, onPlayersUpdate, onEvent, onSessionStatus }) {
  const runtime = await initFirebaseRuntime();
  if (!runtime) throw new Error('Live sync is not configured yet.');
  if (!deviceId) throw new Error('Identity not available.');

  const { firestoreSdk } = runtime;

  const chosenCode = randomSessionCode();

  const sessionRef = firestoreSdk.doc(runtime.db, 'sessions', chosenCode);
  await firestoreSdk.setDoc(sessionRef, {
    gmDeviceId: deviceId,
    sessionName: (sessionName || '').toString().trim() || 'MASK-ON Session',
    status: 'active',
    createdAt: firestoreSdk.serverTimestamp(),
  });

  activeSession = {
    code: chosenCode,
    role: 'gm',
    deviceId,
    runtime,
    status: 'active',
  };
  persistActiveSession(activeSession);
  await attachRealtimeListeners({ onPlayerCount, onPlayersUpdate, onEvent, onSessionStatus });

  return { sessionCode: chosenCode };
}

export async function joinSession({ sessionCode, deviceId, onPlayerCount, onPlayersUpdate, onEvent, onSessionStatus }) {
  const runtime = await initFirebaseRuntime();
  if (!runtime) throw new Error('Live sync is not configured yet.');
  if (!deviceId) throw new Error('Identity not available.');

  const code = normalizeSessionCode(sessionCode);
  if (!code) throw new Error('Enter a valid session code.');

  const { firestoreSdk } = runtime;
  const playerRef = firestoreSdk.doc(runtime.db, 'sessions', code, 'players', deviceId);
  try {
    await firestoreSdk.setDoc(playerRef, {
      displayName: 'Player',
      playbookName: '',
      labels: {},
      conditions: {},
      potentialTrack: [false, false, false, false, false],
      teamPool: 0,
      lastSeen: firestoreSdk.serverTimestamp(),
    }, { merge: true });
  } catch {
    throw new Error('Session code not found or the session is not active.');
  }

  let snapshot;
  try {
    const sessionRef = firestoreSdk.doc(runtime.db, 'sessions', code);
    snapshot = await firestoreSdk.getDoc(sessionRef);
  } catch (error) {
    await firestoreSdk.deleteDoc(playerRef).catch(() => {});
    throw error;
  }

  if (!snapshot.exists()) {
    await firestoreSdk.deleteDoc(playerRef).catch(() => {});
    throw new Error('Session code not found.');
  }

  const sessionData = snapshot.data() || {};
  if (sessionData.status !== 'active') {
    await firestoreSdk.deleteDoc(playerRef).catch(() => {});
    throw new Error('Session is not active.');
  }

  activeSession = {
    code,
    role: sessionData.gmDeviceId === deviceId ? 'gm' : 'player',
    deviceId,
    runtime,
    status: sessionData.status,
  };
  persistActiveSession(activeSession);

  await attachRealtimeListeners({ onPlayerCount, onPlayersUpdate, onEvent, onSessionStatus });

  return { sessionCode: code, role: activeSession.role, sessionName: sessionData.sessionName || '' };
}

export async function endSession() {
  if (!activeSession || !activeSession.runtime || activeSession.role !== 'gm') return;

  const { firestoreSdk } = activeSession.runtime;
  const sessionRef = firestoreSdk.doc(activeSession.runtime.db, 'sessions', activeSession.code);
  await firestoreSdk.updateDoc(sessionRef, {
    status: 'ended',
    endedAt: firestoreSdk.serverTimestamp(),
  });
}

export async function leaveSession() {
  if (!activeSession || !activeSession.runtime) {
    activeSession = null;
    persistActiveSession(null);
    return;
  }

  const current = activeSession;
  try {
    const { firestoreSdk } = current.runtime;
    const playerRef = firestoreSdk.doc(current.runtime.db, 'sessions', current.code, 'players', current.deviceId);
    await firestoreSdk.deleteDoc(playerRef);
  } catch (error) {
    console.error('Failed to remove player session document', error);
  }

  resetRealtimeListeners();
  activeSession = null;
  persistActiveSession(null);
}

export async function syncPlayerState(playerState) {
  if (!activeSession || !activeSession.runtime) return;
  const { firestoreSdk } = activeSession.runtime;
  const ref = firestoreSdk.doc(
    activeSession.runtime.db,
    'sessions',
    activeSession.code,
    'players',
    activeSession.deviceId
  );

  await firestoreSdk.setDoc(ref, {
    displayName: (playerState.displayName || 'Player').toString(),
    playbookName: (playerState.playbookName || '').toString(),
    labels: playerState.labels || {},
    conditions: playerState.conditions || {},
    potentialTrack: Array.isArray(playerState.potentialTrack) ? playerState.potentialTrack.map(Boolean).slice(0, 5) : [false, false, false, false, false],
    teamPool: Math.max(0, Number(playerState.teamPool || 0) || 0),
    lastSeen: firestoreSdk.serverTimestamp(),
  }, { merge: true });
}

export async function broadcastRollEvent(rollEvent) {
  if (!activeSession || !activeSession.runtime) return;
  const { firestoreSdk } = activeSession.runtime;
  const eventsCollection = firestoreSdk.collection(activeSession.runtime.db, 'sessions', activeSession.code, 'events');

  await firestoreSdk.addDoc(eventsCollection, {
    type: 'roll',
    fromDeviceId: activeSession.deviceId,
    fromDisplayName: (rollEvent.fromDisplayName || 'Player').toString(),
    data: {
      moveName: (rollEvent.moveName || '').toString(),
      total: Number(rollEvent.total || 0) || 0,
      tier: (rollEvent.tier || '').toString(),
      diceSum: Number(rollEvent.diceSum || 0) || 0,
      modifier: Number(rollEvent.modifier || 0) || 0,
    },
    timestamp: firestoreSdk.serverTimestamp(),
  });
}

export async function broadcastGmBroadcast(message, fromDisplayName) {
  if (!activeSession || !activeSession.runtime) return;
  const { firestoreSdk } = activeSession.runtime;
  const eventsCollection = firestoreSdk.collection(activeSession.runtime.db, 'sessions', activeSession.code, 'events');

  await firestoreSdk.addDoc(eventsCollection, {
    type: 'gm_broadcast',
    fromDeviceId: activeSession.deviceId,
    fromDisplayName: (fromDisplayName || 'GM').toString(),
    data: { message: (message || '').toString() },
    timestamp: firestoreSdk.serverTimestamp(),
  });
}
