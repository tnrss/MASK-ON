import {
  STORAGE_KEY,
  UI_RULES_OPEN_KEY,
  UI_THEME_KEY,
  REFERENCE_PDF_URL_KEY,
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
  NOVA_BURN_MOVE,
  INNOCENT_PATH_MOVES,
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
  PLAYBOOK_TEAM_MOVES,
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
  assertSupportedCharacterVersion,
  stateForExport,
  ensurePlaybookDataDefaults,
  adultMoveSlots,
  hasAdultMoveAccess,
  extraPlaybookMoveSlots,
  extraOtherPlaybookMoveSlots,
} from './state.js';
import {
  clampLabel, isPlainObject, getMarkedConditionCount, safeFilename,
  planLabelShift, markPotentialTrack,
} from './mechanics.js';
import {
  getMoveNameById,
  getLabelOverrideInfo,
  getRollContext as buildRollContext,
} from './roll.js';
import { renderRulesReferencePanel, renderGmReferencePanel } from './ui/rules-reference.js';
import { renderPlaybookSpotlight } from './ui/playbook-spotlight.js';
import {
  renderPlaybookGallery,
  renderAbilitySuggestionChips,
  renderCreationLabelBonus,
  renderCreationChecklist,
} from './ui/character-builder.js';
import { initUiContext } from './ui/context.js';
import { renderGmTools } from './ui/gm-tools.js';
import { validateLocalPdf } from './local-reference.js';
import { createCharacterLibrary, LIBRARY_KEY } from './character-library.js';
import { createCharacterPdf } from './character-pdf.js';
import { getSheetMoves } from './sheet-moves.js';
import { PLAYBOOK_SHEETS, JOINED_PARTNER_PLAYBOOKS, joinedPartnerMoves } from './playbook-sheet.js';

const TOAST_DEFAULT_MS = 3000;

let toastTimerSeq = 0;
let confirmResolver = null;
let conditionMarkResolver = null;
let endSessionStep = 0;
let endSessionDraft = {};
let localPlaybookPdfUrl = null;
let localPlaybookPdfSelection = 0;
let characterLibrary = null;
let pdfPreviewUrl = null;
let pdfPreviewPending = false;
let saveRevision = 0;
let autosaveTimerId = null;
let pendingShift = { up: null, down: null };
let activeMoveCategory = 'all';
let activeInfluenceTargetId = '';
const BUILDER_STEPS = ['playbook', 'identity', 'labels', 'moves', 'story'];
let builderGallerySource = 'All';
let builderGalleryQuery = '';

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
  installAppBtn: document.getElementById('installAppBtn'),
  installHelpDialog: document.getElementById('installHelpDialog'),
  installHelpClose: document.getElementById('installHelpClose'),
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
  playbookSpotlight: document.getElementById('playbookSpotlight'),
  labels: document.getElementById('labels'),
  shiftModeStatus: document.getElementById('shiftModeStatus'),
  shiftUp: document.getElementById('shiftUp'),
  shiftDown: document.getElementById('shiftDown'),
  applyShift: document.getElementById('applyShift'),
  conditions: document.getElementById('conditions'),
  conditionCountBadge: document.getElementById('conditionCountBadge'),
  commonConditionClearHint: document.getElementById('commonConditionClearHint'),
  moveCategoryBar: document.getElementById('moveCategoryBar'),
  moveCatAdultBtn: document.getElementById('moveCatAdultBtn'),
  rulesSearch: document.getElementById('rulesSearch'),
  playbookEdgeArea: document.getElementById('playbookEdgeArea'),
  playbookMoves: document.getElementById('playbookMoves'),
  potentialTrack: document.getElementById('potentialTrack'),
  potentialHint: document.getElementById('potentialHint'),
  markPotentialMissBtn: document.getElementById('markPotentialMissBtn'),
  playMomentBanner: document.getElementById('playMomentBanner'),
  playTeamMoves: document.getElementById('playTeamMoves'),
  advancements: document.getElementById('advancements'),
  notes: document.getElementById('notes'),
  exportCharacter: document.getElementById('exportCharacter'),
  exportLibrary: document.getElementById('exportLibrary'),
  importLibrary: document.getElementById('importLibrary'),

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
  createBack: document.getElementById('createBack'),
  changePlaybook: document.getElementById('changePlaybook'),
  createNext: document.getElementById('createNext'),
  editCharacter: document.getElementById('editCharacter'),
  startPlaying: document.getElementById('startPlaying'),
  builderStepper: document.getElementById('builderStepper'),
  playbookGallery: document.getElementById('playbookGallery'),
  abilitySuggestionChips: document.getElementById('abilitySuggestionChips'),
  creationLabelBonus: document.getElementById('creationLabelBonus'),
  creationChecklist: document.getElementById('creationChecklist'),

  // Read-only display (Create details + Play view)
  playbookCreateDisplay: document.getElementById('playbookCreateDisplay'),
  playbookDisplay: document.getElementById('playbookDisplay'),
  playbookPdfSelectLink: document.getElementById('playbookPdfSelectLink'),
  playbookPdfCreateLink: document.getElementById('playbookPdfCreateLink'),
  playbookPdfPlayLink: document.getElementById('playbookPdfPlayLink'),

  actionsMovesSection: document.getElementById('actionsMovesSection'),
  forward: document.getElementById('forward'),
  forwardPlusOneBtn: document.getElementById('forwardPlusOneBtn'),
  clearForwardBtn: document.getElementById('clearForwardBtn'),
  ongoingMod: document.getElementById('ongoingMod'),
  teamPool: document.getElementById('teamPool'),
  teamPoolDec: document.getElementById('teamPoolDec'),
  teamPoolInc: document.getElementById('teamPoolInc'),
  enterBattleOpen: document.getElementById('enterBattleOpen'),
  resetTeamPool: document.getElementById('resetTeamPool'),
  hasInfluenceOverTarget: document.getElementById('hasInfluenceOverTarget'),
  influenceBonusRow: document.getElementById('influenceBonusRow'),
  influencePeekStrip: document.getElementById('influencePeekStrip'),
  bullHeartOngoingRow: document.getElementById('bullHeartOngoingRow'),
  bullHeartOngoing: document.getElementById('bullHeartOngoing'),
  otherMod: document.getElementById('otherMod'),

  layout: document.getElementById('layout'),
  panelCharacterHost: document.getElementById('panelCharacterHost'),
  panelCharacter: document.getElementById('panelCharacter'),
  panelRules: document.getElementById('panelRules'),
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
  homeReferencePdfLink: document.getElementById('homeReferencePdfLink'),
  homeReferencePdfHint: document.getElementById('homeReferencePdfHint'),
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
  battleIllPrepared: document.getElementById('battleIllPrepared'),
  battleLeaderMarksCondition: document.getElementById('battleLeaderMarksCondition'),
  enterBattleCancel: document.getElementById('enterBattleCancel'),
  enterBattleConfirm: document.getElementById('enterBattleConfirm'),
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

function activeLabelOrder(character = state) {
  return LABEL_ORDER.filter((key) => key !== 'soldier' || character?.playbook === 'the_soldier');
}

function openEnterBattleDialog() {
  if (els.enterBattleDialog && !els.enterBattleDialog.open) els.enterBattleDialog.showModal();
}

function resetTransientTableUi() {
  pendingShift = { up: null, down: null };
  activeInfluenceTargetId = '';
  if (els.hasInfluenceOverTarget) els.hasInfluenceOverTarget.checked = false;
  if (els.bullHeartOngoing) els.bullHeartOngoing.checked = false;
  if (els.otherMod) els.otherMod.value = '0';
  const filter = document.getElementById('playbookMoveFilter');
  if (filter) filter.value = '';
}

function resetStateForPlaybookSwitch() {
  resetTransientTableUi();
  state.selectedMoves = [];
  state.otherPlaybookMoves = [];
  state.labelChoiceByBasicMove = {};

  // Reset temporary/action modifiers that should not carry over to a new playbook.
  state.ongoingMod = 0;
  state.forwardMod = 0;
  if (els.ongoingMod) els.ongoingMod.value = '0';
  if (els.forward) els.forward.value = '0';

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

function loadUiPrefs() {
  const themeRaw = localStorage.getItem(UI_THEME_KEY);
  applyTheme(themeRaw === 'light' || themeRaw === 'dark' ? themeRaw : 'light', { save: false });

  const rulesOpenRaw = localStorage.getItem(UI_RULES_OPEN_KEY);
  const rulesOpen = rulesOpenRaw == null ? false : rulesOpenRaw === '1';
  setRulesOpen(rulesOpen, { save: false });
}

function viewFromHash() {
  const h = (window.location.hash || '').replace(/^#/, '').trim();
  if (h === 'create' || h === 'play' || h === 'home' || h === 'gm') return h;
  return 'home';
}

function setCreateStep(step) {
  const normalized = step === 'details' ? 'identity' : step;
  const s = BUILDER_STEPS.includes(normalized) ? normalized : 'playbook';
  const idx = BUILDER_STEPS.indexOf(s);
  if (els.createDialog) {
    els.createDialog.dataset.createStep = s;
  }
  if (els.builderStepper) {
    for (const btn of els.builderStepper.querySelectorAll('button[data-builder-nav]')) {
      const isActive = btn.dataset.builderNav === s;
      if (isActive) btn.setAttribute('aria-current', 'step');
      else btn.removeAttribute('aria-current');
    }
  }
  if (els.createBack) els.createBack.hidden = idx <= 0;
  if (els.createNext) els.createNext.hidden = idx >= BUILDER_STEPS.length - 1;
  if (els.createDialog?.open) els.createDialog.scrollTop = 0;
}

function getCreationChecklistItems() {
  const pb = gameData?.playbooks?.[state.playbook];
  const base = pb?.base_labels || null;
  if (!pb || !base) return [];

  const items = [
    { step: 'playbook', label: `Playbook: ${pb.name}`, done: Boolean(state.playbook) },
  ];

  if (base.choice_add_one_to_any) {
    items.push({
      step: 'labels',
      label: 'Apply starting +1 Label',
      done: state.creation?.playbookId === state.playbook && Boolean(state.creation?.addOneDone),
    });
  }

  if (base.special_init === 'copy_partner_then_shift') {
    items.push({
      step: 'moves',
      label: 'Set Joined partner Labels & shift',
      done: Boolean(state.joined?.copiedPartner) && Boolean(state.joined?.shifted),
    });
  }

  const policy = getPlaybookCreationPolicy(state.playbook);
  if (policy.kind === 'moves' && Number.isFinite(policy.pickCount)) {
    const info = getPlaybookMoveSelectionInfo(state.playbook);
    if (info.availableMoveCount > 0) {
      items.push({
        step: 'moves',
        label: `Choose ${info.policy.pickCount} playbook move${info.policy.pickCount === 1 ? '' : 's'} (${info.optionalSelectedCount}/${info.policy.pickCount})`,
        done: info.optionalSelectedCount === info.policy.pickCount,
      });
    }
  } else if (policy.kind === 'doomsigns') {
    const count = getSelectedDoomsignCount();
    items.push({
      step: 'moves',
      label: `Choose starting Doomsign (${count}/1)`,
      done: count >= policy.pickCount,
    });
  } else if (policy.kind === 'flares') {
    const count = getSelectedFlareCount();
    items.push({
      step: 'moves',
      label: `Choose 4 starting Flares (${count}/4)`,
      done: count >= policy.pickCount,
    });
  }

  if (state.playbook === 'the_star') {
    const adv = (state.star?.audience?.advantages || []).length;
    const dem = (state.star?.audience?.demands || []).length;
    items.push({ step: 'moves', label: `Star Audience (${adv}/2 advantages, ${dem}/2 demands)`, done: adv === 2 && dem === 2 });
  }
  if (state.playbook === 'the_innocent') {
    const steps = (state.innocent?.futureSteps || []).length;
    items.push({ step: 'moves', label: `Innocent future steps (${steps}/1+)`, done: steps >= 1 });
  }
  if (state.playbook === 'the_joined') {
    const extra = (state.joined?.bonds || []).filter((k) => k !== 'two_of_a_kind').length;
    items.push({ step: 'moves', label: `Joined extra bond (${extra}/1)`, done: extra === 1 });
    if (JOINED_PARTNER_PLAYBOOKS.includes(state.joined?.partnerPlaybook)) {
      const pm = (state.joined?.partnerMoves || []).length;
      items.push({ step: 'moves', label: `Partner playbook moves (${pm}/2)`, done: pm === 2 });
    }
  }

  return items;
}

function doRenderBuilderUi() {
  if (!gameData) return;
  if (els.playbookGallery) {
    renderPlaybookGallery({
      container: els.playbookGallery,
      gameData,
      selectedPlaybookId: state.playbook,
      filterSource: builderGallerySource,
      searchQuery: builderGalleryQuery,
      onFilterChange: (src) => {
        builderGallerySource = src;
        doRenderBuilderUi();
      },
      onSearchChange: (q) => {
        builderGalleryQuery = q;
        doRenderBuilderUi();
      },
      onSelectPlaybook: (id) => {
        if (els.playbook && els.playbook.value !== id) {
          els.playbook.value = id;
          els.playbook.dispatchEvent(new Event('change'));
        }
      },
    });
  }

  if (els.abilitySuggestionChips) {
    renderAbilitySuggestionChips({
      container: els.abilitySuggestionChips,
      playbookId: state.playbook,
      currentText: state.abilitiesText,
      onUpdateText: (nextText) => {
        state.abilitiesText = nextText;
        if (els.abilitiesText) els.abilitiesText.value = nextText;
        saveStateToStorage();
        doRenderBuilderUi();
      },
    });
  }

  if (els.creationLabelBonus) {
    renderCreationLabelBonus({
      container: els.creationLabelBonus,
      state,
      gameData,
      onApply: () => {
        saveStateToStorage();
        renderLabels();
        renderPlaybookEdgeArea();
        renderPreRoll();
        doRenderBuilderUi();
      },
    });
  }

  if (els.creationChecklist) {
    renderCreationChecklist({
      container: els.creationChecklist,
      items: getCreationChecklistItems(),
      onJumpStep: (step) => setCreateStep(step),
    });
  }
}

function setView(view, { updateHash = true, replace = true, render = true } = {}) {
  const v = view === 'create' || view === 'play' || view === 'gm' ? view : 'home';
  document.body.dataset.view = v;
  if (els.openEndSession) els.openEndSession.hidden = v !== 'play';
  const tracker = document.getElementById('playbookTracker');
  if (tracker && v === 'create') tracker.open = true;
  if (tracker && v === 'play') tracker.open = true;

  if (v === 'create') {
    const s = els.createDialog?.dataset?.createStep;
    if (!BUILDER_STEPS.includes(s)) setCreateStep('identity');
    else setCreateStep(s);
    openCreateDialog();
  } else {
    closeCreateDialog();
  }

  if (updateHash) {
    const next = `#${v}`;
    if (replace) {
      try {
        window.history.replaceState(null, '', next);
      } catch {
        window.location.hash = next;
      }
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
    if (selectedDoomsigns < policy.pickCount) {
      return `Finish character creation (The Doomed): choose at least ${policy.pickCount} Doomsign.`;
    }
  }

  if (policy.kind === 'flares') {
    const selectedFlares = getSelectedFlareCount();
    if (selectedFlares < policy.pickCount) {
      return `Finish character creation (The Nova): choose at least ${policy.pickCount} flares.`;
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
    if (JOINED_PARTNER_PLAYBOOKS.includes(state.joined?.partnerPlaybook) && (state.joined?.partnerMoves || []).length !== 2) {
      return 'Finish character creation (The Joined): choose two moves from your other half’s playbook.';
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
  const gm = state.gm;
  setState(JSON.parse(JSON.stringify(DEFAULT_STATE)));
  state.gm = gm;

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

}

function wireLayoutEvents() {
  if (els.toggleRules) {
    els.toggleRules.addEventListener('click', () => setRulesOpen(false));
  }

  if (els.openRules) {
    els.openRules.addEventListener('click', () => setRulesOpen(true));
  }
}

function loadStateFromStorage() {
  try {
    if (window.localStorage.getItem(LIBRARY_KEY) === null) {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        assertSupportedCharacterVersion(parsed);
        setState(sanitizeExternalState(parsed));
      }
    }
    const makeCharId = () => (globalThis.crypto?.randomUUID
      ? globalThis.crypto.randomUUID()
      : `char-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`);
    characterLibrary = createCharacterLibrary(window.localStorage, STORAGE_KEY, makeCharId);
    const active = characterLibrary.load(state);
    assertSupportedCharacterVersion(active);
    setState(sanitizeExternalState(active));
  } catch (err) {
    characterLibrary = null;
    const message = err instanceof Error ? err.message : 'Unknown storage error.';
    setStatus(`Could not load character library: ${message} Export any changes before leaving.`);
    console.error('Could not load character library', err);
  }
}

function saveStateToStorage({ refreshLibrary = true } = {}) {
  if (autosaveTimerId !== null) {
    window.clearTimeout(autosaveTimerId);
    autosaveTimerId = null;
  }
  try {
    if (!characterLibrary) throw new Error('Character library is unavailable.');
    characterLibrary.save(stateForExport());
    saveRevision += 1;
    setStatus('Saved locally.');
    if (refreshLibrary) renderCharacterLibrary();
    return true;
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown storage error.';
    setStatus(`Local save failed: ${message} Export your character file as backup.`);
    return false;
  }
}

function scheduleAutosave() {
  setStatus('Unsaved edits...');
  if (autosaveTimerId !== null) window.clearTimeout(autosaveTimerId);
  autosaveTimerId = window.setTimeout(() => {
    autosaveTimerId = null;
    saveStateToStorage({ refreshLibrary: false });
  }, 250);
}

function flushPendingAutosave() {
  if (autosaveTimerId !== null) {
    window.clearTimeout(autosaveTimerId);
    autosaveTimerId = null;
    saveStateToStorage({ refreshLibrary: true });
  }
}

function renderCharacterLibrary() {
  const container = document.getElementById('characterLibrary');
  document.getElementById('libraryCharacterName').value = state.characterName || '';
  container.replaceChildren();
  if (!characterLibrary) {
    container.textContent = 'Character library unavailable. Export your character as a backup.';
    return;
  }
  for (const entry of characterLibrary.list()) {
    const row = document.createElement('div');
    row.className = 'buttonRow';
    const name = document.createElement('span');
    const playbook = gameData?.playbooks?.[entry.playbook]?.name || entry.playbook;
    name.textContent = `${entry.name}${playbook ? ` — ${playbook}` : ''}${entry.active ? ' (current)' : ''}`;
    row.appendChild(name);
    if (!entry.active) {
      const select = document.createElement('button');
      select.type = 'button';
      select.className = 'btn secondary';
      select.textContent = 'Select';
      select.setAttribute('aria-label', `Select ${entry.name}`);
      select.addEventListener('click', () => {
        flushPendingAutosave();
        try {
          const next = characterLibrary.switchTo(entry.id, stateForExport(), (character) => {
            assertSupportedCharacterVersion(character);
            sanitizeExternalState(character);
          });
          resetTransientTableUi();
          setState(sanitizeExternalState(next));
          renderAll();
          setStatus('Character selected.');
        } catch (error) {
          showToast(`Could not select character: ${error.message}`);
        }
      });
      const remove = document.createElement('button');
      remove.type = 'button';
      remove.className = 'btn secondary';
      remove.textContent = 'Delete';
      remove.setAttribute('aria-label', `Delete ${entry.name}`);
      remove.addEventListener('click', async () => {
        if (!await showConfirm(`Delete ${entry.name} from this browser? This cannot be undone.`, {
          title: 'Delete character?', confirmLabel: 'Delete',
        })) return;
        try {
          characterLibrary.remove(entry.id);
          renderCharacterLibrary();
          setStatus('Character deleted.');
        } catch (error) {
          showToast(`Could not delete character: ${error.message}`);
        }
      });
      row.append(select, remove);
    }
    container.appendChild(row);
  }
}

function exportCharacter() {
  flushPendingAutosave();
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

async function prepareCharacterPdf() {
  flushPendingAutosave();
  const character = stateForExport();
  const playbookName = gameData?.playbooks?.[character.playbook]?.name;
  let fontBytes;
  if (typeof window.__MASK_ON_EMBEDDED_FONT_BASE64__ === 'string' && window.__MASK_ON_EMBEDDED_FONT_BASE64__) {
    const binary = window.atob(window.__MASK_ON_EMBEDDED_FONT_BASE64__);
    const bytesArr = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) bytesArr[i] = binary.charCodeAt(i);
    fontBytes = bytesArr;
  } else {
    const response = await fetch('./vendor/pdf/DejaVuSans.ttf');
    if (!response.ok) throw new Error(`Could not load the PDF font (HTTP ${response.status}).`);
    fontBytes = await response.arrayBuffer();
  }
  const bytes = await createCharacterPdf({
    character,
    playbookName,
    gameData,
    pdfLib: window.PDFLib,
    fontkit: window.fontkit,
    fontBytes,
  });
  return { bytes, filename: `${safeFilename(character.characterName)}_masks.pdf` };
}

async function exportCharacterPdf() {
  try {
    setStatus('Preparing character PDF...');
    const { bytes, filename } = await prepareCharacterPdf();
    const url = URL.createObjectURL(new Blob([bytes], { type: 'application/pdf' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 60000);
    setStatus('Character PDF prepared.');
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown PDF export error.';
    setStatus(`PDF export failed: ${message}`);
    showToast(`PDF export failed: ${message}`);
  }
}

async function previewCharacterPdf() {
  const dialog = document.getElementById('pdfPreviewDialog');
  if (pdfPreviewPending || dialog.open) return;
  pdfPreviewPending = true;
  try {
    setStatus('Preparing character PDF preview...');
    const { bytes, filename } = await prepareCharacterPdf();
    pdfPreviewUrl = URL.createObjectURL(new Blob([bytes], { type: 'application/pdf' }));
    document.getElementById('pdfPreviewFrame').src = pdfPreviewUrl;
    const download = document.getElementById('pdfPreviewDownload');
    download.href = pdfPreviewUrl;
    download.download = filename;
    dialog.showModal();
    setStatus('Character PDF preview ready.');
  } catch (error) {
    if (pdfPreviewUrl) URL.revokeObjectURL(pdfPreviewUrl);
    pdfPreviewUrl = null;
    const message = error instanceof Error ? error.message : 'Unknown PDF preview error.';
    setStatus(`PDF preview failed: ${message}`);
    showToast(`PDF preview failed: ${message}`);
  } finally {
    pdfPreviewPending = false;
  }
}

async function importCharacterFile(file) {
  if (!file) return;
  try {
    const text = await file.text();
    const parsed = JSON.parse(text);
    assertSupportedCharacterVersion(parsed);
    const next = sanitizeExternalState(parsed);

    if (!characterLibrary) throw new Error('Character library is unavailable.');
    characterLibrary.add(next);
    resetTransientTableUi();
    setState(next);
    renderAll();
    setStatus('Character imported successfully.');
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Invalid character file.';
    throw new Error(msg);
  }
}

function exportFullLibrary() {
  flushPendingAutosave();
  if (!characterLibrary) {
    showToast('Character library is unavailable.');
    return;
  }
  const payload = characterLibrary.exportLibrary();
  const stamp = new Date().toISOString().slice(0, 10);
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `mask-on_library_backup_${stamp}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
  showToast(`Backed up ${payload.characters.length} character${payload.characters.length === 1 ? '' : 's'}.`);
}

async function importLibraryBackupFile(file) {
  if (!file) return;
  const text = await file.text();
  const parsed = JSON.parse(text);
  if (!parsed || parsed.version !== 1 || !Array.isArray(parsed.characters) || !parsed.characters.length) {
    throw new Error('This file is not a valid MASK-ON library backup. Use Load Character (.json) for a single hero.');
  }
  const count = parsed.characters.length;
  const accepted = await showConfirm(
    `Restore ${count} character${count === 1 ? '' : 's'} from this backup? This replaces the characters currently saved in this browser.`,
    { title: 'Restore library backup?', confirmLabel: 'Restore Backup' },
  );
  if (!accepted) return;
  if (!characterLibrary) throw new Error('Character library is unavailable.');
  const active = characterLibrary.importLibrary(parsed, (character) => {
    assertSupportedCharacterVersion(character);
    return sanitizeExternalState(character);
  });
  resetTransientTableUi();
  setState(sanitizeExternalState(active));
  renderAll();
  setStatus(`Restored ${count} character${count === 1 ? '' : 's'} from backup.`);
  showToast(`Restored ${count} character${count === 1 ? '' : 's'} from backup.`);
}

function renderLabels() {
  els.labels.replaceChildren();

  const showSoldier = state.playbook === 'the_soldier';
  const isPlay = document.body.dataset.view === 'play';

  // Clear pendingShift if a selected label became locked or unavailable.
  const lockedSet = new Set(Array.isArray(state.lockedLabels) ? state.lockedLabels : []);
  if (pendingShift.up && (lockedSet.has(pendingShift.up) || (pendingShift.up === 'soldier' && !showSoldier))) pendingShift.up = null;
  if (pendingShift.down && (lockedSet.has(pendingShift.down) || (pendingShift.down === 'soldier' && !showSoldier))) pendingShift.down = null;

  if (els.shiftModeStatus) {
    els.shiftModeStatus.replaceChildren();
    if (pendingShift.up) {
      const txt = document.createElement('span');
      txt.textContent = `Shift ${LABEL_DISPLAY[pendingShift.up] || pendingShift.up} ▲ — tap ▼ on another Label`;
      const cancel = document.createElement('button');
      cancel.type = 'button';
      cancel.className = 'btn secondary compactBtn';
      cancel.textContent = 'Cancel';
      cancel.addEventListener('click', () => {
        pendingShift = { up: null, down: null };
        renderLabels();
      });
      els.shiftModeStatus.append(txt, cancel);
    } else if (pendingShift.down) {
      const txt = document.createElement('span');
      txt.textContent = `Shift ${LABEL_DISPLAY[pendingShift.down] || pendingShift.down} ▼ — tap ▲ on another Label`;
      const cancel = document.createElement('button');
      cancel.type = 'button';
      cancel.className = 'btn secondary compactBtn';
      cancel.textContent = 'Cancel';
      cancel.addEventListener('click', () => {
        pendingShift = { up: null, down: null };
        renderLabels();
      });
      els.shiftModeStatus.append(txt, cancel);
    } else {
      els.shiftModeStatus.textContent = isPlay
        ? 'Tap ▲ on one Label and ▼ on another to shift'
        : 'Labels range from -2 to +3';
    }
  }

  const handleQuickShiftTap = async (direction, key) => {
    if (lockedSet.has(key)) {
      showToast('Unlock this Label before shifting it.');
      return;
    }
    if (direction === 'up') {
      if (pendingShift.up === key) {
        pendingShift.up = null;
        renderLabels();
        return;
      }
      if (pendingShift.down && pendingShift.down !== key) {
        const downKey = pendingShift.down;
        pendingShift = { up: null, down: null };
        await shiftLabel(key, downKey);
        return;
      }
      pendingShift = { up: key, down: null };
      renderLabels();
    } else {
      if (pendingShift.down === key) {
        pendingShift.down = null;
        renderLabels();
        return;
      }
      if (pendingShift.up && pendingShift.up !== key) {
        const upKey = pendingShift.up;
        pendingShift = { up: null, down: null };
        await shiftLabel(upKey, key);
        return;
      }
      pendingShift = { up: null, down: key };
      renderLabels();
    }
  };

  const SCALE_VALUES = [-2, -1, 0, 1, 2, 3];
  const displayOrder = ['freak', 'danger', 'savior', 'superior', 'mundane', 'soldier'];

  for (const key of displayOrder) {
    if (key === 'soldier' && !showSoldier) continue;

    const val = clampLabel(Number(state.labels[key] ?? 0));
    const locked = lockedSet.has(key);

    const row = document.createElement('div');
    row.className = 'labelTrackRow';
    row.dataset.labelKey = key;
    if (locked) row.classList.add('labelLocked');
    if (pendingShift.up === key) row.classList.add('shiftPendingUp');
    if (pendingShift.down === key) row.classList.add('shiftPendingDown');

    const nameCol = document.createElement('div');
    nameCol.className = 'labelTrackNameCol';

    const name = document.createElement('span');
    name.className = 'labelName';
    name.textContent = (LABEL_DISPLAY[key] ?? key).toUpperCase();

    const lockButton = document.createElement('button');
    lockButton.className = 'labelLockBtn';
    lockButton.type = 'button';
    lockButton.textContent = locked ? '🔒' : '🔓';
    lockButton.title = locked ? `Unlock ${LABEL_DISPLAY[key] ?? key}` : `Lock ${LABEL_DISPLAY[key] ?? key}`;
    lockButton.setAttribute('aria-label', locked ? `Unlock ${LABEL_DISPLAY[key] ?? key}` : `Lock ${LABEL_DISPLAY[key] ?? key}`);
    lockButton.setAttribute('aria-pressed', String(locked));
    lockButton.addEventListener('click', () => {
      const current = new Set(state.lockedLabels || []);
      if (current.has(key)) current.delete(key);
      else current.add(key);
      state.lockedLabels = Array.from(current);
      saveStateToStorage();
      renderLabels();
    });
    nameCol.append(name, lockButton);
    row.appendChild(nameCol);

    const scaleWrap = document.createElement('div');
    scaleWrap.className = 'labelScaleSteps';
    scaleWrap.setAttribute('role', 'group');
    scaleWrap.setAttribute('aria-label', `${LABEL_DISPLAY[key] ?? key} scale`);

    for (const stepVal of SCALE_VALUES) {
      const stepBtn = document.createElement('button');
      stepBtn.type = 'button';
      const isActive = stepVal === val;
      stepBtn.className = `labelScaleStep${isActive ? ' active' : ''}`;
      stepBtn.textContent = stepVal > 0 ? `+${stepVal}` : String(stepVal);
      stepBtn.disabled = locked;
      stepBtn.setAttribute('aria-pressed', String(isActive));
      stepBtn.addEventListener('click', () => {
        if (locked) return;
        if (!isPlay) {
          state.labels[key] = clampLabel(stepVal);
          saveStateToStorage();
          renderLabels();
          renderPreRoll();
          doRenderBuilderUi();
          return;
        }
        if (stepVal > val) {
          void handleQuickShiftTap('up', key);
        } else if (stepVal < val) {
          void handleQuickShiftTap('down', key);
        }
      });
      scaleWrap.appendChild(stepBtn);
    }
    row.appendChild(scaleWrap);

    if (isPlay) {
      const shiftBtns = document.createElement('div');
      shiftBtns.className = 'labelTrackShiftBtns';

      const downBtn = document.createElement('button');
      downBtn.type = 'button';
      downBtn.className = 'labelShiftBtn down';
      downBtn.textContent = '▼';
      downBtn.disabled = locked;
      downBtn.title = `Shift ${LABEL_DISPLAY[key] ?? key} down`;
      downBtn.setAttribute('aria-label', `Shift ${LABEL_DISPLAY[key] ?? key} down`);
      downBtn.setAttribute('aria-pressed', String(pendingShift.down === key));
      downBtn.addEventListener('click', () => { void handleQuickShiftTap('down', key); });

      const upBtn = document.createElement('button');
      upBtn.type = 'button';
      upBtn.className = 'labelShiftBtn up';
      upBtn.textContent = '▲';
      upBtn.disabled = locked;
      upBtn.title = `Shift ${LABEL_DISPLAY[key] ?? key} up`;
      upBtn.setAttribute('aria-label', `Shift ${LABEL_DISPLAY[key] ?? key} up`);
      upBtn.setAttribute('aria-pressed', String(pendingShift.up === key));
      upBtn.addEventListener('click', () => { void handleQuickShiftTap('up', key); });

      shiftBtns.append(downBtn, upBtn);
      row.appendChild(shiftBtns);
    }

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
  const markedCount = order.filter((key) => Boolean(state.conditions[key])).length;

  if (els.conditionCountBadge) {
    els.conditionCountBadge.textContent = markedCount >= 5
      ? '5/5 Marked — Taken Out Risk!'
      : `${markedCount}/5 Marked`;
    els.conditionCountBadge.className = `conditionCountBadge${markedCount >= 5 ? ' bad' : (markedCount >= 3 ? ' warn' : '')}`;
  }

  for (const key of order) {
    const cond = conds[key];
    const isMarked = Boolean(state.conditions[key]);
    const row = document.createElement('label');
    row.className = `conditionRow${isMarked ? ' isMarked' : ''}`;
    row.dataset.condition = key;

    const cb = document.createElement('input');
    cb.type = 'checkbox';
    cb.checked = isMarked;
    cb.addEventListener('change', () => {
      const wasMarked = Boolean(state.conditions[key]);
      state.conditions[key] = cb.checked;
      saveStateToStorage();
      renderConditions();
      renderPreRoll();
      if (wasMarked && !cb.checked) {
        const trigger = cond?.clear_trigger || CONDITION_CLEARING_TRIGGERS[key];
        showToast(trigger ? `Condition cleared. Remember: ${trigger}` : 'Condition cleared.');
      }
    });

    const txt = document.createElement('div');
    txt.className = 'conditionText';

    const headerRow = document.createElement('div');
    headerRow.className = 'conditionHeaderRow';

    const name = document.createElement('div');
    name.className = 'name';
    name.textContent = cond?.name ?? key;

    const penaltyPill = document.createElement('span');
    penaltyPill.className = 'conditionPenaltyPill';
    penaltyPill.textContent = describeConditionPenalty(key, cond);

    headerRow.append(name, penaltyPill);

    const clear = document.createElement('div');
    clear.className = 'conditionClearTrigger';
    clear.textContent = `Clear: ${cond?.clear_trigger || CONDITION_CLEARING_TRIGGERS[key] || 'Follow the move or fiction.'}`;

    txt.append(headerRow, clear);

    row.appendChild(cb);
    row.appendChild(txt);
    els.conditions.appendChild(row);
  }

  // Newborn: "Damage" move adds the Damaged condition (+1 to Take a Powerful Blow while marked).
  const hasDamageMove = (Array.isArray(state.selectedMoves) && state.selectedMoves.includes('damage'))
    || (Array.isArray(state.otherPlaybookMoves) && state.otherPlaybookMoves.some((m) => m.moveId === 'damage'));
  if (hasDamageMove) {
    const isDamaged = Boolean(state.newborn?.damaged);
    const row = document.createElement('label');
    row.className = `conditionRow${isDamaged ? ' isMarked' : ''}`;
    row.dataset.condition = 'damaged';

    const cb = document.createElement('input');
    cb.type = 'checkbox';
    cb.checked = isDamaged;
    cb.addEventListener('change', () => {
      state.newborn.damaged = cb.checked;
      saveStateToStorage();
      renderConditions();
      doRenderPlaybookSpotlight();
      renderPreRoll();
    });

    const txt = document.createElement('div');
    txt.className = 'conditionText';

    const headerRow = document.createElement('div');
    headerRow.className = 'conditionHeaderRow';
    const name = document.createElement('div');
    name.className = 'name';
    name.textContent = 'Damaged (Newborn)';
    const penaltyPill = document.createElement('span');
    penaltyPill.className = 'conditionPenaltyPill';
    penaltyPill.textContent = '+1 to Take a Powerful Blow';
    headerRow.append(name, penaltyPill);

    const clear = document.createElement('div');
    clear.className = 'conditionClearTrigger';
    clear.textContent = 'Clear: Get repaired or spend time recovering.';

    txt.append(headerRow, clear);
    row.append(cb, txt);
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

async function shiftLabel(upKey, downKey, { confirmCondition = false, character = state } = {}) {
  if (!upKey || !downKey || upKey === downKey) return false;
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
  const marked = await chooseConditionToMark(`Label is already at cap (${capValue}). Mark a Condition instead:`, undefined, {
    confirmChange: confirmCondition, character,
  });
  if (!marked) return false;
  if (state !== character) {
    showToast('Character changed. Review the Label shift again.');
    return false;
  }
  applyShift();
  showToast(`${LABEL_DISPLAY[cappedLabel.key] || cappedLabel.key} stayed at its cap; a Condition was marked.`);
  return true;
}

function chooseConditionToMark(message, onSelect, { confirmChange = false, character = state } = {}) {
  if (!els.conditionMarkDialog || !els.conditionMarkOptions) return Promise.resolve(false);
  const unmarked = Object.keys(state.conditions || {}).filter((key) => !state.conditions[key]);
  if (!unmarked.length) {
    els.conditionMarkMessage.textContent = 'All 5 Conditions are already marked — you are Taken Out! You lose consciousness or flee the scene. When the GM brings you back in a later scene, clear one Condition.';
    els.conditionMarkOptions.replaceChildren();
    return new Promise((resolve) => {
      conditionMarkResolver = resolve;
      for (const key of Object.keys(state.conditions || {})) {
        const button = document.createElement('button');
        button.className = 'btn secondary';
        button.type = 'button';
        button.textContent = `Return & Clear ${gameData?.system?.conditions?.[key]?.name || key}`;
        button.addEventListener('click', () => {
          if (state !== character) {
            finishConditionMark(false);
            return;
          }
          state.conditions[key] = false;
          saveStateToStorage();
          renderConditions();
          renderPreRoll();
          showToast(`Taken Out resolved — cleared ${gameData?.system?.conditions?.[key]?.name || key} upon returning.`);
          finishConditionMark(true);
        });
        els.conditionMarkOptions.appendChild(button);
      }
      const stayOut = document.createElement('button');
      stayOut.className = 'btn primary';
      stayOut.type = 'button';
      stayOut.textContent = 'Accept Taken Out (keep all marked)';
      stayOut.addEventListener('click', () => {
        showToast('You are Taken Out! Clear one Condition when you return in a later scene.');
        finishConditionMark(true);
      });
      els.conditionMarkOptions.appendChild(stayOut);
      els.conditionMarkDialog.showModal();
    });
  }

  els.conditionMarkMessage.textContent = message;
  els.conditionMarkOptions.replaceChildren();
  return new Promise((resolve) => {
    let pending = false;
    conditionMarkResolver = resolve;
    for (const key of unmarked) {
      const button = document.createElement('button');
      button.className = 'btn primary';
      button.type = 'button';
      button.textContent = gameData?.system?.conditions?.[key]?.name || key;
      button.addEventListener('click', async () => {
        if (pending) return;
        pending = true;
        try {
          if (confirmChange && !await showConfirm(`Mark ${gameData?.system?.conditions?.[key]?.name || key}?`, {
            title: 'Confirm Condition', confirmLabel: 'Mark Condition',
          })) return;
          if (state !== character || state.conditions[key]) {
            showToast('Character or Condition changed. Choose again.');
            return;
          }
          if (typeof onSelect === 'function') {
            if (onSelect(key) === false) return;
          } else state.conditions[key] = true;
          saveStateToStorage();
          renderConditions();
          renderPreRoll();
          finishConditionMark(true);
        } finally {
          pending = false;
        }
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
  const href = (localStorage.getItem(REFERENCE_PDF_URL_KEY) || '').trim();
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
  for (const [link, hint] of [
    [els.homeReferencePdfLink, els.homeReferencePdfHint],
  ]) {
    if (!link || !hint) continue;
    const configured = Boolean(localUrl);
    link.hidden = !configured;
    hint.hidden = configured;
    if (configured) link.href = localUrl;
  }
  if (els.referencePdfUrlInput) els.referencePdfUrlInput.value = localUrl;
}

async function saveReferencePdfUrl() {
  const url = (els.referencePdfUrlInput?.value || '').trim();
  if (url && !/^(https?:\/\/|file:\/\/|\/|\.\/)/i.test(url)) {
    showToast('Enter an http, https, file, or site-relative URL.');
    return false;
  }
  if (url) localStorage.setItem(REFERENCE_PDF_URL_KEY, url);
  else localStorage.removeItem(REFERENCE_PDF_URL_KEY);
  renderReferencePdfLinks();
  els.referenceSettingsDialog?.close();
  renderPlaybookPdfLinks();
  showToast(url ? 'Reference URL saved on this device.' : 'Reference URL cleared.');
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
      name.addEventListener('input', () => {
        state[fieldName][index].name = name.value;
        scheduleAutosave();
        if (fieldName === 'influenceIHave') renderInfluencePeekStrip();
      });
      name.addEventListener('change', () => {
        state[fieldName][index].name = name.value;
        saveStateToStorage();
        if (fieldName === 'influenceIHave') renderInfluencePeekStrip();
      });
      const notes = document.createElement('input');
      notes.type = 'text';
      notes.value = entry.notes || '';
      notes.placeholder = 'Notes';
      notes.addEventListener('input', () => {
        state[fieldName][index].notes = notes.value;
        scheduleAutosave();
      });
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
  renderInfluencePeekStrip();
}

function renderInfluencePeekStrip() {
  if (!els.influencePeekStrip) return;
  els.influencePeekStrip.replaceChildren();

  const targets = (Array.isArray(state.influenceIHave) ? state.influenceIHave : [])
    .filter((entry) => (entry?.name || '').trim().length > 0);
  const influenceChecked = Boolean(els.hasInfluenceOverTarget?.checked);

  if (!influenceChecked) activeInfluenceTargetId = '';
  if (activeInfluenceTargetId && !targets.some((t) => t.id === activeInfluenceTargetId)) {
    activeInfluenceTargetId = '';
  }

  const label = document.createElement('span');
  label.className = 'influencePeekLabel';
  label.textContent = 'You hold Influence over:';
  els.influencePeekStrip.appendChild(label);

  if (!targets.length) {
    const addBtn = document.createElement('button');
    addBtn.type = 'button';
    addBtn.className = 'influencePeekEmptyBtn';
    addBtn.textContent = 'None listed yet — + Add on Story & Influence tab';
    addBtn.addEventListener('click', () => {
      document.querySelector('button[data-sheet-tab="story"]')?.click();
    });
    els.influencePeekStrip.appendChild(addBtn);
    return;
  }

  for (const entry of targets) {
    const chip = document.createElement('button');
    chip.type = 'button';
    const isActive = influenceChecked && activeInfluenceTargetId === entry.id;
    chip.className = `influencePeekChip${isActive ? ' active' : ''}`;
    chip.setAttribute('aria-pressed', String(isActive));
    chip.textContent = entry.name.trim();
    if (entry.notes?.trim()) chip.title = entry.notes.trim();
    chip.addEventListener('click', () => {
      if (!els.hasInfluenceOverTarget) return;
      if (isActive) {
        activeInfluenceTargetId = '';
        els.hasInfluenceOverTarget.checked = false;
      } else {
        activeInfluenceTargetId = entry.id;
        els.hasInfluenceOverTarget.checked = true;
      }
      renderPreRoll();
    });
    els.influencePeekStrip.appendChild(chip);
  }
}

function renderPlayTeamMoves() {
  if (!els.playTeamMoves) return;
  els.playTeamMoves.replaceChildren();
  const teamMoves = PLAYBOOK_TEAM_MOVES[state.playbook];
  if (!teamMoves) {
    els.playTeamMoves.textContent = 'Choose a playbook to view your Celebration and Vulnerability Team Moves.';
    return;
  }
  const addItem = (heading, text) => {
    const item = document.createElement('div');
    item.className = 'playTeamMoveItem';
    const title = document.createElement('strong');
    title.textContent = heading;
    const body = document.createElement('p');
    body.textContent = text;
    item.append(title, body);
    els.playTeamMoves.appendChild(item);
  };
  addItem('Share a triumphant celebration', teamMoves.celebration);
  addItem('Share a vulnerability or weakness', teamMoves.vulnerability);
}

function renderPlayMomentBanner() {
  if (!els.playMomentBanner) return;
  const moment = state.momentOfTruth || {};
  const readyFirst = Boolean(moment.unlocked && !moment.used);
  const readySecond = Boolean(moment.unlockedSecond && !moment.usedSecond);
  const ready = readyFirst || readySecond;

  els.playMomentBanner.hidden = !ready;
  els.playMomentBanner.replaceChildren();
  if (!ready) return;

  const text = document.createElement('div');
  const title = document.createElement('strong');
  title.textContent = readySecond && !readyFirst ? 'Moment of Truth (2nd Use) Ready' : 'Moment of Truth Ready';
  const sub = document.createElement('div');
  sub.className = 'muted';
  sub.textContent = 'Unlocked! Activate anytime to take full spotlight control, then lock a Label.';
  text.append(title, sub);

  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'btn primary compactBtn';
  btn.textContent = 'Open Moment';
  btn.addEventListener('click', () => {
    document.querySelector('button[data-sheet-tab="growth"]')?.click();
    document.getElementById('momentOfTruthSection')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  els.playMomentBanner.append(text, btn);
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
      const btnRow = document.createElement('div');
      btnRow.className = 'buttonRow';
      btnRow.style.marginTop = '8px';

      const goAdv = document.createElement('button');
      goAdv.type = 'button';
      goAdv.className = 'btn primary compactBtn';
      goAdv.textContent = 'Choose Advancement →';
      goAdv.addEventListener('click', () => {
        const growthTab = document.querySelector('button[data-sheet-tab="growth"]');
        growthTab?.click();
      });

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn secondary compactBtn';
      btn.textContent = 'Clear Potential';
      btn.addEventListener('click', () => {
        state.potentialTrack = [false, false, false, false, false];
        saveStateToStorage();
        renderPotentialTrack();
        renderAdvancements();
      });
      btnRow.append(goAdv, btn);
      els.potentialHint.appendChild(btnRow);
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

  const playbookHasOwnMoves = (gameData?.playbooks?.[state.playbook]?.playbook_moves || []).length > 0;
  for (let i = 0; i < STANDARD_ADVANCEMENTS.length; i += 1) {
    if (!playbookHasOwnMoves && (i === 0 || i === 1)) continue;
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
    renderAdvancements();
    renderActionSelector();
  });
  overrideRow.appendChild(override);
  overrideRow.appendChild(Object.assign(document.createElement('span'), { textContent: 'Allow all Adult Moves (house rule)' }));
  els.advancements.appendChild(overrideRow);

  const slots = adultMoveSlots(state);
  if (slots > 0 && !state.houseRulesAdultMoveOverride && gameData?.adult_moves) {
    const picked = Array.isArray(state.unlockedAdultMoves) ? state.unlockedAdultMoves : [];
    els.advancements.appendChild(makeHeader(`Chosen Adult Moves (${picked.length}/${slots})`));
    for (const [moveId, move] of Object.entries(gameData.adult_moves)) {
      const row = document.createElement('label');
      row.className = 'moveCheck';
      const cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.checked = picked.includes(moveId);
      cb.disabled = !cb.checked && picked.length >= slots;
      cb.addEventListener('change', () => {
        const cur = Array.isArray(state.unlockedAdultMoves) ? [...state.unlockedAdultMoves] : [];
        if (cb.checked && !cur.includes(moveId)) {
          if (cur.length >= slots) {
            cb.checked = false;
            showToast(`You have unlocked ${slots} Adult Move${slots === 1 ? '' : 's'}.`);
            return;
          }
          cur.push(moveId);
        } else if (!cb.checked) {
          const idx = cur.indexOf(moveId);
          if (idx >= 0) cur.splice(idx, 1);
        }
        state.unlockedAdultMoves = cur;
        saveStateToStorage();
        renderAdvancements();
        renderActionSelector();
      });
      const block = document.createElement('div');
      block.appendChild(Object.assign(document.createElement('div'), { className: 'name', textContent: move.name }));
      block.appendChild(Object.assign(document.createElement('div'), { className: 'desc', textContent: move.description || '' }));
      row.append(cb, block);
      els.advancements.appendChild(row);
    }
  }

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

  const labelsForCharacter = activeLabelOrder(state);
  const availableToLock = labelsForCharacter.filter((key) => !state.lockedLabels?.includes(key));
  const availableForBonus = labelsForCharacter.filter((key) => !state.lockedLabels?.includes(key) && Number(state.labels[key] || 0) < LABEL_MAX);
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
    for (const key of activeLabelOrder(state).filter((label) => !state.lockedLabels?.includes(label))) {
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
  renderPlayMomentBanner();
}

function renderEndSessionStep() {
  if (!els.endSessionStep) return;
  els.endSessionStep.replaceChildren();

  const intro = document.createElement('p');
  intro.textContent = 'At the end of every session, choose ONE of the three options below:';
  els.endSessionStep.appendChild(intro);

  const selectedChoice = endSessionDraft.choice || 'closer';
  const choices = [
    { key: 'closer', label: END_OF_SESSION_QUESTIONS[0] },
    { key: 'self_image', label: END_OF_SESSION_QUESTIONS[1] },
    { key: 'away', label: END_OF_SESSION_QUESTIONS[2] },
  ];

  const choiceList = document.createElement('div');
  choiceList.className = 'movesChecklist';
  for (const item of choices) {
    const row = document.createElement('label');
    row.className = 'moveCheck';
    const rb = document.createElement('input');
    rb.type = 'radio';
    rb.name = 'endSessionChoice';
    rb.value = item.key;
    rb.checked = selectedChoice === item.key;
    rb.addEventListener('change', () => {
      if (!rb.checked) return;
      captureEndSessionDraft();
      endSessionDraft.choice = item.key;
      renderEndSessionStep();
    });
    const text = document.createElement('span');
    text.className = 'name';
    text.textContent = item.label;
    row.append(rb, text);
    choiceList.appendChild(row);
  }
  els.endSessionStep.appendChild(choiceList);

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
    select.value = options.some(([v]) => v === endSessionDraft[key]) ? endSessionDraft[key] : (options[0]?.[0] || '');
    label.appendChild(caption);
    label.appendChild(select);
    els.endSessionStep.appendChild(label);
    return select;
  };

  if (selectedChoice === 'closer') {
    addInput('closerName', 'Teammate who made you feel welcome (receives Influence over you)');
    addInput('closerExplanation', 'How did they make you feel welcome?', true);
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
  } else if (selectedChoice === 'self_image') {
    addInput('selfImageExplanation', 'How do you see yourself now, and why?', true);
    const unlockedLabels = activeLabelOrder(state).filter((key) => !state.lockedLabels?.includes(key));
    const opts = unlockedLabels.map((key) => [key, LABEL_DISPLAY[key] || key]);
    if (opts.length < 2) {
      els.endSessionStep.appendChild(Object.assign(document.createElement('div'), { className: 'hint', textContent: 'At least two unlocked Labels are required to shift.' }));
    } else {
      if (!endSessionDraft.labelUp) endSessionDraft.labelUp = opts[0][0];
      if (!endSessionDraft.labelDown || endSessionDraft.labelDown === endSessionDraft.labelUp) endSessionDraft.labelDown = opts[1][0];
      addSelect('labelUp', 'Shift up', opts);
      addSelect('labelDown', 'Shift down', opts);
    }
  } else {
    addInput('awayExplanation', 'Why do you feel detached from the team?', true);
    const overMe = Array.isArray(state.influenceOverMe) ? state.influenceOverMe : [];
    if (overMe.length) {
      addSelect('awayTargetId', 'Take Influence over you away from', [
        ...overMe.map((entry) => [entry.id, entry.name || '(unnamed)']),
        ['__custom__', 'Someone else (enter name below)'],
      ]);
    }
    if (!overMe.length || endSessionDraft.awayTargetId === '__custom__') {
      addInput('awayName', 'Character losing Influence over you');
    }
  }

  if (els.endSessionNext) els.endSessionNext.textContent = 'Apply End of Session';
}

function captureEndSessionDraft() {
  for (const field of els.endSessionStep.querySelectorAll('[data-draft-key]')) {
    endSessionDraft[field.dataset.draftKey] = field.value;
  }
}

async function applyEndSessionDraft() {
  const choice = endSessionDraft.choice || 'closer';
  let summary = '';

  if (choice === 'closer') {
    const closerName = (endSessionDraft.closerName || '').trim();
    if (!closerName) {
      showToast('Enter the teammate who made you feel welcome.');
      return false;
    }
    if (endSessionDraft.closerReward === 'clear_condition'
      && (!endSessionDraft.conditionToClear || !state.conditions[endSessionDraft.conditionToClear])) {
      showToast('Choose a marked Condition to clear, or choose Mark Potential.');
      return false;
    }
    const alreadyHas = (state.influenceOverMe || []).some((e) => e.name.toLowerCase() === closerName.toLowerCase());
    if (!alreadyHas) {
      const closerEntry = { id: makeInfluenceId(), name: closerName, notes: endSessionDraft.closerExplanation || '', isAdult: false };
      state.influenceOverMe = [...(state.influenceOverMe || []), closerEntry];
    }
    if (endSessionDraft.closerReward === 'clear_condition' && endSessionDraft.conditionToClear && state.conditions[endSessionDraft.conditionToClear]) {
      state.conditions[endSessionDraft.conditionToClear] = false;
    } else {
      markPotential();
    }
    const reward = endSessionDraft.closerReward === 'clear_condition'
      ? `cleared ${endSessionDraft.conditionToClear}`
      : 'marked Potential';
    summary = `End of Session: grew closer to ${closerName} (gave Influence, ${reward}).`;
  } else if (choice === 'self_image') {
    if (!endSessionDraft.labelUp || !endSessionDraft.labelDown || endSessionDraft.labelUp === endSessionDraft.labelDown) {
      showToast('Choose two different Labels to shift up and down.');
      return false;
    }
    const shifted = await shiftLabel(endSessionDraft.labelUp, endSessionDraft.labelDown);
    if (!shifted) return false;
    summary = `End of Session: grew into own image (shifted ${endSessionDraft.labelUp} up, ${endSessionDraft.labelDown} down).`;
  } else {
    const overMe = Array.isArray(state.influenceOverMe) ? state.influenceOverMe : [];
    let removedName = (endSessionDraft.awayName || '').trim();
    if (endSessionDraft.awayTargetId && endSessionDraft.awayTargetId !== '__custom__') {
      const found = overMe.find((entry) => entry.id === endSessionDraft.awayTargetId);
      if (found) {
        removedName = found.name || removedName;
        state.influenceOverMe = overMe.filter((entry) => entry.id !== found.id);
      }
    } else if (removedName) {
      state.influenceOverMe = overMe.filter((entry) => entry.name.toLowerCase() !== removedName.toLowerCase());
    }
    if (!removedName) {
      showToast('Choose or enter the character losing Influence over you.');
      return false;
    }
    summary = `End of Session: grew away from the team (removed ${removedName}'s Influence over you).`;
  }

  state.endOfSession = {
    completedAt: new Date().toISOString(),
    closerExplanation: choice === 'closer' ? (endSessionDraft.closerExplanation || '') : (state.endOfSession?.closerExplanation || ''),
    selfImageExplanation: choice === 'self_image' ? (endSessionDraft.selfImageExplanation || '') : (state.endOfSession?.selfImageExplanation || ''),
    awayExplanation: choice === 'away' ? (endSessionDraft.awayExplanation || '') : (state.endOfSession?.awayExplanation || ''),
  };
  saveStateToStorage();
  renderInfluenceLists();
  renderConditions();
  renderPotentialTrack();
  renderPlayTeamMoves();
  renderPlayMomentBanner();
  renderAdvancements();
  renderPreRoll();
  els.endSessionDialog?.close();
  showToast('End of Session applied.');
  return true;
}

function openEndSessionWizard() {
  endSessionStep = 0;
  endSessionDraft = { choice: 'closer', closerReward: 'potential' };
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
  const sheet = PLAYBOOK_SHEETS[state.playbook];
  if (sheet) {
    const header = document.createElement('div');
    header.className = 'playbookSheetHeader';
    const title = document.createElement('h3');
    title.textContent = sheet.title;
    const hint = document.createElement('p');
    hint.className = 'muted';
    hint.textContent = sheet.focus;
    header.append(title, hint);
    wrap.appendChild(header);
    const custom = document.createElement('div');
    custom.className = 'playbookSheetFields';
    for (const [key, label, fieldType] of sheet.fields) {
      const row = document.createElement('label');
      row.className = 'field';
      const caption = document.createElement('span');
      caption.textContent = label;
      let input;
      if (fieldType === 'label') {
        input = document.createElement('select');
        const emptyOpt = document.createElement('option');
        emptyOpt.value = '';
        emptyOpt.textContent = '(choose a Label)';
        input.appendChild(emptyOpt);
        for (const labelKey of ['danger', 'freak', 'savior', 'superior', 'mundane']) {
          const opt = document.createElement('option');
          opt.value = labelKey;
          opt.textContent = LABEL_DISPLAY[labelKey] || labelKey;
          input.appendChild(opt);
        }
        const rawVal = String(state.playbookFields?.[state.playbook]?.[key] || '').trim().toLowerCase();
        input.value = ['danger', 'freak', 'savior', 'superior', 'mundane'].includes(rawVal) ? rawVal : '';
        input.addEventListener('change', () => {
          if (!state.playbookFields) state.playbookFields = {};
          if (!state.playbookFields[state.playbook]) state.playbookFields[state.playbook] = {};
          state.playbookFields[state.playbook][key] = input.value;
          saveStateToStorage();
          renderPreRoll();
        });
      } else {
        input = document.createElement('textarea');
        input.rows = 2;
        input.value = state.playbookFields?.[state.playbook]?.[key] || '';
        const updateField = (immediate) => {
          if (!state.playbookFields) state.playbookFields = {};
          if (!state.playbookFields[state.playbook]) state.playbookFields[state.playbook] = {};
          state.playbookFields[state.playbook][key] = input.value;
          if (immediate) saveStateToStorage();
          else scheduleAutosave();
        };
        input.addEventListener('input', () => updateField(false));
        input.addEventListener('change', () => updateField(true));
      }
      row.append(caption, input);
      custom.appendChild(row);
    }
    wrap.appendChild(custom);
  }

  const addHeading = (text) => {
    const h = document.createElement('div');
    h.className = 'playbookTrackerHeading';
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
    input.addEventListener('input', () => {
      onChange(input.value);
    });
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
      nameInput.addEventListener('input', () => {
        const next = [...arr];
        next[i] = { ...next[i], villain: nameInput.value };
        arr[i] = next[i];
        scheduleAutosave();
      });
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

    addSelect('Other half’s playbook', [
      { value: '', label: 'Choose a playbook' },
      ...JOINED_PARTNER_PLAYBOOKS.map((id) => ({ value: id, label: gameData.playbooks[id]?.name || id })),
    ], state.joined.partnerPlaybook, (value) => {
      if (state.joined.partnerPlaybook !== value) {
        state.joined.partnerPlaybook = value;
        state.joined.partnerMoves = [];
        saveStateToStorage();
        renderPlaybookEdgeArea();
        renderActionSelector();
      }
    });
    if (JOINED_PARTNER_PLAYBOOKS.includes(state.joined.partnerPlaybook)) {
      addHint('Choose two moves: one your other half has and one they do not. The table confirms which is shared.');
      const choices = state.joined.partnerMoves;
      for (const move of gameData.playbooks[state.joined.partnerPlaybook]?.playbook_moves || []) {
        const row = document.createElement('label');
        row.className = 'moveCheck';
        const input = document.createElement('input');
        input.type = 'checkbox';
        input.checked = choices.includes(move.id);
        input.disabled = !input.checked && choices.length >= 2;
        input.addEventListener('change', () => {
          const next = state.joined.partnerMoves || [];
          if (input.checked && next.length >= 2) { input.checked = false; return; }
          state.joined.partnerMoves = input.checked ? [...next, move.id] : next.filter((id) => id !== move.id);
          saveStateToStorage();
          renderPlaybookEdgeArea();
          renderActionSelector();
        });
        const name = document.createElement('span');
        name.textContent = move.name;
        row.append(input, name);
        wrap.appendChild(row);
      }
    }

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

    const manualCopyBtn = document.createElement('button');
    manualCopyBtn.className = 'btn secondary';
    manualCopyBtn.type = 'button';
    manualCopyBtn.textContent = 'Confirm Manual Partner Labels';
    manualCopyBtn.addEventListener('click', () => {
      state.joined.copiedPartner = true;
      state.joined.shifted = false;
      saveStateToStorage();
      renderPlaybookEdgeArea();
      showToast('Partner Labels confirmed. Now shift one Label up and one down.');
    });

    importRow.appendChild(btn);
    importRow.appendChild(manualCopyBtn);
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
      if (!els.conditionMarkDialog || !els.conditionMarkOptions) return;
      els.conditionMarkMessage.textContent = 'Drive fulfilled — choose a marked Condition to clear:';
      els.conditionMarkOptions.replaceChildren();
      for (const [key] of marked) {
        const button = document.createElement('button');
        button.className = 'btn primary';
        button.type = 'button';
        button.textContent = gameData?.system?.conditions?.[key]?.name || key;
        button.addEventListener('click', () => {
          state.conditions[key] = false;
          saveStateToStorage();
          renderConditions();
          renderPreRoll();
          showToast(`Cleared ${gameData?.system?.conditions?.[key]?.name || key}.`);
          finishConditionMark(true);
        });
        els.conditionMarkOptions.appendChild(button);
      }
      els.conditionMarkDialog.showModal();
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
        const res = markPotential();
        showToast(res.didMark ? 'Drive struck out — marked Potential!' : 'Drive struck out — Potential track is already full.');
      } else {
        showToast('Drive struck out. Add Influence over someone involved in Story & Influence.');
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
        btn.addEventListener('click', () => strikeBeaconDriveById(id));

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
        if (state.doomed.doomTrack.every(Boolean)) {
          showToast('Doom Track is full! Clear the track and unlock a new Doomsign.');
        }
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
    const isCreating = document.body.dataset.view === 'create';

    const doomsignsList = document.createElement('div');
    doomsignsList.className = 'movesChecklist';
    doomsignsList.style.marginTop = '8px';

    for (const sign of DOOMED_DOOMSIGNS) {
      const row = document.createElement('label');
      row.className = 'moveCheck';

      const cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.checked = Boolean(state.doomed.doomsigns?.[sign.key]);
      cb.disabled = isCreating && !cb.checked && selectedDoomsigns >= 1;
      cb.addEventListener('change', () => {
        if (isCreating && cb.checked && getSelectedDoomsignCount() >= 1) {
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
    doomsignStatus.textContent = isCreating
      ? `${selectedDoomsigns}/1 starting Doomsign selected.`
      : `${selectedDoomsigns}/${DOOMED_DOOMSIGNS.length} Doomsigns unlocked.`;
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
        renderActionSelector();
        renderPreRoll();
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

    const endSceneBtn = document.createElement('button');
    endSceneBtn.className = 'btn secondary';
    endSceneBtn.type = 'button';
    endSceneBtn.textContent = 'End Scene (Clear Burn)';
    endSceneBtn.addEventListener('click', () => {
      syncBurn(0);
      showToast('End of scene — Burn cleared.');
    });
    burnRow.appendChild(endSceneBtn);

    const chargePill = document.createElement('span');
    const condCount = getMarkedConditionCount(state.conditions);
    chargePill.className = 'spotlightPill warn';
    chargePill.textContent = `Charge Up: 2d6 +${condCount}`;
    chargePill.title = 'Roll 2d6 + marked Conditions to charge your Burn (10+: hold 3; 7–9: hold 3 & mark a Condition; 6-: hold 2 & GM marks a Condition)';
    burnRow.appendChild(chargePill);
    wrap.appendChild(burnRow);

    // Fixed flares list (choose 4 at creation; unlock more during play via advancement)
    addHeading('Flares');
    const isCreatingNova = document.body.dataset.view === 'create';
    addHint(isCreatingNova ? 'Choose four flares at character creation.' : 'Manage your selected flares (you start with 4 and can unlock more via advancement).');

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
      cb.disabled = isCreatingNova && !cb.checked && selectedCount >= 4;

      cb.addEventListener('change', () => {
        const next = [...state.nova.flares];
        const nowSelected = next.filter((x) => Boolean(x?.checked)).length;
        if (isCreatingNova && cb.checked && nowSelected >= 4) {
          cb.checked = false;
          showToast('Choose four flares at character creation.');
          return;
        }

        const targetIdx = byId.get(flare.id);
        if (targetIdx == null) return;

        next[targetIdx] = { ...next[targetIdx], checked: cb.checked };
        state.nova.flares = next;
        saveStateToStorage();
        renderPlaybookEdgeArea();
        renderPreRoll();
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
      npc.addEventListener('input', () => {
        const next = [...state.scion.respectTracks];
        next[i] = { ...next[i], npcName: npc.value };
        state.scion.respectTracks = next;
        scheduleAutosave();
      });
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
  renderPlaybookSheetMoves();
  doRenderPlaybookSpotlight();
  if (document.body.dataset.view === 'create') {
    renderCreationChecklist({
      container: els.creationChecklist,
      items: getCreationChecklistItems(),
      onJumpStep: (step) => setCreateStep(step),
    });
  }
}

function strikeBeaconDriveById(id) {
  const active = Array.isArray(state.beacon?.activeDriveIds) ? state.beacon.activeDriveIds : [];
  if (!active.includes(id)) return;
  const struck = new Set(Array.isArray(state.beacon?.struckDriveIds) ? state.beacon.struckDriveIds : []);
  state.beacon.activeDriveIds = active.filter((x) => x !== id);
  if (!struck.has(id)) state.beacon.struckDriveIds = [...(state.beacon.struckDriveIds || []), id];
  saveStateToStorage();
  renderPlaybookEdgeArea();

  if (state.beacon.strikeReward === 'clear_condition') {
    const marked = Object.entries(state.conditions || {}).filter(([, v]) => Boolean(v));
    if (marked.length === 0) {
      showToast('Drive struck out — no Conditions are currently marked.');
    } else if (els.conditionMarkDialog && els.conditionMarkOptions) {
      els.conditionMarkMessage.textContent = 'Drive fulfilled — choose a marked Condition to clear:';
      els.conditionMarkOptions.replaceChildren();
      for (const [key] of marked) {
        const button = document.createElement('button');
        button.className = 'btn primary';
        button.type = 'button';
        button.textContent = gameData?.system?.conditions?.[key]?.name || key;
        button.addEventListener('click', () => {
          state.conditions[key] = false;
          saveStateToStorage();
          renderConditions();
          renderPreRoll();
          showToast(`Cleared ${gameData?.system?.conditions?.[key]?.name || key}.`);
          finishConditionMark(true);
        });
        els.conditionMarkOptions.appendChild(button);
      }
      els.conditionMarkDialog.showModal();
    }
  } else if (state.beacon.strikeReward === 'potential') {
    const res = markPotential();
    showToast(res.didMark ? 'Drive struck out — marked Potential!' : 'Drive struck out — Potential track is already full.');
  } else {
    showToast('Drive struck out. Add Influence over someone involved in Story & Influence.');
  }

  if ((state.beacon.struckDriveIds || []).length >= BEACON_DRIVES.length) {
    showToast('All Beacon drives are struck out. Change playbooks, retire from the life, or become a paragon of the city.');
  }
}

function doRenderPlaybookSpotlight() {
  if (!els.playbookSpotlight || !gameData) return;
  renderPlaybookSpotlight({
    container: els.playbookSpotlight,
    state,
    gameData,
    onSave: saveStateToStorage,
    onRefresh: () => {
      renderPlaybookEdgeArea();
      renderConditions();
      renderLabels();
      renderPreRoll();
    },
    onOpenPlaybookTab: () => {
      const btn = document.querySelector('button[data-sheet-tab="playbook"]');
      btn?.click();
    },
    onMarkPotential: markPotential,
    onStrikeBeaconDrive: strikeBeaconDriveById,
    onToast: showToast,
  });
}

function renderPlaybookSheetMoves() {
  const container = document.getElementById('playbookSheetMoves');
  if (!container) return;
  container.replaceChildren();
  const moves = [...(gameData?.playbooks?.[state.playbook]?.playbook_moves || []), ...joinedPartnerMoves(state, gameData)];
  if (!moves.length) {
    const empty = document.createElement('p');
    empty.className = 'muted';
    empty.textContent = 'This playbook uses its tracker rather than a standard move list.';
    container.appendChild(empty);
    return;
  }
  const signed = (n) => `${n >= 0 ? '+' : ''}${n}`;
  const selected = new Set([...(state.selectedMoves || []), ...joinedPartnerMoves(state, gameData).map((move) => move.id)]);
  for (const move of moves) {
    const row = document.createElement('div');
    row.className = 'sheetMoveRow';
    const name = document.createElement('strong');
    name.textContent = move.name;
    const status = document.createElement('span');
    status.className = 'muted';
    const roll = move.type === 'roll';
    status.textContent = `${selected.has(move.id) ? 'Selected' : 'Not selected'} · ${roll ? `2d6 + ${LABEL_DISPLAY[move.label] || move.label || 'no Label'}` : 'Passive / Manual'}`;
    row.append(name, status);
    if (move.description) {
      const desc = document.createElement('div');
      desc.className = 'desc sheetMoveDesc';
      desc.textContent = move.description;
      row.appendChild(desc);
    }
    if (roll && selected.has(move.id)) {
      const rollCtx = getRollContext(move.id);
      if (rollCtx) {
        const box = document.createElement('div');
        const hasPenalty = rollCtx.penaltyInfo.total < 0;
        const tone = hasPenalty ? 'penalized' : (rollCtx.totalModifier > 0 ? 'pos' : (rollCtx.totalModifier < 0 ? 'neg' : 'zero'));
        box.className = `moveModifierBox compact ${tone}`;
        const die = document.createElement('span');
        die.className = 'moveModDie';
        die.textContent = '2d6';
        const val = document.createElement('strong');
        val.className = 'moveModValue';
        val.textContent = signed(rollCtx.totalModifier);
        box.append(die, val);
        row.appendChild(box);
      }
    }
    container.appendChild(row);
  }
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
      renderPlaybookEdgeArea();
      renderPlaybookMovesChecklist();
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

function renderOverrideAreaForCurrentAction() {
  renderPreRoll();
}

function getUnlockedAdultMoveEntries() {
  if (!gameData?.adult_moves || !hasAdultMoveAccess(state)) return [];
  const all = Object.entries(gameData.adult_moves);
  if (state.houseRulesAdultMoveOverride) return all;
  const slots = adultMoveSlots(state);
  const picked = Array.isArray(state.unlockedAdultMoves) ? state.unlockedAdultMoves.slice(0, slots) : [];
  if (!picked.length) return all;
  return all.filter(([id]) => picked.includes(id));
}

function renderActionSelector() {
  renderPlaybookQuickActions();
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
    hasInfluenceOverTarget: Boolean(els.hasInfluenceOverTarget?.checked),
    teamPool: els.teamPool?.value,
  });
}

function buildModifierBreakdownText(move, ctx) {
  const signed = (v) => `${v >= 0 ? '+' : ''}${v}`;
  const parts = [];

  if (ctx.labelKey === 'conditions_count') {
    parts.push(`Marked Conditions ${signed(ctx.labelMod)}`);
  } else if (ctx.labelKey === 'none') {
    parts.push('No Label (+0)');
  } else {
    parts.push(`${LABEL_DISPLAY[ctx.labelKey] ?? ctx.labelKey} ${signed(ctx.labelMod)}`);
  }

  for (const item of ctx.penaltyInfo.breakdown) {
    const condName = item.condition.charAt(0).toUpperCase() + item.condition.slice(1);
    parts.push(`${condName} ${signed(item.value)}`);
  }
  for (const item of ctx.bonusInfo.breakdown) {
    if (item.value) parts.push(`${item.source} ${signed(item.value)}`);
  }
  if (ctx.influenceBonus) parts.push(`Influence ${signed(ctx.influenceBonus)}`);
  if (ctx.manualOngoing) parts.push(`Ongoing ${signed(ctx.manualOngoing)}`);
  for (const item of ctx.ongoingInfo.breakdown) {
    if (item.value) parts.push(`${item.source} ${signed(item.value)}`);
  }
  if (ctx.forward) parts.push(`Forward ${signed(ctx.forward)}`);
  if (ctx.bullHeartBonus) parts.push(`Bull’s Heart ${signed(ctx.bullHeartBonus)}`);
  if (ctx.otherMod) parts.push(`Other ${signed(ctx.otherMod)}`);

  if (move.invertedTiers) {
    parts.push('higher is worse · 6- stands strong');
  }
  return parts.join(' · ');
}

function renderPlaybookQuickActions() {
  const container = document.getElementById('playbookQuickActions');
  if (!container || !gameData) return;
  container.replaceChildren();

  const adultAccess = hasAdultMoveAccess(state);
  if (els.moveCatAdultBtn) els.moveCatAdultBtn.hidden = !adultAccess;
  if (!adultAccess && activeMoveCategory === 'adult') activeMoveCategory = 'all';

  const query = (document.getElementById('playbookMoveFilter')?.value || '').trim().toLowerCase();
  const signed = (n) => `${n >= 0 ? '+' : ''}${n}`;

  const replacedMoveIds = new Set();
  if (state.playbook === 'the_innocent') {
    const replacementMap = {
      replace_comfort_or_support: 'comfort_or_support',
      replace_defend_someone: 'defend_someone',
      replace_provoke_someone: 'provoke_someone',
      replace_reject_influence: 'reject_influence',
    };
    for (const key of (state.innocent?.pathReplacements || [])) {
      if (replacementMap[key]) replacedMoveIds.add(replacementMap[key]);
    }
  }

  const allItems = [];
  for (const [id, m] of Object.entries(gameData.basic_moves || {})) {
    if (replacedMoveIds.has(id)) continue;
    allItems.push({ ...m, id, type: 'roll', cat: 'basic', catLabel: 'Basic' });
  }
  const pbMoves = getSheetMoves(state, gameData, extraOtherPlaybookMoveSlots(state), '');
  for (const m of pbMoves) {
    allItems.push({ ...m, cat: 'playbook', catLabel: 'Playbook' });
  }
  if (state.playbook === 'the_nova') {
    allItems.push({ ...NOVA_BURN_MOVE, cat: 'playbook', catLabel: 'Playbook' });
  }
  if (state.playbook === 'the_innocent') {
    for (const key of (state.innocent?.pathReplacements || [])) {
      if (INNOCENT_PATH_MOVES[key]) {
        allItems.push({ ...INNOCENT_PATH_MOVES[key], cat: 'playbook', catLabel: 'Playbook' });
      }
    }
  }
  for (const m of Object.values(SPECIAL_MOVES)) {
    if (replacedMoveIds.has(m.id)) continue;
    allItems.push({ ...m, type: 'roll', cat: 'special', catLabel: 'Special' });
  }
  if (adultAccess) {
    for (const [id, m] of getUnlockedAdultMoveEntries()) {
      allItems.push({ ...m, id, type: 'roll', cat: 'adult', catLabel: 'Adult' });
    }
  }

  const filtered = allItems.filter((move) => {
    if (activeMoveCategory !== 'all' && move.cat !== activeMoveCategory) return false;
    if (!query) return true;
    const hay = `${move.name || ''} ${move.description || ''} ${move.catLabel || ''}`.toLowerCase();
    return hay.includes(query);
  });

  if (!filtered.length) {
    const message = document.createElement('span');
    message.className = 'muted';
    message.textContent = query ? 'No moves match that search.' : 'No moves in this category yet.';
    container.appendChild(message);
    return;
  }

  const groupTitles = {
    basic: 'Basic Moves',
    playbook: 'Playbook Moves',
    special: 'Special Moves',
    adult: 'Adult Moves',
  };
  let lastCat = null;

  for (const move of filtered) {
    if (activeMoveCategory === 'all' && move.cat !== lastCat) {
      lastCat = move.cat;
      const groupHead = document.createElement('div');
      groupHead.className = 'moveGroupDivider';
      groupHead.textContent = groupTitles[move.cat] || move.catLabel;
      container.appendChild(groupHead);
    }

    const isRoll = move.type === 'roll';
    const rollCtx = isRoll ? getRollContext(move.id) : null;

    const card = document.createElement('div');
    card.className = `moveCard${isRoll ? '' : ' passive'}`;

    const layoutRow = document.createElement('div');
    layoutRow.className = 'moveCardGrid';

    const body = document.createElement('div');
    body.className = 'moveCardBody';

    const header = document.createElement('div');
    header.className = 'moveCardHeader';

    const nameEl = document.createElement('strong');
    nameEl.className = 'moveCardName';
    nameEl.textContent = move.name;

    const catBadge = document.createElement('span');
    catBadge.className = `moveCatBadge ${move.cat}`;
    catBadge.textContent = move.catLabel;

    header.append(nameEl, catBadge);
    body.appendChild(header);

    if (isRoll && rollCtx) {
      const breakdown = document.createElement('div');
      breakdown.className = 'moveBreakdownLine';
      breakdown.textContent = buildModifierBreakdownText(move, rollCtx);
      body.appendChild(breakdown);

      // Inline Label override selector & Bull's Heart target toggle right on the move card
      const { choices, sources } = getLabelOverrideInfo(move);
      const validChoices = move.id === 'reject_influence'
        ? Array.from(new Set(choices)).filter(Boolean)
        : Array.from(new Set(choices)).filter((k) => k && k !== 'none');
      const showLabelOverride = move.id !== 'take_a_powerful_blow'
        && move.id !== NOVA_BURN_MOVE.id
        && validChoices.length > 1;
      const showBullHeart = state.playbook === 'the_bull'
        && ['defend_someone', 'comfort_or_support', 'pierce_the_mask', 'provoke_someone'].includes(move.id);

      if (showLabelOverride || showBullHeart) {
        const inlineControls = document.createElement('div');
        inlineControls.className = 'moveInlineControls';

        if (showLabelOverride) {
          const selWrap = document.createElement('label');
          selWrap.className = 'moveInlineSelect';
          const sourceNames = sources.map((src) => {
            if (src === 'soldier_override') return 'Soldier (on orders)';
            if (src.startsWith('flare:')) return src.slice(6);
            return findPlaybookMoveName(src) || src;
          });
          if (sourceNames.length) selWrap.title = `Override from: ${sourceNames.join(', ')}`;

          const lbl = document.createElement('span');
          lbl.textContent = 'Label:';
          const sel = document.createElement('select');
          sel.setAttribute('aria-label', `Choose Label for ${move.name}`);
          for (const k of validChoices) {
            const o = document.createElement('option');
            o.value = k;
            o.textContent = k === 'none' ? 'No Label (+0)' : (LABEL_DISPLAY[k] ?? k);
            sel.appendChild(o);
          }
          const current = state.labelChoiceByBasicMove?.[move.id];
          sel.value = validChoices.includes(current) ? current : validChoices[0];
          sel.addEventListener('change', () => {
            state.labelChoiceByBasicMove = { ...(state.labelChoiceByBasicMove || {}), [move.id]: sel.value };
            saveStateToStorage();
            renderPreRoll();
          });
          selWrap.append(lbl, sel);
          inlineControls.appendChild(selWrap);
        }

        if (showBullHeart) {
          const toggle = document.createElement('label');
          toggle.className = 'moveInlineToggle';
          const love = (state.bull?.love ?? '').toString().trim();
          const rival = (state.bull?.rival ?? '').toString().trim();
          toggle.title = love || rival
            ? `Love: ${love || '(blank)'} · Rival: ${rival || '(blank)'}`
            : "Applies Bull's Heart role effects for your Love/Rival.";
          const cb = document.createElement('input');
          cb.type = 'checkbox';
          cb.checked = Boolean(state.bull?.heartTarget);
          cb.addEventListener('change', () => {
            state.bull.heartTarget = cb.checked;
            saveStateToStorage();
            renderPreRoll();
          });
          const text = document.createElement('span');
          text.textContent = 'Love/Rival target';
          toggle.append(cb, text);
          inlineControls.appendChild(toggle);
        }

        body.appendChild(inlineControls);
      }
    }

    if (move.description || move.results) {
      if (!isRoll) {
        const desc = document.createElement('div');
        desc.className = 'moveCardDesc';
        desc.textContent = move.description || '';
        body.appendChild(desc);
      } else {
        const details = document.createElement('details');
        details.className = 'moveCardDetails';
        const sum = document.createElement('summary');
        sum.textContent = move.description || 'View 10+ / 7–9 / 6- outcomes';
        details.appendChild(sum);
        if (move.results) {
          const resList = document.createElement('div');
          resList.className = 'moveCardOutcomes';
          for (const tierKey of ['10+', '7-9', '6-']) {
            if (!move.results[tierKey]) continue;
            const p = document.createElement('div');
            p.className = 'moveCardOutcomeRow';
            const tag = document.createElement('strong');
            tag.textContent = `${tierKey}: `;
            p.append(tag, document.createTextNode(move.results[tierKey]));
            resList.appendChild(p);
          }
          details.appendChild(resList);
        }
        body.appendChild(details);
      }
    }

    layoutRow.appendChild(body);

    // Big character-sheet modifier box out to the right
    if (isRoll && rollCtx) {
      const box = document.createElement('div');
      const hasPenalty = rollCtx.penaltyInfo.total < 0;
      const tone = move.invertedTiers
        ? (rollCtx.totalModifier >= 3 ? 'penalized' : 'inverted')
        : (hasPenalty ? 'penalized' : (rollCtx.totalModifier > 0 ? 'pos' : (rollCtx.totalModifier < 0 ? 'neg' : 'zero')));
      box.className = `moveModifierBox ${tone}`;
      box.setAttribute('aria-label', `${move.name}: roll 2d6 ${signed(rollCtx.totalModifier)}`);
      if (hasPenalty) {
        box.title = `Penalized by ${rollCtx.penaltyInfo.breakdown.map((b) => `${b.value} ${b.condition}`).join(', ')}`;
      } else if (move.invertedTiers) {
        box.title = 'Higher roll is worse: 10+ severe blow, 7–9 glancing blow, 6- stand strong';
      }

      const die = document.createElement('span');
      die.className = 'moveModDie';
      die.textContent = move.invertedTiers ? '2d6 ↑' : '2d6';

      const val = document.createElement('strong');
      val.className = 'moveModValue';
      val.textContent = signed(rollCtx.totalModifier);

      const sub = document.createElement('span');
      sub.className = 'moveModLabel';
      sub.textContent = move.invertedTiers
        ? 'Cond (worse)'
        : (rollCtx.labelKey === 'conditions_count'
          ? 'Cond'
          : (rollCtx.labelKey === 'none' ? 'Flat' : (LABEL_DISPLAY[rollCtx.labelKey] || rollCtx.labelKey)));

      box.append(die, val, sub);
      layoutRow.appendChild(box);
    } else {
      const passiveTag = document.createElement('div');
      passiveTag.className = 'movePassiveTag';
      passiveTag.textContent = 'Passive';
      layoutRow.appendChild(passiveTag);
    }

    card.appendChild(layoutRow);
    container.appendChild(card);
  }
}

function renderPreRoll() {
  if (!gameData) return;
  if (els.clearForwardBtn) {
    const fwd = Number(els.forward?.value ?? state.forwardMod ?? 0) || 0;
    els.clearForwardBtn.hidden = fwd === 0;
  }
  renderInfluencePeekStrip();
  renderPlaybookQuickActions();
  renderPlaybookSheetMoves();
  doRenderPlaybookSpotlight();
}

function markPotential() {
  const result = markPotentialTrack(state.potentialTrack);
  if (!result.didMark) return { didMark: false, full: result.full };

  state.potentialTrack = result.track;
  saveStateToStorage();

  renderPotentialTrack();
  renderPlayTeamMoves();
  renderPlayMomentBanner();
  renderAdvancements();
  renderMomentOfTruthPanel();

  return { didMark: true, full: false };
}

function renderAll() {
  ensurePlaybookDataDefaults(state);
  renderCharacterLibrary();
  document.getElementById('sheetHeroName').textContent = state.heroName || state.characterName || 'Unnamed Hero';
  const realNameEl = document.getElementById('sheetRealName');
  if (realNameEl) realNameEl.textContent = state.realName?.trim() || '—';
  document.getElementById('sheetPlaybookName').textContent = (gameData?.playbooks?.[state.playbook]?.name || state.playbook || 'PLAYBOOK').toUpperCase();
  document.getElementById('playbookTrackerTitle').textContent = `${gameData?.playbooks?.[state.playbook]?.name || 'Playbook'} Tracker`;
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

  if (els.bullHeartOngoingRow) {
    const isBull = state.playbook === 'the_bull' || (state.selectedMoves || []).includes('bulls_heart') || (state.otherPlaybookMoves || []).some((move) => move.moveId === 'bulls_heart');
    els.bullHeartOngoingRow.hidden = !isBull;
    if (!isBull && els.bullHeartOngoing) els.bullHeartOngoing.checked = false;
  }
  renderLabels();
  renderShiftSelectors();
  renderConditions();
  renderPotentialTrack();
  renderPlayTeamMoves();
  renderMomentOfTruthPanel();
  renderAdvancements();
  renderPlaybookEdgeArea();
  renderPlaybookMovesChecklist();
  doRenderBuilderUi();

  if (els.homeContinue && gameData) {
    const heroLabel = (state.heroName || state.characterName || '').trim();
    const pbLabel = gameData?.playbooks?.[state.playbook]?.name || '';
    const incomplete = Boolean(validateCreation());
    if (incomplete) {
      els.homeContinue.textContent = heroLabel
        ? `Finish Setup — ${heroLabel}`
        : (pbLabel ? `Finish Setup (${pbLabel})` : 'Continue Setup');
    } else {
      els.homeContinue.textContent = heroLabel
        ? `Continue as ${heroLabel}${pbLabel ? ` (${pbLabel})` : ''}`
        : (pbLabel ? `Continue (${pbLabel})` : 'Continue');
    }
  }
  renderRulesReferencePanel({ gameData, rulesReference: els.rulesReference, query: els.rulesSearch?.value || '' });
  renderGmReferencePanel({
    gameData,
    gmReference: els.gmReference,
    gmCoreSections: GM_SHEET_CORE_SECTIONS,
    gmHardMoveExamples: GM_HARD_MOVE_EXAMPLES,
  });
  renderGmTools();
  renderPreRoll();
  renderReferencePdfLinks();
}

function wireEvents() {
  document.getElementById('playbookMoveFilter').addEventListener('input', renderPlaybookQuickActions);
  if (els.moveCategoryBar) {
    const catButtons = Array.from(els.moveCategoryBar.querySelectorAll('button[data-move-cat]'));
    for (const btn of catButtons) {
      btn.addEventListener('click', () => {
        activeMoveCategory = btn.dataset.moveCat || 'all';
        for (const other of catButtons) other.setAttribute('aria-selected', String(other === btn));
        renderPlaybookQuickActions();
      });
    }
  }
  if (els.markPotentialMissBtn) {
    els.markPotentialMissBtn.addEventListener('click', () => {
      const res = markPotential();
      showToast(res.didMark
        ? 'Marked Potential (6- miss).'
        : 'Potential track is full — time to take an Advancement!');
    });
  }
  if (els.forwardPlusOneBtn) {
    els.forwardPlusOneBtn.addEventListener('click', () => {
      const next = (Number(els.forward?.value ?? state.forwardMod ?? 0) || 0) + 1;
      state.forwardMod = next;
      if (els.forward) els.forward.value = String(next);
      saveStateToStorage();
      renderPreRoll();
    });
  }
  if (els.clearForwardBtn) {
    els.clearForwardBtn.addEventListener('click', () => {
      state.forwardMod = 0;
      if (els.forward) els.forward.value = '0';
      saveStateToStorage();
      renderPreRoll();
      showToast('Forward modifier cleared.');
    });
  }
  if (els.teamPoolDec) {
    els.teamPoolDec.addEventListener('click', () => {
      state.teamPool = Math.max(0, (Number(state.teamPool || 0) || 0) - 1);
      if (els.teamPool) els.teamPool.value = String(state.teamPool);
      saveStateToStorage();
      renderPreRoll();
    });
  }
  if (els.teamPoolInc) {
    els.teamPoolInc.addEventListener('click', () => {
      state.teamPool = Math.max(0, (Number(state.teamPool || 0) || 0) + 1);
      if (els.teamPool) els.teamPool.value = String(state.teamPool);
      saveStateToStorage();
      renderPreRoll();
    });
  }
  if (els.rulesSearch) {
    els.rulesSearch.addEventListener('input', () => {
      renderRulesReferencePanel({ gameData, rulesReference: els.rulesReference, query: els.rulesSearch.value });
    });
  }
  const localPdfInput = document.getElementById('localPlaybookPdf');
  const localPdfLink = document.getElementById('openLocalPlaybookPdf');
  const localPdfStatus = document.getElementById('localPlaybookPdfStatus');
  localPdfInput.addEventListener('change', async () => {
    const file = localPdfInput.files?.[0];
    localPdfInput.value = '';
    if (!file) return;
    const selection = ++localPlaybookPdfSelection;
    try {
      await validateLocalPdf(file);
      if (selection !== localPlaybookPdfSelection) return;
      const url = URL.createObjectURL(file);
      if (localPlaybookPdfUrl) URL.revokeObjectURL(localPlaybookPdfUrl);
      localPlaybookPdfUrl = url;
      localPdfLink.href = url;
      localPdfLink.hidden = false;
      localPdfStatus.textContent = `Selected: ${file.name}. If it is damaged or password-protected, your PDF viewer may not open it.`;
    } catch (error) {
      if (selection !== localPlaybookPdfSelection) return;
      const message = error instanceof Error ? error.message : 'Could not read the selected file.';
      localPdfStatus.textContent = message;
      showToast(message);
    }
  });
  document.body.dataset.sheetTab = 'play';
  const sheetTabs = Array.from(document.querySelectorAll('button[data-sheet-tab]'));
  const selectSheetTab = (button, focus = false) => {
    document.body.dataset.sheetTab = button.dataset.sheetTab;
    for (const tab of sheetTabs) {
      tab.setAttribute('aria-selected', String(tab === button));
      tab.tabIndex = tab === button ? 0 : -1;
    }
    if (focus) button.focus();
  };
  for (const button of sheetTabs) {
    button.addEventListener('click', () => selectSheetTab(button));
    button.addEventListener('keydown', (event) => {
      const index = sheetTabs.indexOf(button);
      let next;
      if (event.key === 'ArrowRight') next = (index + 1) % sheetTabs.length;
      else if (event.key === 'ArrowLeft') next = (index + sheetTabs.length - 1) % sheetTabs.length;
      else if (event.key === 'Home') next = 0;
      else if (event.key === 'End') next = sheetTabs.length - 1;
      else return;
      event.preventDefault();
      selectSheetTab(sheetTabs[next], true);
    });
  }
  selectSheetTab(sheetTabs[0]);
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
      await applyEndSessionDraft();
    });
  }
  if (els.enterBattleDialog) {
    els.enterBattleDialog.addEventListener('cancel', (event) => {
      event.preventDefault();
      els.enterBattleDialog.close();
    });
  }

  if (els.enterBattleOpen) els.enterBattleOpen.addEventListener('click', openEnterBattleDialog);
  if (els.enterBattleCancel) els.enterBattleCancel.addEventListener('click', () => els.enterBattleDialog?.close());
  if (els.enterBattleConfirm) {
    els.enterBattleConfirm.addEventListener('click', async (event) => {
      event.preventDefault();
      const negativeCount = (els.battleMistrustLeader?.checked ? 1 : 0) + (els.battleIllPrepared?.checked ? 1 : 0);
      const leaderAvoidsRemoval = Boolean(els.battleLeaderMarksCondition?.checked) && negativeCount > 0;
      const delta = Math.max(0, 2
        + (els.battleLeaderInfluence?.checked ? 1 : 0)
        + (els.battleSamePurpose?.checked ? 1 : 0)
        - negativeCount
        + (leaderAvoidsRemoval ? 1 : 0));

      state.teamPool = Math.max(0, Number(state.teamPool || 0) || 0) + delta;
      if (els.teamPool) els.teamPool.value = String(state.teamPool);
      saveStateToStorage();
      renderPreRoll();
      els.enterBattleDialog?.close();
      showToast(`Entered battle: +${delta} Team (pool is now ${state.teamPool}).`);

      if (leaderAvoidsRemoval) {
        await chooseConditionToMark('Leader marked a Condition to avoid removing 1 Team:');
      }
    });
  }

  if (els.resetTeamPool) {
    els.resetTeamPool.addEventListener('click', () => {
      state.teamPool = 1;
      if (els.teamPool) els.teamPool.value = '1';
      saveStateToStorage();
      renderPreRoll();
      showToast('Time passes — Team pool reset to 1.');
    });
  }

  if (els.hasInfluenceOverTarget) {
    els.hasInfluenceOverTarget.addEventListener('change', () => {
      if (!els.hasInfluenceOverTarget.checked) activeInfluenceTargetId = '';
      renderPreRoll();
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
      if (!saveStateToStorage()) return;
      const previous = state;
      resetTransientTableUi();
      resetCharacterState();
      try {
        characterLibrary.add(stateForExport());
      } catch (error) {
        setState(previous);
        showToast(`Could not create character: ${error.message}`);
        return;
      }
      setView('create');
      setCreateStep('playbook');
    });
  }

  document.getElementById('duplicateCharacter').addEventListener('click', () => {
    if (!saveStateToStorage()) return;
    const duplicate = stateForExport();
    duplicate.characterName = `${duplicate.characterName || 'Character'} (copy)`;
    try {
      characterLibrary.add(duplicate);
      resetTransientTableUi();
      setState(sanitizeExternalState(duplicate));
      renderAll();
      setStatus('Character duplicated.');
    } catch (error) {
      showToast(`Could not duplicate character: ${error.message}`);
    }
  });

  document.getElementById('renameCharacter').addEventListener('click', () => {
    const name = document.getElementById('libraryCharacterName').value.trim();
    if (!name) {
      showToast('Enter a character name.');
      return;
    }
    const previousName = state.characterName;
    state.characterName = name;
    if (!saveStateToStorage()) {
      state.characterName = previousName;
      return;
    }
    renderAll();
    setStatus('Character renamed.');
  });
  document.getElementById('homeExportCharacter').addEventListener('click', exportCharacter);
  if (els.exportLibrary) els.exportLibrary.addEventListener('click', exportFullLibrary);
  if (els.importLibrary) {
    els.importLibrary.addEventListener('change', async () => {
      const file = els.importLibrary.files?.[0];
      els.importLibrary.value = '';
      if (!file) return;
      try {
        await importLibraryBackupFile(file);
      } catch (e) {
        showToast(`Could not restore backup: ${e?.message || 'unknown error'}`);
      }
    });
  }
  document.getElementById('homeExportPdf').addEventListener('click', () => { void exportCharacterPdf(); });
  document.getElementById('exportCharacterPdf').addEventListener('click', () => { void exportCharacterPdf(); });
  document.getElementById('homePreviewPdf').addEventListener('click', () => { void previewCharacterPdf(); });
  document.getElementById('previewCharacterPdf').addEventListener('click', () => { void previewCharacterPdf(); });
  document.getElementById('pdfPreviewDialog').addEventListener('close', () => {
    document.getElementById('pdfPreviewFrame').removeAttribute('src');
    document.getElementById('pdfPreviewDownload').removeAttribute('href');
    if (pdfPreviewUrl) URL.revokeObjectURL(pdfPreviewUrl);
    pdfPreviewUrl = null;
  });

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

  if (els.builderStepper) {
    for (const btn of els.builderStepper.querySelectorAll('button[data-builder-nav]')) {
      btn.addEventListener('click', () => {
        const target = btn.dataset.builderNav;
        if (!state.playbook && target !== 'playbook') {
          showToast('Choose a playbook first.');
          return;
        }
        setCreateStep(target);
      });
    }
  }

  if (els.createBack) {
    els.createBack.addEventListener('click', () => {
      const current = els.createDialog?.dataset?.createStep || 'playbook';
      const idx = BUILDER_STEPS.indexOf(current);
      if (idx > 0) setCreateStep(BUILDER_STEPS[idx - 1]);
    });
  }

  if (els.createNext) {
    els.createNext.addEventListener('click', () => {
      if (!gameData) return;
      if (!state.playbook) {
        showToast('Choose a playbook first.');
        return;
      }
      const current = els.createDialog?.dataset?.createStep || 'playbook';
      const idx = BUILDER_STEPS.indexOf(current);
      if (idx >= 0 && idx < BUILDER_STEPS.length - 1) {
        setCreateStep(BUILDER_STEPS[idx + 1]);
      }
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
      setCreateStep('identity');
    });
  }

  if (els.startPlaying) {
    els.startPlaying.addEventListener('click', () => {
      if (!gameData) return;
      const msg = validateCreation();
      if (msg) {
        const firstIncomplete = getCreationChecklistItems().find((item) => !item.done);
        if (firstIncomplete) setCreateStep(firstIncomplete.step);
        showToast(msg);
        return;
      }
      setView('play');
    });
  }

  const bindTextAutosave = (el, onValue, { afterChange } = {}) => {
    if (!el) return;
    el.addEventListener('input', () => {
      onValue(el.value);
      scheduleAutosave();
    });
    el.addEventListener('change', () => {
      onValue(el.value);
      saveStateToStorage();
      afterChange?.();
    });
  };

  bindTextAutosave(els.characterName, (val) => {
    state.characterName = val;
    const heroEl = document.getElementById('sheetHeroName');
    if (heroEl) heroEl.textContent = state.heroName || state.characterName || 'Unnamed Hero';
  });
  bindTextAutosave(els.heroName, (val) => {
    state.heroName = val;
    const heroEl = document.getElementById('sheetHeroName');
    if (heroEl) heroEl.textContent = state.heroName || state.characterName || 'Unnamed Hero';
  });
  bindTextAutosave(els.realName, (val) => {
    state.realName = val;
    const realEl = document.getElementById('sheetRealName');
    if (realEl) realEl.textContent = val.trim() || '—';
  });
  bindTextAutosave(els.look, (val) => { state.look = val; });
  bindTextAutosave(els.abilitiesText, (val) => { state.abilitiesText = val; }, { afterChange: doRenderBuilderUi });

  const wireBackstory = (idx, el) => {
    bindTextAutosave(el, (val) => {
      const next = Array.isArray(state.backstoryAnswers) ? [...state.backstoryAnswers] : ['', '', '', '', ''];
      while (next.length < 5) next.push('');
      next[idx] = val;
      state.backstoryAnswers = next.slice(0, 5);
    });
  };
  wireBackstory(0, els.backstory1);
  wireBackstory(1, els.backstory2);
  wireBackstory(2, els.backstory3);
  wireBackstory(3, els.backstory4);
  wireBackstory(4, els.backstory5);

  bindTextAutosave(els.teamHistory, (val) => { state.teamHistory = val; });
  bindTextAutosave(els.relationshipsText, (val) => { state.relationshipsText = val; });
  bindTextAutosave(els.influenceNotes, (val) => { state.influenceNotes = val; });
  bindTextAutosave(els.notes, (val) => { state.notes = val; });

  window.addEventListener('beforeunload', flushPendingAutosave);
  window.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && (pendingShift.up || pendingShift.down)) {
      pendingShift = { up: null, down: null };
      renderLabels();
    }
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

  const syncForward = ({ save = false } = {}) => {
    const next = Number(els.forward?.value || 0) || 0;
    state.forwardMod = next;
    if (save) {
      els.forward.value = String(next);
      saveStateToStorage();
    }
    renderPreRoll();
  };
  if (els.forward) {
    els.forward.addEventListener('input', () => syncForward({ save: false }));
    els.forward.addEventListener('change', () => syncForward({ save: true }));
  }

  const syncOngoing = ({ save = false } = {}) => {
    const next = Number(els.ongoingMod?.value || 0) || 0;
    state.ongoingMod = next;
    if (save) {
      els.ongoingMod.value = String(next);
      saveStateToStorage();
    }
    renderPreRoll();
  };
  if (els.ongoingMod) {
    els.ongoingMod.addEventListener('input', () => syncOngoing({ save: false }));
    els.ongoingMod.addEventListener('change', () => syncOngoing({ save: true }));
  }

  if (els.bullHeartOngoing) els.bullHeartOngoing.addEventListener('change', renderPreRoll);
  if (els.otherMod) {
    els.otherMod.addEventListener('input', renderPreRoll);
    els.otherMod.addEventListener('change', renderPreRoll);
  }

  if (els.teamPool) {
    els.teamPool.addEventListener('change', () => {
      state.teamPool = Math.max(0, Number(els.teamPool.value || 0) || 0);
      els.teamPool.value = String(state.teamPool);
      saveStateToStorage();
      renderPreRoll();
    });
  }
}

function setupPwaInstall() {
  const isFileProtocol = window.location.protocol === 'file:';
  const isStandalone = window.matchMedia?.('(display-mode: standalone)')?.matches || window.navigator.standalone === true;

  if (!isFileProtocol && 'serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch((err) => {
        console.warn('Service worker registration skipped:', err?.message || err);
      });
    });
  }

  let deferredPrompt = null;
  const updateInstallVisibility = () => {
    if (!els.installAppBtn) return;
    els.installAppBtn.hidden = isFileProtocol || isStandalone;
  };
  updateInstallVisibility();

  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    deferredPrompt = event;
    if (els.installAppBtn && !isStandalone) {
      els.installAppBtn.hidden = false;
      els.installAppBtn.title = 'Install MASK-ON as an offline desktop/tablet app';
    }
  });

  window.addEventListener('appinstalled', () => {
    deferredPrompt = null;
    if (els.installAppBtn) els.installAppBtn.hidden = true;
    showToast('MASK-ON installed! Launch it anytime from your Dock, Desktop, or Home Screen — even offline.');
  });

  if (els.installAppBtn) {
    els.installAppBtn.addEventListener('click', async () => {
      if (deferredPrompt) {
        deferredPrompt.prompt();
        const choice = await deferredPrompt.userChoice;
        deferredPrompt = null;
        if (choice?.outcome === 'accepted') {
          els.installAppBtn.hidden = true;
        }
        return;
      }
      els.installHelpDialog?.showModal();
    });
  }

  if (els.installHelpClose) {
    els.installHelpClose.addEventListener('click', () => els.installHelpDialog?.close());
  }
}

async function init() {
  // Default to home to avoid a flash of the full dashboard.
  setView('home', { updateHash: false, render: false });

  setStatus('Loading game data...');
  loadStateFromStorage();
  loadUiPrefs();
  wireLayoutEvents();
  setupPwaInstall();

  try {
    if (window.__MASK_ON_EMBEDDED_GAME_DATA__) {
      setGameData(structuredClone(window.__MASK_ON_EMBEDDED_GAME_DATA__));
    } else {
      const resp = await fetch('./masks_game_data.json', { cache: 'no-store' });
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      setGameData(await resp.json());
    }
  } catch (e) {
    setStatus('Failed to load masks_game_data.json. Double-click MASK-ON.html for offline play without a server.');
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

  if (characterLibrary) setStatus('Ready.');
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
