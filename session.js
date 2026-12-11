import { initFirebaseRuntime } from './firebase-config.js';

const ACTIVE_SESSION_KEY = 'masks_active_session';
const SESSION_WORDS = [
  'NOVA', 'BULL', 'BEACON', 'DOOMED', 'JANUS', 'LEGACY',
  'PROTEGE', 'INNOCENT', 'OUTSIDER', 'DELINQUENT', 'BRAIN',
  'HARBINGER', 'NEWBORN', 'REFORMED', 'SCION', 'STAR',
  'SOLDIER', 'NOMAD',
];
const SESSION_CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
export const REFERENCE_EVENT_PREFIX = 'MASK-ON:reference-url:';

let activeSession = null;
let unsubscribers = [];
let eventsPrimed = false;
let seenEventIds = new Set();
let lastCommands = [];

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
  lastCommands = [];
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
      activeSession.teamPool = Math.max(0, Math.floor(Number(data.teamPool ?? 1) || 0));
      options?.onSessionUpdate?.(data);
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
        for (const event of newEvents) options?.onEvent?.({ ...event, isHistory: true });
      } else {
        for (const event of newEvents) options?.onEvent?.(event);
      }
    })
  );

  const broadcastsRef = firestoreSdk.query(
    firestoreSdk.collection(activeSession.runtime.db, 'sessions', code, 'events'),
    firestoreSdk.where('type', '==', 'gm_broadcast')
  );
  unsubscribers.push(firestoreSdk.onSnapshot(broadcastsRef, (snapshot) => {
    let latest = null;
    snapshot.forEach((doc) => {
      const data = doc.data();
      const message = data.data?.message;
      if (typeof message !== 'string' || !message.startsWith(REFERENCE_EVENT_PREFIX) || !data.timestamp) return;
      const time = data.timestamp.toMillis();
      if (!latest || time > latest.time || (time === latest.time && doc.id > latest.id)) {
        latest = { time, id: doc.id, url: message.slice(REFERENCE_EVENT_PREFIX.length) };
      }
    });
    if (latest) options?.onReferenceUpdate?.(latest.url);
  }, (error) => {
    console.error('Shared reference listener failed', error);
    options?.onReferenceError?.(error);
  }));

  const commandsRef = firestoreSdk.query(
    firestoreSdk.collection(activeSession.runtime.db, 'sessions', code, 'commands'),
    firestoreSdk.where('targetUid', '==', deviceId),
    firestoreSdk.limit(20)
  );
  unsubscribers.push(
    firestoreSdk.onSnapshot(commandsRef, (snapshot) => {
      lastCommands = [];
      snapshot.forEach((doc) => {
        const command = { id: doc.id, ...doc.data() };
        if (command.status === 'pending') lastCommands.push(command);
      });
      lastCommands.sort((a, b) => {
        const time = (item) => item?.createdAt?.toMillis?.() ?? 0;
        return time(b) - time(a);
      });
      options?.onCommandsUpdate?.(lastCommands);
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
    teamPool: activeSession.teamPool ?? 1,
  };
}

export function inSession() {
  return Boolean(activeSession?.code);
}

export function isRealtimeEnabled() {
  return Boolean(activeSession?.runtime);
}

export async function createSession({ sessionName, deviceId, onPlayerCount, onPlayersUpdate, onEvent, onSessionStatus, onSessionUpdate, onCommandsUpdate, onReferenceUpdate, onReferenceError }) {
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
    teamPool: 1,
    createdAt: firestoreSdk.serverTimestamp(),
  });

  activeSession = {
    code: chosenCode,
    role: 'gm',
    deviceId,
    runtime,
    status: 'active',
    teamPool: 1,
  };
  persistActiveSession(activeSession);
  await attachRealtimeListeners({ onPlayerCount, onPlayersUpdate, onEvent, onSessionStatus, onSessionUpdate, onCommandsUpdate, onReferenceUpdate, onReferenceError });

  return { sessionCode: chosenCode };
}

export async function joinSession({ sessionCode, deviceId, onPlayerCount, onPlayersUpdate, onEvent, onSessionStatus, onSessionUpdate, onCommandsUpdate, onReferenceUpdate, onReferenceError }) {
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
    teamPool: Math.max(0, Math.floor(Number(sessionData.teamPool ?? 1) || 0)),
  };
  persistActiveSession(activeSession);

  await attachRealtimeListeners({ onPlayerCount, onPlayersUpdate, onEvent, onSessionStatus, onSessionUpdate, onCommandsUpdate, onReferenceUpdate, onReferenceError });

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

export async function adjustSharedTeamPool(delta, reason = 'manual', fromDisplayName = 'Player', bonus = 1) {
  if (!activeSession?.runtime || !activeSession.code) throw new Error('No live session is active.');
  const { firestoreSdk } = activeSession.runtime;
  const sessionRef = firestoreSdk.doc(activeSession.runtime.db, 'sessions', activeSession.code);
  const amount = Math.trunc(Number(delta) || 0);
  if (!amount) return activeSession.teamPool ?? 1;

  const result = await firestoreSdk.runTransaction(activeSession.runtime.db, async (transaction) => {
    const snapshot = await transaction.get(sessionRef);
    if (!snapshot.exists() || snapshot.data()?.status !== 'active') throw new Error('Session is not active.');
    const current = Math.max(0, Math.floor(Number(snapshot.data()?.teamPool ?? 1) || 0));
    const updated = Math.max(0, current + amount);
    if (updated === current) return { current, updated, delta: 0 };
    transaction.update(sessionRef, { teamPool: updated });
    return { current, updated, delta: updated - current };
  });

  activeSession.teamPool = result.updated;
  if (!result.delta) return result.updated;
  if (reason === 'selfish') {
    await writeSessionEvent({
      type: 'team_spend',
      fromDisplayName,
      data: { spendType: 'self', targetUid: activeSession.deviceId, targetName: fromDisplayName, amount: Math.abs(result.delta), bonus: Number(bonus) || 1, teamPool: result.updated },
    });
  } else {
    await writeSessionEvent({
      type: 'team_change',
      fromDisplayName,
      data: { delta: result.delta, teamPool: result.updated, reason },
    });
  }
  return result.updated;
}

export async function spendSharedTeamFor(targetUid, targetName, fromDisplayName = 'Player') {
  if (!activeSession?.runtime || !activeSession.code) throw new Error('No live session is active.');
  const { firestoreSdk } = activeSession.runtime;
  const sessionRef = firestoreSdk.doc(activeSession.runtime.db, 'sessions', activeSession.code);

  const next = await firestoreSdk.runTransaction(activeSession.runtime.db, async (transaction) => {
    const snapshot = await transaction.get(sessionRef);
    if (!snapshot.exists() || snapshot.data()?.status !== 'active') throw new Error('Session is not active.');
    const current = Math.max(0, Math.floor(Number(snapshot.data()?.teamPool ?? 1) || 0));
    if (current < 1) throw new Error('There is no Team left in the shared pool.');
    transaction.update(sessionRef, { teamPool: current - 1 });
    return current - 1;
  });

  activeSession.teamPool = next;
  await writeSessionEvent({
    type: 'team_spend',
    fromDisplayName,
    data: { spendType: 'help', targetUid, targetName: (targetName || 'teammate').toString(), amount: 1, bonus: 1, teamPool: next },
  });
  return next;
}

export async function sendGmCommand({ targetUid, type, payload = {} }) {
  if (!activeSession?.runtime || activeSession.role !== 'gm') throw new Error('Only the GM can send targeted prompts.');
  if (!targetUid) throw new Error('Choose a player for this prompt.');
  const { firestoreSdk } = activeSession.runtime;
  const commands = firestoreSdk.collection(activeSession.runtime.db, 'sessions', activeSession.code, 'commands');
  const ref = firestoreSdk.doc(commands);
  await firestoreSdk.setDoc(ref, {
    targetUid,
    type,
    payload,
    createdBy: activeSession.deviceId,
    status: 'pending',
    createdAt: firestoreSdk.serverTimestamp(),
  });
  return ref.id;
}

export async function resolveGmCommand(commandId, status) {
  if (!activeSession?.runtime || !activeSession.code) throw new Error('No live session is active.');
  if (!['resolved', 'dismissed'].includes(status)) throw new Error('Invalid prompt status.');
  const { firestoreSdk } = activeSession.runtime;
  const ref = firestoreSdk.doc(activeSession.runtime.db, 'sessions', activeSession.code, 'commands', commandId);
  await firestoreSdk.updateDoc(ref, { status, resolvedAt: firestoreSdk.serverTimestamp() });
}

async function writeSessionEvent({ type, data, fromDisplayName = 'Player' }) {
  if (!activeSession?.runtime || !activeSession.code) return;
  const { firestoreSdk } = activeSession.runtime;
  const events = firestoreSdk.collection(activeSession.runtime.db, 'sessions', activeSession.code, 'events');
  await firestoreSdk.addDoc(events, {
    type,
    fromDeviceId: activeSession.deviceId,
    fromDisplayName: (fromDisplayName || 'Player').toString(),
    data,
    timestamp: firestoreSdk.serverTimestamp(),
  });
}

export async function broadcastCharacterUpdate(message, fromDisplayName = 'Player') {
  await writeSessionEvent({
    type: 'character_update',
    fromDisplayName,
    data: { message: (message || '').toString() },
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
  await firestoreSdk.addDoc(firestoreSdk.collection(activeSession.runtime.db, 'sessions', activeSession.code, 'events'), {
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
