import {
  STORAGE_KEY,
  STATE_SCHEMA_VERSION,
  LABEL_ORDER,
  POTENTIAL_BOXES,
  GM_VILLAIN_GENERATIONS,
  GM_VILLAIN_CONDITION_ORDER,
  GM_ARC_TYPES,
  GM_HOOK_TEMPLATES,
  GM_SESSION1_PLAYBOOK_PROMPTS,
  STANDARD_ADVANCEMENTS,
  ADULT_ADVANCEMENTS,
  PLAYBOOK_ADVANCEMENT_EXTRAS,
  BEACON_DRIVES,
  BEACON_DRIVE_IDS,
  BRAIN_SHAME_OPTIONS,
  DOOMED_DOOMSIGNS,
  NOVA_FLARES,
  PROTEGE_RESOURCES,
  SCION_RESPECT_ROLES,
} from './constants.js';
import { clampLabel, isPlainObject } from './utils.js';
import { normalizePlaybookFields, JOINED_PARTNER_PLAYBOOKS } from './playbook-sheet.js';

// --- GM entity factories ---
export function makeGmId(prefix) {
  const p = (prefix || 'gm').toString();
  return `${p}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export function defaultVillain() {
  return {
    id: makeGmId('villain'),
    superName: '',
    realName: '',
    generation: GM_VILLAIN_GENERATIONS[0].id,
    drive: '',
    drivePresetIndex: -1,
    conditionSlotCount: 5,
    conditions: {
      afraid: false,
      angry: false,
      guilty: false,
      hopeless: false,
      insecure: false,
    },
    customMoves: [''],
  };
}

export function defaultArc() {
  return {
    id: makeGmId('arc'),
    name: '',
    description: '',
    cast: '',
    phases: ['', '', ''],
    customMoves: '',
    arcType: 'corruption',
    subtype: 'Falling Hero',
  };
}

export function defaultHook() {
  const template = GM_HOOK_TEMPLATES[0];
  return {
    id: makeGmId('hook'),
    templateKey: template.key,
    leftLabel: template.leftLabel,
    leftImpulse: template.leftImpulse,
    rightLabel: template.rightLabel,
    rightImpulse: template.rightImpulse,
    notes: '',
  };
}

export function defaultNpc() {
  return {
    id: makeGmId('npc'),
    name: 'New NPC',
    role: '',
    influence: false,
    notes: '',
  };
}

export function defaultLocation() {
  return {
    id: makeGmId('location'),
    name: 'New Location',
    description: '',
    customMove: '',
    faction: '',
  };
}

// --- Character state ---
export let state = {
  characterName: 'New Character',
  heroName: '',
  realName: '',
  look: '',
  abilitiesText: '',
  backstoryAnswers: ['', '', '', '', ''],
  teamHistory: '',
  relationshipsText: '',
  influenceNotes: '',
  influenceOverMe: [],
  influenceIHave: [],
  potentialTrack: [false, false, false, false, false],
  advancements: { standard: [], adult: [] },
  advancementsExtraByPlaybook: {},
  playbook: '',
  labels: {
    danger: 0,
    freak: 0,
    savior: 0,
    superior: 0,
    mundane: 0,
    soldier: 0,
  },
  conditions: {
    afraid: false,
    angry: false,
    guilty: false,
    hopeless: false,
    insecure: false,
  },
  selectedMoves: [],
  otherPlaybookMoves: [],
  unlockedAdultMoves: [],
  notes: '',
  diceMode: 'virtual',
  teamPool: 0,
  ongoingMod: 0,
  forwardMod: 0,
  // per-basic-move label overrides (only used when an override is available)
  labelChoiceByBasicMove: {},
  rejectInfluenceTargetId: '',
  rejectInfluenceTargetName: '',
  lockedLabels: [],
  momentOfTruth: { unlocked: false, used: false, unlockedSecond: false, usedSecond: false, customText: '' },
  houseRulesAdultMoveOverride: false,
  advancementChoices: { labelLockApplied: false, lockedLabel: '', bonusLabel: '' },
  endOfSession: {
    completedAt: '',
    closerExplanation: '',
    selfImageExplanation: '',
    awayExplanation: '',
  },

  // Playbook edge-case state
  creation: { playbookId: '', addOneLabel: 'danger', addOneDone: true },
  playbookFields: {},
  beacon: { activeDriveIds: [], struckDriveIds: [], strikeReward: 'potential' },

  brain: { shameType: '', amendsMade: false },
  bull: { love: '', rival: '', roles: ['Defender'], heartTarget: false },

  doomed: {
    nemesis: '',
    doomTrack: [false, false, false, false, false],
    doomsigns: { darkVisions: false, infinitePowers: false, portal: false, burningBright: false, bolstered: false, custom: [] },
    sanctuary: { features: ['', '', ''], downsides: ['', ''] },
  },

  harbinger: {
    connections: [{ name: '', futureRole: '' }, { name: '', futureRole: '' }, { name: '', futureRole: '' }, { name: '', futureRole: '' }],
    notes: '',
    futureStudiesActive: false,
  },
  innocent: {
    timePeriod: 'gold_generation',
    futureSelf: '',
    futureSteps: [],
    struckSteps: [],
    pathReplacements: [],
    isNpcAntagonist: false,
  },
  janus: {
    secretIdentity: '',
    obligations: [{ name: '', boxes: [false, false, false, false] }, { name: '', boxes: [false, false, false, false] }, { name: '', boxes: [false, false, false, false] }],
    gameFaceActive: false,
  },
  joined: {
    otherHalf: '',
    influence: 'more',
    copiedPartner: false,
    shifted: false,
    partnerPlaybook: '',
    partnerMoves: [],
    bonds: ['two_of_a_kind'],
    distinctions: [],
  },

  legacy: { name: '', members: ['', ''] },
  newborn: {
    lessons: [
      { mentor: '', text: '' },
      { mentor: '', text: '' },
      { mentor: '', text: '' },
      { mentor: '', text: '' },
    ],
    creator: '',
    creatorSupport: [false, false, false, false],
    damaged: false,
  },

  nova: { burn: 0, flares: [] },
  protege: { mentor: '', resources: [false, false, false, false, false] },
  reformed: { obligations: [] },
  nomad: { pastFactions: [], influenceGivenOut: 0 },
  soldier: { personalOngoing: false, resourcesOngoing: false },

  scion: { respectTracks: [] },
  star: { audience: { loves: {}, advantages: [], demands: [] } },

  gm: {
    villains: [defaultVillain()],
    arcs: [defaultArc()],
    hooks: [defaultHook()],
    npcs: [defaultNpc()],
    locations: [defaultLocation()],
    session1: {
      selectedPlaybookId: GM_SESSION1_PLAYBOOK_PROMPTS[0]?.playbookId || '',
      entries: [''],
      notes: '',
    },
  },
};

export const DEFAULT_STATE = JSON.parse(JSON.stringify(state));

export function assertSupportedCharacterVersion(character) {
  const version = Number(character?.version ?? 0);
  if (Number.isFinite(version) && version > STATE_SCHEMA_VERSION) {
    throw new Error(`Character schema v${version} is newer than supported v${STATE_SCHEMA_VERSION}.`);
  }
}

// Allows app.js to reassign state (needed for loadStateFromStorage, importCharacterFile, resetCharacterState)
export function setState(next) {
  state = next;
}

export function adultMoveSlots(target = state) {
  const adult = target?.advancements?.adult;
  if (!Array.isArray(adult)) return 0;
  return Number(Boolean(adult[2])) + Number(Boolean(adult[3]));
}

export function hasAdultMoveAccess(target = state) {
  if (Boolean(target?.houseRulesAdultMoveOverride)) return true;
  return adultMoveSlots(target) > 0;
}

export function extraPlaybookMoveSlots(target = state) {
  const standard = target?.advancements?.standard;
  if (!Array.isArray(standard)) return 0;
  return Number(Boolean(standard[0])) + Number(Boolean(standard[1]));
}

export function extraOtherPlaybookMoveSlots(target = state) {
  const standard = target?.advancements?.standard;
  if (!Array.isArray(standard)) return 0;
  return Number(Boolean(standard[2])) + Number(Boolean(standard[3]));
}

// --- State serialization ---
export function stateForExport() {
  const out = JSON.parse(JSON.stringify(state));
  out.version = STATE_SCHEMA_VERSION;
  return out;
}

// --- State normalization ---
// NOTE: the original sanitizeExternalState called setStatus() for schema version warnings.
// That call is REMOVED here. The caller (loadStateFromStorage in app.js) must check
// next.version > STATE_SCHEMA_VERSION and call setStatus itself.
export function sanitizeExternalState(parsed) {
  if (!isPlainObject(parsed)) throw new Error('Character file must contain a JSON object at the top level.');

  const base = JSON.parse(JSON.stringify(DEFAULT_STATE));
  const next = { ...base, ...parsed };

  next.version = Number.isFinite(Number(parsed.version)) ? Number(parsed.version) : 0;

  next.labels = { ...base.labels, ...(isPlainObject(parsed.labels) ? parsed.labels : {}) };
  for (const k of Object.keys(base.labels)) {
    next.labels[k] = clampLabel(Number(next.labels[k]));
  }

  next.conditions = { ...base.conditions, ...(isPlainObject(parsed.conditions) ? parsed.conditions : {}) };
  for (const c of Object.keys(base.conditions)) {
    const value = next.conditions[c];
    next.conditions[c] = typeof value === 'string'
      ? ['true', '1', 'yes'].includes(value.trim().toLowerCase())
      : value === true || value === 1;
  }

  next.selectedMoves = Array.isArray(parsed.selectedMoves)
    ? parsed.selectedMoves.filter((x) => typeof x === 'string')
    : [];
  next.otherPlaybookMoves = Array.isArray(parsed.otherPlaybookMoves)
    ? parsed.otherPlaybookMoves
      .filter((entry) => entry && typeof entry === 'object')
      .map((entry) => ({ playbookId: (entry.playbookId ?? '').toString(), moveId: (entry.moveId ?? '').toString() }))
      .filter((entry) => entry.playbookId && entry.moveId)
      .slice(0, 2)
    : [];
  next.unlockedAdultMoves = Array.isArray(parsed.unlockedAdultMoves)
    ? Array.from(new Set(parsed.unlockedAdultMoves.filter((x) => typeof x === 'string' && x))).slice(0, 2)
    : [];

  next.teamPool = Math.max(0, Math.floor(Number(parsed.teamPool ?? 0) || 0));
  next.ongoingMod = Number.isFinite(Number(parsed.ongoingMod)) ? Number(parsed.ongoingMod) : 0;
  next.forwardMod = Number.isFinite(Number(parsed.forwardMod)) ? Number(parsed.forwardMod) : 0;
  next.playbook = typeof parsed.playbook === 'string' ? parsed.playbook : '';
  next.diceMode = parsed.diceMode === 'manual' ? 'manual' : 'virtual';
  next.labelChoiceByBasicMove = isPlainObject(parsed.labelChoiceByBasicMove) ? parsed.labelChoiceByBasicMove : {};
  next.playbookFields = normalizePlaybookFields(parsed.playbookFields);
  next.rejectInfluenceTargetId = typeof parsed.rejectInfluenceTargetId === 'string' ? parsed.rejectInfluenceTargetId : '';
  next.rejectInfluenceTargetName = typeof parsed.rejectInfluenceTargetName === 'string' ? parsed.rejectInfluenceTargetName : '';

  ensurePlaybookDataDefaults(next);

  return next;
}

// --- Playbook data defaults ---
export function ensurePlaybookDataDefaults(target) {
  if (!target || typeof target !== 'object') return;

  const normalizeChecklist = (arr) => {
    if (!Array.isArray(arr)) return [];
    return arr
      .map((x) => {
        if (typeof x === 'string') return { text: x, checked: false };
        return { text: (x?.text ?? '').toString(), checked: Boolean(x?.checked) };
      })
      .filter((x) => x.text.trim().length > 0 || x.checked);
  };

  const normalizeFixedChecklist = (arr, count) => {
    const src = Array.isArray(arr) ? arr : [];
    const mapped = src
      .map((x) => {
        if (typeof x === 'string') return { text: x, checked: false };
        return { text: (x?.text ?? '').toString(), checked: Boolean(x?.checked) };
      })
      .slice(0, count);

    while (mapped.length < count) mapped.push({ text: '', checked: false });
    return mapped;
  };

  if (typeof target.realName !== 'string') target.realName = '';
  if (typeof target.look !== 'string') target.look = '';
  if (typeof target.abilitiesText !== 'string') target.abilitiesText = '';

  if (!Array.isArray(target.backstoryAnswers)) target.backstoryAnswers = ['', '', '', '', ''];
  while (target.backstoryAnswers.length < 5) target.backstoryAnswers.push('');
  target.backstoryAnswers = target.backstoryAnswers.slice(0, 5).map((x) => (x ?? '').toString());

  if (typeof target.teamHistory !== 'string') target.teamHistory = '';
  if (typeof target.relationshipsText !== 'string') target.relationshipsText = '';
  if (typeof target.influenceNotes !== 'string') target.influenceNotes = '';

  const normalizeInfluenceEntries = (entries, includeAdult) => {
    if (!Array.isArray(entries)) return [];
    return entries
      .filter((entry) => entry && typeof entry === 'object')
      .map((entry) => ({
        id: typeof entry.id === 'string' && entry.id ? entry.id : makeGmId('influence'),
        name: (entry.name ?? '').toString(),
        notes: (entry.notes ?? '').toString(),
        ...(includeAdult ? { isAdult: Boolean(entry.isAdult) } : {}),
      }));
  };
  target.influenceOverMe = normalizeInfluenceEntries(target.influenceOverMe, true);
  target.influenceIHave = normalizeInfluenceEntries(target.influenceIHave, false);

  const labelKeys = new Set(LABEL_ORDER);
  target.lockedLabels = Array.isArray(target.lockedLabels)
    ? Array.from(new Set(target.lockedLabels.filter((key) => labelKeys.has(key))))
    : [];
  const momentOfTruth = target.momentOfTruth && typeof target.momentOfTruth === 'object' ? target.momentOfTruth : {};
  target.momentOfTruth = {
    unlocked: Boolean(momentOfTruth.unlocked),
    used: Boolean(momentOfTruth.used),
    unlockedSecond: Boolean(momentOfTruth.unlockedSecond),
    usedSecond: Boolean(momentOfTruth.usedSecond),
    customText: (momentOfTruth.customText ?? '').toString(),
  };
  target.houseRulesAdultMoveOverride = Boolean(target.houseRulesAdultMoveOverride);
  target.unlockedAdultMoves = Array.isArray(target.unlockedAdultMoves)
    ? Array.from(new Set(target.unlockedAdultMoves.filter((x) => typeof x === 'string' && x))).slice(0, 2)
    : [];
  const advancementChoices = target.advancementChoices && typeof target.advancementChoices === 'object' ? target.advancementChoices : {};
  target.advancementChoices = {
    labelLockApplied: Boolean(advancementChoices.labelLockApplied),
    lockedLabel: typeof advancementChoices.lockedLabel === 'string' ? advancementChoices.lockedLabel : '',
    bonusLabel: typeof advancementChoices.bonusLabel === 'string' ? advancementChoices.bonusLabel : '',
  };
  const endOfSession = target.endOfSession && typeof target.endOfSession === 'object' ? target.endOfSession : {};
  target.endOfSession = {
    completedAt: (endOfSession.completedAt ?? '').toString(),
    closerExplanation: (endOfSession.closerExplanation ?? '').toString(),
    selfImageExplanation: (endOfSession.selfImageExplanation ?? '').toString(),
    awayExplanation: (endOfSession.awayExplanation ?? '').toString(),
  };

  const og = Number(target.ongoingMod);
  target.ongoingMod = Number.isFinite(og) ? og : 0;
  const fm = Number(target.forwardMod);
  target.forwardMod = Number.isFinite(fm) ? fm : 0;

  if (!Array.isArray(target.potentialTrack)) target.potentialTrack = [false, false, false, false, false];
  while (target.potentialTrack.length < 5) target.potentialTrack.push(false);
  target.potentialTrack = target.potentialTrack.slice(0, 5).map((x) => Boolean(x));

  const legacyAdv = target.advancements && typeof target.advancements === 'object' ? target.advancements : {};
  target.advancements = {
    standard: Array.isArray(legacyAdv.standard) ? legacyAdv.standard.map(Boolean) : [],
    adult: Array.isArray(legacyAdv.adult) ? legacyAdv.adult.map(Boolean) : [],
  };

  while (target.advancements.standard.length < STANDARD_ADVANCEMENTS.length) target.advancements.standard.push(false);
  target.advancements.standard = target.advancements.standard.slice(0, STANDARD_ADVANCEMENTS.length);

  while (target.advancements.adult.length < ADULT_ADVANCEMENTS.length) target.advancements.adult.push(false);
  target.advancements.adult = target.advancements.adult.slice(0, ADULT_ADVANCEMENTS.length);

  if (!target.advancementsExtraByPlaybook || typeof target.advancementsExtraByPlaybook !== 'object' || Array.isArray(target.advancementsExtraByPlaybook)) {
    target.advancementsExtraByPlaybook = {};
  }

  for (const [pbId, items] of Object.entries(PLAYBOOK_ADVANCEMENT_EXTRAS)) {
    const existing = normalizeChecklist(target.advancementsExtraByPlaybook[pbId]);
    const existingByLower = new Map(existing.map((x) => [(x.text || '').toLowerCase(), Boolean(x.checked)]));
    const canonicalLower = new Set(items.map((t) => (t || '').toLowerCase()));

    const merged = items.map((text) => ({
      text,
      checked: Boolean(existingByLower.get((text || '').toLowerCase())),
    }));

    // Preserve any additional user-entered items (if present) after the canonical list.
    for (const ex of existing) {
      const key = (ex.text || '').toLowerCase();
      if (!key.trim() || canonicalLower.has(key)) continue;
      merged.push({ text: ex.text, checked: Boolean(ex.checked) });
    }

    target.advancementsExtraByPlaybook[pbId] = merged;
  }

  target.creation = {
    playbookId: target.playbook || '',
    addOneLabel: 'danger',
    addOneDone: true,
    ...(target.creation && typeof target.creation === 'object' ? target.creation : {}),
  };
  if (typeof target.creation.playbookId !== 'string') target.creation.playbookId = target.playbook || '';
  if (typeof target.creation.addOneLabel !== 'string') target.creation.addOneLabel = 'danger';
  target.creation.addOneDone = Boolean(target.creation.addOneDone);

  // Beacon: Drives (fixed list, mark 4 at a time, strike when fulfilled)
  const legacyBeacon = target.beacon && typeof target.beacon === 'object' ? target.beacon : {};
  const legacyDrives = normalizeChecklist(legacyBeacon.drives);

  target.beacon = {
    activeDriveIds: [],
    struckDriveIds: [],
    strikeReward: 'potential',
    ...(legacyBeacon && typeof legacyBeacon === 'object' ? legacyBeacon : {}),
  };

  if (!Array.isArray(target.beacon.activeDriveIds)) target.beacon.activeDriveIds = [];
  if (!Array.isArray(target.beacon.struckDriveIds)) target.beacon.struckDriveIds = [];
  if (typeof target.beacon.strikeReward !== 'string') target.beacon.strikeReward = 'potential';

  // Migrate legacy freeform drives -> activeDriveIds (best-effort text match)
  if (legacyDrives.length > 0 && target.beacon.activeDriveIds.length === 0 && target.beacon.struckDriveIds.length === 0) {
    const byLower = new Map(BEACON_DRIVES.map((d) => [d.text.toLowerCase(), d.id]));
    const words = (text) => text.replace(/[^a-z0-9]+/g, ' ').trim().split(' ').filter((word) => !['a', 'an', 'the'].includes(word)).join(' ');
    const byWords = new Map(BEACON_DRIVES.map((d) => [words(d.id.replace(/_/g, ' ')), d.id]));
    const active = [];
    for (const item of legacyDrives) {
      if (!item.checked) continue;
      const text = (item.text || '').toLowerCase();
      const id = byLower.get(text) || byWords.get(words(text));
      if (id && !active.includes(id)) active.push(id);
    }
    target.beacon.activeDriveIds = active.slice(0, 4);
  }

  // Normalize + dedupe + enforce invariants
  target.beacon.activeDriveIds = Array.from(new Set(target.beacon.activeDriveIds.filter((id) => BEACON_DRIVE_IDS.has(id)))).slice(0, 4);
  target.beacon.struckDriveIds = Array.from(new Set(target.beacon.struckDriveIds.filter((id) => BEACON_DRIVE_IDS.has(id))));
  target.beacon.activeDriveIds = target.beacon.activeDriveIds.filter((id) => !target.beacon.struckDriveIds.includes(id));

  if (target.beacon.strikeReward === 'influence') target.beacon.strikeReward = 'take_influence';
  if (!['potential', 'clear_condition', 'take_influence'].includes(target.beacon.strikeReward)) target.beacon.strikeReward = 'potential';

  // Brain (AEGIS): Shame
  const legacyBrain = target.brain && typeof target.brain === 'object' ? target.brain : {};
  target.brain = {
    shameType: '',
    amendsMade: false,
  };
  if (typeof legacyBrain.shameType === 'string') target.brain.shameType = legacyBrain.shameType;
  if (typeof legacyBrain.shame === 'string' && !target.brain.shameType) target.brain.shameType = legacyBrain.shame;
  if (typeof target.brainShame === 'string' && !target.brain.shameType) target.brain.shameType = target.brainShame;

  target.brain.shameType = (target.brain.shameType ?? '').toString();
  target.brain.amendsMade = Boolean(legacyBrain.amendsMade);

  const legacyBull = target.bull && typeof target.bull === 'object' ? target.bull : {};
  const legacyBullRole = typeof legacyBull.role === 'string'
    ? legacyBull.role
    : (typeof target.bullRole === 'string' ? target.bullRole : '');

  target.bull = {
    love: '',
    rival: '',
    roles: [],
    heartTarget: false,
    ...legacyBull,
  };

  target.bull.love = (target.bull.love ?? '').toString();
  target.bull.rival = (target.bull.rival ?? '').toString();
  target.bull.heartTarget = Boolean(target.bull.heartTarget);

  const allowedBullRoles = new Set(['Defender', 'Friend', 'Listener', 'Enabler']);
  let rolesRaw = [];
  if (Array.isArray(target.bull.roles)) {
    rolesRaw = target.bull.roles;
  } else if (legacyBullRole) {
    rolesRaw = [legacyBullRole];
  }

  const roles = rolesRaw
    .map((x) => (x ?? '').toString())
    .filter((x) => allowedBullRoles.has(x));

  target.bull.roles = Array.from(new Set(roles.length ? roles : ['Defender']));

  // Doomed: Nemesis, Doom Track, Doomsigns, Sanctuary
  const legacyDoomed = target.doomed && typeof target.doomed === 'object' ? target.doomed : {};

  const legacyDoomsignItems = normalizeChecklist(legacyDoomed.doomsigns);
  const legacySanctuary = legacyDoomed.sanctuary && typeof legacyDoomed.sanctuary === 'object' ? legacyDoomed.sanctuary : {};

  target.doomed = {
    nemesis: (legacyDoomed.nemesis ?? '').toString(),
    doomTrack: Array.isArray(legacyDoomed.doomTrack) ? legacyDoomed.doomTrack.slice(0, 5).map(Boolean) : [false, false, false, false, false],
    doomsigns: {
      darkVisions: Boolean(legacyDoomed.doomsigns?.darkVisions),
      infinitePowers: Boolean(legacyDoomed.doomsigns?.infinitePowers),
      portal: Boolean(legacyDoomed.doomsigns?.portal),
      burningBright: Boolean(legacyDoomed.doomsigns?.burningBright),
      bolstered: Boolean(legacyDoomed.doomsigns?.bolstered),
      custom: Array.isArray(legacyDoomed.doomsigns?.custom) ? legacyDoomed.doomsigns.custom.map((x) => (x ?? '').toString()).filter((s) => s.trim()) : [],
    },
    sanctuary: {
      features: Array.isArray(legacySanctuary.features) ? legacySanctuary.features.map((x) => (x ?? '').toString()).slice(0, 3) : [],
      downsides: Array.isArray(legacySanctuary.downsides) ? legacySanctuary.downsides.map((x) => (x ?? '').toString()).slice(0, 2) : [],
      notes: (legacySanctuary.notes ?? legacySanctuary.details ?? '').toString(),
    },
  };

  while (target.doomed.doomTrack.length < 5) target.doomed.doomTrack.push(false);

  // Migrate legacy doomsigns checklist into fixed doomsigns + custom list
  if (legacyDoomsignItems.length > 0) {
    const byLower = new Map(DOOMED_DOOMSIGNS.map((d) => [d.label.toLowerCase(), d.key]));
    for (const item of legacyDoomsignItems) {
      const t = (item.text ?? '').toString().trim();
      if (!t) continue;
      if (!item.checked) continue;
      const k = byLower.get(t.toLowerCase());
      if (k && k in target.doomed.doomsigns) {
        target.doomed.doomsigns[k] = true;
      } else {
        target.doomed.doomsigns.custom.push(t);
      }
    }
    target.doomed.doomsigns.custom = Array.from(new Set(target.doomed.doomsigns.custom.map((s) => s.trim()).filter(Boolean)));
  }

  // Normalize sanctuary slots
  while (target.doomed.sanctuary.features.length < 3) target.doomed.sanctuary.features.push('');
  target.doomed.sanctuary.features = target.doomed.sanctuary.features.slice(0, 3);
  while (target.doomed.sanctuary.downsides.length < 2) target.doomed.sanctuary.downsides.push('');
  target.doomed.sanctuary.downsides = target.doomed.sanctuary.downsides.slice(0, 2);

  // Harbinger: Connecting the Dots (4 connections)
  const legacyHarbinger = target.harbinger && typeof target.harbinger === 'object' ? target.harbinger : {};
  const legacyNotes = (legacyHarbinger.notes ?? legacyHarbinger.connectingDots ?? '').toString();
  const rawConnections = Array.isArray(legacyHarbinger.connections) ? legacyHarbinger.connections : [];

  target.harbinger = {
    connections: rawConnections
      .slice(0, 4)
      .map((c) => ({ name: (c?.name ?? '').toString(), futureRole: (c?.futureRole ?? '').toString() })),
    notes: legacyNotes,
    futureStudiesActive: Boolean(legacyHarbinger.futureStudiesActive),
  };
  while (target.harbinger.connections.length < 4) target.harbinger.connections.push({ name: '', futureRole: '' });

  const legacyInnocent = target.innocent && typeof target.innocent === 'object' ? target.innocent : {};
  const validPeriods = new Set(['gold_generation', 'silver_generation', 'bronze_generation']);
  const futureSteps = Array.isArray(legacyInnocent.futureSteps)
    ? Array.from(new Set(legacyInnocent.futureSteps.filter((k) => typeof k === 'string' && k))).slice(0, 5)
    : [];
  const futureStepSet = new Set(futureSteps);
  const struckSteps = Array.isArray(legacyInnocent.struckSteps)
    ? Array.from(new Set(legacyInnocent.struckSteps.filter((k) => typeof k === 'string' && futureStepSet.has(k))))
    : [];
  const pathReplacements = Array.isArray(legacyInnocent.pathReplacements)
    ? Array.from(new Set(legacyInnocent.pathReplacements.filter((k) => typeof k === 'string' && k)))
    : [];
  target.innocent = {
    timePeriod: validPeriods.has(legacyInnocent.timePeriod) ? legacyInnocent.timePeriod : 'gold_generation',
    futureSelf: (legacyInnocent.futureSelf ?? '').toString(),
    futureSteps,
    struckSteps,
    pathReplacements,
    isNpcAntagonist: Boolean(legacyInnocent.isNpcAntagonist),
  };

  const normalizeBoxes4 = (boxes) => {
    if (!Array.isArray(boxes)) return [false, false, false, false];
    const out = boxes.slice(0, 4).map(Boolean);
    while (out.length < 4) out.push(false);
    return out;
  };

  target.janus = {
    secretIdentity: '',
    obligations: [],
    gameFaceActive: false,
    ...(target.janus && typeof target.janus === 'object' ? target.janus : {}),
  };
  target.janus.secretIdentity = (target.janus.secretIdentity ?? '').toString();
  if (!Array.isArray(target.janus.obligations)) target.janus.obligations = [];
  target.janus.gameFaceActive = Boolean(target.janus.gameFaceActive);
  target.janus.obligations = target.janus.obligations
    .map((o) => ({ name: (o?.name ?? '').toString(), boxes: normalizeBoxes4(o?.boxes) }))
    .slice(0, 3);
  while (target.janus.obligations.length < 3) target.janus.obligations.push({ name: '', boxes: [false, false, false, false] });

  target.joined = {
    otherHalf: '',
    influence: 'more',
    copiedPartner: false,
    shifted: false,
    ...(target.joined && typeof target.joined === 'object' ? target.joined : {}),
  };
  target.joined.otherHalf = (target.joined.otherHalf ?? '').toString();
  target.joined.influence = target.joined.influence === 'less' ? 'less' : 'more';
  target.joined.copiedPartner = Boolean(target.joined.copiedPartner);
  target.joined.shifted = Boolean(target.joined.shifted);
  target.joined.partnerPlaybook = JOINED_PARTNER_PLAYBOOKS.includes(target.joined.partnerPlaybook) ? target.joined.partnerPlaybook : '';
  target.joined.partnerMoves = Array.isArray(target.joined.partnerMoves)
    ? [...new Set(target.joined.partnerMoves.filter((id) => typeof id === 'string'))].slice(0, 2) : [];
  const rawBonds = Array.isArray(target.joined.bonds)
    ? target.joined.bonds.filter((k) => typeof k === 'string' && k)
    : [];
  target.joined.bonds = Array.from(new Set(['two_of_a_kind', ...rawBonds]));
  target.joined.distinctions = Array.isArray(target.joined.distinctions)
    ? Array.from(new Set(target.joined.distinctions.filter((k) => typeof k === 'string' && k)))
    : [];

  // Legacy (playbook): Legacy track
  const legacyLegacy = target.legacy && typeof target.legacy === 'object' ? target.legacy : {};
  const membersRaw = Array.isArray(legacyLegacy.members) ? legacyLegacy.members : (Array.isArray(legacyLegacy.legacyMembers) ? legacyLegacy.legacyMembers : []);

  target.legacy = {
    name: (legacyLegacy.name ?? legacyLegacy.legacyName ?? '').toString(),
    members: membersRaw.map((x) => (x ?? '').toString()).slice(0, 4),
  };
  while (target.legacy.members.length < 2) target.legacy.members.push('');

  // Newborn: Lessons (4 fixed slots), Creator, Creator Support, Damaged condition
  const legacyNewborn = target.newborn && typeof target.newborn === 'object' ? target.newborn : {};
  const rawLessons = Array.isArray(legacyNewborn.lessons) ? legacyNewborn.lessons : [];
  const rawSupport = Array.isArray(legacyNewborn.creatorSupport) ? legacyNewborn.creatorSupport : [];
  const creatorSupport = [0, 1, 2, 3].map((i) => Boolean(rawSupport[i]));

  target.newborn = {
    lessons: rawLessons
      .slice(0, 4)
      .map((x) => {
        if (typeof x === 'string') return { mentor: '', text: x };
        const text = (x?.text ?? x?.lesson ?? '').toString();
        return { mentor: (x?.mentor ?? x?.teacher ?? '').toString(), text };
      }),
    creator: (legacyNewborn.creator ?? '').toString(),
    creatorSupport,
    damaged: Boolean(legacyNewborn.damaged),
  };
  while (target.newborn.lessons.length < 4) target.newborn.lessons.push({ mentor: '', text: '' });

  // Nova: Burn & Flares (fixed flare list, choose 4)
  const legacyNova = target.nova && typeof target.nova === 'object' ? target.nova : {};
  const legacyFlares = Array.isArray(legacyNova.flares) ? legacyNova.flares : [];

  target.nova = {
    burn: Number(legacyNova.burn ?? 0) || 0,
    flares: NOVA_FLARES.map((f) => ({ id: f.id, checked: false })),
  };

  // Migrate legacy freeform flare slots (best-effort match by name)
  if (legacyFlares.length > 0) {
    const byId = new Map(NOVA_FLARES.map((f) => [f.id, f.id]));
    const byName = new Map(NOVA_FLARES.map((f) => [f.text.split(':')[0].trim().toLowerCase(), f.id]));
    for (const item of legacyFlares) {
      if (!item) continue;
      const checked = Boolean(item.checked);
      if (!checked) continue;

      const id = typeof item.id === 'string' ? item.id : '';
      const text = (item.text ?? '').toString();
      const name = text.split(':')[0].trim().toLowerCase();

      const resolved = byId.get(id) || byName.get(name);
      if (!resolved) continue;

      const idx = target.nova.flares.findIndex((x) => x.id === resolved);
      if (idx >= 0) target.nova.flares[idx].checked = true;
    }
  }

  // Legacy field migration
  if (target.burn != null && (target.nova.burn === 0 || target.nova.burn == null)) {
    const b = Number(target.burn);
    if (Number.isFinite(b)) target.nova.burn = b;
  }

  // Protégé: Mentor & Resources (choose 2)
  const legacyProtege = target.protege && typeof target.protege === 'object' ? target.protege : {};
  const resRaw = legacyProtege.resources;

  target.protege = {
    mentor: (legacyProtege.mentor ?? '').toString(),
    resources: [false, false, false, false, false],
  };

  if (Array.isArray(resRaw)) {
    for (let i = 0; i < 5; i += 1) target.protege.resources[i] = Boolean(resRaw[i]);
  } else if (typeof resRaw === 'string') {
    const lower = resRaw.toLowerCase();
    const hits = [
      lower.includes('hidden base'),
      lower.includes('advanced tech'),
      lower.includes('vehicle'),
      lower.includes('file') || lower.includes('intel'),
      lower.includes('teleport') || lower.includes('transport'),
    ];
    for (let i = 0; i < 5; i += 1) target.protege.resources[i] = Boolean(hits[i]);
  }

  target.reformed = { obligations: [], ...(target.reformed && typeof target.reformed === 'object' ? target.reformed : {}) };
  if (!Array.isArray(target.reformed.obligations)) target.reformed.obligations = [];
  target.reformed.obligations = target.reformed.obligations
    .map((o) => ({ villain: (o?.villain ?? '').toString(), boxes: normalizeBoxes4(o?.boxes) }))
    .filter((o) => o.villain.trim() || o.boxes.some(Boolean));

  // Nomad: Past Encounters
  const legacyNomad = target.nomad && typeof target.nomad === 'object' ? target.nomad : {};
  const pastRaw = Array.isArray(legacyNomad.pastFactions) ? legacyNomad.pastFactions : [];
  const ig = Number(legacyNomad.influenceGivenOut);
  target.nomad = {
    pastFactions: pastRaw.map((x) => (x ?? '').toString()).filter((s) => s.trim()),
    influenceGivenOut: Number.isFinite(ig) ? Math.max(0, Math.min(6, Math.floor(ig))) : 0,
  };

  // Soldier: Ongoing bonuses
  const legacySoldier = target.soldier && typeof target.soldier === 'object' ? target.soldier : {};
  target.soldier = {
    personalOngoing: Boolean(legacySoldier.personalOngoing),
    resourcesOngoing: Boolean(legacySoldier.resourcesOngoing),
  };

  // Scion: Respect Tracks
  const legacyScion = target.scion && typeof target.scion === 'object' ? target.scion : {};
  const legacyTracks = Array.isArray(legacyScion.respectTracks) ? legacyScion.respectTracks : [];
  const legacySimple = Array.isArray(legacyScion.respect) ? legacyScion.respect : [];

  const outTracks = [];
  for (let i = 0; i < SCION_RESPECT_ROLES.length; i += 1) {
    const role = SCION_RESPECT_ROLES[i];

    const t = legacyTracks.find((x) => (x?.npcRole ?? '').toString() === role) || legacyTracks[i] || null;
    const s = legacySimple.find((x) => (x?.role ?? '').toString() === role) || legacySimple[i] || null;

    const npcName = (t?.npcName ?? t?.npc ?? s?.npc ?? '').toString();
    const track = Number(t?.track ?? (s?.checked ? 4 : 0)) || 0;
    const advancement = Boolean(t?.advancement ?? s?.advancement ?? (s?.checked && track >= 4));

    outTracks.push({ npcRole: role, npcName, track: Math.max(0, Math.min(4, Math.floor(track))), advancement });
  }

  target.scion = { respectTracks: outTracks };

  // Star: Audience (loves map, up to 2 advantages, up to 2 demands)
  const legacyStar = target.star && typeof target.star === 'object' ? target.star : {};
  const rawAudience = legacyStar.audience && typeof legacyStar.audience === 'object' && !Array.isArray(legacyStar.audience)
    ? legacyStar.audience
    : {};
  const rawLoves = rawAudience.loves && typeof rawAudience.loves === 'object' && !Array.isArray(rawAudience.loves)
    ? rawAudience.loves
    : {};
  const loves = {};
  for (const [k, v] of Object.entries(rawLoves)) {
    if (v) loves[k] = true;
  }
  const advantages = Array.isArray(rawAudience.advantages)
    ? Array.from(new Set(rawAudience.advantages.filter((k) => typeof k === 'string' && k))).slice(0, 2)
    : [];
  const demands = Array.isArray(rawAudience.demands)
    ? Array.from(new Set(rawAudience.demands.filter((k) => typeof k === 'string' && k))).slice(0, 2)
    : [];
  target.star = {
    audience: { loves, advantages, demands },
  };

  // More legacy field migrations
  if (typeof target.bullLove === 'string' && !target.bull.love) target.bull.love = target.bullLove;
  if (typeof target.bullRival === 'string' && !target.bull.rival) target.bull.rival = target.bullRival;
  if (typeof target.bullRole === 'string') {
    const r = target.bullRole.trim();
    if (r && ['Defender', 'Friend', 'Listener', 'Enabler'].includes(r) && !target.bull.roles.includes(r)) {
      target.bull.roles = [...target.bull.roles, r];
    }
  }

  // GM tools: villains, arcs, hooks, session-1 incident tracker
  const gmBase = target.gm && typeof target.gm === 'object' ? target.gm : {};

  const normalizeVillain = (src) => {
    const base = defaultVillain();
    const raw = src && typeof src === 'object' ? src : {};

    const normalized = {
      ...base,
      ...raw,
      id: typeof raw.id === 'string' && raw.id ? raw.id : makeGmId('villain'),
      superName: (raw.superName ?? '').toString(),
      realName: (raw.realName ?? '').toString(),
      generation: GM_VILLAIN_GENERATIONS.some((g) => g.id === raw.generation) ? raw.generation : base.generation,
      drive: (raw.drive ?? '').toString(),
      drivePresetIndex: Number.isInteger(raw.drivePresetIndex) ? raw.drivePresetIndex : -1,
      conditionSlotCount: Math.max(1, Math.min(5, Math.floor(Number(raw.conditionSlotCount) || 5))),
      conditions: {
        afraid: Boolean(raw.conditions?.afraid),
        angry: Boolean(raw.conditions?.angry),
        guilty: Boolean(raw.conditions?.guilty),
        hopeless: Boolean(raw.conditions?.hopeless),
        insecure: Boolean(raw.conditions?.insecure),
      },
      customMoves: Array.isArray(raw.customMoves) ? raw.customMoves.map((x) => (x ?? '').toString()) : [''],
    };

    normalized.customMoves = normalized.customMoves.slice(0, 5);
    if (normalized.customMoves.length === 0) normalized.customMoves = [''];

    for (let i = normalized.conditionSlotCount; i < GM_VILLAIN_CONDITION_ORDER.length; i += 1) {
      const key = GM_VILLAIN_CONDITION_ORDER[i];
      normalized.conditions[key] = false;
    }

    return normalized;
  };

  const normalizeArc = (src) => {
    const base = defaultArc();
    const raw = src && typeof src === 'object' ? src : {};
    const type = typeof raw.arcType === 'string' && GM_ARC_TYPES[raw.arcType] ? raw.arcType : base.arcType;
    const subtypeList = GM_ARC_TYPES[type]?.subtypes || [];

    const phasesRaw = Array.isArray(raw.phases) ? raw.phases : [];
    const phases = phasesRaw.slice(0, 3).map((x) => (x ?? '').toString());
    while (phases.length < 3) phases.push('');

    const subtypeName = (raw.subtype ?? '').toString();
    const validSubtype = subtypeList.some((s) => s.name === subtypeName)
      ? subtypeName
      : (subtypeList[0]?.name || '');

    return {
      ...base,
      ...raw,
      id: typeof raw.id === 'string' && raw.id ? raw.id : makeGmId('arc'),
      name: (raw.name ?? '').toString(),
      description: (raw.description ?? '').toString(),
      cast: (raw.cast ?? '').toString(),
      phases,
      customMoves: (raw.customMoves ?? '').toString(),
      arcType: type,
      subtype: validSubtype,
    };
  };

  const normalizeHook = (src) => {
    const base = defaultHook();
    const raw = src && typeof src === 'object' ? src : {};
    const template = GM_HOOK_TEMPLATES.find((t) => t.key === raw.templateKey) || GM_HOOK_TEMPLATES[0];

    return {
      ...base,
      ...raw,
      id: typeof raw.id === 'string' && raw.id ? raw.id : makeGmId('hook'),
      templateKey: template.key,
      leftLabel: (raw.leftLabel ?? template.leftLabel).toString(),
      leftImpulse: (raw.leftImpulse ?? template.leftImpulse).toString(),
      rightLabel: (raw.rightLabel ?? template.rightLabel).toString(),
      rightImpulse: (raw.rightImpulse ?? template.rightImpulse).toString(),
      notes: (raw.notes ?? '').toString(),
    };
  };

  const normalizeNpc = (src) => {
    const base = defaultNpc();
    const raw = src && typeof src === 'object' ? src : {};

    return {
      ...base,
      id: typeof raw.id === 'string' && raw.id ? raw.id : makeGmId('npc'),
      name: (raw.name ?? '').toString(),
      role: (raw.role ?? '').toString(),
      influence: Boolean(raw.influence),
      notes: (raw.notes ?? '').toString(),
    };
  };

  const normalizeLocation = (src) => {
    const base = defaultLocation();
    const raw = src && typeof src === 'object' ? src : {};

    return {
      ...base,
      id: typeof raw.id === 'string' && raw.id ? raw.id : makeGmId('location'),
      name: (raw.name ?? '').toString(),
      description: (raw.description ?? '').toString(),
      customMove: (raw.customMove ?? '').toString(),
      faction: (raw.faction ?? '').toString(),
    };
  };

  const sessionBase = gmBase.session1 && typeof gmBase.session1 === 'object' ? gmBase.session1 : {};
  const validPlaybookPrompt = GM_SESSION1_PLAYBOOK_PROMPTS.some((p) => p.playbookId === sessionBase.selectedPlaybookId)
    ? sessionBase.selectedPlaybookId
    : (GM_SESSION1_PLAYBOOK_PROMPTS[0]?.playbookId || '');

  const entriesRaw = Array.isArray(sessionBase.entries)
    ? sessionBase.entries.map((x) => (x ?? '').toString())
    : [''];
  const entries = entriesRaw.slice(0, 20);
  if (entries.length === 0) entries.push('');

  const villains = Array.isArray(gmBase.villains) ? gmBase.villains.map(normalizeVillain) : [defaultVillain()];
  const arcs = Array.isArray(gmBase.arcs) ? gmBase.arcs.map(normalizeArc) : [defaultArc()];
  const hooks = Array.isArray(gmBase.hooks) ? gmBase.hooks.map(normalizeHook) : [defaultHook()];
  const npcs = Array.isArray(gmBase.npcs) ? gmBase.npcs.map(normalizeNpc) : [defaultNpc()];
  const locations = Array.isArray(gmBase.locations) ? gmBase.locations.map(normalizeLocation) : [defaultLocation()];

  target.gm = {
    villains: villains.length ? villains : [defaultVillain()],
    arcs: arcs.length ? arcs : [defaultArc()],
    hooks: hooks.length ? hooks : [defaultHook()],
    npcs: npcs.length ? npcs : [defaultNpc()],
    locations: locations.length ? locations : [defaultLocation()],
    session1: {
      selectedPlaybookId: validPlaybookPrompt,
      entries,
      notes: (sessionBase.notes ?? '').toString(),
    },
  };
}
