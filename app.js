import {
  STORAGE_KEY,
  UI_LEFT_WIDTH_KEY,
  UI_RULES_OPEN_KEY,
  UI_THEME_KEY,
  REFERENCE_PDF_URL_KEY,
  STATE_SCHEMA_VERSION,
  LABEL_MIN,
  LABEL_MAX,
  LABEL_ORDER,
  LABEL_DISPLAY,
  POTENTIAL_BOXES,
  STANDARD_ADVANCEMENTS,
  ADULT_ADVANCEMENTS,
  GM_SHEET_CORE_SECTIONS,
  GM_HARD_MOVE_EXAMPLES,
  PLAYBOOK_ADVANCEMENT_EXTRAS,
  SPECIAL_MOVES,
  BASIC_MOVE_LABEL_OVERRIDES,
  BEACON_DRIVES,
  BEACON_DRIVE_IDS,
  BRAIN_SHAME_OPTIONS,
  DOOMED_DOOMSIGNS,
  NOVA_FLARES,
  PROTEGE_RESOURCES,
  SCION_RESPECT_ROLES,
  PLAYBOOK_ABILITY_SUGGESTIONS,
  PLAYBOOK_BACKSTORY_QUESTIONS,
  PLAYBOOK_NARRATIVE_PROMPTS,
  D6_FACE_WORD,
  COMMON_CONDITION_CLEARING,
  CONDITION_CLEARING_TRIGGERS,
  END_OF_SESSION_QUESTIONS,
} from './constants.js';
import { gameData, setGameData } from './data.js';
import {
  state,
  DEFAULT_STATE,
  setState,
  sanitizeExternalState,
  stateForExport,
  ensurePlaybookDataDefaults,
  hasAdultMoveAccess,
  extraPlaybookMoveSlots,
  extraOtherPlaybookMoveSlots,
} from './state.js';
import {
  clampLabel, isPlainObject, getMarkedConditionCount, safeFilename,
  planLabelShift, normalizeManualDiceTotal, markPotentialTrack, applyRejectInfluenceOutcome,
} from './mechanics.js';
import {
  getMoveNameById,
  getRollContext as buildRollContext,
  roll2d6,
  tierForTotal,
  badgeForTier,
} from './roll.js';
import { renderRulesReferencePanel, renderGmReferencePanel } from './ui/rules-reference.js';
import { initUiContext } from './ui/context.js';
import { renderGmTools } from './ui/gm-tools.js';
import { renderPartyDashboard } from './ui/party-dashboard.js';
import { isFirebaseConfigured } from './firebase-config.js';
import { initIdentity, getDeviceId, getDisplayName, setDisplayName, getIdentityMode } from './identity.js';
import {
  createSession,
  joinSession,
  leaveSession,
  endSession,
  syncPlayerState,
  broadcastRollEvent,
  broadcastGmBroadcast,
  getActiveSession,
  inSession,
  getStoredSessionHint,
  adjustSharedTeamPool,
  spendSharedTeamFor,
  sendGmCommand,
  resolveGmCommand,
  REFERENCE_EVENT_PREFIX,
} from './session.js';

const TOAST_DEFAULT_MS = 3000;

let toastTimerSeq = 0;
let confirmResolver = null;
let realtimePlayerCount = 0;
let realtimePlayers = [];
let realtimeEvents = [];
let sharedTeamPool = 1;
let pendingGmCommands = [];
let conditionMarkResolver = null;
let endSessionStep = 0;
let endSessionDraft = {};
let sharedReferenceUrl = null;
let previousView = 'home';

const STAR_AUDIENCE_LOVES = [
  { key: 'just_like_them', label: "You're just like them" },
  { key: 'stunning_unique_beautiful', label: "You're stunning, unique, and beautiful" },
  { key: 'dangerous_bad_seed', label: "You're a dangerous person, a bad seed" },
  { key: 'charming_well_spoken_smart', label: "You're charming, well-spoken, and smart" },
  { key: 'noble_warrior_for_justice', label: "You're a noble warrior for justice" },
  { key: 'firebrand_rabble_rouser', label: "You're a firebrand, a rabble rouser" },
];

const STAR_AUDIENCE_ADVANTAGES = [
  { key: 'utterly_devoted', label: 'Your audience is utterly devoted to you' },
  { key: 'earn_a_lot_of_money', label: 'You earn a lot of money from their interest' },
  { key: 'easily_speak_any_time', label: 'You can easily speak to them at any time' },
  { key: 'major_hero_endorsement', label: "You have a major hero's endorsement" },
  { key: 'pr_agent', label: 'You have a PR agent to handle your audience' },
  { key: 'wider_audience', label: 'You have a much wider audience' },
];

const STAR_AUDIENCE_DEMANDS = [
  { key: 'constant_stimulation', label: 'They require constant stimulation' },
  { key: 'major_acts_of_heroism', label: 'They require major acts of heroism' },
  { key: 'perfection', label: 'They require perfection - no mistakes' },
  { key: 'frequent_drama', label: 'They require frequent bouts of drama' },
  { key: 'novelty', label: 'They require novelty and brand new action' },
  { key: 'chemistry_with_allies', label: 'They require chemistry with your allies' },
];

const INNOCENT_TIME_PERIODS = [
  { key: 'gold_generation', label: "The '40s-'50s: Gold Generation" },
  { key: 'silver_generation', label: "The '60s-'70s: Silver Generation" },
  { key: 'bronze_generation', label: "The '80s-'90s: Bronze Generation" },
];

const INNOCENT_FUTURE_STEPS = [
  { key: 'lost_someone', label: 'They lost someone they cared about deeply' },
  { key: 'failed_noble_pursuit', label: 'They failed horrifically in a noble pursuit or cause' },
  { key: 'committed_major_crime', label: 'They committed a major crime' },
  { key: 'betrayed_close_ally', label: 'They betrayed a close friend or ally' },
  { key: 'won_at_enormous_cost', label: 'They won a victory at enormous cost' },
  { key: 'killed_someone', label: 'They killed someone' },
  { key: 'publicly_battled_hero', label: 'They publicly battled another hero' },
  { key: 'injured_innocent', label: 'They injured an innocent' },
];

const INNOCENT_PATH_REPLACEMENTS = [
  {
    key: 'replace_comfort_or_support',
    title: 'Replace comfort or support',
    name: 'Cold Dismiss',
    description: 'When you coldly dismiss someone, roll + Mundane. On a hit, they mark a condition or leave you alone, their choice. On a 7-9, they can also choose to inflict a condition on you.',
  },
  {
    key: 'replace_defend_someone',
    title: 'Replace defend someone',
    name: 'Aggressive Defense',
    description: 'When you aggressively defend a large group or area, roll + Savior. On a hit, you create an opportunity for yourself to press the attack, and take +1 forward to pursue it. On a 10+, the collateral damage is minimal.',
  },
  {
    key: 'replace_provoke_someone',
    title: 'Replace provoke someone',
    name: 'Threaten',
    description: 'When you threaten someone, say what you want them to do and roll + Superior. On a hit, they either do it or they are put at a significant disadvantage against you, their choice. On a 10+, either way they mark a condition, your choice.',
  },
  {
    key: 'replace_reject_influence',
    title: "Replace reject someone's Influence",
    name: 'Spit in the Face',
    description: "When you spit in the face of guidance or Influence, roll + 2. On a hit, take away their Influence over you or clear a condition, your choice. On a 7-9, you both take a powerful blow from the intensity of your words.",
  },
];

const JOINED_BONDS = [
  { key: 'two_of_a_kind', label: 'Two of a kind (automatic)' },
  { key: 'mirror_mirror', label: 'Mirror, mirror' },
  { key: 'fastball_special', label: 'Fastball special' },
  { key: 'powers_activate', label: 'Powers, activate!' },
  { key: 'internal_strife', label: 'Internal strife' },
  { key: 'shouldering_the_burden', label: 'Shouldering the burden' },
  { key: 'going_solo', label: 'Going solo' },
  { key: 'four_eyes_are_better', label: 'Four eyes are better' },
];

const JOINED_DISTINCTIONS = [
  { key: 'my_way', label: 'My way now' },
  { key: 'fractured_sync', label: 'Fractured sync' },
  { key: 'independent_instincts', label: 'Independent instincts' },
  { key: 'separate_paths', label: 'Separate paths' },
];

const NEWBORN_LESSON_PROMPTS = [
  'I am',
  'A superhero should',
  'Always',
  'Never',
];

const NEWBORN_CREATOR_SUPPORT = [
  'Secret information',
  'Access to instruments, weapons, or resources',
  'A way to temporarily boost or expand your powers',
  'Official and explicit backing',
];

const els = {
  appStatus: document.getElementById('appStatus'),
  themeToggle: document.getElementById('themeToggle'),
  sessionPanel: document.getElementById('sessionPanel'),
  sessionStatus: document.getElementById('sessionStatus'),
  sessionIdentity: document.getElementById('sessionIdentity'),
  sessionCreate: document.getElementById('sessionCreate'),
  sessionJoin: document.getElementById('sessionJoin'),
  sessionLeave: document.getElementById('sessionLeave'),
  characterName: document.getElementById('characterName'),
  heroName: document.getElementById('heroName'),
  realName: document.getElementById('realName'),
  look: document.getElementById('look'),
  abilitiesText: document.getElementById('abilities'),
  abilitiesSuggestedHint: document.getElementById('abilitiesSuggestedHint'),
  backstory1: document.getElementById('backstory1'),
  backstory2: document.getElementById('backstory2'),
  backstory3: document.getElementById('backstory3'),
  backstory4: document.getElementById('backstory4'),
  backstory5: document.getElementById('backstory5'),
  backstoryLabel1: document.getElementById('backstoryLabel1'),
  backstoryLabel2: document.getElementById('backstoryLabel2'),
  backstoryLabel3: document.getElementById('backstoryLabel3'),
  backstoryLabel4: document.getElementById('backstoryLabel4'),
  backstoryLabel5: document.getElementById('backstoryLabel5'),
  teamHistoryLabel: document.getElementById('teamHistoryLabel'),
  teamHistory: document.getElementById('teamHistory'),
  relationshipsText: document.getElementById('relationships'),
  relationshipsPromptHint: document.getElementById('relationshipsPromptHint'),
  influenceNotes: document.getElementById('influence'),
  influenceOverMe: document.getElementById('influenceOverMe'),
  influenceIHave: document.getElementById('influenceIHave'),
  influencePromptHint: document.getElementById('influencePromptHint'),
  playbook: document.getElementById('playbook'),
  labels: document.getElementById('labels'),
  shiftUp: document.getElementById('shiftUp'),
  shiftDown: document.getElementById('shiftDown'),
  applyShift: document.getElementById('applyShift'),
  conditions: document.getElementById('conditions'),
  commonConditionClearHint: document.getElementById('commonConditionClearHint'),
  playbookEdgeArea: document.getElementById('playbookEdgeArea'),
  playbookMoves: document.getElementById('playbookMoves'),
  potentialTrack: document.getElementById('potentialTrack'),
  potentialHint: document.getElementById('potentialHint'),
  advancements: document.getElementById('advancements'),
  notes: document.getElementById('notes'),
  exportCharacter: document.getElementById('exportCharacter'),

  // Views
  viewHome: document.getElementById('viewHome'),
  viewGM: document.getElementById('viewGM'),
  viewApp: document.getElementById('viewApp'),

  // Home actions
  homeContinue: document.getElementById('homeContinue'),
  homeCreateNew: document.getElementById('homeCreateNew'),
  homeGMMode: document.getElementById('homeGMMode'),
  homeImportCharacter: document.getElementById('homeImportCharacter'),

  // Create/Play navigation
  navHome: document.getElementById('navHome'),
  gmNavHome: document.getElementById('gmNavHome'),
  changePlaybook: document.getElementById('changePlaybook'),
  createNext: document.getElementById('createNext'),
  editCharacter: document.getElementById('editCharacter'),
  startPlaying: document.getElementById('startPlaying'),

  // Read-only display (Create details + Play view)
  playbookCreateDisplay: document.getElementById('playbookCreateDisplay'),
  playbookDisplay: document.getElementById('playbookDisplay'),
  playbookPdfSelectLink: document.getElementById('playbookPdfSelectLink'),
  playbookPdfCreateLink: document.getElementById('playbookPdfCreateLink'),
  playbookPdfPlayLink: document.getElementById('playbookPdfPlayLink'),

  actionSelector: document.getElementById('actionSelector'),
  overrideArea: document.getElementById('overrideArea'),
  preRoll: document.getElementById('preRoll'),
  virtualRoll: document.getElementById('virtualRoll'),
  manualRoll: document.getElementById('manualRoll'),
  rollVirtual: document.getElementById('rollVirtual'),
  manualDiceTotal: document.getElementById('manualDiceTotal'),
  rollManual: document.getElementById('rollManual'),
  resolution: document.getElementById('resolution'),

  forward: document.getElementById('forward'),
  ongoingMod: document.getElementById('ongoingMod'),
  teamPool: document.getElementById('teamPool'),
  sharedTeamControls: document.getElementById('sharedTeamControls'),
  sharedTeamPoolValue: document.getElementById('sharedTeamPoolValue'),
  sharedTeamAdd: document.getElementById('sharedTeamAdd'),
  sharedTeamRemove: document.getElementById('sharedTeamRemove'),
  enterBattleOpen: document.getElementById('enterBattleOpen'),
  teamHelpTarget: document.getElementById('teamHelpTarget'),
  teamHelpButton: document.getElementById('teamHelpButton'),
  spendTeam: document.getElementById('spendTeam'),
  teamSpendPlus2Row: document.getElementById('teamSpendPlus2Row'),
  teamSpendPlus2: document.getElementById('teamSpendPlus2'),
  bullHeartOngoingRow: document.getElementById('bullHeartOngoingRow'),
  bullHeartOngoing: document.getElementById('bullHeartOngoing'),
  otherMod: document.getElementById('otherMod'),

  layout: document.getElementById('layout'),
  panelCharacterHost: document.getElementById('panelCharacterHost'),
  panelCharacter: document.getElementById('panelCharacter'),
  panelAction: document.getElementById('panelAction'),
  panelRules: document.getElementById('panelRules'),
  splitterLC: document.getElementById('splitterLC'),
  toggleRules: document.getElementById('toggleRules'),
  openRules: document.getElementById('openRules'),

  rulesReference: document.getElementById('rulesReference'),
  gmReference: document.getElementById('gmReference'),
  gmVillains: document.getElementById('gmVillains'),
  gmArcs: document.getElementById('gmArcs'),
  gmHooks: document.getElementById('gmHooks'),
  gmSession1: document.getElementById('gmSession1'),
  gmNpcs: document.getElementById('gmNpcs'),
  gmLocations: document.getElementById('gmLocations'),
  gmPanicButton: document.getElementById('gmPanicButton'),
  gmPartyDashboard: document.getElementById('gmPartyDashboard'),
  partyDashboardSection: document.getElementById('partyDashboardSection'),
  homeReferencePdfLink: document.getElementById('homeReferencePdfLink'),
  homeReferencePdfHint: document.getElementById('homeReferencePdfHint'),
  gmReferencePdfLink: document.getElementById('gmReferencePdfLink'),
  gmReferencePdfHint: document.getElementById('gmReferencePdfHint'),
  referenceSettingsOpen: document.getElementById('referenceSettingsOpen'),
  referenceSettingsDialog: document.getElementById('referenceSettingsDialog'),
  referencePdfUrlInput: document.getElementById('referencePdfUrlInput'),
  referenceSettingsCancel: document.getElementById('referenceSettingsCancel'),
  referenceSettingsSave: document.getElementById('referenceSettingsSave'),
  conditionMarkDialog: document.getElementById('conditionMarkDialog'),
  conditionMarkMessage: document.getElementById('conditionMarkMessage'),
  conditionMarkOptions: document.getElementById('conditionMarkOptions'),
  conditionMarkCancel: document.getElementById('conditionMarkCancel'),
  enterBattleDialog: document.getElementById('enterBattleDialog'),
  battleLeaderInfluence: document.getElementById('battleLeaderInfluence'),
  battleSamePurpose: document.getElementById('battleSamePurpose'),
  battleMistrustLeader: document.getElementById('battleMistrustLeader'),
  enterBattleCancel: document.getElementById('enterBattleCancel'),
  enterBattleConfirm: document.getElementById('enterBattleConfirm'),
  gmCommandDialog: document.getElementById('gmCommandDialog'),
  gmCommandMessage: document.getElementById('gmCommandMessage'),
  gmCommandActions: document.getElementById('gmCommandActions'),
  momentOfTruthPanel: document.getElementById('momentOfTruthPanel'),
  openEndSession: document.getElementById('openEndSession'),
  endSessionDialog: document.getElementById('endSessionDialog'),
  endSessionStep: document.getElementById('endSessionStep'),
  endSessionCancel: document.getElementById('endSessionCancel'),
  endSessionNext: document.getElementById('endSessionNext'),

  createDialog: document.getElementById('createDialog'),
  createDialogBody: document.getElementById('createDialogBody'),
  dialogToastRegion: document.getElementById('dialogToastRegion'),
  confirmDialog: document.getElementById('confirmDialog'),
  confirmTitle: document.getElementById('confirmTitle'),
  confirmMessage: document.getElementById('confirmMessage'),
  confirmCancel: document.getElementById('confirmCancel'),
  confirmAccept: document.getElementById('confirmAccept'),
  toastRegion: document.getElementById('toastRegion'),
};

function setStatus(msg) {
  els.appStatus.textContent = msg;
}

function showToast(message, { duration = TOAST_DEFAULT_MS } = {}) {
  const targetRegion = (els.createDialog?.open && els.dialogToastRegion)
    ? els.dialogToastRegion
    : els.toastRegion;
  if (!targetRegion) return;
  const text = String(message || '').trim();
  if (!text) return;

  const id = `toast-${Date.now()}-${++toastTimerSeq}`;
  const node = document.createElement('div');
  node.className = 'toast';
  node.id = id;
  node.setAttribute('role', 'status');
  node.textContent = text;
  targetRegion.appendChild(node);

  window.setTimeout(() => {
    node.remove();
  }, Math.max(400, Number(duration) || TOAST_DEFAULT_MS));
}

function resolveConfirm(ok) {
  if (confirmResolver) {
    const fn = confirmResolver;
    confirmResolver = null;
    fn(Boolean(ok));
  }
}

function showConfirm(message, {
  title = 'Confirm action',
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
} = {}) {
  if (!els.confirmDialog) return Promise.resolve(false);

  if (els.confirmTitle) els.confirmTitle.textContent = title;
  if (els.confirmMessage) els.confirmMessage.textContent = String(message || '');
  if (els.confirmAccept) els.confirmAccept.textContent = confirmLabel;
  if (els.confirmCancel) els.confirmCancel.textContent = cancelLabel;

  if (els.confirmDialog.open) {
    els.confirmDialog.close();
  }

  return new Promise((resolve) => {
    confirmResolver = resolve;
    els.confirmDialog.showModal();
  });
}

function mountCharacterPanelIntoDialog() {
  if (!els.createDialogBody || !els.panelCharacter) return;
  if (els.panelCharacter.parentElement !== els.createDialogBody) {
    els.createDialogBody.appendChild(els.panelCharacter);
  }
}

function restoreCharacterPanelToHost() {
  if (!els.panelCharacterHost || !els.panelCharacter) return;
  if (els.panelCharacter.parentElement !== els.panelCharacterHost) {
    els.panelCharacterHost.appendChild(els.panelCharacter);
  }
}

function openCreateDialog() {
  if (!els.createDialog) return;
  mountCharacterPanelIntoDialog();
  if (!els.createDialog.open) {
    els.createDialog.showModal();
  }
}

function closeCreateDialog() {
  if (els.createDialog?.open) {
    els.createDialog.close();
  }
  restoreCharacterPanelToHost();
}

function applyTheme(theme, { save = true } = {}) {
  const nextTheme = theme === 'light' ? 'light' : 'dark';
  document.documentElement.dataset.theme = nextTheme;
  document.body.dataset.theme = nextTheme;

  if (els.themeToggle) {
    const isLight = nextTheme === 'light';
    els.themeToggle.textContent = isLight ? 'Dark Mode' : 'Light Mode';
    els.themeToggle.setAttribute('aria-pressed', String(isLight));
    els.themeToggle.setAttribute('aria-label', isLight ? 'Switch to dark mode' : 'Switch to light mode');
  }

  if (save) localStorage.setItem(UI_THEME_KEY, nextTheme);
}

function setSessionStatus(text) {
  if (!els.sessionStatus) return;
  els.sessionStatus.textContent = String(text || 'Live sync: local-only mode');
}

function ensureDisplayName() {
  let current = (getDisplayName() || '').trim();
  if (current) return current;

  const fallback = state.heroName || state.characterName || '';
  const entered = window.prompt('Choose a display name for this device:', fallback) || '';
  current = entered.trim();
  if (!current) return '';

  setDisplayName(current);
  return current;
}

function buildRealtimePlayerSnapshot() {
  const displayName = (state.heroName || getDisplayName() || state.characterName || 'Player').trim();
  const playbookName = gameData?.playbooks?.[state.playbook]?.name || state.playbook || '';

  const labels = {
    danger: Number(state.labels?.danger || 0) || 0,
    freak: Number(state.labels?.freak || 0) || 0,
    savior: Number(state.labels?.savior || 0) || 0,
    superior: Number(state.labels?.superior || 0) || 0,
    mundane: Number(state.labels?.mundane || 0) || 0,
  };
  if (state.playbook === 'the_soldier') labels.soldier = Number(state.labels?.soldier || 0) || 0;

  return {
    displayName,
    playbookName,
    labels,
    conditions: {
      afraid: Boolean(state.conditions?.afraid),
      angry: Boolean(state.conditions?.angry),
      guilty: Boolean(state.conditions?.guilty),
      hopeless: Boolean(state.conditions?.hopeless),
      insecure: Boolean(state.conditions?.insecure),
    },
    potentialTrack: Array.isArray(state.potentialTrack)
      ? state.potentialTrack.slice(0, POTENTIAL_BOXES).map(Boolean)
      : [false, false, false, false, false],
    teamPool: inSession() ? sharedTeamPool : Math.max(0, Number(state.teamPool || 0) || 0),
  };
}

async function syncRealtimePlayerState() {
  if (!inSession()) return;
  try {
    await syncPlayerState(buildRealtimePlayerSnapshot());
  } catch (error) {
    console.error('Live sync update failed', error);
  }
}

function doRenderPartyDashboard() {
  if (!els.gmPartyDashboard) return;
  const active = getActiveSession();
  renderPartyDashboard({
    container: els.gmPartyDashboard,
    players: realtimePlayers,
    events: realtimeEvents,
    sessionCode: active?.code || '',
    role: active?.role || 'player',
    deviceId: getDeviceId(),
    teamPool: active?.teamPool ?? sharedTeamPool,
    onBroadcast: (message) => {
      void broadcastGmBroadcast(message, getDisplayName() || 'GM').catch((err) => {
        console.error('Broadcast failed', err);
        showToast('Could not send broadcast.');
      });
    },
    onTeamAdjust: (delta, reason) => {
      void adjustSharedTeamPool(delta, reason, getDisplayName() || state.heroName || state.characterName)
        .then((teamPool) => {
          sharedTeamPool = teamPool;
          renderSharedTeamControls();
        })
        .catch((error) => showToast(error?.message || 'Could not change shared Team.'));
    },
    onEnterBattle: openEnterBattleDialog,
    onTeamHelp: (player) => {
      void spendSharedTeamFor(player.id, player.displayName, getDisplayName() || state.heroName || state.characterName)
        .then((teamPool) => {
          sharedTeamPool = teamPool;
          renderSharedTeamControls();
        })
        .catch((error) => showToast(error?.message || 'Could not spend Team.'));
    },
    onPrompt: (player, type, payload) => {
      void sendGmCommand({ targetUid: player.id, type, payload })
        .then(() => showToast(`Prompt sent to ${player.displayName || 'player'}.`))
        .catch((error) => showToast(error?.message || 'Could not send player prompt.'));
    },
  });
}

function handleSessionEvent(event) {
  if (!event) return;
  if (event.type === 'gm_broadcast' && event.data?.message?.startsWith(REFERENCE_EVENT_PREFIX)) return;
  if (event.type === 'gm_broadcast' && !event.isHistory) {
    const message = (event.data?.message || '').toString().trim();
    if (message) showToast(`📣 GM: ${message}`);
  } else if (!event.isHistory && event.type === 'team_spend' && event.data?.spendType === 'help' && event.data.targetUid === getDeviceId()) {
    state.forwardMod = Number(state.forwardMod || 0) + 1;
    if (els.forward) els.forward.value = String(state.forwardMod);
    saveStateToStorage();
    renderPreRoll();
    showToast(`${event.fromDisplayName || 'A teammate'} spent Team to help you (+1 forward).`);
  }
  realtimeEvents.push(event);
  realtimeEvents.sort((a, b) => {
    const time = (item) => item?.timestamp?.toMillis?.() ?? new Date(item?.timestamp || 0).getTime();
    return time(b) - time(a);
  });
  if (realtimeEvents.length > 30) realtimeEvents.length = 30;
  doRenderPartyDashboard();
}

function renderSharedTeamControls() {
  const active = getActiveSession();
  if (els.sharedTeamControls) els.sharedTeamControls.hidden = !active;
  if (els.teamPool?.closest('.field')) els.teamPool.closest('.field').hidden = Boolean(active);
  if (els.sharedTeamPoolValue) els.sharedTeamPoolValue.textContent = String(Math.max(0, Number(sharedTeamPool) || 0));

  if (els.teamHelpTarget) {
    els.teamHelpTarget.replaceChildren();
    for (const player of realtimePlayers) {
      if (player.id === getDeviceId()) continue;
      const option = document.createElement('option');
      option.value = player.id;
      option.textContent = player.displayName || 'Player';
      els.teamHelpTarget.appendChild(option);
    }
    if (els.teamHelpButton) els.teamHelpButton.disabled = !els.teamHelpTarget.options.length;
  }
  renderPreRoll();
}

function openEnterBattleDialog() {
  if (els.enterBattleDialog && !els.enterBattleDialog.open) els.enterBattleDialog.showModal();
}

function renderPendingGmCommands() {
  const command = pendingGmCommands[0];
  if (!command || !els.gmCommandDialog || els.gmCommandDialog.open) return;

  const payload = command.payload || {};
  const reason = payload.reason ? `\n${payload.reason}` : '';
  const descriptions = {
    inflict_condition: `The GM asks you to mark ${payload.condition || 'a Condition'}.${reason}`,
    shift_labels: `The GM asks you to shift ${payload.upLabel} up and ${payload.downLabel} down.${reason}`,
    prompt_roll: `The GM asks you to roll ${getMoveNameById(payload.moveId || '')}.${payload.npcName ? `\nTarget: ${payload.npcName}.` : ''}${reason}`,
  };
  els.gmCommandMessage.textContent = descriptions[command.type] || 'The GM sent a prompt.';
  els.gmCommandActions.replaceChildren();

  const dismiss = document.createElement('button');
  dismiss.className = 'btn secondary';
  dismiss.type = 'button';
  dismiss.textContent = 'Dismiss';
  dismiss.addEventListener('click', () => {
    void resolveGmCommand(command.id, 'dismissed')
      .then(() => {
        pendingGmCommands = pendingGmCommands.filter((item) => item.id !== command.id);
        els.gmCommandDialog.close();
        renderPendingGmCommands();
      })
      .catch((error) => showToast(error?.message || 'Could not dismiss prompt.'));
  });
  els.gmCommandActions.appendChild(dismiss);

  const accept = document.createElement('button');
  accept.className = 'btn primary';
  accept.type = 'button';
  accept.textContent = command.type === 'inflict_condition'
    ? `Mark ${payload.condition || 'Condition'}`
    : (command.type === 'shift_labels' ? 'Accept Shift' : 'Open in Action Engine');
  accept.addEventListener('click', async () => {
    try {
      if (command.type === 'inflict_condition' && payload.condition in state.conditions) {
        state.conditions[payload.condition] = true;
        saveStateToStorage();
        renderConditions();
      } else if (command.type === 'shift_labels') {
        const applied = await shiftLabel(payload.upLabel, payload.downLabel);
        if (!applied) return;
      } else if (command.type === 'prompt_roll') {
        setView('play');
        els.actionSelector.value = payload.moveId;
        renderPreRoll();
      }
      await resolveGmCommand(command.id, 'resolved');
      pendingGmCommands = pendingGmCommands.filter((item) => item.id !== command.id);
      els.gmCommandDialog.close();
      renderPendingGmCommands();
    } catch (error) {
      showToast(error?.message || 'Could not apply GM prompt.');
    }
  });
  els.gmCommandActions.appendChild(accept);
  els.gmCommandDialog.showModal();
}

function updateSessionUi() {
  const active = getActiveSession();
  const configured = isFirebaseConfigured();
  const identityMode = getIdentityMode();
  const deviceId = getDeviceId() || '';
  document.getElementById('tableBoardLive').hidden = !active;
  document.getElementById('tableEmpty').hidden = Boolean(active);
  document.getElementById('tableCreate').disabled = !configured || Boolean(active);
  document.getElementById('tableJoin').disabled = !configured || Boolean(active);
  document.getElementById('tableEmptyHint').textContent = configured ? '' : 'Live sync is not configured for this deployment.';
  renderReferencePdfLinks();

  if (els.sessionIdentity) {
    if (identityMode === 'firebase-anonymous' && deviceId) {
      els.sessionIdentity.textContent = `ID ${deviceId.slice(0, 8)}`;
    } else if (deviceId) {
      els.sessionIdentity.textContent = 'Local ID';
    } else {
      els.sessionIdentity.textContent = '';
    }
  }

  if (!configured) {
    setSessionStatus('Live sync: local-only mode');
    if (els.sessionCreate) els.sessionCreate.disabled = true;
    if (els.sessionJoin) els.sessionJoin.disabled = true;
    if (els.sessionLeave) els.sessionLeave.hidden = true;
    if (els.partyDashboardSection) els.partyDashboardSection.hidden = true;
    renderSharedTeamControls();
    return;
  }

  if (!active) {
    const hint = getStoredSessionHint();
    setSessionStatus(hint?.code ? `Last session: ${hint.code}` : 'Live sync: ready');
    if (els.sessionCreate) els.sessionCreate.disabled = false;
    if (els.sessionJoin) els.sessionJoin.disabled = false;
    if (els.sessionLeave) els.sessionLeave.hidden = true;
    if (els.partyDashboardSection) els.partyDashboardSection.hidden = true;
    renderSharedTeamControls();
    return;
  }

  sharedTeamPool = active.teamPool ?? sharedTeamPool;
  renderSharedTeamControls();
  if (els.partyDashboardSection) els.partyDashboardSection.hidden = false;
  doRenderPartyDashboard();

  const roleLabel = active.role === 'gm' ? 'GM' : 'Player';
  const countLabel = realtimePlayerCount > 0 ? ` • Connected: ${realtimePlayerCount}` : '';
  setSessionStatus(`Session ${active.code} (${roleLabel})${countLabel}`);

  if (els.sessionCreate) els.sessionCreate.disabled = true;
  if (els.sessionJoin) els.sessionJoin.disabled = true;
  if (els.sessionLeave) {
    els.sessionLeave.hidden = false;
    els.sessionLeave.textContent = active.role === 'gm' ? 'End Session' : 'Leave Session';
  }
}

function getSessionListenerCallbacks() {
  return {
    onPlayerCount: (count) => {
      realtimePlayerCount = Math.max(0, Number(count || 0) || 0);
      updateSessionUi();
    },
    onPlayersUpdate: (players) => {
      realtimePlayers = Array.isArray(players) ? players : [];
      doRenderPartyDashboard();
      renderSharedTeamControls();
    },
    onSessionUpdate: (sessionData) => {
      sharedTeamPool = Math.max(0, Math.floor(Number(sessionData?.teamPool ?? 1) || 0));
      renderSharedTeamControls();
      doRenderPartyDashboard();
    },
    onReferenceUpdate: (url) => {
      if (url && !/^(https?:\/\/|file:\/\/|\/|\.\/)/i.test(url)) {
        console.error('Ignoring invalid shared reference URL');
        showToast('The shared reference URL is invalid.');
        return;
      }
      sharedReferenceUrl = url;
      renderReferencePdfLinks();
      renderPlaybookPdfLinks();
    },
    onReferenceError: () => showToast('Could not load the shared reference URL.'),
    onCommandsUpdate: (commands) => {
      pendingGmCommands = Array.isArray(commands) ? commands : [];
      renderPendingGmCommands();
    },
    onEvent: (event) => {
      handleSessionEvent(event);
    },
    onSessionStatus: (status) => {
      if (status === 'ended' && inSession()) {
        showToast('Session ended by GM.');
        void leaveSession().finally(() => {
          realtimePlayerCount = 0;
          realtimePlayers = [];
          realtimeEvents = [];
          pendingGmCommands = [];
          sharedReferenceUrl = null;
          updateSessionUi();
        });
      }
    },
  };
}

async function handleCreateSession() {
  if (!isFirebaseConfigured()) {
    showToast('Live sync is not configured for this deployment yet.');
    return;
  }

  const displayName = ensureDisplayName();
  if (!displayName) {
    showToast('A display name is required to create a session.');
    return;
  }

  const nameInput = window.prompt('Session name:', 'MASK-ON Session') || '';
  const sessionName = nameInput.trim() || 'MASK-ON Session';

  try {
    sharedReferenceUrl = '';
    const created = await createSession({
      sessionName,
      deviceId: getDeviceId(),
      ...getSessionListenerCallbacks(),
    });
    await syncRealtimePlayerState();
    let referenceShared = true;
    try {
      await broadcastGmBroadcast(REFERENCE_EVENT_PREFIX + (localStorage.getItem(REFERENCE_PDF_URL_KEY) || ''), getDisplayName() || 'GM');
    } catch (error) {
      console.error('Could not share reference URL', error);
      referenceShared = false;
    }
    realtimePlayerCount = Math.max(1, realtimePlayerCount);
    updateSessionUi();
    showToast(referenceShared
      ? `Session ${created.sessionCode} is live.`
      : `Session ${created.sessionCode} is live, but the reference URL could not be shared. Save it again in Reference Settings.`);
  } catch (error) {
    showToast(`Could not create session: ${error?.message || 'unknown error'}`);
  }
}

async function handleJoinSession() {
  if (!isFirebaseConfigured()) {
    showToast('Live sync is not configured for this deployment yet.');
    return;
  }

  const displayName = ensureDisplayName();
  if (!displayName) {
    showToast('A display name is required to join a session.');
    return;
  }

  const codeInput = window.prompt('Enter session code (example: NOVA-042):', '') || '';
  const sessionCode = codeInput.trim().toUpperCase();
  if (!sessionCode) return;

  try {
    sharedReferenceUrl = '';
    await joinSession({
      sessionCode,
      deviceId: getDeviceId(),
      ...getSessionListenerCallbacks(),
    });
    await syncRealtimePlayerState();
    updateSessionUi();
    showToast(`Joined session ${sessionCode}.`);
  } catch (error) {
    showToast(`Could not join session: ${error?.message || 'unknown error'}`);
  }
}

async function handleLeaveCurrentSession() {
  const active = getActiveSession();
  if (!active) return;

  try {
    if (active.role === 'gm') {
      await endSession();
    }
  } catch (error) {
    console.error('Failed to end session before leaving', error);
  }

  await leaveSession();
  realtimePlayerCount = 0;
  realtimePlayers = [];
  realtimeEvents = [];
  pendingGmCommands = [];
  sharedReferenceUrl = null;
  updateSessionUi();
  showToast('Disconnected from live session.');
}

function resetStateForPlaybookSwitch() {
  state.selectedMoves = [];
  state.otherPlaybookMoves = [];
  state.labelChoiceByBasicMove = {};

  // Reset temporary/action modifiers that should not carry over to a new playbook.
  state.ongoingMod = 0;
  if (els.ongoingMod) els.ongoingMod.value = '0';
  if (els.forward) els.forward.value = '0';
  if (els.spendTeam) els.spendTeam.checked = false;
  if (els.teamSpendPlus2) els.teamSpendPlus2.checked = false;
  if (els.bullHeartOngoing) els.bullHeartOngoing.checked = false;
  if (els.otherMod) els.otherMod.value = '0';

  // Reset playbook-scoped toggles so they do not apply after switching playbooks.
  if (isPlainObject(state.janus)) state.janus.gameFaceActive = false;
  if (isPlainObject(state.soldier)) {
    state.soldier.personalOngoing = false;
    state.soldier.resourcesOngoing = false;
  }
  if (isPlainObject(state.harbinger)) state.harbinger.futureStudiesActive = false;
  if (isPlainObject(state.bull)) state.bull.heartTarget = false;
}

function setRulesOpen(isOpen, { save = true } = {}) {
  const open = Boolean(isOpen);
  document.body.classList.toggle('rulesClosed', !open);
  if (els.openRules) els.openRules.hidden = open;
  if (save) localStorage.setItem(UI_RULES_OPEN_KEY, open ? '1' : '0');
}

function setLeftWidthPx(px, { save = true } = {}) {
  if (!els.layout) return;
  const n = Number(px);
  if (!Number.isFinite(n)) return;
  els.layout.style.setProperty('--leftWidth', `${Math.round(n)}px`);
  if (save) localStorage.setItem(UI_LEFT_WIDTH_KEY, String(Math.round(n)));
}

function loadUiPrefs() {
  const themeRaw = localStorage.getItem(UI_THEME_KEY);
  applyTheme(themeRaw === 'light' || themeRaw === 'dark' ? themeRaw : 'dark', { save: false });

  const rulesOpenRaw = localStorage.getItem(UI_RULES_OPEN_KEY);
  const rulesOpen = rulesOpenRaw == null ? false : rulesOpenRaw === '1';
  setRulesOpen(rulesOpen, { save: false });

  const leftRaw = localStorage.getItem(UI_LEFT_WIDTH_KEY);
  const left = Number(leftRaw);
  if (Number.isFinite(left) && left >= 240 && left <= 1200) {
    setLeftWidthPx(left, { save: false });
  }
}

function viewFromHash() {
  const h = (window.location.hash || '').replace(/^#/, '').trim();
  if (h === 'create' || h === 'play' || h === 'home' || h === 'gm' || h === 'table') return h;
  return 'home';
}

function setCreateStep(step) {
  const s = step === 'playbook' ? 'playbook' : 'details';
  if (els.createDialog) {
    els.createDialog.dataset.createStep = s;
  }
}

function setView(view, { updateHash = true, replace = true, render = true } = {}) {
  const v = view === 'create' || view === 'play' || view === 'gm' || view === 'table' ? view : 'home';
  if (v === 'table' && document.body.dataset.view && document.body.dataset.view !== 'table') previousView = document.body.dataset.view === 'create' ? 'home' : document.body.dataset.view;
  document.body.dataset.view = v;
  if (els.openEndSession) els.openEndSession.hidden = v !== 'play';
  const tracker = document.getElementById('playbookTracker');
  if (tracker && v === 'create') tracker.open = true;
  if (tracker && v === 'play') tracker.open = false;

  if (v === 'create') {
    const s = els.createDialog?.dataset?.createStep;
    if (s !== 'playbook' && s !== 'details') setCreateStep('details');
    openCreateDialog();
  } else {
    closeCreateDialog();
  }

  if (updateHash) {
    const next = `#${v}`;
    if (replace) {
      window.history.replaceState(null, '', next);
    } else {
      window.location.hash = next;
    }
  }

  if (render && gameData) renderAll();
}

function validateCreation() {
  const normalized = applyPlaybookMoveSelectionPolicy();
  if (normalized) saveStateToStorage();

  const pb = gameData?.playbooks?.[state.playbook];
  const base = pb?.base_labels || null;
  if (!base) return null;

  const policy = getPlaybookCreationPolicy(state.playbook);
  if (policy.kind === 'moves' && Number.isFinite(policy.pickCount)) {
    const info = getPlaybookMoveSelectionInfo(state.playbook);
    const effectivePickCount = info.policy.pickCount;
    // If the playbook has no moves configured in data, do not block creation.
    if (info.availableMoveCount > 0) {
      if (info.optionalSelectedCount < effectivePickCount) {
        return `Finish character creation (${pb?.name || state.playbook}): choose ${effectivePickCount} playbook move${effectivePickCount === 1 ? '' : 's'}.`;
      }
      if (info.optionalSelectedCount > effectivePickCount) {
        return `Finish character creation (${pb?.name || state.playbook}): choose only ${effectivePickCount} playbook move${effectivePickCount === 1 ? '' : 's'}.`;
      }
    }
  }

  if (policy.kind === 'doomsigns') {
    const selectedDoomsigns = getSelectedDoomsignCount();
    if (selectedDoomsigns !== policy.pickCount) {
      return `Finish character creation (The Doomed): choose exactly ${policy.pickCount} Doomsign.`;
    }
  }

  if (policy.kind === 'flares') {
    const selectedFlares = getSelectedFlareCount();
    if (selectedFlares !== policy.pickCount) {
      return `Finish character creation (The Nova): choose exactly ${policy.pickCount} flares.`;
    }
  }

  if (state.playbook === 'the_star') {
    const advantages = Array.isArray(state.star?.audience?.advantages) ? state.star.audience.advantages : [];
    const demands = Array.isArray(state.star?.audience?.demands) ? state.star.audience.demands : [];

    if (advantages.length !== 2) {
      return 'Finish character creation (The Star): choose exactly 2 audience advantages.';
    }
    if (demands.length !== 2) {
      return 'Finish character creation (The Star): choose exactly 2 audience demands.';
    }
  }

  if (state.playbook === 'the_innocent') {
    const steps = Array.isArray(state.innocent?.futureSteps) ? state.innocent.futureSteps : [];
    if (steps.length < 1) {
      return 'Finish character creation (The Innocent): choose at least 1 known future-self step.';
    }
  }

  if (state.playbook === 'the_joined') {
    const bonds = Array.isArray(state.joined?.bonds) ? state.joined.bonds : [];
    const extra = bonds.filter((k) => k !== 'two_of_a_kind');
    if (extra.length !== 1) {
      return 'Finish character creation (The Joined): choose exactly 1 additional bond besides Two of a Kind.';
    }
  }

  if (base.choice_add_one_to_any && !state.creation?.addOneDone) {
    return 'Finish character creation: apply your +1 to any label.';
  }

  if (base.special_init === 'copy_partner_then_shift') {
    if (!state.joined?.copiedPartner) return 'Finish character creation (The Joined): import/copy your partner’s labels.';
    if (!state.joined?.shifted) return 'Finish character creation (The Joined): shift one label up and one label down.';
  }

  return null;
}

function getPlaybookCreationPolicy(playbookId) {
  const policies = {
    the_beacon: { kind: 'moves', pickCount: 2 },
    the_bull: { kind: 'moves', pickCount: 2 },
    the_delinquent: { kind: 'moves', pickCount: 3 },
    the_doomed: { kind: 'doomsigns', pickCount: 1 },
    the_janus: { kind: 'moves', pickCount: 2, mandatoryMoveIds: ['the_mask'], mandatoryMoveNames: ['The Mask'] },
    the_legacy: { kind: 'moves', pickCount: 2 },
    the_nova: { kind: 'flares', pickCount: 4 },
    the_outsider: { kind: 'moves', pickCount: 3 },
    the_protege: { kind: 'moves', pickCount: 3 },
    the_transformed: { kind: 'moves', pickCount: 3 },
    the_innocent: { kind: 'moves', pickCount: 2 },
    the_joined: { kind: 'none' },
    the_newborn: { kind: 'moves', pickCount: 2 },
    the_reformed: { kind: 'moves', pickCount: 2 },
    the_star: { kind: 'moves', pickCount: 2 },
    the_harbinger: { kind: 'moves', pickCount: 2 },
    the_nomad: { kind: 'moves', pickCount: 2 },
    the_scion: { kind: 'moves', pickCount: 2 },
    the_brain: { kind: 'moves', pickCount: 3 },
    the_soldier: { kind: 'moves', pickCount: 1, mandatoryMoveNames: ['Before we get started'] },
  };

  return policies[playbookId] || { kind: 'moves', pickCount: null };
}

function getSelectedDoomsignCount() {
  const signs = state.doomed?.doomsigns || {};
  let count = 0;
  for (const sign of DOOMED_DOOMSIGNS) {
    if (Boolean(signs[sign.key])) count += 1;
  }
  return count;
}

function getSelectedFlareCount() {
  return (Array.isArray(state.nova?.flares) ? state.nova.flares : []).filter((x) => Boolean(x?.checked)).length;
}

function getPlaybookMoveSelectionInfo(playbookId) {
  const pb = gameData?.playbooks?.[playbookId];
  const moves = Array.isArray(pb?.playbook_moves) ? pb.playbook_moves : [];
  const basePolicy = getPlaybookCreationPolicy(playbookId);
  const policy = basePolicy.kind === 'moves' && Number.isFinite(basePolicy.pickCount)
    ? { ...basePolicy, pickCount: basePolicy.pickCount + extraPlaybookMoveSlots(state) }
    : basePolicy;

  const availableIds = [];
  const availableIdSet = new Set();
  for (const move of moves) {
    if (!move?.id) continue;
    if (availableIdSet.has(move.id)) continue;
    availableIdSet.add(move.id);
    availableIds.push(move.id);
  }

  const mandatorySet = new Set();
  const mandatoryIds = Array.isArray(policy.mandatoryMoveIds) ? policy.mandatoryMoveIds : [];
  for (const id of mandatoryIds) {
    if (availableIdSet.has(id)) mandatorySet.add(id);
  }

  const mandatoryNames = new Set((Array.isArray(policy.mandatoryMoveNames) ? policy.mandatoryMoveNames : []).map((s) => s.toLowerCase()));
  for (const move of moves) {
    if (!move?.id || !move?.name) continue;
    if (mandatoryNames.has(move.name.toLowerCase())) mandatorySet.add(move.id);
  }

  const filtered = [];
  const seen = new Set();
  for (const id of Array.isArray(state.selectedMoves) ? state.selectedMoves : []) {
    if (!availableIdSet.has(id)) continue;
    if (seen.has(id)) continue;
    seen.add(id);
    filtered.push(id);
  }

  if (policy.kind === 'none' || policy.kind === 'doomsigns' || policy.kind === 'flares') {
    return {
      policy,
      availableMoveCount: availableIds.length,
      mandatoryIds: [],
      mandatorySet: new Set(),
      optionalSelectedCount: 0,
      normalizedSelectedMoves: [],
    };
  }

  const normalized = [];
  for (const id of availableIds) {
    if (mandatorySet.has(id)) normalized.push(id);
  }

  const selectedOptional = [];
  for (const id of filtered) {
    if (!mandatorySet.has(id)) selectedOptional.push(id);
  }

  const limitedOptional = Number.isFinite(policy.pickCount)
    ? selectedOptional.slice(0, Math.max(0, policy.pickCount))
    : selectedOptional;

  normalized.push(...limitedOptional);

  return {
    policy,
    availableMoveCount: availableIds.length,
    mandatoryIds: normalized.filter((id) => mandatorySet.has(id)),
    mandatorySet,
    optionalSelectedCount: limitedOptional.length,
    normalizedSelectedMoves: normalized,
  };
}

function applyPlaybookMoveSelectionPolicy({ persist = false } = {}) {
  const info = getPlaybookMoveSelectionInfo(state.playbook);
  const next = info.normalizedSelectedMoves;
  const prev = Array.isArray(state.selectedMoves) ? state.selectedMoves : [];

  const changed = next.length !== prev.length || next.some((id, idx) => prev[idx] !== id);
  if (!changed) return false;

  state.selectedMoves = next;
  if (persist) saveStateToStorage();
  return true;
}

function resetCharacterState() {
  setState(JSON.parse(JSON.stringify(DEFAULT_STATE)));

  if (gameData) {
    const playbookIds = Object.keys(gameData.playbooks || {});
    state.playbook = playbookIds[0] || '';

    ensurePlaybookDataDefaults(state);

    const pb = gameData.playbooks?.[state.playbook];
    const base = pb?.base_labels;
    const specialInit = base?.special_init;

    if (base && specialInit !== 'copy_partner_then_shift') {
      for (const [k, v] of Object.entries(base)) {
        if (k === 'choice_add_one_to_any') continue;
        if (k === 'special_init') continue;
        if (k in state.labels) state.labels[k] = clampLabel(Number(v));
      }

      if (base.choice_add_one_to_any) {
        state.creation.playbookId = state.playbook;
        state.creation.addOneDone = false;
      }
    }
  }

  saveStateToStorage();
}

function wireLayoutEvents() {
  if (els.toggleRules) {
    els.toggleRules.addEventListener('click', () => setRulesOpen(false));
  }

  if (els.openRules) {
    els.openRules.addEventListener('click', () => setRulesOpen(true));
  }

  if (els.splitterLC && els.panelCharacter && els.layout) {
    let startX = 0;
    let startW = 0;
    let dragging = false;

    const clampWidth = (w) => {
      const layoutW = els.layout.getBoundingClientRect().width;
      const max = Math.max(320, Math.min(900, Math.floor(layoutW * 0.7)));
      return Math.max(260, Math.min(max, Math.round(w)));
    };

    const onMove = (e) => {
      if (!dragging) return;
      const dx = e.clientX - startX;
      setLeftWidthPx(clampWidth(startW + dx), { save: false });
    };

    const onUp = () => {
      if (!dragging) return;
      dragging = false;
      document.body.classList.remove('resizing');

      const w = els.panelCharacter.getBoundingClientRect().width;
      setLeftWidthPx(clampWidth(w), { save: true });

      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };

    els.splitterLC.addEventListener('pointerdown', (e) => {
      if (window.matchMedia('(max-width: 1100px)').matches) return;
      dragging = true;
      startX = e.clientX;
      startW = els.panelCharacter.getBoundingClientRect().width;
      document.body.classList.add('resizing');
      els.splitterLC.setPointerCapture?.(e.pointerId);

      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);
      window.addEventListener('pointercancel', onUp);
    });

    els.splitterLC.addEventListener('keydown', (e) => {
      if (window.matchMedia('(max-width: 1100px)').matches) return;
      const key = e.key;
      if (key !== 'ArrowLeft' && key !== 'ArrowRight') return;
      e.preventDefault();
      const delta = key === 'ArrowLeft' ? -20 : 20;
      const w = els.panelCharacter.getBoundingClientRect().width;
      setLeftWidthPx(clampWidth(w + delta), { save: true });
    });
  }
}

function loadStateFromStorage() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw);
    setState(sanitizeExternalState(parsed));
    if (state.version > STATE_SCHEMA_VERSION) {
      setStatus(`Loaded newer character schema v${state.version}. Some fields may be ignored.`);
    }
  } catch (err) {
    setStatus('Autosave data was invalid and was skipped.');
    // ignore storage corruption; user can continue
  }
}

function saveStateToStorage() {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(stateForExport()));
    setStatus('Saved locally.');
    void syncRealtimePlayerState();
  } catch (err) {
    setStatus('Local save failed. Export your character file as backup.');
  }
}

function exportCharacter() {
  const blob = new Blob([JSON.stringify(stateForExport(), null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${safeFilename(state.characterName)}_masks.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

async function importCharacterFile(file) {
  if (!file) return;
  try {
    const text = await file.text();
    const parsed = JSON.parse(text);
    const next = sanitizeExternalState(parsed);

    setState(next);
    if (state.version > STATE_SCHEMA_VERSION) {
      setStatus(`Loaded newer character schema v${state.version}. Some fields may be ignored.`);
    }
    saveStateToStorage();
    renderAll();
    setStatus('Character imported successfully.');
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Invalid character file.';
    throw new Error(msg);
  }
}

function renderLabels() {
  els.labels.replaceChildren();

  const showSoldier = state.playbook === 'the_soldier';

  for (const key of LABEL_ORDER) {
    if (key === 'soldier' && !showSoldier) continue;

    const row = document.createElement('div');
    row.className = 'labelRow';

    const name = document.createElement('div');
    name.className = 'labelName';
    name.textContent = LABEL_DISPLAY[key] ?? key;

    const input = document.createElement('input');
    input.type = 'number';
    input.min = String(LABEL_MIN);
    input.max = String(LABEL_MAX);
    input.step = '1';
    input.value = String(state.labels[key] ?? 0);
    input.disabled = Array.isArray(state.lockedLabels) && state.lockedLabels.includes(key);
    input.addEventListener('change', () => {
      if (state.lockedLabels?.includes(key)) return;
      state.labels[key] = clampLabel(Number(input.value));
      input.value = String(state.labels[key]);
      saveStateToStorage();
      renderPreRoll();
    });

    const lockButton = document.createElement('button');
    lockButton.className = 'btn secondary labelLock';
    lockButton.type = 'button';
    const locked = Array.isArray(state.lockedLabels) && state.lockedLabels.includes(key);
    lockButton.textContent = locked ? 'Unlock' : 'Lock';
    lockButton.setAttribute('aria-pressed', String(locked));
    row.classList.toggle('labelLocked', locked);
    lockButton.addEventListener('click', () => {
      const current = new Set(state.lockedLabels || []);
      if (current.has(key)) current.delete(key);
      else current.add(key);
      state.lockedLabels = Array.from(current);
      saveStateToStorage();
      renderLabels();
    });

    row.appendChild(name);
    row.appendChild(input);
    row.appendChild(lockButton);
    els.labels.appendChild(row);
  }
}

function describeConditionPenalty(condKey, cond) {
  const penaltyMoves = (cond?.penalty_moves || []).map(getMoveNameById);
  const movesText = penaltyMoves.length ? penaltyMoves.join(' or ') : 'specific moves';
  const val = Number(cond?.penalty_value ?? -2);
  const valText = val < 0 ? `${val}` : `+${val}`;
  return `${valText} to ${movesText}`;
}

function renderConditions() {
  els.conditions.replaceChildren();
  if (!gameData) return;

  const conds = gameData.system?.conditions || {};
  const order = ['afraid', 'angry', 'guilty', 'hopeless', 'insecure'];

  for (const key of order) {
    const cond = conds[key];
    const row = document.createElement('label');
    row.className = 'conditionRow';

    const cb = document.createElement('input');
    cb.type = 'checkbox';
    cb.checked = Boolean(state.conditions[key]);
    cb.addEventListener('change', () => {
      const wasMarked = Boolean(state.conditions[key]);
      state.conditions[key] = cb.checked;
      saveStateToStorage();
      renderPreRoll();
      if (wasMarked && !cb.checked) {
        const trigger = cond?.clear_trigger || CONDITION_CLEARING_TRIGGERS[key];
        showToast(trigger ? `Condition cleared. Remember: ${trigger}` : 'Condition cleared.');
      }
    });

    const txt = document.createElement('div');
    txt.className = 'conditionText';

    const name = document.createElement('div');
    name.className = 'name';
    name.textContent = cond?.name ?? key;

    const desc = document.createElement('div');
    desc.className = 'desc';
    desc.textContent = describeConditionPenalty(key, cond);
    const clear = document.createElement('div');
    clear.className = 'conditionClearTrigger';
    clear.textContent = `Clear: ${cond?.clear_trigger || CONDITION_CLEARING_TRIGGERS[key] || 'Follow the move or fiction.'}`;

    txt.appendChild(name);
    txt.appendChild(desc);
    txt.appendChild(clear);

    row.appendChild(cb);
    row.appendChild(txt);
    els.conditions.appendChild(row);
  }

  if (els.commonConditionClearHint) {
    els.commonConditionClearHint.textContent = COMMON_CONDITION_CLEARING;
  }
}

function renderShiftSelectors() {
  const labels = state.playbook === 'the_soldier'
    ? ['danger', 'freak', 'savior', 'superior', 'mundane', 'soldier']
    : ['danger', 'freak', 'savior', 'superior', 'mundane'];

  const fill = (sel) => {
    sel.replaceChildren();
    for (const k of labels) {
      const o = document.createElement('option');
      o.value = k;
      o.textContent = LABEL_DISPLAY[k] ?? k;
      sel.appendChild(o);
    }
  };

  fill(els.shiftUp);
  fill(els.shiftDown);
  if (els.shiftDown.value === els.shiftUp.value && labels.length > 1) {
    els.shiftDown.value = labels[1];
  }
}

async function shiftLabel(upKey, downKey) {
  if (!upKey || !downKey || upKey === downKey) return;
  const plan = planLabelShift(state.labels, state.lockedLabels, upKey, downKey);
  if (!plan.ok && plan.reason === 'locked') {
    showToast('Unlock a Label before shifting it.');
    return false;
  }
  const applyShift = () => {
    Object.assign(state.labels, plan.labels);
    saveStateToStorage();
    renderLabels();
    renderPreRoll();
  };

  if (!plan.needsCondition) {
    applyShift();
    return true;
  }

  const cappedLabel = plan.cappedLabels[0];
  const capValue = cappedLabel.value;
  const marked = await chooseConditionToMark(`Label is already at cap (${capValue}). Mark a Condition instead:`);
  if (!marked) return false;
  applyShift();
  showToast(`${LABEL_DISPLAY[cappedLabel.key] || cappedLabel.key} stayed at its cap; a Condition was marked.`);
  return true;
}

function chooseConditionToMark(message, onSelect) {
  if (!els.conditionMarkDialog || !els.conditionMarkOptions) return Promise.resolve(false);
  const unmarked = Object.keys(state.conditions || {}).filter((key) => !state.conditions[key]);
  if (!unmarked.length) {
    showToast('All Conditions are already marked.');
    return Promise.resolve(false);
  }

  els.conditionMarkMessage.textContent = message;
  els.conditionMarkOptions.replaceChildren();
  return new Promise((resolve) => {
    conditionMarkResolver = resolve;
    for (const key of unmarked) {
      const button = document.createElement('button');
      button.className = 'btn primary';
      button.type = 'button';
      button.textContent = LABEL_DISPLAY[key] || key;
      button.addEventListener('click', () => {
        if (typeof onSelect === 'function') onSelect(key);
        else state.conditions[key] = true;
        saveStateToStorage();
        renderConditions();
        renderPreRoll();
        finishConditionMark(true);
      });
      els.conditionMarkOptions.appendChild(button);
    }
    els.conditionMarkDialog.showModal();
  });
}

function finishConditionMark(marked) {
  if (conditionMarkResolver) {
    const resolve = conditionMarkResolver;
    conditionMarkResolver = null;
    resolve(Boolean(marked));
  }
  if (els.conditionMarkDialog?.open) els.conditionMarkDialog.close();
}

function renderSingleLabelShiftChoice(container) {
  const row = document.createElement('div');
  row.className = 'fieldGrid';
  const select = document.createElement('select');
  const locked = new Set(state.lockedLabels || []);
  for (const key of LABEL_ORDER.filter((label) => !locked.has(label))) {
    const option = document.createElement('option');
    option.value = key;
    option.textContent = LABEL_DISPLAY[key] || key;
    select.appendChild(option);
  }
  const apply = document.createElement('button');
  apply.className = 'btn secondary';
  apply.type = 'button';
  apply.textContent = 'Apply shift down';
  apply.addEventListener('click', async () => {
    const key = select.value;
    if (!key) return;
    const current = Number(state.labels[key] ?? 0);
    if (current - 1 < LABEL_MIN) {
      const marked = await chooseConditionToMark(`Label is already at cap (${LABEL_MIN}). Mark a Condition instead:`);
      if (!marked) return;
    } else {
      state.labels[key] = current - 1;
    }
    saveStateToStorage();
    renderLabels();
    renderPreRoll();
    row.remove();
  });
  row.appendChild(select);
  row.appendChild(apply);
  container.appendChild(row);
}

function renderPlaybookSelect() {
  els.playbook.replaceChildren();
  if (!gameData) return;

  const entries = Object.entries(gameData.playbooks || {})
    .map(([id, pb]) => ({ id, name: pb?.name ?? id }))
    .sort((a, b) => a.name.localeCompare(b.name));

  for (const e of entries) {
    const o = document.createElement('option');
    o.value = e.id;
    o.textContent = e.name;
    els.playbook.appendChild(o);
  }

  if (!state.playbook || !gameData.playbooks?.[state.playbook]) {
    state.playbook = entries[0]?.id ?? '';
  }
  els.playbook.value = state.playbook;

  const pbName = gameData.playbooks?.[state.playbook]?.name ?? state.playbook;

  if (els.playbookCreateDisplay) {
    els.playbookCreateDisplay.textContent = pbName;
  }

  if (els.playbookDisplay) {
    els.playbookDisplay.textContent = pbName;
  }

  renderPlaybookPdfLinks();
}

function renderPlaybookPdfLinks() {
  const href = (inSession() && sharedReferenceUrl !== null ? sharedReferenceUrl : localStorage.getItem(REFERENCE_PDF_URL_KEY) || '').trim();
  const pbName = gameData?.playbooks?.[state.playbook]?.name || 'this playbook';
  const links = [els.playbookPdfSelectLink, els.playbookPdfCreateLink, els.playbookPdfPlayLink];

  for (const link of links) {
    if (!link) continue;
    if (!href) {
      link.hidden = true;
      link.removeAttribute('href');
      continue;
    }

    link.hidden = false;
    link.href = href;
    link.setAttribute('aria-label', `Open reference PDFs for ${pbName} in a new tab`);
  }
}

function renderReferencePdfLinks() {
  const localUrl = (localStorage.getItem(REFERENCE_PDF_URL_KEY) || '').trim();
  const url = (inSession() && sharedReferenceUrl !== null ? sharedReferenceUrl : localUrl).trim();
  for (const [link, hint] of [
    [els.homeReferencePdfLink, els.homeReferencePdfHint],
    [els.gmReferencePdfLink, els.gmReferencePdfHint],
  ]) {
    if (!link || !hint) continue;
    const configured = Boolean(url);
    link.hidden = !configured;
    hint.hidden = configured;
    if (configured) link.href = url;
  }
  const tableLink = document.getElementById('tableReferencePdfLink');
  tableLink.hidden = !url;
  if (url) tableLink.href = url;
  if (els.referencePdfUrlInput) els.referencePdfUrlInput.value = localUrl;
}

async function saveReferencePdfUrl() {
  const url = (els.referencePdfUrlInput?.value || '').trim();
  if (url && !/^(https?:\/\/|file:\/\/|\/|\.\/)/i.test(url)) {
    showToast('Enter an http, https, file, or site-relative URL.');
    return false;
  }
  if (inSession() && getActiveSession()?.role === 'gm') {
    try {
      await broadcastGmBroadcast(REFERENCE_EVENT_PREFIX + url, getDisplayName() || 'GM');
      sharedReferenceUrl = url;
    } catch (error) {
      showToast(`Could not share reference URL: ${error?.message || 'unknown error'}`);
      return false;
    }
  }
  if (url) localStorage.setItem(REFERENCE_PDF_URL_KEY, url);
  else localStorage.removeItem(REFERENCE_PDF_URL_KEY);
  renderReferencePdfLinks();
  els.referenceSettingsDialog?.close();
  renderPlaybookPdfLinks();
  showToast(inSession() && getActiveSession()?.role === 'gm' ? 'Reference URL shared with the table.' : (url ? 'Reference URL saved on this device.' : 'Reference URL cleared.'));
  return true;
}

function makeInfluenceId() {
  return globalThis.crypto?.randomUUID?.() || `influence-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function renderInfluenceLists() {
  const renderList = (container, fieldName, includeAdult) => {
    if (!container) return;
    container.replaceChildren();
    const entries = Array.isArray(state[fieldName]) ? state[fieldName] : [];

    entries.forEach((entry, index) => {
      const row = document.createElement('div');
      row.className = 'influenceEntry';
      const name = document.createElement('input');
      name.type = 'text';
      name.value = entry.name || '';
      name.placeholder = 'Name';
      name.addEventListener('change', () => {
        state[fieldName][index].name = name.value;
        saveStateToStorage();
      });
      const notes = document.createElement('input');
      notes.type = 'text';
      notes.value = entry.notes || '';
      notes.placeholder = 'Notes';
      notes.addEventListener('change', () => {
        state[fieldName][index].notes = notes.value;
        saveStateToStorage();
      });
      row.appendChild(name);
      row.appendChild(notes);

      if (includeAdult) {
        const adultLabel = document.createElement('label');
        adultLabel.className = 'field small';
        const adult = document.createElement('input');
        adult.type = 'checkbox';
        adult.checked = Boolean(entry.isAdult);
        adult.addEventListener('change', () => {
          state[fieldName][index].isAdult = adult.checked;
          saveStateToStorage();
        });
        adultLabel.appendChild(adult);
        adultLabel.appendChild(document.createTextNode('Adult'));
        row.appendChild(adultLabel);
      }

      const remove = document.createElement('button');
      remove.type = 'button';
      remove.className = 'btn secondary';
      remove.textContent = 'Remove';
      remove.addEventListener('click', () => {
        state[fieldName] = state[fieldName].filter((item) => item.id !== entry.id);
        saveStateToStorage();
        renderInfluenceLists();
        renderOverrideAreaForCurrentAction();
      });
      row.appendChild(remove);
      container.appendChild(row);
    });

    const add = document.createElement('button');
    add.type = 'button';
    add.className = 'btn secondary';
    add.textContent = 'Add person';
    add.addEventListener('click', () => {
      state[fieldName] = [...entries, { id: makeInfluenceId(), name: '', notes: '', ...(includeAdult ? { isAdult: false } : {}) }];
      saveStateToStorage();
      renderInfluenceLists();
    });
    container.appendChild(add);
  };

  renderList(els.influenceOverMe, 'influenceOverMe', true);
  renderList(els.influenceIHave, 'influenceIHave', false);
}

function renderPotentialTrack() {
  if (!els.potentialTrack) return;

  const arr = Array.isArray(state.potentialTrack) ? state.potentialTrack : [];
  const boxes = [];
  for (let i = 0; i < POTENTIAL_BOXES; i += 1) boxes.push(Boolean(arr[i]));

  const marked = boxes.filter(Boolean).length;

  els.potentialTrack.replaceChildren();

  for (let i = 0; i < POTENTIAL_BOXES; i += 1) {
    const row = document.createElement('label');
    row.className = 'moveCheck';

    const cb = document.createElement('input');
    cb.type = 'checkbox';
    cb.checked = boxes[i];
    cb.addEventListener('change', () => {
      const next = [...boxes];
      next[i] = cb.checked;
      state.potentialTrack = next;
      saveStateToStorage();
      renderPotentialTrack();
      renderAdvancements();
    });

    const txt = document.createElement('div');
    txt.className = 'srOnly';
    txt.textContent = `Potential ${i + 1}`;

    row.appendChild(cb);
    row.appendChild(txt);
    els.potentialTrack.appendChild(row);
  }

  if (els.potentialHint) {
    els.potentialHint.replaceChildren();

    const msg = document.createElement('div');
    msg.textContent = marked >= POTENTIAL_BOXES
      ? 'Potential track is full. Choose an advancement.'
      : `${marked}/${POTENTIAL_BOXES} marked. (On a miss, mark potential.)`;

    els.potentialHint.appendChild(msg);

    if (marked >= POTENTIAL_BOXES) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn secondary';
      btn.style.marginTop = '8px';
      btn.textContent = 'Clear Potential (after advancing)';
      btn.addEventListener('click', () => {
        state.potentialTrack = [false, false, false, false, false];
        saveStateToStorage();
        renderPotentialTrack();
        renderAdvancements();
      });
      els.potentialHint.appendChild(btn);
    }
  }
}

function renderAdvancements() {
  if (!els.advancements) return;

  const adv = state.advancements && typeof state.advancements === 'object' ? state.advancements : { standard: [], adult: [] };
  const std = Array.isArray(adv.standard) ? adv.standard : [];
  const adult = Array.isArray(adv.adult) ? adv.adult : [];

  const stdBoxes = [];
  for (let i = 0; i < STANDARD_ADVANCEMENTS.length; i += 1) stdBoxes.push(Boolean(std[i]));

  const adultBoxes = [];
  for (let i = 0; i < ADULT_ADVANCEMENTS.length; i += 1) adultBoxes.push(Boolean(adult[i]));

  const stdCount = stdBoxes.filter(Boolean).length;
  const potentialFull = Array.isArray(state.potentialTrack) && state.potentialTrack.filter(Boolean).length >= POTENTIAL_BOXES;

  els.advancements.replaceChildren();

  const makeHeader = (text) => {
    const h = document.createElement('div');
    h.className = 'muted';
    h.style.fontWeight = '800';
    h.style.marginTop = '6px';
    h.textContent = text;
    return h;
  };

  els.advancements.appendChild(makeHeader(`Standard (${stdCount}/5 before Adult)`));

  if (potentialFull) {
    const prompt = document.createElement('div');
    prompt.className = 'advancementPrompt';
    const text = document.createElement('div');
    text.textContent = 'Potential is full. Choose an advancement; Potential clears when you take one.';
    const take = document.createElement('button');
    take.className = 'btn primary';
    take.type = 'button';
    take.textContent = 'Take an Advancement';
    take.addEventListener('click', () => {
      const next = Array.from(els.advancements.querySelectorAll('input[type="checkbox"]'))
        .find((input) => !input.checked && !input.disabled);
      next?.focus();
      next?.scrollIntoView({ block: 'center', behavior: 'smooth' });
    });
    prompt.appendChild(text);
    prompt.appendChild(take);
    els.advancements.appendChild(prompt);
  }

  for (let i = 0; i < STANDARD_ADVANCEMENTS.length; i += 1) {
    const row = document.createElement('label');
    row.className = 'moveCheck';

    const cb = document.createElement('input');
    cb.type = 'checkbox';
    cb.checked = stdBoxes[i];
    cb.addEventListener('change', () => {
      const nextStd = [...stdBoxes];
      nextStd[i] = cb.checked;
      state.advancements = { ...adv, standard: nextStd, adult: adultBoxes };
      if (cb.checked && potentialFull) state.potentialTrack = [false, false, false, false, false];
      if (cb.checked && i === 6) state.momentOfTruth.unlocked = true;
      saveStateToStorage();
      applyPlaybookMoveSelectionPolicy();
      renderAdvancements();
      renderPotentialTrack();
      renderPlaybookMovesChecklist();
      renderActionSelector();
      renderMomentOfTruthPanel();
    });

    const txt = document.createElement('div');
    txt.className = 'desc';
    txt.textContent = STANDARD_ADVANCEMENTS[i];

    row.appendChild(cb);
    row.appendChild(txt);
    els.advancements.appendChild(row);
  }

  els.advancements.appendChild(makeHeader('Adult (after 5 standard advancements)'));

  const adultLocked = stdCount < 5;
  for (let i = 0; i < ADULT_ADVANCEMENTS.length; i += 1) {
    const row = document.createElement('label');
    row.className = 'moveCheck';

    const cb = document.createElement('input');
    cb.type = 'checkbox';
    cb.checked = adultBoxes[i];
    cb.disabled = adultLocked;
    cb.addEventListener('change', () => {
      if (adultLocked) return;
      if (i === 0 && cb.checked && !state.momentOfTruth.used) {
        cb.checked = false;
        showToast('Use your first Moment of Truth before unlocking it again.');
        return;
      }
      const nextAdult = [...adultBoxes];
      nextAdult[i] = cb.checked;
      state.advancements = { ...adv, standard: stdBoxes, adult: nextAdult };
      if (cb.checked && potentialFull) state.potentialTrack = [false, false, false, false, false];
      if (cb.checked && i === 0) state.momentOfTruth.unlockedSecond = true;
      saveStateToStorage();
      renderAdvancements();
      renderPotentialTrack();
      renderActionSelector();
      renderMomentOfTruthPanel();
    });

    const txt = document.createElement('div');
    txt.className = 'desc';
    txt.textContent = ADULT_ADVANCEMENTS[i];

    row.appendChild(cb);
    row.appendChild(txt);
    els.advancements.appendChild(row);
  }

  if (adultLocked) {
    const hint = document.createElement('div');
    hint.className = 'hint';
    hint.textContent = 'Adult advancements unlock after you take 5 standard advancements.';
    els.advancements.appendChild(hint);
  }

  const overrideRow = document.createElement('label');
  overrideRow.className = 'moveCheck';
  const override = document.createElement('input');
  override.type = 'checkbox';
  override.checked = Boolean(state.houseRulesAdultMoveOverride);
  override.addEventListener('change', () => {
    state.houseRulesAdultMoveOverride = override.checked;
    saveStateToStorage();
    renderActionSelector();
  });
  overrideRow.appendChild(override);
  overrideRow.appendChild(Object.assign(document.createElement('span'), { textContent: 'Allow Adult Moves (house rule)' }));
  els.advancements.appendChild(overrideRow);

  const pbId = state.playbook;
  const extra = state.advancementsExtraByPlaybook && typeof state.advancementsExtraByPlaybook === 'object'
    ? state.advancementsExtraByPlaybook[pbId]
    : null;

  const extraList = Array.isArray(extra) ? extra : [];
  if (extraList.length) {
    els.advancements.appendChild(makeHeader('Playbook-specific'));

    for (let i = 0; i < extraList.length; i += 1) {
      const item = extraList[i];
      const text = (item?.text ?? '').toString();
      if (!text.trim()) continue;

      const row = document.createElement('label');
      row.className = 'moveCheck';

      const cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.checked = Boolean(item?.checked);
      cb.addEventListener('change', () => {
        const curObj = state.advancementsExtraByPlaybook && typeof state.advancementsExtraByPlaybook === 'object'
          ? state.advancementsExtraByPlaybook
          : {};
        const cur = Array.isArray(curObj[pbId]) ? curObj[pbId] : [];
        const next = cur.map((x, idx) => (idx === i ? { ...x, checked: cb.checked } : x));
        state.advancementsExtraByPlaybook = { ...curObj, [pbId]: next };
        saveStateToStorage();
        renderAdvancements();
      });

      const txt = document.createElement('div');
      txt.className = 'desc';
      txt.textContent = text;

      row.appendChild(cb);
      row.appendChild(txt);
      els.advancements.appendChild(row);
    }
  }

  const foreignMoveSlots = extraOtherPlaybookMoveSlots(state);
  if (foreignMoveSlots > 0) {
    els.advancements.appendChild(makeHeader('Moves from another playbook'));
    for (let index = 0; index < foreignMoveSlots; index += 1) {
      renderOtherPlaybookMoveSlot(index);
    }
  }

  if (adultBoxes[4] && !state.advancementChoices?.labelLockApplied) {
    renderLabelLockAdvancement();
  }
}

function renderLabelLockAdvancement() {
  const panel = document.createElement('div');
  panel.className = 'advancementPrompt';
  panel.appendChild(Object.assign(document.createElement('div'), {
    textContent: 'Complete this advancement: lock one Label, then add +1 to another Label.',
  }));

  const availableToLock = LABEL_ORDER.filter((key) => !state.lockedLabels?.includes(key));
  const availableForBonus = LABEL_ORDER.filter((key) => !state.lockedLabels?.includes(key) && Number(state.labels[key] || 0) < LABEL_MAX);
  const lockedSelect = document.createElement('select');
  const bonusSelect = document.createElement('select');
  for (const [select, keys] of [[lockedSelect, availableToLock], [bonusSelect, availableForBonus]]) {
    for (const key of keys) {
      const option = document.createElement('option');
      option.value = key;
      option.textContent = LABEL_DISPLAY[key] || key;
      select.appendChild(option);
    }
  }

  const apply = document.createElement('button');
  apply.className = 'btn primary';
  apply.type = 'button';
  apply.textContent = 'Apply Advancement';
  apply.disabled = !lockedSelect.options.length || !bonusSelect.options.length;
  apply.addEventListener('click', () => {
    if (lockedSelect.value === bonusSelect.value) {
      showToast('Choose a different Label for the +1.');
      return;
    }
    state.lockedLabels = Array.from(new Set([...(state.lockedLabels || []), lockedSelect.value]));
    state.labels[bonusSelect.value] = clampLabel(Number(state.labels[bonusSelect.value] || 0) + 1);
    state.advancementChoices = {
      ...(state.advancementChoices || {}),
      labelLockApplied: true,
      lockedLabel: lockedSelect.value,
      bonusLabel: bonusSelect.value,
    };
    saveStateToStorage();
    renderLabels();
    renderAdvancements();
    renderPreRoll();
  });
  panel.appendChild(lockedSelect);
  panel.appendChild(bonusSelect);
  panel.appendChild(apply);
  els.advancements.appendChild(panel);
}

function renderOtherPlaybookMoveSlot(index) {
  const row = document.createElement('div');
  row.className = 'moveCheck';
  const selected = state.otherPlaybookMoves?.[index] || { playbookId: '', moveId: '' };
  const playbookSelect = document.createElement('select');
  const availablePlaybooks = Object.entries(gameData?.playbooks || {})
    .filter(([id, playbook]) => id !== state.playbook && (playbook.playbook_moves || []).length > 0);
  for (const [id, playbook] of availablePlaybooks) {
    const option = document.createElement('option');
    option.value = id;
    option.textContent = playbook.name || id;
    playbookSelect.appendChild(option);
  }
  if (!availablePlaybooks.some(([id]) => id === selected.playbookId)) {
    playbookSelect.value = availablePlaybooks[0]?.[0] || '';
  } else {
    playbookSelect.value = selected.playbookId;
  }

  const moveSelect = document.createElement('select');
  const selectedPlaybook = gameData?.playbooks?.[playbookSelect.value];
  for (const move of selectedPlaybook?.playbook_moves || []) {
    const option = document.createElement('option');
    option.value = move.id;
    option.textContent = move.name;
    moveSelect.appendChild(option);
  }
  moveSelect.value = (selected.playbookId === playbookSelect.value ? selected.moveId : '') || moveSelect.options[0]?.value || '';

  const saveSelection = () => {
    const next = Array.isArray(state.otherPlaybookMoves) ? [...state.otherPlaybookMoves] : [];
    while (next.length <= index) next.push({ playbookId: '', moveId: '' });
    next[index] = { playbookId: playbookSelect.value, moveId: moveSelect.value };
    state.otherPlaybookMoves = next;
    saveStateToStorage();
    renderActionSelector();
  };
  playbookSelect.addEventListener('change', () => {
    const nextPlaybook = gameData?.playbooks?.[playbookSelect.value];
    moveSelect.replaceChildren();
    for (const move of nextPlaybook?.playbook_moves || []) {
      const option = document.createElement('option');
      option.value = move.id;
      option.textContent = move.name;
      moveSelect.appendChild(option);
    }
    saveSelection();
  });
  moveSelect.addEventListener('change', saveSelection);

  const saveButton = document.createElement('button');
  saveButton.type = 'button';
  saveButton.className = 'btn secondary';
  saveButton.textContent = 'Save extra move';
  saveButton.addEventListener('click', saveSelection);

  row.appendChild(Object.assign(document.createElement('span'), { className: 'name', textContent: `Extra move ${index + 1}` }));
  row.appendChild(playbookSelect);
  row.appendChild(moveSelect);
  row.appendChild(saveButton);
  els.advancements.appendChild(row);
}

function renderMomentOfTruthPanel() {
  if (!els.momentOfTruthPanel) return;
  els.momentOfTruthPanel.replaceChildren();
  const moment = state.momentOfTruth || { unlocked: false, used: false, unlockedSecond: false, usedSecond: false };
  const playbook = gameData?.playbooks?.[state.playbook];
  const text = playbook?.moment_of_truth?.description || playbook?.moment_of_truth || state.momentOfTruth.customText || 'Moment of Truth text is not included in the game data. Add a note from your playbook or open the reference PDF.';
  const description = document.createElement('p');
  description.className = 'desc';
  description.textContent = text;
  els.momentOfTruthPanel.appendChild(description);

  if (!playbook?.moment_of_truth) {
    const textInput = document.createElement('textarea');
    textInput.rows = 3;
    textInput.placeholder = 'Optional Moment of Truth text or table reminder';
    textInput.value = state.momentOfTruth.customText || '';
    textInput.addEventListener('change', () => {
      state.momentOfTruth.customText = textInput.value;
      saveStateToStorage();
    });
    els.momentOfTruthPanel.appendChild(textInput);
  }

  const status = document.createElement('div');
  status.className = 'muted';
  status.textContent = `First use: ${moment.used ? 'Used' : (moment.unlocked ? 'Unlocked' : 'Locked')}`;
  els.momentOfTruthPanel.appendChild(status);
  if (moment.unlocked && !moment.used) {
    const useButton = document.createElement('button');
    useButton.className = 'btn primary';
    useButton.type = 'button';
    useButton.textContent = 'Use Moment of Truth';
    useButton.addEventListener('click', () => {
      state.momentOfTruth.used = true;
      saveStateToStorage();
      renderMomentOfTruthPanel();
      showToast('Moment of Truth used. Lock a Label as part of the resolution.');
    });
    els.momentOfTruthPanel.appendChild(useButton);
  }

  if (moment.unlockedSecond) {
    const secondStatus = document.createElement('div');
    secondStatus.className = 'muted';
    secondStatus.textContent = `Second use: ${moment.usedSecond ? 'Used' : 'Unlocked'}`;
    els.momentOfTruthPanel.appendChild(secondStatus);
    if (!moment.usedSecond) {
      const useSecond = document.createElement('button');
      useSecond.className = 'btn secondary';
      useSecond.type = 'button';
      useSecond.textContent = 'Use Moment of Truth again';
      useSecond.addEventListener('click', () => {
        state.momentOfTruth.usedSecond = true;
        saveStateToStorage();
        renderMomentOfTruthPanel();
        showToast('Moment of Truth used again. Lock a Label as part of the resolution.');
      });
      els.momentOfTruthPanel.appendChild(useSecond);
    }
  }

  if (moment.used || moment.usedSecond) {
    const row = document.createElement('div');
    row.className = 'buttonRow';
    const select = document.createElement('select');
    for (const key of LABEL_ORDER.filter((label) => !state.lockedLabels?.includes(label))) {
      const option = document.createElement('option');
      option.value = key;
      option.textContent = LABEL_DISPLAY[key] || key;
      select.appendChild(option);
    }
    const lockButton = document.createElement('button');
    lockButton.className = 'btn secondary';
    lockButton.type = 'button';
    lockButton.textContent = 'Lock Label';
    lockButton.disabled = !select.options.length;
    lockButton.addEventListener('click', () => {
      if (!select.value) return;
      state.lockedLabels = Array.from(new Set([...(state.lockedLabels || []), select.value]));
      saveStateToStorage();
      renderLabels();
      renderMomentOfTruthPanel();
    });
    row.appendChild(select);
    row.appendChild(lockButton);
    els.momentOfTruthPanel.appendChild(row);
  }
}

function renderEndSessionStep() {
  if (!els.endSessionStep) return;
  els.endSessionStep.replaceChildren();
  const question = document.createElement('p');
  question.textContent = END_OF_SESSION_QUESTIONS[endSessionStep];
  els.endSessionStep.appendChild(question);

  const addInput = (key, labelText, multiline = false) => {
    const label = document.createElement('label');
    label.className = 'field';
    const caption = document.createElement('span');
    caption.textContent = labelText;
    const input = document.createElement(multiline ? 'textarea' : 'input');
    if (multiline) input.rows = 2;
    else input.type = 'text';
    input.value = endSessionDraft[key] || '';
    input.dataset.draftKey = key;
    label.appendChild(caption);
    label.appendChild(input);
    els.endSessionStep.appendChild(label);
  };

  const addSelect = (key, labelText, options) => {
    const label = document.createElement('label');
    label.className = 'field';
    const caption = document.createElement('span');
    caption.textContent = labelText;
    const select = document.createElement('select');
    select.dataset.draftKey = key;
    for (const [value, text] of options) {
      const option = document.createElement('option');
      option.value = value;
      option.textContent = text;
      select.appendChild(option);
    }
    select.value = endSessionDraft[key] || options[0]?.[0] || '';
    label.appendChild(caption);
    label.appendChild(select);
    els.endSessionStep.appendChild(label);
    return select;
  };

  if (endSessionStep === 0) {
    addInput('closerName', 'Teammate');
    addInput('closerExplanation', 'Who made you feel welcome, and how?', true);
    const reward = addSelect('closerReward', 'Then', [['potential', 'Mark Potential'], ['clear_condition', 'Clear a Condition']]);
    reward.addEventListener('change', () => {
      captureEndSessionDraft();
      renderEndSessionStep();
    });
    if (reward.value === 'clear_condition') {
      const marked = Object.entries(state.conditions || {}).filter(([, value]) => value);
      if (marked.length) addSelect('conditionToClear', 'Condition to clear', marked.map(([key]) => [key, gameData?.system?.conditions?.[key]?.name || key]));
      else els.endSessionStep.appendChild(Object.assign(document.createElement('div'), { className: 'hint', textContent: 'No marked Conditions to clear; choose Mark Potential instead.' }));
    }
  } else if (endSessionStep === 1) {
    addInput('selfImageExplanation', 'How do you see yourself now?', true);
    addSelect('labelUp', 'Shift up', LABEL_ORDER.map((key) => [key, LABEL_DISPLAY[key] || key]));
    addSelect('labelDown', 'Shift down', LABEL_ORDER.map((key) => [key, LABEL_DISPLAY[key] || key]));
  } else {
    addInput('awayExplanation', 'Why do you feel detached?', true);
    addInput('awayName', 'Teammate');
    addSelect('awayOutcome', 'Then', [['take_influence', 'Take Influence over them'], ['lose_influence', 'Lose their Influence over you']]);
  }

  if (els.endSessionNext) els.endSessionNext.textContent = endSessionStep === 2 ? 'Finish' : 'Continue';
}

function captureEndSessionDraft() {
  for (const field of els.endSessionStep.querySelectorAll('[data-draft-key]')) {
    endSessionDraft[field.dataset.draftKey] = field.value;
  }
}

async function applyEndSessionDraft() {
  const closerName = (endSessionDraft.closerName || '').trim();
  const awayName = (endSessionDraft.awayName || '').trim();
  if (!closerName || !awayName) {
    showToast('Add a teammate for the closer and growing-away questions.');
    return false;
  }
  if (endSessionDraft.closerReward === 'clear_condition'
    && (!endSessionDraft.conditionToClear || !state.conditions[endSessionDraft.conditionToClear])) {
    showToast('Choose a marked Condition to clear, or go back and mark Potential.');
    return false;
  }
  if (endSessionDraft.labelUp === endSessionDraft.labelDown) {
    showToast('Choose different Labels to shift up and down.');
    return false;
  }

  const shifted = await shiftLabel(endSessionDraft.labelUp, endSessionDraft.labelDown);
  if (!shifted) return false;

  const closerEntry = { id: makeInfluenceId(), name: closerName, notes: endSessionDraft.closerExplanation || '', isAdult: false };
  state.influenceOverMe = [...(state.influenceOverMe || []), closerEntry];
  if (endSessionDraft.closerReward === 'potential') {
    markPotential();
  } else if (endSessionDraft.conditionToClear && state.conditions[endSessionDraft.conditionToClear]) {
    state.conditions[endSessionDraft.conditionToClear] = false;
  }

  if (endSessionDraft.awayOutcome === 'take_influence') {
    state.influenceIHave = [...(state.influenceIHave || []), { id: makeInfluenceId(), name: awayName, notes: endSessionDraft.awayExplanation || '' }];
  } else {
    state.influenceOverMe = (state.influenceOverMe || []).filter((entry) => entry.name.toLowerCase() !== awayName.toLowerCase());
  }

  state.endOfSession = {
    completedAt: new Date().toISOString(),
    closerExplanation: endSessionDraft.closerExplanation || '',
    selfImageExplanation: endSessionDraft.selfImageExplanation || '',
    awayExplanation: endSessionDraft.awayExplanation || '',
  };
  saveStateToStorage();
  renderInfluenceLists();
  renderConditions();
  renderPotentialTrack();
  renderAdvancements();
  if (inSession()) {
    const reward = endSessionDraft.closerReward === 'potential' ? 'marked Potential' : `cleared ${endSessionDraft.conditionToClear}`;
    const away = endSessionDraft.awayOutcome === 'take_influence' ? `took Influence over ${awayName}` : `removed ${awayName}'s Influence`;
    const summary = `End of Session: grew closer to ${closerName}, ${reward}; shifted ${endSessionDraft.labelUp} up and ${endSessionDraft.labelDown} down; ${away}.`;
    void broadcastCharacterUpdate(summary, state.heroName || getDisplayName() || state.characterName)
      .catch((error) => showToast(`Could not share End of Session summary: ${error?.message || 'unknown error'}`));
  }
  els.endSessionDialog?.close();
  showToast('End of Session changes applied.');
  return true;
}

function openEndSessionWizard() {
  endSessionStep = 0;
  endSessionDraft = {};
  renderEndSessionStep();
  els.endSessionDialog?.showModal();
}

function renderPlaybookEdgeArea() {
  const pb = gameData?.playbooks?.[state.playbook];
  if (!pb) {
    const empty = document.createElement('div');
    empty.className = 'muted';
    empty.textContent = 'No playbook loaded.';
    els.playbookEdgeArea.replaceChildren(empty);
    return;
  }

  ensurePlaybookDataDefaults(state);

  const wrap = document.createElement('div');

  const addHeading = (text) => {
    const h = document.createElement('div');
    h.style.marginTop = '10px';
    h.style.fontWeight = '800';
    h.style.fontSize = '12px';
    h.style.color = '#d8deea';
    h.textContent = text;
    wrap.appendChild(h);
  };

  const addHint = (text) => {
    const d = document.createElement('div');
    d.className = 'muted';
    d.style.marginTop = '6px';
    d.textContent = text;
    wrap.appendChild(d);
  };

  const addTextInput = (labelText, value, onChange) => {
    const row = document.createElement('label');
    row.className = 'field';
    row.style.marginTop = '10px';

    const s = document.createElement('span');
    s.textContent = labelText;

    const input = document.createElement('input');
    input.type = 'text';
    input.value = (value ?? '').toString();
    input.addEventListener('change', () => onChange(input.value));

    row.appendChild(s);
    row.appendChild(input);
    wrap.appendChild(row);
    return input;
  };

  const addNumberInput = (labelText, value, onChange) => {
    const row = document.createElement('label');
    row.className = 'field';
    row.style.marginTop = '10px';

    const s = document.createElement('span');
    s.textContent = labelText;

    const input = document.createElement('input');
    input.type = 'number';
    input.step = '1';
    input.value = String(Number(value ?? 0) || 0);
    input.addEventListener('change', () => onChange(Number(input.value) || 0));

    row.appendChild(s);
    row.appendChild(input);
    wrap.appendChild(row);
    return input;
  };

  const addTextarea = (labelText, value, onChange) => {
    const row = document.createElement('label');
    row.className = 'field';
    row.style.marginTop = '10px';

    const s = document.createElement('span');
    s.textContent = labelText;

    const ta = document.createElement('textarea');
    ta.rows = 4;
    ta.value = (value ?? '').toString();
    ta.addEventListener('change', () => onChange(ta.value));

    row.appendChild(s);
    row.appendChild(ta);
    wrap.appendChild(row);
    return ta;
  };

  const addSelect = (labelText, options, value, onChange) => {
    const row = document.createElement('label');
    row.className = 'field';
    row.style.marginTop = '10px';

    const s = document.createElement('span');
    s.textContent = labelText;

    const sel = document.createElement('select');
    for (const opt of options) {
      const o = document.createElement('option');
      o.value = opt.value;
      o.textContent = opt.label;
      sel.appendChild(o);
    }
    sel.value = value;
    sel.addEventListener('change', () => onChange(sel.value));

    row.appendChild(s);
    row.appendChild(sel);
    wrap.appendChild(row);
    return sel;
  };

  const renderChecklistEditor = (heading, arr, setArr, placeholder) => {
    addHeading(heading);

    const list = document.createElement('div');
    list.className = 'movesChecklist';
    list.style.marginTop = '8px';

    for (let i = 0; i < arr.length; i += 1) {
      const item = arr[i];
      const row = document.createElement('div');
      row.className = 'moveCheck';

      const cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.checked = Boolean(item.checked);

      const box = document.createElement('div');

      const input = document.createElement('input');
      input.type = 'text';
      input.value = (item.text ?? '').toString();

      cb.addEventListener('change', () => {
        const next = [...arr];
        next[i] = { ...next[i], checked: cb.checked };
        setArr(next);
      });

      input.addEventListener('change', () => {
        const next = [...arr];
        next[i] = { ...next[i], text: input.value };
        setArr(next);
      });

      const remove = document.createElement('button');
      remove.className = 'btn secondary';
      remove.type = 'button';
      remove.textContent = 'Remove';
      remove.addEventListener('click', () => {
        const next = arr.filter((_, idx) => idx !== i);
        setArr(next);
        renderPlaybookEdgeArea();
      });

      box.appendChild(input);
      box.appendChild(remove);

      row.appendChild(cb);
      row.appendChild(box);
      list.appendChild(row);
    }

    const addRow = document.createElement('div');
    addRow.className = 'rollBox';
    addRow.style.marginTop = '8px';

    const addInput = document.createElement('input');
    addInput.type = 'text';
    addInput.placeholder = placeholder;

    const addBtn = document.createElement('button');
    addBtn.className = 'btn secondary';
    addBtn.type = 'button';
    addBtn.textContent = 'Add';
    addBtn.addEventListener('click', () => {
      const text = addInput.value.trim();
      if (!text) return;
      setArr([...arr, { text, checked: false }]);
      addInput.value = '';
      renderPlaybookEdgeArea();
    });

    addRow.appendChild(addInput);
    addRow.appendChild(addBtn);

    wrap.appendChild(list);
    wrap.appendChild(addRow);
  };

  const renderStringListEditor = (heading, arr, setArr, placeholder, opts = {}) => {
    const minItems = Math.max(0, Number(opts.minItems ?? 0) || 0);
    const maxItems = Math.max(minItems, Number(opts.maxItems ?? 999) || 999);
    const itemName = (opts.itemName ?? 'Item').toString();

    addHeading(heading);
    if (opts.hint) addHint(opts.hint);

    const list = document.createElement('div');
    list.className = 'movesChecklist';
    list.style.marginTop = '8px';

    const safeArr = Array.isArray(arr) ? arr : [];

    for (let i = 0; i < safeArr.length; i += 1) {
      const row = document.createElement('div');
      row.className = 'moveCheck';

      const left = document.createElement('div');
      left.className = 'muted';
      left.textContent = `${itemName} ${i + 1}`;

      const right = document.createElement('div');
      right.style.display = 'grid';
      right.style.gap = '8px';

      const input = document.createElement('input');
      input.type = 'text';
      input.value = (safeArr[i] ?? '').toString();
      input.addEventListener('change', () => {
        const next = [...safeArr];
        next[i] = input.value;
        setArr(next);
      });

      const remove = document.createElement('button');
      remove.className = 'btn secondary';
      remove.type = 'button';
      remove.textContent = 'Remove';
      remove.disabled = safeArr.length <= minItems;
      remove.addEventListener('click', () => {
        if (safeArr.length <= minItems) return;
        setArr(safeArr.filter((_, idx) => idx !== i));
        renderPlaybookEdgeArea();
      });

      right.appendChild(input);
      right.appendChild(remove);

      row.appendChild(left);
      row.appendChild(right);
      list.appendChild(row);
    }

    const addRow = document.createElement('div');
    addRow.className = 'rollBox';
    addRow.style.marginTop = '8px';

    const addInput = document.createElement('input');
    addInput.type = 'text';
    addInput.placeholder = placeholder;

    const addBtn = document.createElement('button');
    addBtn.className = 'btn secondary';
    addBtn.type = 'button';
    addBtn.textContent = 'Add';
    addBtn.disabled = safeArr.length >= maxItems;
    addBtn.addEventListener('click', () => {
      if (safeArr.length >= maxItems) return;
      const text = addInput.value.trim();
      if (!text) return;
      setArr([...safeArr, text]);
      addInput.value = '';
      renderPlaybookEdgeArea();
    });

    addRow.appendChild(addInput);
    addRow.appendChild(addBtn);

    wrap.appendChild(list);
    wrap.appendChild(addRow);
  };

  const renderObligationsEditor = (heading, arr, setArr) => {
    addHeading(heading);

    const list = document.createElement('div');
    list.className = 'movesChecklist';
    list.style.marginTop = '8px';

    const renderBoxes = (boxes, onChange) => {
      const boxRow = document.createElement('div');
      boxRow.style.display = 'flex';
      boxRow.style.gap = '10px';
      boxRow.style.alignItems = 'center';
      for (let j = 0; j < 4; j += 1) {
        const lab = document.createElement('label');
        lab.style.display = 'flex';
        lab.style.gap = '6px';
        lab.style.alignItems = 'center';
        lab.className = 'muted';

        const cb = document.createElement('input');
        cb.type = 'checkbox';
        cb.checked = Boolean(boxes[j]);
        cb.addEventListener('change', () => {
          const nextBoxes = [...boxes];
          nextBoxes[j] = cb.checked;
          onChange(nextBoxes);
        });

        const t = document.createElement('span');
        t.textContent = `Owed ${j + 1}`;

        lab.appendChild(cb);
        lab.appendChild(t);
        boxRow.appendChild(lab);
      }
      return boxRow;
    };

    for (let i = 0; i < arr.length; i += 1) {
      const item = arr[i];
      const row = document.createElement('div');
      row.className = 'moveCheck';

      const left = document.createElement('div');
      left.style.display = 'grid';
      left.style.gap = '8px';

      const nameInput = document.createElement('input');
      nameInput.type = 'text';
      nameInput.placeholder = 'Villain / contact name';
      nameInput.value = (item.villain ?? '').toString();
      nameInput.addEventListener('change', () => {
        const next = [...arr];
        next[i] = { ...next[i], villain: nameInput.value };
        setArr(next);
      });

      const boxes = renderBoxes(item.boxes ?? [false, false, false, false], (nextBoxes) => {
        const next = [...arr];
        next[i] = { ...next[i], boxes: nextBoxes };
        setArr(next);
      });

      const remove = document.createElement('button');
      remove.className = 'btn secondary';
      remove.type = 'button';
      remove.textContent = 'Remove';
      remove.addEventListener('click', () => {
        const next = arr.filter((_, idx) => idx !== i);
        setArr(next);
      });

      left.appendChild(nameInput);
      left.appendChild(boxes);
      left.appendChild(remove);

      const spacer = document.createElement('div');
      spacer.className = 'muted';
      spacer.textContent = 'Obligation';

      row.appendChild(spacer);
      row.appendChild(left);
      list.appendChild(row);
    }

    const addBtn = document.createElement('button');
    addBtn.className = 'btn secondary';
    addBtn.type = 'button';
    addBtn.textContent = 'Add obligation';
    addBtn.addEventListener('click', () => {
      setArr([...arr, { villain: '', boxes: [false, false, false, false] }]);
    });

    wrap.appendChild(list);
    wrap.appendChild(addBtn);
  };

  // Character creation: +1 to any label (most playbooks)
  if (pb?.base_labels?.choice_add_one_to_any) {
    const needsAddOne = state.creation.playbookId !== state.playbook || !state.creation.addOneDone;
    if (needsAddOne) {
      addHeading('Character Creation');
      addHint('Choose one label to add +1.');

      const labels = ['danger', 'freak', 'savior', 'superior', 'mundane'];

      const sel = document.createElement('select');
      for (const k of labels) {
        const o = document.createElement('option');
        o.value = k;
        o.textContent = LABEL_DISPLAY[k] ?? k;
        sel.appendChild(o);
      }
      sel.value = labels.includes(state.creation.addOneLabel) ? state.creation.addOneLabel : labels[0];
      sel.addEventListener('change', () => {
        state.creation.addOneLabel = sel.value;
        saveStateToStorage();
      });

      const btn = document.createElement('button');
      btn.className = 'btn secondary';
      btn.type = 'button';
      btn.textContent = 'Apply +1';
      btn.addEventListener('click', () => {
        const k = sel.value;
        const before = Number(state.labels[k] ?? 0);
        state.labels[k] = clampLabel(before + 1);
        saveStateToStorage();
        renderLabels();
        renderPreRoll();

        state.creation.playbookId = state.playbook;
        state.creation.addOneDone = true;
        saveStateToStorage();
        renderPlaybookEdgeArea();

        if (before + 1 !== state.labels[k]) {
          showToast('Label capped. You must mark a Condition.');
        }
      });

      const row = document.createElement('div');
      row.className = 'rollBox';
      row.style.marginTop = '8px';
      row.appendChild(sel);
      row.appendChild(btn);
      wrap.appendChild(row);
    }
  }

  // Joined initialization override
  if (state.playbook === 'the_joined') {
    addHeading('The Joined');
    addHint('Initialization: copy your other half’s Labels, then shift one up and one down.');

    addTextInput('Other Half', state.joined.otherHalf, (v) => {
      state.joined.otherHalf = v;
      saveStateToStorage();
    });

    addSelect(
      'Influence (trust)',
      [
        { value: 'more', label: 'More trusting' },
        { value: 'less', label: 'Less trusting' },
      ],
      state.joined.influence,
      (v) => {
        state.joined.influence = v === 'less' ? 'less' : 'more';
        saveStateToStorage();
      },
    );

    const importRow = document.createElement('div');
    importRow.className = 'rollBox';
    importRow.style.marginTop = '10px';

    const file = document.createElement('input');
    file.type = 'file';
    file.accept = 'application/json,.json';

    const btn = document.createElement('button');
    btn.className = 'btn secondary';
    btn.type = 'button';
    btn.textContent = 'Import Partner Labels';

    btn.addEventListener('click', () => file.click());

    file.addEventListener('change', async () => {
      const f = file.files?.[0];
      file.value = '';
      if (!f) return;
      try {
        const parsed = JSON.parse(await f.text());
        const labels = parsed?.labels;
        if (!labels || typeof labels !== 'object') throw new Error('Partner file missing labels');

        for (const k of ['danger', 'freak', 'savior', 'superior', 'mundane', 'soldier']) {
          if (k in state.labels && k in labels) state.labels[k] = clampLabel(Number(labels[k]));
        }

        state.joined.copiedPartner = true;
        state.joined.shifted = false;
        saveStateToStorage();
        renderLabels();
        renderPreRoll();
        renderPlaybookEdgeArea();
      } catch (e) {
        showToast(`Could not import partner: ${e?.message || 'unknown error'}`);
      }
    });

    importRow.appendChild(btn);
    importRow.appendChild(file);
    wrap.appendChild(importRow);

    if (state.joined.copiedPartner) {
      addHint('Now choose one label to shift up and one to shift down.');

      const labels = ['danger', 'freak', 'savior', 'superior', 'mundane'];
      const up = document.createElement('select');
      const down = document.createElement('select');
      for (const k of labels) {
        const o1 = document.createElement('option');
        o1.value = k;
        o1.textContent = LABEL_DISPLAY[k] ?? k;
        up.appendChild(o1);

        const o2 = document.createElement('option');
        o2.value = k;
        o2.textContent = LABEL_DISPLAY[k] ?? k;
        down.appendChild(o2);
      }
      up.value = labels[0];
      down.value = labels[1];

      const apply = document.createElement('button');
      apply.className = 'btn secondary';
      apply.type = 'button';
      apply.textContent = 'Apply Joined Shift';
      apply.addEventListener('click', () => {
        if (up.value === down.value) {
          showToast('Choose different labels for up/down.');
          return;
        }
        void shiftLabel(up.value, down.value).then((applied) => {
          if (!applied) return;
          state.joined.shifted = true;
          saveStateToStorage();
          renderPlaybookEdgeArea();
        });
      });

      const row = document.createElement('div');
      row.className = 'rollBox';
      row.style.marginTop = '8px';
      row.appendChild(up);
      row.appendChild(down);
      row.appendChild(apply);
      wrap.appendChild(row);

      if (state.joined.shifted) {
        addHint('Joined initialization complete.');
      }
    }

    addHeading('Bonds and Distinctions');
    addHint('You always have Two of a Kind. Choose exactly one additional bond at character creation.');

    const bonds = Array.isArray(state.joined.bonds) ? state.joined.bonds : ['two_of_a_kind'];
    const list = document.createElement('div');
    list.className = 'movesChecklist';
    list.style.marginTop = '8px';

    for (const opt of JOINED_BONDS) {
      const row = document.createElement('label');
      row.className = 'moveCheck';

      const cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.checked = bonds.includes(opt.key);
      const isCore = opt.key === 'two_of_a_kind';
      cb.disabled = isCore;
      cb.addEventListener('change', () => {
        if (isCore) return;
        const cur = Array.isArray(state.joined.bonds) ? state.joined.bonds.filter((k) => k !== 'two_of_a_kind') : [];
        const has = cur.includes(opt.key);

        if (cb.checked && !has) {
          if (cur.length >= 1) {
            cb.checked = false;
            showToast('Choose exactly one additional bond for The Joined.');
            return;
          }
          state.joined.bonds = ['two_of_a_kind', ...cur, opt.key];
        } else if (!cb.checked && has) {
          state.joined.bonds = ['two_of_a_kind', ...cur.filter((k) => k !== opt.key)];
        }

        saveStateToStorage();
        renderPlaybookEdgeArea();
      });

      const block = document.createElement('div');
      const name = document.createElement('div');
      name.className = 'name';
      name.textContent = opt.label;
      block.appendChild(name);

      row.appendChild(cb);
      row.appendChild(block);
      list.appendChild(row);
    }
    wrap.appendChild(list);

    addHeading('Distinctions');
    addHint('Track distinctions you unlock later when bonds are crossed off due to locked Labels.');

    const dList = document.createElement('div');
    dList.className = 'movesChecklist';
    dList.style.marginTop = '8px';
    const pickedDistinctions = Array.isArray(state.joined.distinctions) ? state.joined.distinctions : [];

    for (const opt of JOINED_DISTINCTIONS) {
      const row = document.createElement('label');
      row.className = 'moveCheck';

      const cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.checked = pickedDistinctions.includes(opt.key);
      cb.addEventListener('change', () => {
        const cur = Array.isArray(state.joined.distinctions) ? state.joined.distinctions : [];
        const has = cur.includes(opt.key);
        state.joined.distinctions = cb.checked
          ? (has ? cur : [...cur, opt.key])
          : cur.filter((k) => k !== opt.key);
        saveStateToStorage();
      });

      const name = document.createElement('div');
      name.className = 'name';
      name.textContent = opt.label;

      row.appendChild(cb);
      row.appendChild(name);
      dList.appendChild(row);
    }
    wrap.appendChild(dList);

    const extraBonds = bonds.filter((k) => k !== 'two_of_a_kind').length;
    const status = document.createElement('div');
    status.className = 'muted';
    status.style.marginTop = '8px';
    status.textContent = `${extraBonds}/1 additional bonds selected.`;
    wrap.appendChild(status);
  }

  // Trackers and inputs by playbook
  if (state.playbook === 'the_beacon') {
    addHeading('Drives');
    addHint('Choose four drives to mark at the start of play. When you fulfill a marked drive, strike it out and choose one: mark potential, clear a condition, or take Influence over someone involved.');

    ensurePlaybookDataDefaults(state);

    const active = Array.isArray(state.beacon.activeDriveIds) ? state.beacon.activeDriveIds : [];
    const struck = new Set(Array.isArray(state.beacon.struckDriveIds) ? state.beacon.struckDriveIds : []);
    const total = BEACON_DRIVES.length;

    const rewardRow = document.createElement('label');
    rewardRow.className = 'field';
    rewardRow.style.marginTop = '10px';

    const rewardLabel = document.createElement('span');
    rewardLabel.textContent = 'When you strike a drive, remind me:';

    const rewardSel = document.createElement('select');
    for (const opt of [
      { value: 'potential', label: 'Mark potential' },
      { value: 'clear_condition', label: 'Clear a condition' },
      { value: 'take_influence', label: 'Take Influence over someone involved' },
    ]) {
      const o = document.createElement('option');
      o.value = opt.value;
      o.textContent = opt.label;
      rewardSel.appendChild(o);
    }
    rewardSel.value = state.beacon.strikeReward;
    rewardSel.addEventListener('change', () => {
      state.beacon.strikeReward = rewardSel.value;
      saveStateToStorage();
    });

    rewardRow.appendChild(rewardLabel);
    rewardRow.appendChild(rewardSel);
    wrap.appendChild(rewardRow);

    const activeBlock = document.createElement('div');
    activeBlock.className = 'driveBlock';
    activeBlock.style.marginTop = '10px';

    const activeTitle = document.createElement('div');
    activeTitle.className = 'driveTitle';
    activeTitle.textContent = `Active drives (${active.length}/4)`;
    activeBlock.appendChild(activeTitle);

    const activeList = document.createElement('div');
    activeList.className = 'driveList';

    const maybeClearCondition = () => {
      const marked = Object.entries(state.conditions).filter(([, v]) => Boolean(v));
      if (marked.length === 0) {
        showToast('No conditions are currently marked.');
        return;
      }
      const names = marked.map(([k]) => (gameData?.system?.conditions?.[k]?.name ?? k));
      const picked = window.prompt(`Clear which condition?\n\n${names.join('\n')}`, names[0]);
      if (!picked) return;
      const entry = marked.find(([k]) => (gameData?.system?.conditions?.[k]?.name ?? k) === picked) || marked.find(([k]) => k === picked);
      if (!entry) return;
      state.conditions[entry[0]] = false;
      saveStateToStorage();
      renderConditions();
      renderPreRoll();
    };

    const strikeDrive = (id) => {
      if (!active.includes(id)) return;
      state.beacon.activeDriveIds = active.filter((x) => x !== id);
      if (!struck.has(id)) state.beacon.struckDriveIds = [...state.beacon.struckDriveIds, id];
      saveStateToStorage();
      renderPlaybookEdgeArea();

      if (state.beacon.strikeReward === 'clear_condition') {
        maybeClearCondition();
      } else if (state.beacon.strikeReward === 'potential') {
        showToast('Drive struck out. Reminder: mark potential.');
      } else {
        showToast('Drive struck out. Reminder: take Influence over someone involved.');
      }

      if ((state.beacon.struckDriveIds || []).length >= total) {
        showToast('All Beacon drives are struck out. Change playbooks, retire from the life, or become a paragon of the city.');
      }
    };

    if (active.length === 0) {
      const d = document.createElement('div');
      d.className = 'muted';
      d.textContent = struck.size > 0 ? 'All currently marked drives are struck out. Choose and mark four new drives.' : 'Mark four drives to start.';
      activeList.appendChild(d);
    } else {
      for (const id of active) {
        const drive = BEACON_DRIVES.find((x) => x.id === id);
        const row = document.createElement('div');
        row.className = 'driveRow';

        const text = document.createElement('div');
        text.className = 'driveText';
        text.textContent = drive?.text ?? id;

        const btn = document.createElement('button');
        btn.className = 'btn secondary driveStrike';
        btn.type = 'button';
        btn.textContent = 'Strike';
        btn.addEventListener('click', () => strikeDrive(id));

        row.appendChild(text);
        row.appendChild(btn);
        activeList.appendChild(row);
      }
    }

    activeBlock.appendChild(activeList);
    wrap.appendChild(activeBlock);

    const remaining = total - struck.size;
    const status = document.createElement('div');
    status.className = 'muted';
    status.style.marginTop = '8px';
    status.textContent = struck.size >= total ? 'All drives struck out.' : `${remaining} drives remaining unstruck.`;
    wrap.appendChild(status);

    const allDetails = document.createElement('details');
    allDetails.open = document.body.dataset.view === 'create';
    allDetails.style.marginTop = '10px';

    const allSummary = document.createElement('summary');
    allSummary.textContent = 'All drives';
    allDetails.appendChild(allSummary);

    const allWrap = document.createElement('div');
    allWrap.className = 'driveList';

    for (const drive of BEACON_DRIVES) {
      const row = document.createElement('label');
      row.className = 'drivePickRow';

      const cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.checked = active.includes(drive.id);

      const isStruck = struck.has(drive.id);
      const atLimit = active.length >= 4 && !cb.checked;

      cb.disabled = isStruck || atLimit;
      cb.addEventListener('change', () => {
        const cur = Array.isArray(state.beacon.activeDriveIds) ? state.beacon.activeDriveIds : [];
        const next = cb.checked ? [...cur, drive.id] : cur.filter((id) => id !== drive.id);
        state.beacon.activeDriveIds = Array.from(new Set(next)).slice(0, 4);
        saveStateToStorage();
        renderPlaybookEdgeArea();
      });

      const text = document.createElement('span');
      text.textContent = drive.text;
      if (isStruck) row.classList.add('driveStruck');

      row.appendChild(cb);
      row.appendChild(text);
      allWrap.appendChild(row);
    }

    allDetails.appendChild(allWrap);
    wrap.appendChild(allDetails);
  }

  if (state.playbook === 'the_brain') {
    addHeading('Your Shame');
    addHint('Whenever you are confronted with your shame, either mark a condition or shift Superior down and Danger up.');
    addHint('End of session: if you took steps to make amends, mark potential. If not, give Influence to a teammate.');

    const list = document.createElement('div');
    list.className = 'movesChecklist';
    list.style.marginTop = '8px';

    const groupName = 'brainShameType';
    for (const opt of BRAIN_SHAME_OPTIONS) {
      const row = document.createElement('label');
      row.className = 'moveCheck';

      const rb = document.createElement('input');
      rb.type = 'radio';
      rb.name = groupName;
      rb.value = opt;
      rb.checked = state.brain.shameType === opt;
      rb.addEventListener('change', () => {
        if (!rb.checked) return;
        state.brain.shameType = opt;
        saveStateToStorage();
      });

      const block = document.createElement('div');
      const name = document.createElement('div');
      name.className = 'name';
      name.textContent = opt;
      block.appendChild(name);

      row.appendChild(rb);
      row.appendChild(block);
      list.appendChild(row);
    }

    wrap.appendChild(list);

    const amendsRow = document.createElement('label');
    amendsRow.className = 'moveCheck';

    const cb = document.createElement('input');
    cb.type = 'checkbox';
    cb.checked = Boolean(state.brain.amendsMade);
    cb.addEventListener('change', () => {
      state.brain.amendsMade = cb.checked;
      saveStateToStorage();
    });

    const block = document.createElement('div');
    const name = document.createElement('div');
    name.className = 'name';
    name.textContent = 'Amends made this session';
    const desc = document.createElement('div');
    desc.className = 'desc';
    desc.textContent = 'Did you take steps to make amends for your shame?';
    block.appendChild(name);
    block.appendChild(desc);

    amendsRow.appendChild(cb);
    amendsRow.appendChild(block);
    wrap.appendChild(amendsRow);
  }

  if (state.playbook === 'the_bull') {
    addHeading("The Bull's Heart");
    addHint('You always have exactly one Love and one Rival. Take +1 ongoing to any action that impresses your Love or frustrates your Rival.');

    addTextInput('Love', state.bull.love, (v) => {
      state.bull.love = v;
      saveStateToStorage();
    });

    addTextInput('Rival', state.bull.rival, (v) => {
      state.bull.rival = v;
      saveStateToStorage();
    });

    addHeading('Roles');
    addHint('Select the roles you have for your Love/Rival. (You start with one; some advancements can add more.)');

    const list = document.createElement('div');
    list.className = 'movesChecklist';
    list.style.marginTop = '8px';

    const roles = [
      {
        key: 'Defender',
        name: 'Defender',
        desc: 'When you leap to defend your Love or Rival in battle, roll +Danger instead of +Savior to defend them.',
      },
      {
        key: 'Friend',
        name: 'Friend',
        desc: 'When you comfort or support your Love or Rival, mark potential on a hit. When they comfort or support you, mark potential when they roll a hit.',
      },
      {
        key: 'Listener',
        name: 'Listener',
        desc: 'When you pierce the mask of your Love or Rival, you can trade questions to ask an additional question, even on a miss.',
      },
      {
        key: 'Enabler',
        name: 'Enabler',
        desc: 'When you provoke your Love or Rival to rash or poorly thought out action, roll +Danger.',
      },
    ];

    for (const r of roles) {
      const row = document.createElement('label');
      row.className = 'moveCheck';

      const cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.checked = Array.isArray(state.bull.roles) && state.bull.roles.includes(r.key);
      cb.addEventListener('change', () => {
        const cur = Array.isArray(state.bull.roles) ? state.bull.roles : [];
        if (!cb.checked && cur.length <= 1) {
          cb.checked = true;
          return;
        }
        const next = cb.checked ? [...cur, r.key] : cur.filter((x) => x !== r.key);
        state.bull.roles = Array.from(new Set(next));
        saveStateToStorage();
        renderPlaybookEdgeArea();
        renderPreRoll();
      });

      const block = document.createElement('div');
      const name = document.createElement('div');
      name.className = 'name';
      name.textContent = r.name;
      const desc = document.createElement('div');
      desc.className = 'desc';
      desc.textContent = r.desc;
      block.appendChild(name);
      block.appendChild(desc);

      row.appendChild(cb);
      row.appendChild(block);
      list.appendChild(row);
    }

    wrap.appendChild(list);

    if (Array.isArray(state.bull.roles) && state.bull.roles.includes('Friend')) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn secondary';
      btn.style.marginTop = '10px';
      btn.textContent = 'Love/Rival comforted you on a hit → Mark potential';
      btn.addEventListener('click', () => {
        markPotential();
        renderPlaybookEdgeArea();
      });
      wrap.appendChild(btn);
    }
  }

  if (state.playbook === 'the_doomed') {
    addHeading('Nemesis & Doom');
    addTextInput('Nemesis', state.doomed.nemesis, (v) => {
      state.doomed.nemesis = v;
      saveStateToStorage();
    });

    addHeading('Doom Track');
    addHint('When you bring your doom closer, mark a box. When your track fills, clear it and take a Doomsign.');

    const track = document.createElement('div');
    track.style.display = 'flex';
    track.style.gap = '10px';
    track.style.flexWrap = 'wrap';
    track.style.marginTop = '8px';

    for (let i = 0; i < 5; i += 1) {
      const lab = document.createElement('label');
      lab.style.display = 'flex';
      lab.style.gap = '6px';
      lab.style.alignItems = 'center';
      lab.className = 'muted';

      const cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.checked = Boolean(state.doomed.doomTrack[i]);
      cb.addEventListener('change', () => {
        state.doomed.doomTrack[i] = cb.checked;
        saveStateToStorage();
      });

      const t = document.createElement('span');
      t.textContent = `Doom ${i + 1}`;

      lab.appendChild(cb);
      lab.appendChild(t);
      track.appendChild(lab);
    }

    wrap.appendChild(track);

    const clear = document.createElement('button');
    clear.className = 'btn secondary';
    clear.type = 'button';
    clear.style.marginTop = '8px';
    clear.textContent = 'Clear Doom track';
    clear.addEventListener('click', () => {
      state.doomed.doomTrack = [false, false, false, false, false];
      saveStateToStorage();
      renderPlaybookEdgeArea();
    });
    wrap.appendChild(clear);

    addHeading('Doomsigns');

    const selectedDoomsigns = getSelectedDoomsignCount();

    const doomsignsList = document.createElement('div');
    doomsignsList.className = 'movesChecklist';
    doomsignsList.style.marginTop = '8px';

    for (const sign of DOOMED_DOOMSIGNS) {
      const row = document.createElement('label');
      row.className = 'moveCheck';

      const cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.checked = Boolean(state.doomed.doomsigns?.[sign.key]);
      cb.disabled = !cb.checked && selectedDoomsigns >= 1;
      cb.addEventListener('change', () => {
        if (cb.checked && getSelectedDoomsignCount() >= 1) {
          cb.checked = false;
          showToast('Choose exactly one Doomsign at character creation.');
          return;
        }
        state.doomed.doomsigns = { ...(state.doomed.doomsigns || {}), [sign.key]: cb.checked };
        saveStateToStorage();
        renderPlaybookEdgeArea();
      });

      const block = document.createElement('div');
      const name = document.createElement('div');
      name.className = 'name';
      name.textContent = sign.label;
      const desc = document.createElement('div');
      desc.className = 'desc';
      desc.textContent = sign.rulesText;
      block.appendChild(name);
      block.appendChild(desc);

      row.appendChild(cb);
      row.appendChild(block);
      doomsignsList.appendChild(row);
    }

    wrap.appendChild(doomsignsList);

    const doomsignStatus = document.createElement('div');
    doomsignStatus.className = 'muted';
    doomsignStatus.style.marginTop = '8px';
    doomsignStatus.textContent = `${selectedDoomsigns}/1 Doomsigns selected.`;
    wrap.appendChild(doomsignStatus);

    renderStringListEditor(
      'Custom Doomsigns',
      state.doomed.doomsigns?.custom || [],
      (next) => {
        state.doomed.doomsigns = { ...(state.doomed.doomsigns || {}), custom: next };
        saveStateToStorage();
      },
      'Add a custom Doomsign...',
      { itemName: 'Doomsign' },
    );

    addHeading('Sanctuary');
    addHint('Choose 3 features and 2 downsides.');

    addHeading('Features');
    for (let i = 0; i < 3; i += 1) {
      addTextInput(`Feature ${i + 1}`, state.doomed.sanctuary.features[i], (v) => {
        const next = [...state.doomed.sanctuary.features];
        next[i] = v;
        state.doomed.sanctuary.features = next;
        saveStateToStorage();
      });
    }

    addHeading('Downsides');
    for (let i = 0; i < 2; i += 1) {
      addTextInput(`Downside ${i + 1}`, state.doomed.sanctuary.downsides[i], (v) => {
        const next = [...state.doomed.sanctuary.downsides];
        next[i] = v;
        state.doomed.sanctuary.downsides = next;
        saveStateToStorage();
      });
    }

    addTextarea('Notes (optional)', state.doomed.sanctuary.notes, (v) => {
      state.doomed.sanctuary.notes = v;
      saveStateToStorage();
    });
  }

  if (state.playbook === 'the_harbinger') {
    addHeading('Connecting the Dots');
    addHint('Connect characters in the present to the catastrophic roles they play in your broken future.');

    const list = document.createElement('div');
    list.className = 'movesChecklist';
    list.style.marginTop = '8px';

    for (let i = 0; i < 4; i += 1) {
      const row = document.createElement('div');
      row.className = 'moveCheck';

      const left = document.createElement('div');
      left.className = 'muted';
      left.textContent = `Connection ${i + 1}`;

      const right = document.createElement('div');
      right.style.display = 'grid';
      right.style.gap = '8px';

      const name = document.createElement('input');
      name.type = 'text';
      name.placeholder = 'Name (present)';
      name.value = (state.harbinger.connections[i]?.name ?? '').toString();

      const role = document.createElement('input');
      role.type = 'text';
      role.placeholder = 'Future role';
      role.value = (state.harbinger.connections[i]?.futureRole ?? '').toString();

      name.addEventListener('change', () => {
        const next = [...state.harbinger.connections];
        next[i] = { ...next[i], name: name.value };
        state.harbinger.connections = next;
        saveStateToStorage();
      });

      role.addEventListener('change', () => {
        const next = [...state.harbinger.connections];
        next[i] = { ...next[i], futureRole: role.value };
        state.harbinger.connections = next;
        saveStateToStorage();
      });

      right.appendChild(name);
      right.appendChild(role);

      row.appendChild(left);
      row.appendChild(right);
      list.appendChild(row);
    }

    wrap.appendChild(list);

    const hasStudies = Array.isArray(state.selectedMoves) && state.selectedMoves.includes('twenty_first_century_studies');
    if (hasStudies) {
      addHeading('21st century studies');
      addHint('Toggle on when acting on answers from your future knowledge to take +1 ongoing.');

      const row = document.createElement('label');
      row.className = 'moveCheck';

      const cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.checked = Boolean(state.harbinger.futureStudiesActive);
      cb.addEventListener('change', () => {
        state.harbinger.futureStudiesActive = cb.checked;
        saveStateToStorage();
        renderPreRoll();
      });

      const block = document.createElement('div');
      const name = document.createElement('div');
      name.className = 'name';
      name.textContent = 'Acting on “future knows” answers (+1 ongoing)';
      const desc = document.createElement('div');
      desc.className = 'desc';
      desc.textContent = 'Turn off when it no longer applies.';

      block.appendChild(name);
      block.appendChild(desc);

      row.appendChild(cb);
      row.appendChild(block);
      wrap.appendChild(row);
    }
  }

  if (state.playbook === 'the_innocent') {
    addHeading('Your Future Self');

    const periodRow = document.createElement('label');
    periodRow.className = 'field';
    periodRow.style.marginTop = '10px';

    const periodLabel = document.createElement('span');
    periodLabel.textContent = 'Time Period';

    const periodSel = document.createElement('select');
    for (const p of INNOCENT_TIME_PERIODS) {
      const o = document.createElement('option');
      o.value = p.key;
      o.textContent = p.label;
      periodSel.appendChild(o);
    }
    periodSel.value = state.innocent.timePeriod;
    periodSel.addEventListener('change', () => {
      state.innocent.timePeriod = periodSel.value;
      saveStateToStorage();
    });

    periodRow.appendChild(periodLabel);
    periodRow.appendChild(periodSel);
    wrap.appendChild(periodRow);

    addTextInput('Future Self', state.innocent.futureSelf, (v) => {
      state.innocent.futureSelf = v;
      saveStateToStorage();
    });

    addHeading('Known Future Steps');
    addHint('Pick at least one known step at character creation. Strike a selected step when that event echoes in play.');

    const selected = Array.isArray(state.innocent.futureSteps) ? state.innocent.futureSteps : [];
    const struck = new Set(Array.isArray(state.innocent.struckSteps) ? state.innocent.struckSteps : []);

    const list = document.createElement('div');
    list.className = 'movesChecklist';
    list.style.marginTop = '8px';

    for (const step of INNOCENT_FUTURE_STEPS) {
      const row = document.createElement('div');
      row.className = 'moveCheck';

      const pickCb = document.createElement('input');
      pickCb.type = 'checkbox';
      pickCb.checked = selected.includes(step.key);
      pickCb.addEventListener('change', () => {
        const cur = Array.isArray(state.innocent.futureSteps) ? state.innocent.futureSteps : [];
        const has = cur.includes(step.key);
        if (pickCb.checked && !has) {
          state.innocent.futureSteps = [...cur, step.key].slice(0, 5);
        } else if (!pickCb.checked && has) {
          state.innocent.futureSteps = cur.filter((k) => k !== step.key);
          state.innocent.struckSteps = (Array.isArray(state.innocent.struckSteps) ? state.innocent.struckSteps : []).filter((k) => k !== step.key);
        }
        saveStateToStorage();
        renderPlaybookEdgeArea();
      });

      const block = document.createElement('div');
      block.style.display = 'grid';
      block.style.gap = '6px';

      const name = document.createElement('div');
      name.className = 'name';
      name.textContent = step.label;

      const strikeLabel = document.createElement('label');
      strikeLabel.className = 'muted';
      strikeLabel.style.display = 'flex';
      strikeLabel.style.gap = '6px';
      strikeLabel.style.alignItems = 'center';

      const strikeCb = document.createElement('input');
      strikeCb.type = 'checkbox';
      strikeCb.checked = struck.has(step.key);
      strikeCb.disabled = !pickCb.checked;
      strikeCb.addEventListener('change', () => {
        const cur = new Set(Array.isArray(state.innocent.struckSteps) ? state.innocent.struckSteps : []);
        if (strikeCb.checked) cur.add(step.key);
        else cur.delete(step.key);
        state.innocent.struckSteps = Array.from(cur);
        saveStateToStorage();
      });

      const strikeText = document.createElement('span');
      strikeText.textContent = 'Step struck out';

      strikeLabel.appendChild(strikeCb);
      strikeLabel.appendChild(strikeText);

      block.appendChild(name);
      block.appendChild(strikeLabel);

      row.appendChild(pickCb);
      row.appendChild(block);
      list.appendChild(row);
    }

    wrap.appendChild(list);

    const status = document.createElement('div');
    status.className = 'muted';
    status.style.marginTop = '8px';
    status.textContent = `${selected.length}/5 known future steps selected.`;
    wrap.appendChild(status);

    addHeading("Your Future Self's Path");
    addHint("Each time you strike out a circled step — or circle a struck-out step — choose one option below. Each represents a permanent change to how you act.");

    const pathList = document.createElement('div');
    pathList.className = 'movesChecklist';
    pathList.style.marginTop = '8px';

    for (const replacement of INNOCENT_PATH_REPLACEMENTS) {
      const row = document.createElement('label');
      row.className = 'moveCheck';

      const cb = document.createElement('input');
      cb.type = 'checkbox';
      const taken = Array.isArray(state.innocent.pathReplacements) && state.innocent.pathReplacements.includes(replacement.key);
      cb.checked = taken;
      cb.addEventListener('change', () => {
        const cur = Array.isArray(state.innocent.pathReplacements) ? [...state.innocent.pathReplacements] : [];
        if (cb.checked) {
          if (!cur.includes(replacement.key)) cur.push(replacement.key);
        } else {
          const idx = cur.indexOf(replacement.key);
          if (idx >= 0) cur.splice(idx, 1);
        }
        state.innocent.pathReplacements = cur;
        saveStateToStorage();
      });

      const block = document.createElement('div');
      const replacesLabel = document.createElement('div');
      replacesLabel.className = 'muted';
      replacesLabel.textContent = replacement.title;
      const moveName = document.createElement('div');
      moveName.className = 'name';
      moveName.textContent = replacement.name;
      const moveDesc = document.createElement('div');
      moveDesc.className = 'desc';
      moveDesc.textContent = replacement.description;

      block.appendChild(replacesLabel);
      block.appendChild(moveName);
      block.appendChild(moveDesc);
      row.appendChild(cb);
      row.appendChild(block);
      pathList.appendChild(row);
    }

    wrap.appendChild(pathList);

    const npcRow = document.createElement('label');
    npcRow.className = 'moveCheck';
    npcRow.style.marginTop = '4px';

    const npcCb = document.createElement('input');
    npcCb.type = 'checkbox';
    npcCb.checked = Boolean(state.innocent.isNpcAntagonist);
    npcCb.addEventListener('change', () => {
      state.innocent.isNpcAntagonist = npcCb.checked;
      saveStateToStorage();
    });

    const npcBlock = document.createElement('div');
    const npcName = document.createElement('div');
    npcName.className = 'name';
    npcName.textContent = 'Become an NPC antagonist';
    const npcDesc = document.createElement('div');
    npcDesc.className = 'desc';
    npcDesc.textContent = "Your path is irreconcilably set along the same course your future self followed. Work with the GM to transition your character.";

    npcBlock.appendChild(npcName);
    npcBlock.appendChild(npcDesc);
    npcRow.appendChild(npcCb);
    npcRow.appendChild(npcBlock);
    wrap.appendChild(npcRow);
  }

  if (state.playbook === 'the_janus') {
    addHeading('Janus');
    addTextInput('Secret Identity', state.janus.secretIdentity, (v) => {
      state.janus.secretIdentity = v;
      saveStateToStorage();
    });

    addHeading('Obligations');
    const list = document.createElement('div');
    list.className = 'movesChecklist';
    list.style.marginTop = '8px';

    for (let i = 0; i < 3; i += 1) {
      const item = state.janus.obligations[i];
      const row = document.createElement('div');
      row.className = 'moveCheck';

      const title = document.createElement('div');
      title.className = 'muted';
      title.textContent = `Obligation ${i + 1}`;

      const right = document.createElement('div');
      right.style.display = 'grid';
      right.style.gap = '8px';

      const nameInput = document.createElement('input');
      nameInput.type = 'text';
      nameInput.placeholder = 'Name / responsibility';
      nameInput.value = (item.name ?? '').toString();
      nameInput.addEventListener('change', () => {
        state.janus.obligations[i].name = nameInput.value;
        saveStateToStorage();
      });

      const boxRow = document.createElement('div');
      boxRow.style.display = 'flex';
      boxRow.style.gap = '10px';
      boxRow.style.alignItems = 'center';

      for (let j = 0; j < 4; j += 1) {
        const lab = document.createElement('label');
        lab.style.display = 'flex';
        lab.style.gap = '6px';
        lab.style.alignItems = 'center';
        lab.className = 'muted';

        const cb = document.createElement('input');
        cb.type = 'checkbox';
        cb.checked = Boolean(item.boxes[j]);
        cb.addEventListener('change', () => {
          state.janus.obligations[i].boxes[j] = cb.checked;
          saveStateToStorage();
        });

        const t = document.createElement('span');
        t.textContent = `Box ${j + 1}`;

        lab.appendChild(cb);
        lab.appendChild(t);
        boxRow.appendChild(lab);
      }

      right.appendChild(nameInput);
      right.appendChild(boxRow);

      row.appendChild(title);
      row.appendChild(right);
      list.appendChild(row);
    }

    wrap.appendChild(list);

    if (Array.isArray(state.selectedMoves) && state.selectedMoves.includes('game_face')) {
      addHeading('Game face');
      addHint('When you commit yourself to save someone or defeat a villain, mark a condition to take +1 ongoing while pursuing that goal.');

      const row = document.createElement('label');
      row.className = 'moveCheck';

      const cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.checked = Boolean(state.janus.gameFaceActive);
      cb.addEventListener('change', () => {
        state.janus.gameFaceActive = cb.checked;
        saveStateToStorage();
        renderPreRoll();
      });

      const block = document.createElement('div');
      const name = document.createElement('div');
      name.className = 'name';
      name.textContent = 'Game face active (+1 ongoing)';
      const desc = document.createElement('div');
      desc.className = 'desc';
      desc.textContent = 'Toggle off when you stop pursuing the goal.';

      block.appendChild(name);
      block.appendChild(desc);

      row.appendChild(cb);
      row.appendChild(block);
      wrap.appendChild(row);
    }
  }

  if (state.playbook === 'the_legacy') {
    addHeading('The Legacy Track');
    addHint('Name the different members of your legacy (at least two, up to four).');

    addTextInput('Legacy name (optional)', state.legacy.name, (v) => {
      state.legacy.name = v;
      saveStateToStorage();
    });

    renderStringListEditor(
      'Legacy members',
      state.legacy.members,
      (next) => {
        state.legacy.members = next;
        saveStateToStorage();
      },
      'Add legacy member...',
      { minItems: 2, maxItems: 4, itemName: 'Member' },
    );
  }

  if (state.playbook === 'the_newborn') {
    addHeading('A Blank Slate');
    addHint('Fill two lessons at creation, then fill the remaining lessons during play as you learn more about humanity.');

    const list = document.createElement('div');
    list.className = 'movesChecklist';
    list.style.marginTop = '8px';

    for (let i = 0; i < 4; i += 1) {
      const row = document.createElement('div');
      row.className = 'moveCheck';

      const left = document.createElement('div');
      left.className = 'muted';
      left.textContent = NEWBORN_LESSON_PROMPTS[i] || `Lesson ${i + 1}`;

      const right = document.createElement('div');
      right.style.display = 'grid';
      right.style.gap = '8px';

      const lesson = document.createElement('input');
      lesson.type = 'text';
      lesson.placeholder = `${NEWBORN_LESSON_PROMPTS[i] || 'Lesson'}...`;
      lesson.value = (state.newborn.lessons[i]?.text ?? '').toString();

      lesson.addEventListener('change', () => {
        const next = [...state.newborn.lessons];
        next[i] = { ...next[i], text: lesson.value };
        state.newborn.lessons = next;
        saveStateToStorage();
      });

      right.appendChild(lesson);

      row.appendChild(left);
      row.appendChild(right);
      list.appendChild(row);
    }

    wrap.appendChild(list);

    addHeading('Creator / Caretaker');
    addTextInput('Creator or caretaker', state.newborn.creator, (v) => {
      state.newborn.creator = v;
      saveStateToStorage();
    });

    addHeading('Creator Support Used');
    addHint('Track support you have taken from your creator/caretakers.');

    const supportList = document.createElement('div');
    supportList.className = 'movesChecklist';
    supportList.style.marginTop = '8px';

    for (let i = 0; i < NEWBORN_CREATOR_SUPPORT.length; i += 1) {
      const row = document.createElement('label');
      row.className = 'moveCheck';

      const cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.checked = Boolean(state.newborn.creatorSupport?.[i]);
      cb.addEventListener('change', () => {
        const next = Array.isArray(state.newborn.creatorSupport) ? [...state.newborn.creatorSupport] : [false, false, false, false];
        while (next.length < 4) next.push(false);
        next[i] = cb.checked;
        state.newborn.creatorSupport = next.slice(0, 4);
        saveStateToStorage();
      });

      const text = document.createElement('div');
      text.className = 'name';
      text.textContent = NEWBORN_CREATOR_SUPPORT[i];

      row.appendChild(cb);
      row.appendChild(text);
      supportList.appendChild(row);
    }

    wrap.appendChild(supportList);
  }

  if (state.playbook === 'the_nova') {
    addHeading('Nova');

    // Burn with +/- controls
    const burnRow = document.createElement('div');
    burnRow.className = 'rollBox';
    burnRow.style.marginTop = '10px';

    const burnLabel = document.createElement('div');
    burnLabel.className = 'muted';
    burnLabel.textContent = 'Burn';

    const dec = document.createElement('button');
    dec.className = 'btn secondary';
    dec.type = 'button';
    dec.textContent = '−';

    const inc = document.createElement('button');
    inc.className = 'btn secondary';
    inc.type = 'button';
    inc.textContent = '+';

    const burnInput = document.createElement('input');
    burnInput.type = 'number';
    burnInput.step = '1';
    burnInput.style.width = '90px';
    burnInput.value = String(Number(state.nova.burn ?? 0) || 0);

    const syncBurn = (next) => {
      state.nova.burn = Math.max(0, Number(next) || 0);
      burnInput.value = String(state.nova.burn);
      saveStateToStorage();
    };

    dec.addEventListener('click', () => syncBurn((Number(state.nova.burn ?? 0) || 0) - 1));
    inc.addEventListener('click', () => syncBurn((Number(state.nova.burn ?? 0) || 0) + 1));
    burnInput.addEventListener('change', () => syncBurn(burnInput.value));

    burnRow.appendChild(burnLabel);
    burnRow.appendChild(dec);
    burnRow.appendChild(burnInput);
    burnRow.appendChild(inc);
    wrap.appendChild(burnRow);

    // Fixed flares list (choose 4)
    addHeading('Flares');
    addHint('Choose four flares to check.');

    const selectedCount = (state.nova.flares || []).filter((x) => Boolean(x?.checked)).length;
    const byId = new Map((state.nova.flares || []).map((x, idx) => [x?.id, idx]));

    const list = document.createElement('div');
    list.className = 'movesChecklist';
    list.style.marginTop = '8px';

    for (const flare of NOVA_FLARES) {
      const idx = byId.get(flare.id);
      const item = idx != null ? state.nova.flares[idx] : { id: flare.id, checked: false };

      const row = document.createElement('label');
      row.className = 'moveCheck';

      const cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.checked = Boolean(item.checked);
      cb.disabled = !cb.checked && selectedCount >= 4;

      cb.addEventListener('change', () => {
        const next = [...state.nova.flares];
        const nowSelected = next.filter((x) => Boolean(x?.checked)).length;
        if (cb.checked && nowSelected >= 4) {
          cb.checked = false;
          showToast('Choose up to four flares.');
          return;
        }

        const targetIdx = byId.get(flare.id);
        if (targetIdx == null) return;

        next[targetIdx] = { ...next[targetIdx], checked: cb.checked };
        state.nova.flares = next;
        saveStateToStorage();
        renderPlaybookEdgeArea();
      });

      const block = document.createElement('div');
      const [nameText, ...rest] = flare.text.split(':');
      const name = document.createElement('div');
      name.className = 'name';
      name.textContent = nameText.trim();
      const desc = document.createElement('div');
      desc.className = 'desc';
      desc.textContent = rest.join(':').trim();
      block.appendChild(name);
      block.appendChild(desc);

      row.appendChild(cb);
      row.appendChild(block);
      list.appendChild(row);
    }

    wrap.appendChild(list);

    const status = document.createElement('div');
    status.className = 'muted';
    status.style.marginTop = '8px';
    status.textContent = `${selectedCount}/4 flares selected.`;
    wrap.appendChild(status);
  }

  if (state.playbook === 'the_protege') {
    addHeading('Protégé');

    addTextInput('Mentor', state.protege.mentor, (v) => {
      state.protege.mentor = v;
      saveStateToStorage();
    });

    addHeading('Resources');
    addHint('Choose two resources your mentor provides you.');

    const selected = (state.protege.resources || []).filter(Boolean).length;
    const list = document.createElement('div');
    list.className = 'movesChecklist';
    list.style.marginTop = '8px';

    for (let i = 0; i < PROTEGE_RESOURCES.length; i += 1) {
      const row = document.createElement('label');
      row.className = 'moveCheck';

      const cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.checked = Boolean(state.protege.resources[i]);
      cb.disabled = !cb.checked && selected >= 2;

      cb.addEventListener('change', () => {
        const next = [...state.protege.resources];
        const nowSelected = next.filter(Boolean).length;
        if (cb.checked && nowSelected >= 2) {
          cb.checked = false;
          showToast('Choose exactly two resources.');
          return;
        }
        next[i] = cb.checked;
        state.protege.resources = next;
        saveStateToStorage();
        renderPlaybookEdgeArea();
      });

      const block = document.createElement('div');
      const name = document.createElement('div');
      name.className = 'name';
      name.textContent = PROTEGE_RESOURCES[i].text;
      block.appendChild(name);

      row.appendChild(cb);
      row.appendChild(block);
      list.appendChild(row);
    }

    wrap.appendChild(list);

    const status = document.createElement('div');
    status.className = 'muted';
    status.style.marginTop = '8px';
    status.textContent = `${selected}/2 resources selected.`;
    wrap.appendChild(status);
  }

  if (state.playbook === 'the_reformed') {
    renderObligationsEditor('Obligations', state.reformed.obligations, (next) => {
      state.reformed.obligations = next;
      saveStateToStorage();
    });
  }

  if (state.playbook === 'the_nomad') {
    renderStringListEditor(
      'Past Encounters',
      state.nomad.pastFactions,
      (next) => {
        state.nomad.pastFactions = next;
        saveStateToStorage();
      },
      'Add a faction...',
      { itemName: 'Faction', hint: "Track the intergalactic or dimensional factions you've run from." },
    );

    addHeading('Putting Down Roots');
    addHint('Track your Influence given out (max 6). Note: Reject Influence is at -2 by default for the Nomad (applied automatically in rolls).');

    addNumberInput('Influence given out (0–6)', state.nomad.influenceGivenOut, (v) => {
      state.nomad.influenceGivenOut = Math.max(0, Math.min(6, Math.floor(Number(v) || 0)));
      saveStateToStorage();
      renderPreRoll();
    });
  }

  if (state.playbook === 'the_soldier') {
    const hasPersonal = Array.isArray(state.selectedMoves) && state.selectedMoves.includes('it_kinda_feels_personal');
    const hasResources = Array.isArray(state.selectedMoves) && state.selectedMoves.includes('ask_for_resources');

    addHeading('Soldier: Ongoing');

    if (!hasPersonal && !hasResources) {
      addHint('Select Soldier moves to enable ongoing toggles.');
    }

    if (hasPersonal) {
      addHint('It kinda feels personal: when active, adds +1 ongoing against the person who misled/betrayed you (toggle off once they are brought to justice).');

      const row = document.createElement('label');
      row.className = 'moveCheck';

      const cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.checked = Boolean(state.soldier.personalOngoing);
      cb.addEventListener('change', () => {
        state.soldier.personalOngoing = cb.checked;
        saveStateToStorage();
        renderPreRoll();
      });

      const block = document.createElement('div');
      const name = document.createElement('div');
      name.className = 'name';
      name.textContent = 'Personal vendetta active (+1 ongoing)';
      const desc = document.createElement('div');
      desc.className = 'desc';
      desc.textContent = 'Use when rolling against the betrayer.';

      block.appendChild(name);
      block.appendChild(desc);

      row.appendChild(cb);
      row.appendChild(block);
      wrap.appendChild(row);
    }

    if (hasResources) {
      addHint('Ask for Resources (10+): while deploying the classified/experimental gear, take +1 ongoing (toggle off when it no longer applies).');

      const row = document.createElement('label');
      row.className = 'moveCheck';

      const cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.checked = Boolean(state.soldier.resourcesOngoing);
      cb.addEventListener('change', () => {
        state.soldier.resourcesOngoing = cb.checked;
        saveStateToStorage();
        renderPreRoll();
      });

      const block = document.createElement('div');
      const name = document.createElement('div');
      name.className = 'name';
      name.textContent = 'Deploying resources (+1 ongoing)';
      const desc = document.createElement('div');
      desc.className = 'desc';
      desc.textContent = 'Use after a 10+ on Ask for Resources.';

      block.appendChild(name);
      block.appendChild(desc);

      row.appendChild(cb);
      row.appendChild(block);
      wrap.appendChild(row);
    }
  }

  if (state.playbook === 'the_scion') {
    addHeading('Respect Tracks');
    addHint('The first time you reach 4 Respect on an individual, take an advancement.');

    const list = document.createElement('div');
    list.className = 'movesChecklist';
    list.style.marginTop = '8px';

    for (let i = 0; i < SCION_RESPECT_ROLES.length; i += 1) {
      const role = SCION_RESPECT_ROLES[i];
      const item = state.scion.respectTracks[i];

      const row = document.createElement('div');
      row.className = 'moveCheck';

      const left = document.createElement('div');
      left.className = 'muted';
      left.textContent = role;

      const right = document.createElement('div');
      right.style.display = 'grid';
      right.style.gap = '8px';

      const npc = document.createElement('input');
      npc.type = 'text';
      npc.placeholder = 'NPC name';
      npc.value = (item?.npcName ?? '').toString();
      npc.addEventListener('change', () => {
        const next = [...state.scion.respectTracks];
        next[i] = { ...next[i], npcName: npc.value };
        state.scion.respectTracks = next;
        saveStateToStorage();
      });

      const trackRow = document.createElement('div');
      trackRow.style.display = 'flex';
      trackRow.style.gap = '10px';
      trackRow.style.alignItems = 'center';
      trackRow.style.flexWrap = 'wrap';

      const trackLabel = document.createElement('div');
      trackLabel.className = 'muted';
      trackLabel.textContent = 'Respect:';

      trackRow.appendChild(trackLabel);

      const currentTrack = Math.max(0, Math.min(4, Number(item?.track ?? 0) || 0));
      for (let j = 0; j < 4; j += 1) {
        const cb = document.createElement('input');
        cb.type = 'checkbox';
        cb.checked = j < currentTrack;
        cb.addEventListener('change', () => {
          const next = [...state.scion.respectTracks];
          const was = Math.max(0, Math.min(4, Number(next[i]?.track ?? 0) || 0));
          const value = cb.checked ? j + 1 : j;
          next[i] = { ...next[i], track: value };
          state.scion.respectTracks = next;
          saveStateToStorage();
          renderPlaybookEdgeArea();

          if (was < 4 && value === 4) {
            showToast('Respect track filled. Reminder: the first time you reach 4 Respect on an individual, take an advancement.');
          }
        });
        trackRow.appendChild(cb);
      }

      const advLab = document.createElement('label');
      advLab.className = 'muted';
      advLab.style.display = 'flex';
      advLab.style.gap = '6px';
      advLab.style.alignItems = 'center';

      const advCb = document.createElement('input');
      advCb.type = 'checkbox';
      advCb.checked = Boolean(item?.advancement);
      advCb.addEventListener('change', () => {
        const next = [...state.scion.respectTracks];
        next[i] = { ...next[i], advancement: advCb.checked };
        state.scion.respectTracks = next;
        saveStateToStorage();
      });

      const advText = document.createElement('span');
      advText.textContent = 'Adv';
      advLab.appendChild(advCb);
      advLab.appendChild(advText);

      trackRow.appendChild(advLab);

      right.appendChild(npc);
      right.appendChild(trackRow);

      row.appendChild(left);
      row.appendChild(right);
      list.appendChild(row);
    }

    wrap.appendChild(list);
  }

  if (state.playbook === 'the_star') {
    addHeading('Audience');
    addHint('Mark any audience traits that apply, then choose exactly 2 advantages and 2 demands.');

    const lovesList = document.createElement('div');
    lovesList.className = 'movesChecklist';
    lovesList.style.marginTop = '8px';

    for (const opt of STAR_AUDIENCE_LOVES) {
      const row = document.createElement('label');
      row.className = 'moveCheck';

      const cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.checked = Boolean(state.star?.audience?.loves?.[opt.key]);
      cb.addEventListener('change', () => {
        state.star.audience = {
          ...(state.star.audience || {}),
          loves: { ...(state.star.audience?.loves || {}), [opt.key]: cb.checked },
          advantages: Array.isArray(state.star.audience?.advantages) ? state.star.audience.advantages : [],
          demands: Array.isArray(state.star.audience?.demands) ? state.star.audience.demands : [],
        };
        saveStateToStorage();
      });

      const txt = document.createElement('div');
      txt.className = 'name';
      txt.textContent = opt.label;

      row.appendChild(cb);
      row.appendChild(txt);
      lovesList.appendChild(row);
    }

    wrap.appendChild(lovesList);

    const renderChoiceGroup = (heading, options, selectedKeys, maxCount, onSet, itemLabel) => {
      addHeading(heading);

      const list = document.createElement('div');
      list.className = 'movesChecklist';
      list.style.marginTop = '8px';

      const selected = Array.isArray(selectedKeys) ? selectedKeys : [];

      for (const opt of options) {
        const row = document.createElement('label');
        row.className = 'moveCheck';

        const cb = document.createElement('input');
        cb.type = 'checkbox';
        cb.checked = selected.includes(opt.key);
        cb.disabled = !cb.checked && selected.length >= maxCount;
        cb.addEventListener('change', () => {
          const cur = Array.isArray(selectedKeys) ? selectedKeys : [];
          const has = cur.includes(opt.key);
          if (cb.checked && !has) {
            if (cur.length >= maxCount) {
              cb.checked = false;
              showToast(`Choose exactly ${maxCount} ${itemLabel}.`);
              return;
            }
            onSet([...cur, opt.key]);
          } else if (!cb.checked && has) {
            onSet(cur.filter((k) => k !== opt.key));
          }
          renderPlaybookEdgeArea();
        });

        const txt = document.createElement('div');
        txt.className = 'name';
        txt.textContent = opt.label;

        row.appendChild(cb);
        row.appendChild(txt);
        list.appendChild(row);
      }

      wrap.appendChild(list);

      const status = document.createElement('div');
      status.className = 'muted';
      status.style.marginTop = '8px';
      status.textContent = `${selected.length}/${maxCount} ${itemLabel} selected.`;
      wrap.appendChild(status);
    };

    renderChoiceGroup(
      'Audience Advantages',
      STAR_AUDIENCE_ADVANTAGES,
      state.star?.audience?.advantages,
      2,
      (next) => {
        state.star.audience = {
          ...(state.star.audience || {}),
          loves: { ...(state.star.audience?.loves || {}) },
          advantages: next,
          demands: Array.isArray(state.star.audience?.demands) ? state.star.audience.demands : [],
        };
        saveStateToStorage();
      },
      'advantages',
    );

    renderChoiceGroup(
      'Audience Demands',
      STAR_AUDIENCE_DEMANDS,
      state.star?.audience?.demands,
      2,
      (next) => {
        state.star.audience = {
          ...(state.star.audience || {}),
          loves: { ...(state.star.audience?.loves || {}) },
          advantages: Array.isArray(state.star.audience?.advantages) ? state.star.audience.advantages : [],
          demands: next,
        };
        saveStateToStorage();
      },
      'demands',
    );
  }

  if (wrap.childNodes.length === 0) {
    const msg = document.createElement('div');
    msg.className = 'muted';
    msg.textContent = `${pb.name} trackers: none configured yet.`;
    wrap.appendChild(msg);
  }

  els.playbookEdgeArea.replaceChildren();
  els.playbookEdgeArea.appendChild(wrap);
}

function renderPlaybookMovesChecklist() {
  els.playbookMoves.replaceChildren();
  if (!gameData) return;

  if (state.playbook === 'the_nova') {
    const msg = document.createElement('div');
    msg.className = 'muted';
    msg.textContent = 'The Nova does not choose playbook moves at character creation. Use the Flares section above.';
    els.playbookMoves.appendChild(msg);
    return;
  }

  applyPlaybookMoveSelectionPolicy();

  const pb = gameData.playbooks?.[state.playbook];
  const moves = pb?.playbook_moves || [];
  const info = getPlaybookMoveSelectionInfo(state.playbook);
  const policy = info.policy;
  const pickCount = policy.kind === 'moves' && Number.isFinite(policy.pickCount) ? Math.max(0, policy.pickCount) : null;

  for (const m of moves) {
    if (!m?.id || !m?.name) continue;

    const row = document.createElement('label');
    row.className = 'moveCheck';

    const cb = document.createElement('input');
    cb.type = 'checkbox';
    cb.checked = state.selectedMoves.includes(m.id);
    const isMandatory = info.mandatorySet.has(m.id);
    cb.disabled = isMandatory || (pickCount != null && !cb.checked && info.optionalSelectedCount >= pickCount);

    cb.addEventListener('change', () => {
      if (isMandatory) {
        cb.checked = true;
        return;
      }

      const now = getPlaybookMoveSelectionInfo(state.playbook);
      const exists = state.selectedMoves.includes(m.id);
      if (cb.checked && !exists) {
        if (pickCount != null && now.optionalSelectedCount >= pickCount) {
          cb.checked = false;
          showToast(`Choose exactly ${pickCount} playbook move${pickCount === 1 ? '' : 's'} for this playbook.`);
          return;
        }
        state.selectedMoves = [...state.selectedMoves, m.id];
      }
      if (!cb.checked && exists) state.selectedMoves = state.selectedMoves.filter((x) => x !== m.id);

      applyPlaybookMoveSelectionPolicy();
      saveStateToStorage();
      if (els.teamSpendPlus2Row) {
        const hasTroublemaker = Array.isArray(state.selectedMoves) && state.selectedMoves.includes('troublemaker');
        const hasWontLetYouDown = Array.isArray(state.selectedMoves) && state.selectedMoves.includes('wont_let_you_down');
        const showPlus2 = hasTroublemaker || hasWontLetYouDown;

        els.teamSpendPlus2Row.hidden = !showPlus2;

        const span = els.teamSpendPlus2Row.querySelector('span');
        if (span) {
          if (hasTroublemaker) span.textContent = 'Troublemaker (+2 for 1 Team)';
          else if (hasWontLetYouDown) span.textContent = "Won't let you down (+2 for 2 Team)";
          else span.textContent = 'Spend Team (+2)';
        }

        if (!showPlus2 && els.teamSpendPlus2) els.teamSpendPlus2.checked = false;
      }
      renderPlaybookEdgeArea();
      renderPlaybookMovesChecklist();
      renderActionSelector();
      renderPreRoll();
    });

    const block = document.createElement('div');
    const name = document.createElement('div');
    name.className = 'name';
    name.textContent = isMandatory ? `${m.name} (automatic)` : m.name;
    const desc = document.createElement('div');
    desc.className = 'desc';
    desc.textContent = m.description ?? '';

    block.appendChild(name);
    block.appendChild(desc);

    row.appendChild(cb);
    row.appendChild(block);
    els.playbookMoves.appendChild(row);
  }

  const status = document.createElement('div');
  status.className = 'muted';
  status.style.marginTop = '8px';

  if (policy.kind === 'none') {
    status.textContent = 'This playbook does not choose standard playbook moves at character creation.';
  } else if (pickCount != null && info.availableMoveCount > 0) {
    const mandatoryCount = info.mandatoryIds.length;
    const core = `${info.optionalSelectedCount}/${pickCount} optional moves selected.`;
    status.textContent = mandatoryCount > 0
      ? `${core} ${mandatoryCount} mandatory move${mandatoryCount === 1 ? '' : 's'} applied automatically.`
      : core;
  } else if (pickCount != null && info.availableMoveCount === 0) {
    status.textContent = `Rule target is ${pickCount} move${pickCount === 1 ? '' : 's'}, but no playbook moves are configured in data yet.`;
  } else {
    status.textContent = `${state.selectedMoves.length} playbook move${state.selectedMoves.length === 1 ? '' : 's'} selected.`;
  }

  els.playbookMoves.appendChild(status);
}

function getSelectedActionId() {
  return els.actionSelector.value || '';
}

function renderOverrideAreaForCurrentAction() {
  renderPreRoll();
}

function getPlaybookRollMovesSelected() {
  const pb = gameData?.playbooks?.[state.playbook];
  if (!pb) return [];
  const moves = pb.playbook_moves || [];
  const currentMoves = moves
    .filter((m) => state.selectedMoves.includes(m.id))
    .filter((m) => m.type === 'roll');
  const extraMoves = (state.otherPlaybookMoves || [])
    .slice(0, extraOtherPlaybookMoveSlots(state))
    .map((entry) => {
      const move = gameData?.playbooks?.[entry.playbookId]?.playbook_moves?.find((item) => item.id === entry.moveId);
      return move ? { ...move, id: `other::${entry.playbookId}::${entry.moveId}` } : null;
    })
    .filter((move) => move?.type === 'roll');
  return [...currentMoves, ...extraMoves];
}

function renderActionSelector() {
  els.actionSelector.replaceChildren();
  if (!gameData) return;

  const addGroup = (label, items) => {
    const og = document.createElement('optgroup');
    og.label = label;
    for (const item of items) {
      const o = document.createElement('option');
      o.value = item.id;
      o.textContent = item.name;
      og.appendChild(o);
    }
    els.actionSelector.appendChild(og);
  };

  const basics = Object.entries(gameData.basic_moves || {}).map(([id, m]) => ({ id, name: m.name }));
  const adultMoveAccess = hasAdultMoveAccess(state);
  const adults = adultMoveAccess
    ? Object.entries(gameData.adult_moves || {}).map(([id, m]) => ({ id, name: m.name }))
    : [];
  const playbookRolls = getPlaybookRollMovesSelected().map((m) => ({ id: m.id, name: m.name }));
  const specials = Object.values(SPECIAL_MOVES).map((m) => ({ id: m.id, name: m.name }));

  addGroup('Basic Moves', basics);
  addGroup('Playbook Moves', playbookRolls.length ? playbookRolls : [{ id: '', name: '(none selected)' }]);
  addGroup('Adult Moves', adults.length ? adults : [{ id: '', name: '(Unlock via an Adult Move advancement)' }]);
  addGroup('Special Moves', specials);

  // If selection invalid, default to first basic move.
  const chosen = getSelectedActionId();
  const allIds = new Set([...basics, ...playbookRolls, ...adults, ...specials].map((x) => x.id));
  if (!chosen || !allIds.has(chosen)) {
    els.actionSelector.value = basics[0]?.id ?? '';
  }
}

function renderOverrideArea(move) {
  if (!move) {
    els.overrideArea.hidden = true;
    els.overrideArea.replaceChildren();
    return;
  }

  if (move.id === 'take_a_powerful_blow') {
    els.overrideArea.hidden = true;
    els.overrideArea.replaceChildren();
    return;
  }

  if (move.id === 'reject_influence') {
    els.overrideArea.hidden = false;
    els.overrideArea.replaceChildren();
    const title = document.createElement('div');
    title.className = 'title';
    title.textContent = 'Who is exerting Influence over you?';
    const select = document.createElement('select');
    const customOption = document.createElement('option');
    customOption.value = '__custom__';
    customOption.textContent = 'Enter someone else';
    select.appendChild(customOption);
    for (const entry of state.influenceOverMe || []) {
      const option = document.createElement('option');
      option.value = entry.id;
      option.textContent = `${entry.name}${entry.isAdult ? ' (adult)' : ''}`;
      select.appendChild(option);
    }
    const preferred = (state.influenceOverMe || []).some((entry) => entry.id === state.rejectInfluenceTargetId)
      ? state.rejectInfluenceTargetId
      : '__custom__';
    select.value = preferred;
    const quickName = document.createElement('input');
    quickName.type = 'text';
    quickName.placeholder = 'Name';
    quickName.value = state.rejectInfluenceTargetName || '';
    quickName.hidden = select.value !== '__custom__';
    select.addEventListener('change', () => {
      state.rejectInfluenceTargetId = select.value === '__custom__' ? '' : select.value;
      quickName.hidden = select.value !== '__custom__';
      saveStateToStorage();
    });
    quickName.addEventListener('change', () => {
      state.rejectInfluenceTargetName = quickName.value.trim();
      if (state.rejectInfluenceTargetName) {
        const existing = (state.influenceOverMe || []).find((entry) => entry.name.toLowerCase() === state.rejectInfluenceTargetName.toLowerCase());
        if (existing) {
          state.rejectInfluenceTargetId = existing.id;
        } else {
          const entry = { id: makeInfluenceId(), name: state.rejectInfluenceTargetName, notes: '', isAdult: false };
          state.influenceOverMe = [...(state.influenceOverMe || []), entry];
          state.rejectInfluenceTargetId = entry.id;
        }
      saveStateToStorage();
        renderInfluenceLists();
        renderPreRoll();
      }
    });
    els.overrideArea.appendChild(title);
    els.overrideArea.appendChild(select);
    els.overrideArea.appendChild(quickName);
    return;
  }

  const base = (move.category === 'playbook' && move.type === 'roll')
    ? (move.label || 'none')
    : (move.label || 'none');

  const overrides = BASIC_MOVE_LABEL_OVERRIDES.filter((o) => o.basicMoveId === move.id && state.selectedMoves.includes(o.modifierMoveId));

  const bullRoles = Array.isArray(state.bull?.roles) ? state.bull.roles : [];
  const bullHasHeartContext = state.playbook === 'the_bull' && ['defend_someone', 'comfort_or_support', 'pierce_the_mask', 'provoke_someone'].includes(move.id);
  const bullHeartTarget = state.playbook === 'the_bull' && Boolean(state.bull?.heartTarget);

  const bullDefenderRole = bullHeartTarget && bullRoles.includes('Defender') && move.id === 'defend_someone';
  const bullEnablerRole = bullHeartTarget && bullRoles.includes('Enabler') && move.id === 'provoke_someone';

  const bullChoices = (bullDefenderRole || bullEnablerRole) ? [base, 'danger'] : [];

  const baseChoices = overrides.length
    ? Array.from(new Set(overrides.flatMap((o) => o.choices)))
    : (bullChoices.length ? Array.from(new Set(bullChoices.filter((x) => x && x !== 'none'))) : [base]);

  const choices = [...baseChoices];

  const canOfferSoldier = state.playbook === 'the_soldier' && base !== 'none' && base !== 'soldier';
  if (canOfferSoldier && !choices.includes('soldier')) choices.push('soldier');

  const uniq = Array.from(new Set(choices)).filter((k) => k && k !== 'none');
  const showLabelSelector = uniq.length > 1;
  const showBullHeartToggle = bullHasHeartContext;

  if (!showLabelSelector && !showBullHeartToggle) {
    els.overrideArea.hidden = true;
    els.overrideArea.replaceChildren();
    return;
  }

  els.overrideArea.hidden = false;
  els.overrideArea.replaceChildren();

  const title = document.createElement('div');
  title.className = 'title';

  if (showLabelSelector) {
    if (overrides.length) {
      const names = overrides.map((o) => findPlaybookMoveName(o.modifierMoveId) || o.modifierMoveId);
      const suffix = names.length === 1 ? names[0] : 'multiple selected moves';
      title.textContent = `Label override available (${suffix})`;
    } else if (bullDefenderRole) {
      title.textContent = "Label override available (Bull's Heart: Defender)";
    } else if (bullEnablerRole) {
      title.textContent = "Label override available (Bull's Heart: Enabler)";
    } else {
      title.textContent = 'Label override available';
    }
  } else {
    title.textContent = 'Roll context';
  }

  els.overrideArea.appendChild(title);

  if (showBullHeartToggle) {
    const row = document.createElement('label');
    row.className = 'moveCheck';

    const cb = document.createElement('input');
    cb.type = 'checkbox';
    cb.checked = bullHeartTarget;
    cb.addEventListener('change', () => {
      state.bull.heartTarget = cb.checked;
      saveStateToStorage();
      renderPreRoll();
    });

    const block = document.createElement('div');
    const name = document.createElement('div');
    name.className = 'name';
    name.textContent = 'Target is your Love/Rival';

    const desc = document.createElement('div');
    desc.className = 'desc';
    const love = (state.bull?.love ?? '').toString().trim();
    const rival = (state.bull?.rival ?? '').toString().trim();
    desc.textContent = love || rival
      ? `Love: ${love || '(blank)'} · Rival: ${rival || '(blank)'}`
      : "Used for Bull's Heart role effects.";

    block.appendChild(name);
    block.appendChild(desc);

    row.appendChild(cb);
    row.appendChild(block);
    els.overrideArea.appendChild(row);
  }

  if (showLabelSelector) {
    const row = document.createElement('div');
    row.className = 'row';

    const label = document.createElement('div');
    label.className = 'muted';
    label.textContent = 'Use:';

    const sel = document.createElement('select');
    for (const k of uniq) {
      const o = document.createElement('option');
      o.value = k;
      o.textContent = LABEL_DISPLAY[k] ?? k;
      sel.appendChild(o);
    }

    const current = state.labelChoiceByBasicMove?.[move.id];
    sel.value = uniq.includes(current) ? current : uniq[0];

    sel.addEventListener('change', () => {
      state.labelChoiceByBasicMove = { ...(state.labelChoiceByBasicMove || {}), [move.id]: sel.value };
      saveStateToStorage();
      renderPreRoll();
    });

    row.appendChild(label);
    row.appendChild(sel);
    els.overrideArea.appendChild(row);
  }
}

function findPlaybookMoveName(moveId) {
  const pb = gameData?.playbooks?.[state.playbook];
  const m = (pb?.playbook_moves || []).find((x) => x.id === moveId);
  return m?.name;
}

function getRollContext(actionId) {
  return buildRollContext(actionId, {
    forward: els.forward?.value ?? state.forwardMod,
    manualOngoing: els.ongoingMod?.value ?? state.ongoingMod,
    otherMod: els.otherMod?.value,
    bullHeartBonus: els.bullHeartOngoing?.checked ? 1 : 0,
    teamPool: inSession() ? sharedTeamPool : els.teamPool?.value,
    wantSpendTeam: els.spendTeam?.checked,
    wantPlus2: els.teamSpendPlus2?.checked,
  });
}

function renderPreRoll() {
  if (!gameData) return;

  const actionId = getSelectedActionId();
  const ctx = getRollContext(actionId);
  if (!ctx) {
    const empty = document.createElement('div');
    empty.className = 'muted';
    empty.textContent = 'Select an action to see the math.';
    els.preRoll.replaceChildren(empty);
    return;
  }

  const move = ctx.move;

  renderOverrideArea(move);

  const description = document.createElement('p');
  description.textContent = move.description || move.name;
  const summary = document.createElement('strong');
  const signed = (value) => `${value >= 0 ? '+' : ''}${value}`;
  summary.textContent = `Total Modifier: ${signed(ctx.totalModifier)}`;
  const parts = [];
  const add = (name, value) => { if (value) parts.push(`${name} ${signed(value)}`); };
  add(ctx.labelKey === 'conditions_count' ? 'Marked Conditions' : (LABEL_DISPLAY[ctx.labelKey] ?? ctx.labelKey), ctx.labelMod);
  for (const item of ctx.penaltyInfo.breakdown) add(item.condition.charAt(0).toUpperCase() + item.condition.slice(1), item.value);
  for (const item of ctx.bonusInfo.breakdown) add(item.source, item.value);
  add('Ongoing', ctx.manualOngoing);
  for (const item of ctx.ongoingInfo.breakdown) add(item.source, item.value);
  add('Forward', ctx.forward);
  add('Team', ctx.teamBonus);
  add('Bull’s Heart', ctx.bullHeartBonus);
  add('Other', ctx.otherMod);
  const breakdown = document.createElement('div');
  breakdown.className = 'modifierBreakdown';
  breakdown.textContent = parts.length ? parts.join(' · ') : 'No active modifiers';
  if (ctx.wantSpendTeam && !ctx.spendTeam) breakdown.textContent += ` · Need ${ctx.teamCost} Team to spend`;
  els.preRoll.replaceChildren(description, summary, breakdown);
}

function markPotential() {
  const result = markPotentialTrack(state.potentialTrack);
  if (!result.didMark) return { didMark: false, full: result.full };

  state.potentialTrack = result.track;
  saveStateToStorage();

  renderPotentialTrack();
  renderAdvancements();
  renderMomentOfTruthPanel();

  return { didMark: true, full: false };
}

function renderRejectInfluenceResolution(tier) {
  const panel = document.createElement('div');
  panel.className = 'rejectInfluenceChoices';
  panel.appendChild(Object.assign(document.createElement('h4'), { textContent: 'Resolve Reject Someone\'s Influence' }));
  const targetId = state.rejectInfluenceTargetId;
  const target = (state.influenceOverMe || []).find((entry) => entry.id === targetId);
  const targetName = target?.name || state.rejectInfluenceTargetName || 'this person';
  panel.appendChild(Object.assign(document.createElement('p'), {
    textContent: tier === '10+' ? 'Choose two different options.' : (tier === '7-9' ? 'Choose one option.' : 'On a miss, mark a Condition and shift Labels as the GM directs.'),
  }));

  if (tier === '6-') {
    const mark = document.createElement('button');
    mark.className = 'btn secondary';
    mark.type = 'button';
    mark.textContent = 'Mark a Condition';
    mark.addEventListener('click', () => void chooseConditionToMark(
      'Reject Influence miss: mark a Condition.',
      (key) => applyRejectInfluenceOutcome(state, 'mark_condition', { conditionKey: key }),
    ));

    const up = document.createElement('select');
    const down = document.createElement('select');
    for (const key of LABEL_ORDER.filter((label) => !state.lockedLabels?.includes(label))) {
      for (const select of [up, down]) {
        const option = document.createElement('option');
        option.value = key;
        option.textContent = LABEL_DISPLAY[key] || key;
        select.appendChild(option);
      }
    }
    if (down.options.length > 1) down.selectedIndex = 1;
    const shift = document.createElement('button');
    shift.className = 'btn secondary';
    shift.type = 'button';
    shift.textContent = 'Apply GM Label Shift';
    shift.addEventListener('click', () => {
      void shiftLabel(up.value, down.value);
    });
    const controls = document.createElement('div');
    controls.className = 'buttonRow';
    controls.appendChild(mark);
    controls.appendChild(up);
    controls.appendChild(down);
    controls.appendChild(shift);
    panel.appendChild(controls);
    els.resolution.appendChild(panel);
    return;
  }

  const required = tier === '10+' ? 2 : 1;
  const chosen = new Set();
  const status = document.createElement('div');
  status.className = 'muted';
  status.textContent = `0/${required} chosen`;
  const options = document.createElement('div');
  options.className = 'buttonRow';

  const refresh = () => {
    status.textContent = `${chosen.size}/${required} chosen`;
    for (const button of options.querySelectorAll('button[data-choice]')) {
      button.disabled = chosen.size >= required || chosen.has(button.dataset.choice);
    }
  };
  const complete = () => {
    refresh();
    if (chosen.size === required) options.dataset.complete = 'true';
  };
  const makeOption = (key, label, apply) => {
    const button = document.createElement('button');
    button.className = 'btn secondary';
    button.type = 'button';
    button.dataset.choice = key;
    button.textContent = label;
    button.addEventListener('click', async () => {
      if (chosen.size >= required || chosen.has(key)) return;
      const applied = await apply();
      if (!applied) return;
      chosen.add(key);
      complete();
    });
    options.appendChild(button);
  };

  makeOption('clear_condition', 'Clear a Condition', () => new Promise((resolve) => {
    const marked = Object.entries(state.conditions || {}).filter(([, value]) => Boolean(value));
    if (!marked.length) {
      showToast('No marked Condition to clear.');
      resolve(false);
      return;
    }
    const picker = document.createElement('div');
    picker.className = 'buttonRow';
    for (const [key] of marked) {
      const button = document.createElement('button');
      button.className = 'btn secondary';
      button.type = 'button';
      button.textContent = `Clear ${gameData?.system?.conditions?.[key]?.name || key}`;
      button.addEventListener('click', () => {
        if (!applyRejectInfluenceOutcome(state, 'clear_condition', { conditionKey: key })) {
          picker.remove();
          resolve(false);
          return;
        }
        saveStateToStorage();
        renderConditions();
        renderPreRoll();
        picker.remove();
        resolve(true);
      });
      picker.appendChild(button);
    }
    panel.appendChild(picker);
  }));
  makeOption('forward', `Take +1 forward against ${targetName}`, async () => {
    applyRejectInfluenceOutcome(state, 'forward');
    if (els.forward) els.forward.value = String(state.forwardMod);
    saveStateToStorage();
    renderPreRoll();
    return true;
  });
  makeOption('cancel_influence', `Cancel ${targetName}'s Influence`, async () => {
    const entry = (state.influenceOverMe || []).find((item) => item.id === targetId)
      || (state.influenceOverMe || []).find((item) => item.name.toLowerCase() === targetName.toLowerCase());
    if (!entry) {
      showToast('Add this person to Has Influence Over Me to track and cancel their Influence.');
      return false;
    }
    if (!applyRejectInfluenceOutcome(state, 'cancel_influence', { targetId: entry.id })) return false;
    saveStateToStorage();
    renderInfluenceLists();
    renderOverrideAreaForCurrentAction();
    return true;
  });

  panel.appendChild(status);
  panel.appendChild(options);
  els.resolution.appendChild(panel);
}

function resolveRoll({ diceSum, diceDetailText, d1 = null, d2 = null }) {
  const actionId = getSelectedActionId();
  const ctx = getRollContext(actionId);
  if (!ctx) return;

  const move = ctx.move;
  const total = diceSum + ctx.totalModifier;
  const tier = tierForTotal(total);

  const selfishSpend = ctx.wantSpendTeam && ctx.spendTeam;

  // Consume forward and team spend.
  if (ctx.forward) {
    state.forwardMod = 0;
    els.forward.value = '0';
    saveStateToStorage();
  }
  if (ctx.wantSpendTeam) {
    els.spendTeam.checked = false;
    if (els.teamSpendPlus2) els.teamSpendPlus2.checked = false;
    if (ctx.spendTeam) {
      if (inSession()) {
        void adjustSharedTeamPool(-ctx.teamCost, 'selfish', getDisplayName() || state.heroName || state.characterName, ctx.teamBonus)
          .then((teamPool) => {
            sharedTeamPool = teamPool;
            renderSharedTeamControls();
          })
          .catch((error) => showToast(error?.message || 'Could not spend shared Team.'));
      } else {
        state.teamPool = Math.max(0, ctx.teamPool - ctx.teamCost);
        els.teamPool.value = String(state.teamPool);
        saveStateToStorage();
      }
    }
  }
  if (ctx.bullHeartBonus && els.bullHeartOngoing) {
    els.bullHeartOngoing.checked = false;
  }

  renderPreRoll();

  const potentialNotes = [];

  if (tier === '6-') {
    const res = markPotential();
    if (res.didMark) potentialNotes.push('Marked potential.');
    else if (res.full) potentialNotes.push('Potential track is full.');
  }

  const bullRoles = Array.isArray(state.bull?.roles) ? state.bull.roles : [];
  const bullFriendHit = state.playbook === 'the_bull'
    && Boolean(state.bull?.heartTarget)
    && bullRoles.includes('Friend')
    && move.id === 'comfort_or_support'
    && tier !== '6-';

  if (bullFriendHit) {
    const res = markPotential();
    if (res.didMark) potentialNotes.push("Marked potential (Bull’s Heart: Friend).");
    else if (res.full) potentialNotes.push('Potential track is full.');
  }

  const potentialNote = potentialNotes.length ? `\n\n${potentialNotes.join('\n')}` : '';

  const baseResultText = move.results?.[tier] || (tier === '6-' ? 'Miss: The GM makes a hard move.' : '');
  const resultText = `${baseResultText}${potentialNote}`;
  const badge = badgeForTier(tier);

  const headline = document.createElement('div');
  headline.className = 'headline';

  const left = document.createElement('div');
  left.textContent = `${move.name} — Total ${total}`;

  const b = document.createElement('div');
  b.className = `badge ${badge.cls}`;
  b.textContent = badge.text;

  headline.appendChild(left);
  headline.appendChild(b);

  const math = [];
  math.push(diceDetailText);

  if (ctx.labelKey === 'conditions_count') {
    math.push(`+${ctx.labelMod} (marked Conditions)`);
  } else if (ctx.labelKey !== 'none') {
    math.push(`${ctx.labelMod >= 0 ? '+' : ''}${ctx.labelMod} (${LABEL_DISPLAY[ctx.labelKey] ?? ctx.labelKey})`);
  }

  for (const br of ctx.penaltyInfo.breakdown) {
    math.push(`${br.value} (${br.condition})`);
  }

  for (const br of ctx.bonusInfo.breakdown) {
    const v = Number(br.value || 0) || 0;
    if (!v) continue;
    math.push(`${v >= 0 ? '+' : ''}${v} (${br.source})`);
  }

  if (ctx.manualOngoing) math.push(`${ctx.manualOngoing >= 0 ? '+' : ''}${ctx.manualOngoing} (Ongoing Mod)`);
  for (const br of ctx.ongoingInfo.breakdown) {
    const v = Number(br.value || 0) || 0;
    if (!v) continue;
    math.push(`${v >= 0 ? '+' : ''}${v} (${br.source})`);
  }

  if (ctx.forward) math.push(`${ctx.forward >= 0 ? '+' : ''}${ctx.forward} (forward)`);
  if (ctx.teamBonus) math.push(`+${ctx.teamBonus} (Team)`);
  if (ctx.bullHeartBonus) math.push('+1 (Bull’s Heart)');
  if (ctx.otherMod) math.push(`${ctx.otherMod >= 0 ? '+' : ''}${ctx.otherMod} (other)`);

  const pre = document.createElement('pre');
  pre.textContent = `${math.join(' ')}\n\n${resultText}`;

  const diceVisual = document.createElement('div');
  diceVisual.className = 'diceVisual';

  const addDieFace = (value) => {
    const faceWord = D6_FACE_WORD[value];
    if (!faceWord) return;
    const img = document.createElement('img');
    img.className = 'diceFace';
    img.src = `./dice_images/dice-six-faces-${faceWord}.svg`;
    img.alt = `Die ${value}`;
    diceVisual.appendChild(img);
  };

  addDieFace(d1);
  addDieFace(d2);

  const mod = document.createElement('span');
  mod.className = 'diceMod';
  mod.textContent = `${ctx.totalModifier >= 0 ? '+' : ''}${ctx.totalModifier}`;
  diceVisual.appendChild(mod);

  els.resolution.replaceChildren();
  els.resolution.appendChild(headline);
  if (diceVisual.children.length) els.resolution.appendChild(diceVisual);
  els.resolution.appendChild(pre);

  if (move.id === 'reject_influence') renderRejectInfluenceResolution(tier);

  if (selfishSpend) {
    const prompt = document.createElement('div');
    prompt.className = 'selfishTeamPrompt';
    prompt.appendChild(Object.assign(document.createElement('p'), {
      textContent: 'You spent Team selfishly. Choose a cost: shift one Label down or mark a Condition.',
    }));

    const costRow = document.createElement('div');
    costRow.className = 'buttonRow';
    const markButton = document.createElement('button');
    markButton.className = 'btn secondary';
    markButton.type = 'button';
    markButton.textContent = 'Mark a Condition';
    markButton.addEventListener('click', () => {
      void chooseConditionToMark('Selfish Team spend: mark a Condition.');
    });
    const shiftButton = document.createElement('button');
    shiftButton.className = 'btn secondary';
    shiftButton.type = 'button';
    shiftButton.textContent = 'Shift a Label down';
    shiftButton.addEventListener('click', () => renderSingleLabelShiftChoice(prompt));
    costRow.appendChild(markButton);
    costRow.appendChild(shiftButton);
    prompt.appendChild(costRow);
    els.resolution.appendChild(prompt);
  }

  if (inSession()) {
    void broadcastRollEvent({
      fromDisplayName: getDisplayName() || state.heroName || state.characterName || 'Player',
      moveName: move.name,
      total,
      tier,
      diceSum,
      modifier: ctx.totalModifier,
    });
  }
}

function renderDiceMode() {
  const radios = Array.from(document.querySelectorAll('input[name="diceMode"]'));
  for (const r of radios) r.checked = (r.value === state.diceMode);

  if (state.diceMode === 'virtual') {
    els.virtualRoll.hidden = false;
    els.manualRoll.hidden = true;
  } else {
    els.virtualRoll.hidden = true;
    els.manualRoll.hidden = false;
  }
}

function renderAll() {
  ensurePlaybookDataDefaults(state);
  document.getElementById('sheetHeroName').textContent = state.heroName || state.characterName || 'Unnamed Hero';
  document.getElementById('sheetPlaybookName').textContent = gameData?.playbooks?.[state.playbook]?.name || state.playbook || '';
  if (els.openEndSession) els.openEndSession.hidden = document.body.dataset.view !== 'play';

  els.characterName.value = state.characterName ?? '';
  els.heroName.value = state.heroName ?? '';
  els.realName.value = state.realName ?? '';
  els.look.value = state.look ?? '';
  els.abilitiesText.value = state.abilitiesText ?? '';

  const back = Array.isArray(state.backstoryAnswers) ? state.backstoryAnswers : [];
  els.backstory1.value = (back[0] ?? '').toString();
  els.backstory2.value = (back[1] ?? '').toString();
  els.backstory3.value = (back[2] ?? '').toString();
  els.backstory4.value = (back[3] ?? '').toString();
  els.backstory5.value = (back[4] ?? '').toString();

  const backstoryQuestions = PLAYBOOK_BACKSTORY_QUESTIONS[state.playbook] || [];
  const backstoryLabels = [els.backstoryLabel1, els.backstoryLabel2, els.backstoryLabel3, els.backstoryLabel4, els.backstoryLabel5];
  const backstoryInputs = [els.backstory1, els.backstory2, els.backstory3, els.backstory4, els.backstory5];

  for (let i = 0; i < 5; i += 1) {
    const question = backstoryQuestions[i] || `Question ${i + 1}`;
    if (backstoryLabels[i]) backstoryLabels[i].textContent = question;
    if (backstoryInputs[i]) backstoryInputs[i].placeholder = 'Your answer...';
  }

  const narrativePrompts = PLAYBOOK_NARRATIVE_PROMPTS[state.playbook] || null;

  if (els.teamHistoryLabel) {
    els.teamHistoryLabel.textContent = narrativePrompts?.teamHistoryPrompt || 'When our team first came together...';
  }

  if (els.teamHistory) {
    els.teamHistory.placeholder = 'Your answer...';
  }

  if (els.relationshipsPromptHint) {
    const rel = narrativePrompts?.relationshipsPrompt || [];
    els.relationshipsPromptHint.textContent = rel.length
      ? `Prompt 1: ${rel[0]}\nPrompt 2: ${rel[1] || ''}`
      : '';
  }

  if (els.relationshipsText) {
    els.relationshipsText.placeholder = 'Your answer...';
  }

  if (els.influencePromptHint) {
    els.influencePromptHint.textContent = narrativePrompts?.influencePrompt || '';
  }

  if (els.influenceNotes) {
    els.influenceNotes.placeholder = 'Your answer...';
  }

  els.teamHistory.value = state.teamHistory ?? '';
  els.relationshipsText.value = state.relationshipsText ?? '';
  els.influenceNotes.value = state.influenceNotes ?? '';
  renderInfluenceLists();

  els.notes.value = state.notes ?? '';
  els.teamPool.value = String(Math.max(0, Number(state.teamPool ?? 0) || 0));
  if (els.ongoingMod) els.ongoingMod.value = String(Number(state.ongoingMod ?? 0) || 0);
  if (els.forward) els.forward.value = String(Number(state.forwardMod ?? 0) || 0);

  renderPlaybookSelect();

  if (els.abilitiesSuggestedHint) {
    const suggestion = PLAYBOOK_ABILITY_SUGGESTIONS[state.playbook] || '';
    els.abilitiesSuggestedHint.textContent = suggestion
      ? `Suggested for this playbook: ${suggestion} You can still write any abilities you want.`
      : 'Suggested abilities appear here when you choose a playbook. You can always write any abilities you want.';
  }

  if (els.teamSpendPlus2Row) {
    const hasTroublemaker = Array.isArray(state.selectedMoves) && state.selectedMoves.includes('troublemaker');
    const hasWontLetYouDown = Array.isArray(state.selectedMoves) && state.selectedMoves.includes('wont_let_you_down');
    const showPlus2 = hasTroublemaker || hasWontLetYouDown;

    els.teamSpendPlus2Row.hidden = !showPlus2;

    const span = els.teamSpendPlus2Row.querySelector('span');
    if (span) {
      if (hasTroublemaker) span.textContent = 'Troublemaker (+2 for 1 Team)';
      else if (hasWontLetYouDown) span.textContent = "Won't let you down (+2 for 2 Team)";
      else span.textContent = 'Spend Team (+2)';
    }

    if (!showPlus2 && els.teamSpendPlus2) els.teamSpendPlus2.checked = false;
  }

  if (els.bullHeartOngoingRow) {
    const isBull = state.playbook === 'the_bull' || (state.selectedMoves || []).includes('bulls_heart') || (state.otherPlaybookMoves || []).some((move) => move.moveId === 'bulls_heart');
    els.bullHeartOngoingRow.hidden = !isBull;
    if (!isBull && els.bullHeartOngoing) els.bullHeartOngoing.checked = false;
  }
  renderLabels();
  renderShiftSelectors();
  renderConditions();
  renderPotentialTrack();
  renderAdvancements();
  renderPlaybookEdgeArea();
  renderPlaybookMovesChecklist();
  renderActionSelector();
  renderDiceMode();
  renderRulesReferencePanel({ gameData, rulesReference: els.rulesReference });
  renderGmReferencePanel({
    gameData,
    gmReference: els.gmReference,
    gmCoreSections: GM_SHEET_CORE_SECTIONS,
    gmHardMoveExamples: GM_HARD_MOVE_EXAMPLES,
  });
  renderGmTools();
  renderPreRoll();
  renderReferencePdfLinks();
  renderSharedTeamControls();
}

function wireEvents() {
  const openTable = () => setView('table');
  for (const id of ['tableBoardOpen', 'gmOpenTable', 'actionOpenTable']) {
    document.getElementById(id).addEventListener('click', openTable);
  }
  document.getElementById('tableBack').addEventListener('click', () => setView(previousView));
  document.getElementById('tableCreate').addEventListener('click', () => { void handleCreateSession(); });
  document.getElementById('tableJoin').addEventListener('click', () => { void handleJoinSession(); });
  document.body.dataset.sheetTab = 'play';
  for (const button of document.querySelectorAll('button[data-sheet-tab]')) {
    button.addEventListener('click', () => {
      document.body.dataset.sheetTab = button.dataset.sheetTab;
      for (const tab of document.querySelectorAll('button[data-sheet-tab]')) tab.setAttribute('aria-selected', String(tab === button));
    });
  }
  for (const button of document.querySelectorAll('[data-gm-tab]')) {
    button.addEventListener('click', () => {
      for (const tab of document.querySelectorAll('[data-gm-tab]')) tab.setAttribute('aria-selected', String(tab === button));
      for (const panel of document.querySelectorAll('[data-gm-panel]')) panel.hidden = panel.dataset.gmPanel !== button.dataset.gmTab;
    });
  }
  if (els.confirmAccept) {
    els.confirmAccept.addEventListener('click', () => {
      resolveConfirm(true);
      els.confirmDialog?.close();
    });
  }

  if (els.confirmCancel) {
    els.confirmCancel.addEventListener('click', () => {
      resolveConfirm(false);
      els.confirmDialog?.close();
    });
  }

  if (els.confirmDialog) {
    els.confirmDialog.addEventListener('cancel', () => {
      resolveConfirm(false);
    });
    els.confirmDialog.addEventListener('close', () => {
      resolveConfirm(false);
    });
  }

  if (els.createDialog) {
    els.createDialog.addEventListener('cancel', (e) => {
      e.preventDefault();
      setView('home');
    });
    els.createDialog.addEventListener('close', () => {
      if (document.body.dataset.view === 'create') {
        setView('home');
      }
    });
  }

  if (els.themeToggle) {
    els.themeToggle.addEventListener('click', () => {
      const currentTheme = document.body.dataset.theme === 'light' ? 'light' : 'dark';
      applyTheme(currentTheme === 'light' ? 'dark' : 'light');
    });
  }

  if (els.referenceSettingsOpen) {
    els.referenceSettingsOpen.addEventListener('click', () => {
      renderReferencePdfLinks();
      els.referenceSettingsDialog?.showModal();
    });
  }
  if (els.referenceSettingsCancel) els.referenceSettingsCancel.addEventListener('click', () => els.referenceSettingsDialog?.close());
  if (els.referenceSettingsSave) {
    els.referenceSettingsSave.addEventListener('click', (event) => {
      event.preventDefault();
      void saveReferencePdfUrl();
    });
  }
  if (els.conditionMarkCancel) els.conditionMarkCancel.addEventListener('click', () => finishConditionMark(false));
  if (els.conditionMarkDialog) {
    els.conditionMarkDialog.addEventListener('cancel', (event) => {
      event.preventDefault();
      finishConditionMark(false);
    });
  }
  if (els.openEndSession) els.openEndSession.addEventListener('click', openEndSessionWizard);
  if (els.endSessionCancel) els.endSessionCancel.addEventListener('click', () => els.endSessionDialog?.close());
  if (els.endSessionNext) {
    els.endSessionNext.addEventListener('click', async (event) => {
      event.preventDefault();
      captureEndSessionDraft();
      if (endSessionStep < 2) {
        endSessionStep += 1;
        renderEndSessionStep();
        return;
      }
      await applyEndSessionDraft();
    });
  }
  if (els.enterBattleDialog) {
    els.enterBattleDialog.addEventListener('cancel', (event) => {
      event.preventDefault();
      els.enterBattleDialog.close();
    });
  }

  if (els.sessionCreate) {
    els.sessionCreate.addEventListener('click', () => {
      void handleCreateSession();
    });
  }

  if (els.sessionJoin) {
    els.sessionJoin.addEventListener('click', () => {
      void handleJoinSession();
    });
  }

  if (els.sessionLeave) {
    els.sessionLeave.addEventListener('click', () => {
      void handleLeaveCurrentSession();
    });
  }

  if (els.sharedTeamAdd) {
    els.sharedTeamAdd.addEventListener('click', () => {
      void adjustSharedTeamPool(1, 'manual', getDisplayName() || state.heroName || state.characterName)
        .then((teamPool) => {
          sharedTeamPool = teamPool;
          renderSharedTeamControls();
        })
        .catch((error) => showToast(error?.message || 'Could not add Team.'));
    });
  }

  if (els.sharedTeamRemove) {
    els.sharedTeamRemove.addEventListener('click', () => {
      void adjustSharedTeamPool(-1, 'manual', getDisplayName() || state.heroName || state.characterName)
        .then((teamPool) => {
          sharedTeamPool = teamPool;
          renderSharedTeamControls();
        })
        .catch((error) => showToast(error?.message || 'Could not remove Team.'));
    });
  }

  if (els.enterBattleOpen) els.enterBattleOpen.addEventListener('click', openEnterBattleDialog);
  if (els.enterBattleCancel) els.enterBattleCancel.addEventListener('click', () => els.enterBattleDialog?.close());
  if (els.enterBattleConfirm) {
    els.enterBattleConfirm.addEventListener('click', (event) => {
      event.preventDefault();
      const delta = 1
        + (els.battleLeaderInfluence?.checked ? 1 : 0)
        + (els.battleSamePurpose?.checked ? 1 : 0)
        - (els.battleMistrustLeader?.checked ? 1 : 0);
      void adjustSharedTeamPool(delta, 'enter_battle', getDisplayName() || state.heroName || state.characterName)
        .then((teamPool) => {
          sharedTeamPool = teamPool;
          renderSharedTeamControls();
          els.enterBattleDialog?.close();
        })
        .catch((error) => showToast(error?.message || 'Could not set starting Team.'));
    });
  }

  if (els.teamHelpButton) {
    els.teamHelpButton.addEventListener('click', () => {
      const player = realtimePlayers.find((item) => item.id === els.teamHelpTarget?.value);
      if (!player) return;
      void spendSharedTeamFor(player.id, player.displayName, getDisplayName() || state.heroName || state.characterName)
        .then((teamPool) => {
          sharedTeamPool = teamPool;
          renderSharedTeamControls();
        })
        .catch((error) => showToast(error?.message || 'Could not spend Team.'));
    });
  }

  // Home navigation
  if (els.homeContinue) {
    els.homeContinue.addEventListener('click', () => {
      if (!gameData) return;
      const msg = validateCreation();
      if (msg) {
        setView('create');
        setCreateStep('details');
        showToast(msg);
        return;
      }
      setView('play');
    });
  }

  if (els.homeCreateNew) {
    els.homeCreateNew.addEventListener('click', async () => {
      const ok = await showConfirm('Create a new character? This will overwrite the autosaved character in this browser.', {
        title: 'Create new character?',
        confirmLabel: 'Create',
      });
      if (!ok) return;
      resetCharacterState();
      setView('create');
      setCreateStep('playbook');
    });
  }

  if (els.homeGMMode) {
    els.homeGMMode.addEventListener('click', () => {
      setView('gm');
    });
  }

  if (els.homeImportCharacter) {
    els.homeImportCharacter.addEventListener('change', async () => {
      const file = els.homeImportCharacter.files?.[0];
      els.homeImportCharacter.value = '';
      try {
        await importCharacterFile(file);
        setStatus('Character loaded.');
        setView('create');
        setCreateStep('details');
      } catch (e) {
        setStatus('Load failed.');
        showToast(`Could not load character: ${e?.message || 'unknown error'}`);
      }
    });
  }

  // Create/Play navigation
  if (els.navHome) els.navHome.addEventListener('click', () => setView('home'));
  if (els.gmNavHome) els.gmNavHome.addEventListener('click', () => setView('home'));

  if (els.createNext) {
    els.createNext.addEventListener('click', () => {
      if (!gameData) return;
      if (!state.playbook) {
        showToast('Choose a playbook first.');
        return;
      }
      setCreateStep('details');
    });
  }

  if (els.changePlaybook) {
    els.changePlaybook.addEventListener('click', () => {
      setCreateStep('playbook');
    });
  }

  if (els.editCharacter) {
    els.editCharacter.addEventListener('click', () => {
      setView('create');
      setCreateStep('details');
    });
  }

  if (els.startPlaying) {
    els.startPlaying.addEventListener('click', () => {
      if (!gameData) return;
      const msg = validateCreation();
      if (msg) {
        showToast(msg);
        return;
      }
      setView('play');
    });
  }

  els.characterName.addEventListener('change', () => {
    state.characterName = els.characterName.value;
    saveStateToStorage();
  });

  els.heroName.addEventListener('change', () => {
    state.heroName = els.heroName.value;
    saveStateToStorage();
  });

  els.realName.addEventListener('change', () => {
    state.realName = els.realName.value;
    saveStateToStorage();
  });

  els.look.addEventListener('change', () => {
    state.look = els.look.value;
    saveStateToStorage();
  });

  els.abilitiesText.addEventListener('change', () => {
    state.abilitiesText = els.abilitiesText.value;
    saveStateToStorage();
  });

  const wireBackstory = (idx, el) => {
    el.addEventListener('change', () => {
      const next = Array.isArray(state.backstoryAnswers) ? [...state.backstoryAnswers] : ['', '', '', '', ''];
      while (next.length < 5) next.push('');
      next[idx] = el.value;
      state.backstoryAnswers = next.slice(0, 5);
      saveStateToStorage();
    });
  };
  wireBackstory(0, els.backstory1);
  wireBackstory(1, els.backstory2);
  wireBackstory(2, els.backstory3);
  wireBackstory(3, els.backstory4);
  wireBackstory(4, els.backstory5);

  els.teamHistory.addEventListener('change', () => {
    state.teamHistory = els.teamHistory.value;
    saveStateToStorage();
  });

  els.relationshipsText.addEventListener('change', () => {
    state.relationshipsText = els.relationshipsText.value;
    saveStateToStorage();
  });

  els.influenceNotes.addEventListener('change', () => {
    state.influenceNotes = els.influenceNotes.value;
    saveStateToStorage();
  });

  els.notes.addEventListener('change', () => {
    state.notes = els.notes.value;
    saveStateToStorage();
  });

  els.playbook.addEventListener('change', () => {
    state.playbook = els.playbook.value;

    resetStateForPlaybookSwitch();

    ensurePlaybookDataDefaults(state);

    const pb = gameData?.playbooks?.[state.playbook];
    const base = pb?.base_labels || null;
    const specialInit = base?.special_init;

    // Reset creation prompt for the new playbook
    state.creation.playbookId = state.playbook;
    state.creation.addOneDone = !Boolean(base?.choice_add_one_to_any);

    if (specialInit === 'copy_partner_then_shift') {
      // Joined: bypass standard initialization
      for (const k of Object.keys(state.labels)) state.labels[k] = 0;
      state.joined = { otherHalf: '', influence: 'more', copiedPartner: false, shifted: false };
    } else if (base) {
      for (const [k, v] of Object.entries(base)) {
        if (k === 'choice_add_one_to_any') continue;
        if (k === 'special_init') continue;
        if (k in state.labels) state.labels[k] = clampLabel(Number(v));
      }
    }

    // Reformed starts with two obligations on one villain and one on another.
    if (state.playbook === 'the_reformed' && Array.isArray(state.reformed?.obligations) && state.reformed.obligations.length === 0) {
      state.reformed.obligations = [
        { villain: '', boxes: [true, true, false, false] },
        { villain: '', boxes: [true, false, false, false] },
      ];
    }

    applyPlaybookMoveSelectionPolicy();

    saveStateToStorage();
    renderAll();
  });

  els.applyShift.addEventListener('click', () => {
    shiftLabel(els.shiftUp.value, els.shiftDown.value);
  });

  els.exportCharacter.addEventListener('click', exportCharacter);

  const radios = Array.from(document.querySelectorAll('input[name="diceMode"]'));
  for (const r of radios) {
    r.addEventListener('change', () => {
      state.diceMode = r.value === 'manual' ? 'manual' : 'virtual';
      saveStateToStorage();
      renderDiceMode();
    });
  }

  els.actionSelector.addEventListener('change', () => {
    renderPreRoll();
  });

  els.forward.addEventListener('change', () => {
    state.forwardMod = Number(els.forward.value || 0) || 0;
    els.forward.value = String(state.forwardMod);
    saveStateToStorage();
    renderPreRoll();
  });
  els.spendTeam.addEventListener('change', renderPreRoll);
  if (els.teamSpendPlus2) els.teamSpendPlus2.addEventListener('change', renderPreRoll);
  if (els.bullHeartOngoing) els.bullHeartOngoing.addEventListener('change', renderPreRoll);
  els.otherMod.addEventListener('change', renderPreRoll);

  if (els.ongoingMod) {
    els.ongoingMod.addEventListener('change', () => {
      state.ongoingMod = Number(els.ongoingMod.value || 0) || 0;
      els.ongoingMod.value = String(state.ongoingMod);
      saveStateToStorage();
      renderPreRoll();
    });
  }

  els.teamPool.addEventListener('change', () => {
    state.teamPool = Math.max(0, Number(els.teamPool.value || 0) || 0);
    els.teamPool.value = String(state.teamPool);
    saveStateToStorage();
    renderPreRoll();
  });

  els.rollVirtual.addEventListener('click', () => {
    const r = roll2d6();
    resolveRoll({
      diceSum: r.sum,
      diceDetailText: `2d6(${r.d1}+${r.d2})=${r.sum}`,
      d1: r.d1,
      d2: r.d2,
    });
  });

  els.rollManual.addEventListener('click', () => {
    const total = normalizeManualDiceTotal(els.manualDiceTotal.value);
    if (total == null) {
      showToast('Enter a valid 2d6 total from 2 to 12.');
      return;
    }
    resolveRoll({
      diceSum: total,
      diceDetailText: `Physical 2d6 total=${total}`,
    });
  });
}

async function init() {
  // Default to home to avoid a flash of the full dashboard.
  setView('home', { updateHash: false, render: false });
  updateSessionUi();

  setStatus('Loading game data...');
  loadStateFromStorage();
  loadUiPrefs();
  wireLayoutEvents();

  try {
    await initIdentity();
  } catch (error) {
    console.error('Identity init failed', error);
  }
  updateSessionUi();

  try {
    const resp = await fetch('./masks_game_data.json', { cache: 'no-store' });
    if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
    setGameData(await resp.json());
  } catch (e) {
    setStatus('Failed to load masks_game_data.json. If you opened this via file://, serve the folder with a local web server.');
    // Keep UI usable for basic state editing.
    return;
  }

  // ensure state.playbook is valid and default to first.
  const playbookIds = Object.keys(gameData.playbooks || {});
  if (!state.playbook || !playbookIds.includes(state.playbook)) {
    state.playbook = playbookIds[0] || '';
  }

  ensurePlaybookDataDefaults(state);

  // Apply base labels once if labels look untouched (all zero)
  const allZero = Object.values(state.labels || {}).every((v) => Number(v) === 0);
  const pb = gameData.playbooks?.[state.playbook];
  const base = pb?.base_labels;
  const specialInit = base?.special_init;

  if (allZero && base && specialInit !== 'copy_partner_then_shift') {
    for (const [k, v] of Object.entries(base)) {
      if (k === 'choice_add_one_to_any') continue;
      if (k === 'special_init') continue;
      if (k in state.labels) state.labels[k] = clampLabel(Number(v));
    }

    // For new characters, show the +1 label choice if applicable
    if (base.choice_add_one_to_any) {
      state.creation.playbookId = state.playbook;
      state.creation.addOneDone = false;
    }

    saveStateToStorage();
  }

  // keep teamPool reflected
  els.teamPool.value = String(Math.max(0, Number(state.teamPool ?? 0) || 0));

  initUiContext(els, {
    getState: () => state,
    saveStateToStorage,
    showToast,
  });

  setStatus('Ready.');
  wireEvents();
  renderAll();

  // Respect deep links (#home/#create/#play). If none, stay on Home.
  const hasHash = Boolean(window.location.hash);
  const desired = hasHash ? viewFromHash() : 'home';
  if (desired === 'play') {
    const msg = validateCreation();
    setView(msg ? 'create' : 'play', { updateHash: hasHash, render: false });
  } else {
    setView(desired, { updateHash: hasHash, render: false });
  }
}

init();
