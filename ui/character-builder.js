import {
  PLAYBOOK_METADATA,
  LABEL_DISPLAY,
  STANDARD_ADVANCEMENTS,
  ADULT_ADVANCEMENTS,
} from '../constants.js';
import { clampLabel } from '../mechanics.js';

const SOURCE_FILTERS = ['All', 'Core Rules', 'Halcyon City Herald', 'Unbound', 'A.E.G.I.S.'];
const LABEL_ABBR = { danger: 'D', freak: 'Fr', savior: 'Sa', superior: 'Su', mundane: 'Mu', soldier: 'So' };

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function signed(n) {
  const v = Number(n ?? 0) || 0;
  return v >= 0 ? `+${v}` : String(v);
}

/**
 * Renders the visual Playbook Gallery (Step 1 of the Character Builder)
 * with source filters, live search, archetype pitches, and base Label previews.
 */
export function renderPlaybookGallery({
  container,
  gameData,
  selectedPlaybookId,
  filterSource = 'All',
  searchQuery = '',
  onFilterChange,
  onSearchChange,
  onSelectPlaybook,
}) {
  if (!container || !gameData?.playbooks) return;
  const activeElementId = document.activeElement?.id;
  const cursorPos = document.activeElement?.selectionStart;

  container.replaceChildren();

  const controls = el('div', 'builderGalleryControls');
  const pills = el('div', 'moveCategoryBar');
  for (const src of SOURCE_FILTERS) {
    const btn = el('button', 'categoryPill', src);
    btn.type = 'button';
    btn.setAttribute('aria-selected', String(filterSource === src));
    btn.addEventListener('click', () => onFilterChange?.(src));
    pills.appendChild(btn);
  }
  controls.appendChild(pills);

  const search = document.createElement('input');
  search.id = 'playbookGallerySearch';
  search.type = 'search';
  search.placeholder = 'Search playbooks (e.g. Nova, Legacy, time travel, mentor)...';
  search.value = searchQuery;
  search.addEventListener('input', () => onSearchChange?.(search.value));
  controls.appendChild(search);
  container.appendChild(controls);

  const grid = el('div', 'playbookGalleryGrid');
  const q = searchQuery.trim().toLowerCase();

  for (const [id, pb] of Object.entries(gameData.playbooks)) {
    const meta = PLAYBOOK_METADATA[id] || {};
    const source = meta.source || pb.source || 'Expansion';
    if (filterSource !== 'All' && source !== filterSource) continue;

    const hay = `${pb.name || id} ${source} ${meta.tagline || ''} ${meta.signature || ''}`.toLowerCase();
    if (q && !hay.includes(q)) continue;

    const card = el('button', `playbookCard${id === selectedPlaybookId ? ' selected' : ''}`);
    card.type = 'button';
    card.setAttribute('aria-pressed', String(id === selectedPlaybookId));
    card.addEventListener('click', () => onSelectPlaybook?.(id));

    const header = el('div', 'playbookCardHeader');
    header.appendChild(el('strong', 'playbookCardName', pb.name || id));
    header.appendChild(el('span', 'playbookSourceTag', source));
    card.appendChild(header);

    if (meta.tagline) {
      card.appendChild(el('p', 'playbookCardTagline', meta.tagline));
    }

    if (meta.signature) {
      card.appendChild(el('div', 'playbookCardSignature', `Signature: ${meta.signature}`));
    }

    const base = pb.base_labels || {};
    const statRow = el('div', 'playbookCardLabels');
    if (base.special_init === 'copy_partner_then_shift') {
      statRow.appendChild(el('span', 'labelChip', 'Copies partner Labels + shift'));
    } else {
      for (const key of ['danger', 'freak', 'savior', 'superior', 'mundane', 'soldier']) {
        if (base[key] == null) continue;
        const chip = el('span', 'labelChip');
        chip.appendChild(el('span', 'labelChipKey', LABEL_ABBR[key] || key));
        chip.appendChild(el('span', 'labelChipVal', signed(base[key])));
        statRow.appendChild(chip);
      }
      if (base.choice_add_one_to_any) {
        statRow.appendChild(el('span', 'labelChip accentChip', '+1 Any'));
      }
    }
    card.appendChild(statRow);

    grid.appendChild(card);
  }

  if (!grid.children.length) {
    grid.appendChild(el('div', 'muted', 'No playbooks match that filter.'));
  }

  container.appendChild(grid);

  if (activeElementId === 'playbookGallerySearch') {
    search.focus();
    if (cursorPos != null) search.setSelectionRange(cursorPos, cursorPos);
  }
}

/**
 * Renders clickable Ability suggestion chips that toggle lines in the Abilities textarea.
 */
export function renderAbilitySuggestionChips({ container, playbookId, currentText, onUpdateText }) {
  if (!container) return;
  container.replaceChildren();

  const list = PLAYBOOK_METADATA[playbookId]?.abilities || [];
  if (!list.length) return;

  const currentLines = (currentText || '')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
  const lowerSet = new Set(currentLines.map((l) => l.toLowerCase()));

  const label = el('div', 'muted builderChipsLabel', 'Quick-add suggested abilities:');
  const wrap = el('div', 'builderChipsWrap');

  for (const ability of list) {
    const active = lowerSet.has(ability.toLowerCase());
    const btn = el('button', `builderChip${active ? ' active' : ''}`, active ? `✓ ${ability}` : `+ ${ability}`);
    btn.type = 'button';
    btn.setAttribute('aria-pressed', String(active));
    btn.addEventListener('click', () => {
      const next = active
        ? currentLines.filter((l) => l.toLowerCase() !== ability.toLowerCase())
        : [...currentLines, ability];
      onUpdateText?.(next.join('\n'));
    });
    wrap.appendChild(btn);
  }

  container.append(label, wrap);
}

/**
 * Renders the playbook starting +1 Label picker directly inside the Labels step of creation.
 */
export function renderCreationLabelBonus({ container, state, gameData, onApply }) {
  if (!container) return;
  container.replaceChildren();

  const pb = gameData?.playbooks?.[state.playbook];
  if (!pb?.base_labels?.choice_add_one_to_any) {
    container.hidden = true;
    return;
  }

  container.hidden = false;
  const needsAddOne = state.creation?.playbookId !== state.playbook || !state.creation?.addOneDone;

  if (!needsAddOne) {
    const done = el('div', 'builderBonusDone', `✓ Starting +1 Label applied (${LABEL_DISPLAY[state.creation?.addOneLabel] || 'Label'}).`);
    const reset = el('button', 'btn secondary compactBtn', 'Change +1 Label');
    reset.type = 'button';
    reset.addEventListener('click', () => {
      const prev = state.creation?.addOneLabel;
      if (prev && prev in state.labels) {
        state.labels[prev] = clampLabel(Number(state.labels[prev] ?? 0) - 1);
      }
      state.creation.addOneDone = false;
      onApply?.({ reverted: true });
    });
    done.appendChild(reset);
    container.appendChild(done);
    return;
  }

  const card = el('div', 'builderBonusCard');
  card.appendChild(el('strong', '', 'Starting Bonus: Add +1 to any Label'));
  card.appendChild(el('div', 'hint', 'Choose which Label defines your hero most at the start of play (capped at +3).'));

  const row = el('div', 'buttonRow');
  for (const key of ['danger', 'freak', 'savior', 'superior', 'mundane']) {
    const val = clampLabel(Number(state.labels?.[key] ?? 0));
    const capped = val >= 3;
    const btn = el('button', 'btn secondary', `${LABEL_DISPLAY[key]} (${signed(val)} → ${signed(clampLabel(val + 1))})`);
    btn.type = 'button';
    btn.disabled = capped;
    btn.addEventListener('click', () => {
      state.labels[key] = clampLabel(val + 1);
      state.creation.playbookId = state.playbook;
      state.creation.addOneLabel = key;
      state.creation.addOneDone = true;
      onApply?.({ appliedKey: key });
    });
    row.appendChild(btn);
  }
  card.appendChild(row);
  container.appendChild(card);
}

/**
 * Renders the interactive Creation Progress Checklist so players can see what's left
 * and click straight to any incomplete step.
 */
export function renderCreationChecklist({ container, items, onJumpStep }) {
  if (!container) return;
  container.replaceChildren();
  if (!items?.length) return;

  const pending = items.filter((item) => !item.done);
  const box = el('div', `builderChecklist${pending.length === 0 ? ' ready' : ''}`);
  box.appendChild(el('strong', '', pending.length === 0
    ? 'Ready to play! All required character creation choices are complete.'
    : `${pending.length} creation step${pending.length === 1 ? '' : 's'} remaining:`));

  const list = el('div', 'builderChecklistItems');
  for (const item of items) {
    const btn = el('button', `builderCheckPill${item.done ? ' done' : ''}`, `${item.done ? '✓' : '○'} ${item.label}`);
    btn.type = 'button';
    btn.addEventListener('click', () => onJumpStep?.(item.step));
    list.appendChild(btn);
  }
  box.appendChild(list);
  container.appendChild(box);
}

export { STANDARD_ADVANCEMENTS, ADULT_ADVANCEMENTS };
