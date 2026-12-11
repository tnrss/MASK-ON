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
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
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
    teamPool: 1,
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
  await assertSucceeds(updateDoc(doc(playerDb, 'sessions', SESSION_CODE), { teamPool: 3 }));
  assert.equal((await assertSucceeds(getDoc(sessionRef))).data().teamPool, 3);
  await assertFails(updateDoc(doc(playerDb, 'sessions', SESSION_CODE), { status: 'ended' }));
  await assertFails(updateDoc(doc(playerDb, 'sessions', SESSION_CODE), { gmDeviceId: PLAYER_UID }));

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
  await assertSucceeds(addDoc(collection(playerDb, ...eventsPath), {
    type: 'team_spend',
    fromDeviceId: PLAYER_UID,
    fromDisplayName: 'Player',
    data: { spendType: 'help', targetUid: GM_UID, targetName: 'GM', amount: 1, bonus: 1, teamPool: 2 },
    timestamp: serverTimestamp(),
  }));
  await assertSucceeds(addDoc(collection(playerDb, ...eventsPath), {
    type: 'team_spend',
    fromDeviceId: PLAYER_UID,
    fromDisplayName: 'Player',
    data: { spendType: 'self', targetUid: PLAYER_UID, targetName: 'Player', amount: 2, bonus: 2, teamPool: 1 },
    timestamp: serverTimestamp(),
  }));
  await assertSucceeds(addDoc(collection(playerDb, ...eventsPath), {
    type: 'character_update',
    fromDeviceId: PLAYER_UID,
    fromDisplayName: 'Player',
    data: { message: 'completed end of session' },
    timestamp: serverTimestamp(),
  }));

  const gmPlayers = await assertSucceeds(getDocs(collection(gmDb, 'sessions', SESSION_CODE, 'players')));
  const playerPlayers = await assertSucceeds(getDocs(collection(playerDb, 'sessions', SESSION_CODE, 'players')));
  assert.equal(gmPlayers.size, 2);
  assert.equal(playerPlayers.size, 2);

  const gmEvents = await assertSucceeds(getDocs(collection(gmDb, ...eventsPath)));
  const playerEvents = await assertSucceeds(getDocs(collection(playerDb, ...eventsPath)));
  assert.equal(gmEvents.size, 6);
  assert.equal(playerEvents.size, 6);

  await assertFails(getDoc(doc(outsiderDb, 'sessions', SESSION_CODE)));
  await assertFails(getDocs(collection(outsiderDb, 'sessions', SESSION_CODE, 'players')));
  await assertFails(getDocs(collection(outsiderDb, ...eventsPath)));

  await assertFails(addDoc(collection(playerDb, ...eventsPath), {
    ...gmBroadcast,
    fromDeviceId: PLAYER_UID,
  }));
  await assertFails(addDoc(collection(playerDb, 'sessions', SESSION_CODE, 'commands'), {
    targetUid: GM_UID,
    type: 'inflict_condition',
    payload: { condition: 'afraid' },
    createdBy: PLAYER_UID,
    status: 'pending',
    createdAt: serverTimestamp(),
  }));
  await assertFails(updateDoc(doc(playerDb, 'sessions', SESSION_CODE), {
    status: 'ended',
    endedAt: serverTimestamp(),
  }));

  const commandRef = doc(gmDb, 'sessions', SESSION_CODE, 'commands', 'condition-command');
  await assertSucceeds(setDoc(commandRef, {
    targetUid: PLAYER_UID,
    type: 'inflict_condition',
    payload: { condition: 'afraid', reason: 'Smoke rules test' },
    createdBy: GM_UID,
    status: 'pending',
    createdAt: serverTimestamp(),
  }));
  await assertSucceeds(setDoc(doc(gmDb, 'sessions', SESSION_CODE, 'commands', 'shift-command'), {
    targetUid: PLAYER_UID,
    type: 'shift_labels',
    payload: { upLabel: 'danger', downLabel: 'freak', reason: 'Story consequence' },
    createdBy: GM_UID,
    status: 'pending',
    createdAt: serverTimestamp(),
  }));
  await assertSucceeds(setDoc(doc(gmDb, 'sessions', SESSION_CODE, 'commands', 'roll-command'), {
    targetUid: PLAYER_UID,
    type: 'prompt_roll',
    payload: { moveId: 'take_a_powerful_blow', npcName: 'Doctor Infinity' },
    createdBy: GM_UID,
    status: 'pending',
    createdAt: serverTimestamp(),
  }));
  assert.ok((await assertSucceeds(getDoc(doc(playerDb, 'sessions', SESSION_CODE, 'commands', 'condition-command')))).exists());
  await assertFails(getDoc(doc(outsiderDb, 'sessions', SESSION_CODE, 'commands', 'condition-command')));
  const playerCommands = await assertSucceeds(getDocs(query(
    collection(playerDb, 'sessions', SESSION_CODE, 'commands'),
    where('targetUid', '==', PLAYER_UID),
  )));
  assert.equal(playerCommands.size, 3);
  await assertSucceeds(updateDoc(doc(playerDb, 'sessions', SESSION_CODE, 'commands', 'condition-command'), {
    status: 'resolved',
    resolvedAt: serverTimestamp(),
  }));
  await assertFails(updateDoc(doc(outsiderDb, 'sessions', SESSION_CODE, 'commands', 'condition-command'), {
    status: 'dismissed',
  }));

  await assertSucceeds(updateDoc(sessionRef, {
    status: 'ended',
    endedAt: serverTimestamp(),
  }));
  await assertFails(updateDoc(doc(playerDb, 'sessions', SESSION_CODE), { teamPool: 9 }));
  await assertFails(addDoc(collection(gmDb, ...eventsPath), rollEvent(GM_UID, 'GM')));
  await assertFails(setDoc(doc(gmDb, 'sessions', SESSION_CODE, 'commands', 'late-command'), {
    targetUid: PLAYER_UID,
    type: 'inflict_condition',
    payload: { condition: 'afraid' },
    createdBy: GM_UID,
    status: 'pending',
    createdAt: serverTimestamp(),
  }));
  await assertFails(setDoc(doc(newcomerDb, 'sessions', SESSION_CODE, 'players', 'new-player'), playerRecord('Late joiner')));
});
