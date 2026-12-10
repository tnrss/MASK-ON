import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
} from '@firebase/rules-unit-testing';
import {
  addDoc,
  collection,
  doc,
  getDoc,
  getDocs,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';

const PROJECT_ID = 'demo-mask-on-rules';
const SESSION_CODE = 'NOVA-HERO-ABCD';
const GM_UID = 'gm-user';
const PLAYER_UID = 'player-user';

let testEnv;

test.before(async () => {
  const rules = await readFile(new URL('../firestore.rules', import.meta.url), 'utf8');
  testEnv = await initializeTestEnvironment({
    projectId: PROJECT_ID,
    firestore: { rules },
  });
});

test.after(async () => {
  await testEnv?.cleanup();
});

test('Firestore session rules enforce participant and GM boundaries', async () => {
  await testEnv.clearFirestore();

  const gmDb = testEnv.authenticatedContext(GM_UID).firestore();
  const playerDb = testEnv.authenticatedContext(PLAYER_UID).firestore();
  const outsiderDb = testEnv.authenticatedContext('outsider-user').firestore();
  const newcomerDb = testEnv.authenticatedContext('new-player').firestore();

  const sessionRef = doc(gmDb, 'sessions', SESSION_CODE);
  await assertSucceeds(setDoc(sessionRef, {
    gmDeviceId: GM_UID,
    sessionName: 'Rules test session',
    status: 'active',
    createdAt: serverTimestamp(),
  }));

  const playerRecord = (displayName) => ({
    displayName,
    playbookName: 'The Beacon',
    labels: { danger: 1, freak: 0, savior: 0, superior: 0, mundane: 0 },
    conditions: { afraid: false, angry: false, guilty: false, hopeless: false, insecure: false },
    potentialTrack: [false, false, false, false, false],
    teamPool: 2,
    lastSeen: serverTimestamp(),
  });

  await assertSucceeds(setDoc(doc(gmDb, 'sessions', SESSION_CODE, 'players', GM_UID), playerRecord('GM')));
  await assertSucceeds(setDoc(doc(playerDb, 'sessions', SESSION_CODE, 'players', PLAYER_UID), playerRecord('Player')));
  await assertFails(setDoc(doc(playerDb, 'sessions', SESSION_CODE, 'players', 'another-user'), playerRecord('Impersonator')));

  assert.ok((await assertSucceeds(getDoc(doc(gmDb, 'sessions', SESSION_CODE)))).exists());
  assert.ok((await assertSucceeds(getDoc(doc(playerDb, 'sessions', SESSION_CODE)))).exists());

  const rollEvent = (fromDeviceId, fromDisplayName) => ({
    type: 'roll',
    fromDeviceId,
    fromDisplayName,
    data: { moveName: 'Directly Engage a Threat', total: 8, tier: '7-9', diceSum: 7, modifier: 1 },
    timestamp: serverTimestamp(),
  });
  const eventsPath = ['sessions', SESSION_CODE, 'events'];
  await assertSucceeds(addDoc(collection(gmDb, ...eventsPath), rollEvent(GM_UID, 'GM')));
  await assertSucceeds(addDoc(collection(playerDb, ...eventsPath), rollEvent(PLAYER_UID, 'Player')));

  const gmBroadcast = {
    type: 'gm_broadcast',
    fromDeviceId: GM_UID,
    fromDisplayName: 'GM',
    data: { message: 'Scene change' },
    timestamp: serverTimestamp(),
  };
  await assertSucceeds(addDoc(collection(gmDb, ...eventsPath), gmBroadcast));

  const gmPlayers = await assertSucceeds(getDocs(collection(gmDb, 'sessions', SESSION_CODE, 'players')));
  const playerPlayers = await assertSucceeds(getDocs(collection(playerDb, 'sessions', SESSION_CODE, 'players')));
  assert.equal(gmPlayers.size, 2);
  assert.equal(playerPlayers.size, 2);

  const gmEvents = await assertSucceeds(getDocs(collection(gmDb, ...eventsPath)));
  const playerEvents = await assertSucceeds(getDocs(collection(playerDb, ...eventsPath)));
  assert.equal(gmEvents.size, 3);
  assert.equal(playerEvents.size, 3);

  await assertFails(getDoc(doc(outsiderDb, 'sessions', SESSION_CODE)));
  await assertFails(getDocs(collection(outsiderDb, 'sessions', SESSION_CODE, 'players')));
  await assertFails(getDocs(collection(outsiderDb, ...eventsPath)));

  await assertFails(addDoc(collection(playerDb, ...eventsPath), {
    ...gmBroadcast,
    fromDeviceId: PLAYER_UID,
  }));
  await assertFails(updateDoc(doc(playerDb, 'sessions', SESSION_CODE), {
    status: 'ended',
    endedAt: serverTimestamp(),
  }));

  await assertSucceeds(updateDoc(sessionRef, {
    status: 'ended',
    endedAt: serverTimestamp(),
  }));
  await assertFails(setDoc(doc(newcomerDb, 'sessions', SESSION_CODE, 'players', 'new-player'), playerRecord('Late joiner')));
});
