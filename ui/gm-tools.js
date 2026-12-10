import {
  GM_VILLAIN_GENERATIONS, GM_VILLAIN_DRIVE_SUGGESTIONS,
  GM_VILLAIN_CONDITION_ORDER, GM_VILLAIN_CONDITION_MOVES,
  GM_ARC_TYPES, GM_HOOK_TEMPLATES, GM_HARD_MOVES,
  GM_SESSION1_PLAYBOOK_PROMPTS, formatPlaybookId,
} from '../constants.js';
import { gameData } from '../data.js';
import {
  state as fallbackState, defaultVillain, defaultArc, defaultHook, defaultNpc, defaultLocation,
} from '../state.js';
import { ctx } from './context.js';

function getRuntimeState() {
  if (typeof ctx.getState === 'function') {
    const runtimeState = ctx.getState();
    if (runtimeState && typeof runtimeState === 'object') return runtimeState;
  }
  return fallbackState;
}

function ensureGmState(runtimeState) {
  if (!runtimeState.gm || typeof runtimeState.gm !== 'object') {
    runtimeState.gm = {};
  }

  const gm = runtimeState.gm;
  if (!Array.isArray(gm.villains) || gm.villains.length === 0) gm.villains = [defaultVillain()];
  if (!Array.isArray(gm.arcs) || gm.arcs.length === 0) gm.arcs = [defaultArc()];
  if (!Array.isArray(gm.hooks) || gm.hooks.length === 0) gm.hooks = [defaultHook()];
  if (!Array.isArray(gm.npcs) || gm.npcs.length === 0) gm.npcs = [defaultNpc()];
  if (!Array.isArray(gm.locations) || gm.locations.length === 0) gm.locations = [defaultLocation()];

  if (!gm.session1 || typeof gm.session1 !== 'object') {
    gm.session1 = {};
  }

  if (typeof gm.session1.selectedPlaybookId !== 'string') {
    gm.session1.selectedPlaybookId = GM_SESSION1_PLAYBOOK_PROMPTS[0]?.playbookId || '';
  }
  if (!Array.isArray(gm.session1.entries) || gm.session1.entries.length === 0) {
    gm.session1.entries = [''];
  }
  gm.session1.entries = gm.session1.entries.map((x) => (x ?? '').toString());
  if (typeof gm.session1.notes !== 'string') {
    gm.session1.notes = '';
  }
}

function applyHookTemplate(hook, templateKey) {
  const template = GM_HOOK_TEMPLATES.find((t) => t.key === templateKey) || GM_HOOK_TEMPLATES[0];
  hook.templateKey = template.key;
  hook.leftLabel = template.leftLabel;
  hook.leftImpulse = template.leftImpulse;
  hook.rightLabel = template.rightLabel;
  hook.rightImpulse = template.rightImpulse;
}

function getPlaybookLabelForGm(playbookId) {
  const pbName = gameData?.playbooks?.[playbookId]?.name;
  return pbName || formatPlaybookId(playbookId) || 'Unknown Playbook';
}

function makeGmToolbar(root, label, onClick) {
  const toolbar = document.createElement('div');
  toolbar.className = 'gmToolbar';
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'btn';
  btn.textContent = label;
  btn.addEventListener('click', onClick);
  toolbar.appendChild(btn);
  root.appendChild(toolbar);
}

function makeGmCardHeader(card, titleText, onRemove, disableRemove) {
  const header = document.createElement('div');
  header.className = 'gmCardHeader';
  const title = document.createElement('h4');
  title.textContent = titleText;
  const removeBtn = document.createElement('button');
  removeBtn.type = 'button';
  removeBtn.className = 'btn secondary';
  removeBtn.textContent = 'Remove';
  removeBtn.disabled = disableRemove;
  removeBtn.addEventListener('click', onRemove);
  header.appendChild(title);
  header.appendChild(removeBtn);
  card.appendChild(header);
}

function renderGmVillains() {
  if (!ctx.els.gmVillains) return;
  const state = getRuntimeState();
  ensureGmState(state);
  const root = ctx.els.gmVillains;
  root.replaceChildren();

  const villains = Array.isArray(state.gm?.villains) ? state.gm.villains : [];

  makeGmToolbar(root, 'Add Villain', () => {
    state.gm.villains.push(defaultVillain());
    ctx.saveStateToStorage();
    renderGmVillains();
  });

  villains.forEach((villain, idx) => {
    const card = document.createElement('div');
    card.className = 'gmCard';

    makeGmCardHeader(card, villain.superName?.trim() || `Villain ${idx + 1}`, () => {
      if (state.gm.villains.length <= 1) return;
      state.gm.villains.splice(idx, 1);
      ctx.saveStateToStorage();
      renderGmVillains();
    }, villains.length <= 1);

    const idGrid = document.createElement('div');
    idGrid.className = 'fieldGrid gmFieldGrid';

    const superField = document.createElement('label');
    superField.className = 'field';
    const superLabel = document.createElement('span');
    superLabel.textContent = 'Super Name';
    const superInput = document.createElement('input');
    superInput.type = 'text';
    superInput.value = villain.superName || '';
    superInput.addEventListener('change', () => {
      villain.superName = superInput.value;
      ctx.saveStateToStorage();
      renderGmVillains();
    });
    superField.appendChild(superLabel);
    superField.appendChild(superInput);

    const realField = document.createElement('label');
    realField.className = 'field';
    const realLabel = document.createElement('span');
    realLabel.textContent = 'Real Name';
    const realInput = document.createElement('input');
    realInput.type = 'text';
    realInput.value = villain.realName || '';
    realInput.addEventListener('change', () => {
      villain.realName = realInput.value;
      ctx.saveStateToStorage();
    });
    realField.appendChild(realLabel);
    realField.appendChild(realInput);

    idGrid.appendChild(superField);
    idGrid.appendChild(realField);
    card.appendChild(idGrid);

    const genField = document.createElement('label');
    genField.className = 'field';
    const genLabel = document.createElement('span');
    genLabel.textContent = 'Generation';
    const genSelect = document.createElement('select');
    for (const gen of GM_VILLAIN_GENERATIONS) {
      const opt = document.createElement('option');
      opt.value = gen.id;
      opt.textContent = `${gen.label}: ${gen.tone}`;
      genSelect.appendChild(opt);
    }
    genSelect.value = villain.generation;
    genSelect.addEventListener('change', () => {
      villain.generation = genSelect.value;
      ctx.saveStateToStorage();
    });
    genField.appendChild(genLabel);
    genField.appendChild(genSelect);
    card.appendChild(genField);

    const driveField = document.createElement('label');
    driveField.className = 'field';
    const driveLabel = document.createElement('span');
    driveLabel.textContent = 'Drive';
    const driveInput = document.createElement('textarea');
    driveInput.rows = 2;
    driveInput.value = villain.drive || '';
    driveInput.addEventListener('change', () => {
      villain.drive = driveInput.value;
      ctx.saveStateToStorage();
    });
    driveField.appendChild(driveLabel);
    driveField.appendChild(driveInput);
    card.appendChild(driveField);

    const driveActions = document.createElement('div');
    driveActions.className = 'gmInlineActions';
    const suggestBtn = document.createElement('button');
    suggestBtn.type = 'button';
    suggestBtn.className = 'btn';
    suggestBtn.textContent = 'Suggest Drive';
    suggestBtn.addEventListener('click', () => {
      const next = ((Number(villain.drivePresetIndex) || -1) + 1) % GM_VILLAIN_DRIVE_SUGGESTIONS.length;
      villain.drivePresetIndex = next;
      villain.drive = GM_VILLAIN_DRIVE_SUGGESTIONS[next];
      ctx.saveStateToStorage();
      renderGmVillains();
    });
    driveActions.appendChild(suggestBtn);
    card.appendChild(driveActions);

    const slotField = document.createElement('label');
    slotField.className = 'field small';
    const slotLabel = document.createElement('span');
    slotLabel.textContent = 'Condition Slots (1-5)';
    const slotSelect = document.createElement('select');
    for (let n = 1; n <= 5; n += 1) {
      const opt = document.createElement('option');
      opt.value = String(n);
      opt.textContent = String(n);
      slotSelect.appendChild(opt);
    }
    slotSelect.value = String(villain.conditionSlotCount || 5);
    slotSelect.addEventListener('change', () => {
      villain.conditionSlotCount = Math.max(1, Math.min(5, Number(slotSelect.value) || 5));
      for (let i = villain.conditionSlotCount; i < GM_VILLAIN_CONDITION_ORDER.length; i += 1) {
        villain.conditions[GM_VILLAIN_CONDITION_ORDER[i]] = false;
      }
      ctx.saveStateToStorage();
      renderGmVillains();
    });
    slotField.appendChild(slotLabel);
    slotField.appendChild(slotSelect);
    card.appendChild(slotField);

    const conditionsBlock = document.createElement('div');
    conditionsBlock.className = 'gmBlock';
    const condTitle = document.createElement('h5');
    condTitle.textContent = 'Conditions';
    conditionsBlock.appendChild(condTitle);

    const rows = document.createElement('div');
    rows.className = 'movesChecklist';
    GM_VILLAIN_CONDITION_ORDER.forEach((key, condIdx) => {
      const row = document.createElement('label');
      row.className = 'moveCheck';

      const enabled = condIdx < villain.conditionSlotCount;
      if (!enabled) row.classList.add('gmDisabledRow');

      const checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.checked = Boolean(villain.conditions[key]);
      checkbox.disabled = !enabled;
      checkbox.addEventListener('change', () => {
        villain.conditions[key] = checkbox.checked;
        ctx.saveStateToStorage();
        renderGmVillains();
      });

      const body = document.createElement('div');
      const name = document.createElement('div');
      name.className = 'name';
      name.textContent = key.charAt(0).toUpperCase() + key.slice(1);
      body.appendChild(name);

      if (!enabled) {
        const unavailable = document.createElement('div');
        unavailable.className = 'desc';
        unavailable.textContent = 'Unavailable at current slot count';
        body.appendChild(unavailable);
      } else if (villain.conditions[key]) {
        const list = document.createElement('ul');
        list.className = 'gmMoveList';
        for (const item of GM_VILLAIN_CONDITION_MOVES[key]) {
          const li = document.createElement('li');
          li.textContent = item;
          list.appendChild(li);
        }
        body.appendChild(list);
      }

      row.appendChild(checkbox);
      row.appendChild(body);
      rows.appendChild(row);
    });
    conditionsBlock.appendChild(rows);
    card.appendChild(conditionsBlock);

    const customBlock = document.createElement('div');
    customBlock.className = 'gmBlock';
    const customTitle = document.createElement('h5');
    customTitle.textContent = 'Villain Custom Moves';
    customBlock.appendChild(customTitle);

    const customList = document.createElement('div');
    customList.className = 'movesChecklist';

    villain.customMoves.slice(0, 5).forEach((moveText, moveIdx) => {
      const row = document.createElement('div');
      row.className = 'gmCustomMoveRow';

      const input = document.createElement('input');
      input.type = 'text';
      input.value = moveText || '';
      input.placeholder = 'Custom move description...';
      input.addEventListener('change', () => {
        villain.customMoves[moveIdx] = input.value;
        ctx.saveStateToStorage();
      });

      const removeMoveBtn = document.createElement('button');
      removeMoveBtn.type = 'button';
      removeMoveBtn.className = 'btn secondary';
      removeMoveBtn.textContent = 'Remove';
      removeMoveBtn.disabled = villain.customMoves.length <= 1;
      removeMoveBtn.addEventListener('click', () => {
        if (villain.customMoves.length <= 1) return;
        villain.customMoves.splice(moveIdx, 1);
        ctx.saveStateToStorage();
        renderGmVillains();
      });

      row.appendChild(input);
      row.appendChild(removeMoveBtn);
      customList.appendChild(row);
    });

    customBlock.appendChild(customList);

    const addMoveBtn = document.createElement('button');
    addMoveBtn.type = 'button';
    addMoveBtn.className = 'btn';
    addMoveBtn.textContent = 'Add Custom Move';
    addMoveBtn.disabled = villain.customMoves.length >= 5;
    addMoveBtn.addEventListener('click', () => {
      if (villain.customMoves.length >= 5) return;
      villain.customMoves.push('');
      ctx.saveStateToStorage();
      renderGmVillains();
    });
    customBlock.appendChild(addMoveBtn);
    card.appendChild(customBlock);

    root.appendChild(card);
  });
}

function renderGmArcs() {
  if (!ctx.els.gmArcs) return;
  const state = getRuntimeState();
  ensureGmState(state);
  const root = ctx.els.gmArcs;
  root.replaceChildren();

  const arcs = Array.isArray(state.gm?.arcs) ? state.gm.arcs : [];

  makeGmToolbar(root, 'Add Arc', () => {
    state.gm.arcs.push(defaultArc());
    ctx.saveStateToStorage();
    renderGmArcs();
  });

  arcs.forEach((arc, idx) => {
    const card = document.createElement('div');
    card.className = 'gmCard';

    makeGmCardHeader(card, arc.name?.trim() || `Arc ${idx + 1}`, () => {
      if (state.gm.arcs.length <= 1) return;
      state.gm.arcs.splice(idx, 1);
      ctx.saveStateToStorage();
      renderGmArcs();
    }, arcs.length <= 1);

    const coreGrid = document.createElement('div');
    coreGrid.className = 'fieldGrid gmFieldGrid';

    const nameField = document.createElement('label');
    nameField.className = 'field';
    const nameLabel = document.createElement('span');
    nameLabel.textContent = 'Arc Name';
    const nameInput = document.createElement('input');
    nameInput.type = 'text';
    nameInput.value = arc.name || '';
    nameInput.addEventListener('change', () => {
      arc.name = nameInput.value;
      ctx.saveStateToStorage();
      renderGmArcs();
    });
    nameField.appendChild(nameLabel);
    nameField.appendChild(nameInput);

    const castField = document.createElement('label');
    castField.className = 'field';
    const castLabel = document.createElement('span');
    castLabel.textContent = 'Cast';
    const castInput = document.createElement('input');
    castInput.type = 'text';
    castInput.value = arc.cast || '';
    castInput.addEventListener('change', () => {
      arc.cast = castInput.value;
      ctx.saveStateToStorage();
    });
    castField.appendChild(castLabel);
    castField.appendChild(castInput);

    coreGrid.appendChild(nameField);
    coreGrid.appendChild(castField);
    card.appendChild(coreGrid);

    const descField = document.createElement('label');
    descField.className = 'field';
    const descLabel = document.createElement('span');
    descLabel.textContent = 'Description';
    const descInput = document.createElement('textarea');
    descInput.rows = 2;
    descInput.value = arc.description || '';
    descInput.addEventListener('change', () => {
      arc.description = descInput.value;
      ctx.saveStateToStorage();
    });
    descField.appendChild(descLabel);
    descField.appendChild(descInput);
    card.appendChild(descField);

    const phaseGrid = document.createElement('div');
    phaseGrid.className = 'fieldGrid gmFieldGrid';
    ['Phase 1', 'Phase 2', 'Phase 3'].forEach((label, phaseIdx) => {
      const phaseField = document.createElement('label');
      phaseField.className = 'field';
      const phaseLabel = document.createElement('span');
      phaseLabel.textContent = label;
      const phaseInput = document.createElement('input');
      phaseInput.type = 'text';
      phaseInput.value = arc.phases?.[phaseIdx] || '';
      phaseInput.addEventListener('change', () => {
        arc.phases[phaseIdx] = phaseInput.value;
        ctx.saveStateToStorage();
      });
      phaseField.appendChild(phaseLabel);
      phaseField.appendChild(phaseInput);
      phaseGrid.appendChild(phaseField);
    });
    card.appendChild(phaseGrid);

    const customField = document.createElement('label');
    customField.className = 'field';
    const customLabel = document.createElement('span');
    customLabel.textContent = 'Custom Moves';
    const customInput = document.createElement('textarea');
    customInput.rows = 2;
    customInput.value = arc.customMoves || '';
    customInput.addEventListener('change', () => {
      arc.customMoves = customInput.value;
      ctx.saveStateToStorage();
    });
    customField.appendChild(customLabel);
    customField.appendChild(customInput);
    card.appendChild(customField);

    const arcTypeGrid = document.createElement('div');
    arcTypeGrid.className = 'fieldGrid gmFieldGrid';

    const typeField = document.createElement('label');
    typeField.className = 'field';
    const typeLabel = document.createElement('span');
    typeLabel.textContent = 'Arc Type';
    const typeSelect = document.createElement('select');
    for (const [typeKey, config] of Object.entries(GM_ARC_TYPES)) {
      const opt = document.createElement('option');
      opt.value = typeKey;
      opt.textContent = config.label;
      typeSelect.appendChild(opt);
    }
    typeSelect.value = arc.arcType || 'corruption';
    typeSelect.addEventListener('change', () => {
      arc.arcType = typeSelect.value;
      arc.subtype = GM_ARC_TYPES[arc.arcType]?.subtypes?.[0]?.name || '';
      ctx.saveStateToStorage();
      renderGmArcs();
    });
    typeField.appendChild(typeLabel);
    typeField.appendChild(typeSelect);

    const subtypeField = document.createElement('label');
    subtypeField.className = 'field';
    const subtypeLabel = document.createElement('span');
    subtypeLabel.textContent = 'Subtype';
    const subtypeSelect = document.createElement('select');

    const subtypeOptions = GM_ARC_TYPES[arc.arcType]?.subtypes || [];
    subtypeOptions.forEach((subtype) => {
      const opt = document.createElement('option');
      opt.value = subtype.name;
      opt.textContent = subtype.name;
      subtypeSelect.appendChild(opt);
    });
    subtypeSelect.value = subtypeOptions.some((s) => s.name === arc.subtype)
      ? arc.subtype
      : (subtypeOptions[0]?.name || '');
    arc.subtype = subtypeSelect.value;

    subtypeSelect.addEventListener('change', () => {
      arc.subtype = subtypeSelect.value;
      ctx.saveStateToStorage();
      renderGmArcs();
    });
    subtypeField.appendChild(subtypeLabel);
    subtypeField.appendChild(subtypeSelect);

    arcTypeGrid.appendChild(typeField);
    arcTypeGrid.appendChild(subtypeField);
    card.appendChild(arcTypeGrid);

    const subtypeInfo = subtypeOptions.find((s) => s.name === arc.subtype);
    if (subtypeInfo) {
      const impulse = document.createElement('div');
      impulse.className = 'hint';
      impulse.textContent = `Impulse: ${subtypeInfo.impulse}`;
      card.appendChild(impulse);
    }

    const movesBlock = document.createElement('div');
    movesBlock.className = 'gmBlock';
    const movesTitle = document.createElement('h5');
    movesTitle.textContent = `${GM_ARC_TYPES[arc.arcType]?.label || 'Arc'} Moves`;
    movesBlock.appendChild(movesTitle);

    const movesList = document.createElement('ul');
    movesList.className = 'gmMoveList';
    for (const move of GM_ARC_TYPES[arc.arcType]?.moves || []) {
      const li = document.createElement('li');
      li.textContent = move;
      movesList.appendChild(li);
    }
    movesBlock.appendChild(movesList);
    card.appendChild(movesBlock);

    root.appendChild(card);
  });
}

function renderGmHooks() {
  if (!ctx.els.gmHooks) return;
  const state = getRuntimeState();
  ensureGmState(state);
  const root = ctx.els.gmHooks;
  root.replaceChildren();

  const hooks = Array.isArray(state.gm?.hooks) ? state.gm.hooks : [];

  makeGmToolbar(root, 'Add Hook', () => {
    state.gm.hooks.push(defaultHook());
    ctx.saveStateToStorage();
    renderGmHooks();
  });

  hooks.forEach((hook, idx) => {
    const card = document.createElement('div');
    card.className = 'gmCard';

    makeGmCardHeader(card, `Hook ${idx + 1}`, () => {
      if (state.gm.hooks.length <= 1) return;
      state.gm.hooks.splice(idx, 1);
      ctx.saveStateToStorage();
      renderGmHooks();
    }, hooks.length <= 1);

    const templateField = document.createElement('label');
    templateField.className = 'field';
    const templateLabel = document.createElement('span');
    templateLabel.textContent = 'Template';
    const templateSelect = document.createElement('select');
    for (const template of GM_HOOK_TEMPLATES) {
      const opt = document.createElement('option');
      opt.value = template.key;
      opt.textContent = template.label;
      templateSelect.appendChild(opt);
    }
    templateSelect.value = hook.templateKey;
    templateSelect.addEventListener('change', () => {
      applyHookTemplate(hook, templateSelect.value);
      ctx.saveStateToStorage();
      renderGmHooks();
    });
    templateField.appendChild(templateLabel);
    templateField.appendChild(templateSelect);
    card.appendChild(templateField);

    const pairGrid = document.createElement('div');
    pairGrid.className = 'fieldGrid gmFieldGrid';

    const leftField = document.createElement('label');
    leftField.className = 'field';
    const leftLabel = document.createElement('span');
    leftLabel.textContent = hook.leftLabel || 'Left Label';
    const leftInput = document.createElement('input');
    leftInput.type = 'text';
    leftInput.value = hook.leftImpulse || '';
    leftInput.addEventListener('change', () => {
      hook.leftImpulse = leftInput.value;
      ctx.saveStateToStorage();
    });
    leftField.appendChild(leftLabel);
    leftField.appendChild(leftInput);

    const rightField = document.createElement('label');
    rightField.className = 'field';
    const rightLabel = document.createElement('span');
    rightLabel.textContent = hook.rightLabel || 'Right Label';
    const rightInput = document.createElement('input');
    rightInput.type = 'text';
    rightInput.value = hook.rightImpulse || '';
    rightInput.addEventListener('change', () => {
      hook.rightImpulse = rightInput.value;
      ctx.saveStateToStorage();
    });
    rightField.appendChild(rightLabel);
    rightField.appendChild(rightInput);

    pairGrid.appendChild(leftField);
    pairGrid.appendChild(rightField);
    card.appendChild(pairGrid);

    const notesField = document.createElement('label');
    notesField.className = 'field';
    const notesLabel = document.createElement('span');
    notesLabel.textContent = 'Hook Notes';
    const notesInput = document.createElement('textarea');
    notesInput.rows = 2;
    notesInput.value = hook.notes || '';
    notesInput.addEventListener('change', () => {
      hook.notes = notesInput.value;
      ctx.saveStateToStorage();
    });
    notesField.appendChild(notesLabel);
    notesField.appendChild(notesInput);
    card.appendChild(notesField);

    root.appendChild(card);
  });
}

function renderGmSession1() {
  if (!ctx.els.gmSession1) return;
  const state = getRuntimeState();
  ensureGmState(state);
  const root = ctx.els.gmSession1;
  root.replaceChildren();

  const session = state.gm?.session1;
  if (!session) return;

  const playbookField = document.createElement('label');
  playbookField.className = 'field';
  const playbookLabel = document.createElement('span');
  playbookLabel.textContent = 'Playbook Prompt Reference';
  const playbookSelect = document.createElement('select');
  for (const item of GM_SESSION1_PLAYBOOK_PROMPTS) {
    const opt = document.createElement('option');
    opt.value = item.playbookId;
    opt.textContent = getPlaybookLabelForGm(item.playbookId);
    playbookSelect.appendChild(opt);
  }
  playbookSelect.value = session.selectedPlaybookId;
  playbookSelect.addEventListener('change', () => {
    session.selectedPlaybookId = playbookSelect.value;
    ctx.saveStateToStorage();
    renderGmSession1();
  });
  playbookField.appendChild(playbookLabel);
  playbookField.appendChild(playbookSelect);
  root.appendChild(playbookField);

  const selectedPrompt = GM_SESSION1_PLAYBOOK_PROMPTS.find((item) => item.playbookId === session.selectedPlaybookId);
  if (selectedPrompt) {
    const promptBox = document.createElement('div');
    promptBox.className = 'gmPromptBox';
    promptBox.textContent = selectedPrompt.prompt;
    root.appendChild(promptBox);
  }

  const entriesBlock = document.createElement('div');
  entriesBlock.className = 'gmBlock';
  const entriesTitle = document.createElement('h5');
  entriesTitle.textContent = 'Incident Answers';
  entriesBlock.appendChild(entriesTitle);

  const entriesList = document.createElement('div');
  entriesList.className = 'movesChecklist';
  session.entries.forEach((entry, idx) => {
    const row = document.createElement('div');
    row.className = 'gmCustomMoveRow';

    const input = document.createElement('textarea');
    input.rows = 2;
    input.value = entry || '';
    input.placeholder = 'Record what happened when the team first came together...';
    input.addEventListener('change', () => {
      session.entries[idx] = input.value;
      ctx.saveStateToStorage();
    });

    const removeBtn = document.createElement('button');
    removeBtn.type = 'button';
    removeBtn.className = 'btn secondary';
    removeBtn.textContent = 'Remove';
    removeBtn.disabled = session.entries.length <= 1;
    removeBtn.addEventListener('click', () => {
      if (session.entries.length <= 1) return;
      session.entries.splice(idx, 1);
      ctx.saveStateToStorage();
      renderGmSession1();
    });

    row.appendChild(input);
    row.appendChild(removeBtn);
    entriesList.appendChild(row);
  });
  entriesBlock.appendChild(entriesList);

  const addEntryBtn = document.createElement('button');
  addEntryBtn.type = 'button';
  addEntryBtn.className = 'btn';
  addEntryBtn.textContent = 'Add Incident Entry';
  addEntryBtn.addEventListener('click', () => {
    session.entries.push('');
    ctx.saveStateToStorage();
    renderGmSession1();
  });
  entriesBlock.appendChild(addEntryBtn);
  root.appendChild(entriesBlock);

  const notesField = document.createElement('label');
  notesField.className = 'field';
  const notesLabel = document.createElement('span');
  notesLabel.textContent = 'Session 1 Notes';
  const notesInput = document.createElement('textarea');
  notesInput.rows = 3;
  notesInput.value = session.notes || '';
  notesInput.addEventListener('change', () => {
    session.notes = notesInput.value;
    ctx.saveStateToStorage();
  });
  notesField.appendChild(notesLabel);
  notesField.appendChild(notesInput);
  root.appendChild(notesField);
}

function renderGmNpcs() {
  if (!ctx.els.gmNpcs) return;
  const state = getRuntimeState();
  ensureGmState(state);
  const root = ctx.els.gmNpcs;
  root.replaceChildren();

  const npcs = Array.isArray(state.gm?.npcs) ? state.gm.npcs : [];

  makeGmToolbar(root, 'Add NPC', () => {
    state.gm.npcs.push(defaultNpc());
    ctx.saveStateToStorage();
    renderGmNpcs();
  });

  npcs.forEach((npc, idx) => {
    const card = document.createElement('div');
    card.className = 'gmCard';

    makeGmCardHeader(card, npc.name?.trim() || `NPC ${idx + 1}`, () => {
      if (state.gm.npcs.length <= 1) return;
      state.gm.npcs.splice(idx, 1);
      ctx.saveStateToStorage();
      renderGmNpcs();
    }, npcs.length <= 1);

    const fieldGrid = document.createElement('div');
    fieldGrid.className = 'fieldGrid gmFieldGrid';

    const nameField = document.createElement('label');
    nameField.className = 'field';
    const nameLabel = document.createElement('span');
    nameLabel.textContent = 'Name';
    const nameInput = document.createElement('input');
    nameInput.type = 'text';
    nameInput.value = npc.name || '';
    nameInput.addEventListener('change', () => {
      npc.name = nameInput.value;
      ctx.saveStateToStorage();
      renderGmNpcs();
    });
    nameField.appendChild(nameLabel);
    nameField.appendChild(nameInput);
    fieldGrid.appendChild(nameField);

    const roleField = document.createElement('label');
    roleField.className = 'field';
    const roleLabel = document.createElement('span');
    roleLabel.textContent = 'Role / Affiliation';
    const roleInput = document.createElement('input');
    roleInput.type = 'text';
    roleInput.value = npc.role || '';
    roleInput.placeholder = 'e.g., AEGIS Agent, Parent, Rival';
    roleInput.addEventListener('change', () => {
      npc.role = roleInput.value;
      ctx.saveStateToStorage();
    });
    roleField.appendChild(roleLabel);
    roleField.appendChild(roleInput);
    fieldGrid.appendChild(roleField);

    card.appendChild(fieldGrid);

    const influenceField = document.createElement('label');
    influenceField.className = 'field small';
    const influenceCheckbox = document.createElement('input');
    influenceCheckbox.type = 'checkbox';
    influenceCheckbox.checked = Boolean(npc.influence);
    influenceCheckbox.addEventListener('change', () => {
      npc.influence = influenceCheckbox.checked;
      ctx.saveStateToStorage();
    });
    const influenceLabel = document.createElement('span');
    influenceLabel.textContent = 'Holds Influence over PCs';
    influenceField.appendChild(influenceCheckbox);
    influenceField.appendChild(influenceLabel);
    card.appendChild(influenceField);

    const notesField = document.createElement('label');
    notesField.className = 'field';
    const notesLabel = document.createElement('span');
    notesLabel.textContent = 'Notes';
    const notesInput = document.createElement('textarea');
    notesInput.rows = 2;
    notesInput.value = npc.notes || '';
    notesInput.addEventListener('change', () => {
      npc.notes = notesInput.value;
      ctx.saveStateToStorage();
    });
    notesField.appendChild(notesLabel);
    notesField.appendChild(notesInput);
    card.appendChild(notesField);

    root.appendChild(card);
  });
}

function renderGmLocations() {
  if (!ctx.els.gmLocations) return;
  const state = getRuntimeState();
  ensureGmState(state);
  const root = ctx.els.gmLocations;
  root.replaceChildren();

  const locations = Array.isArray(state.gm?.locations) ? state.gm.locations : [];

  makeGmToolbar(root, 'Add Location', () => {
    state.gm.locations.push(defaultLocation());
    ctx.saveStateToStorage();
    renderGmLocations();
  });

  locations.forEach((location, idx) => {
    const card = document.createElement('div');
    card.className = 'gmCard';

    makeGmCardHeader(card, location.name?.trim() || `Location ${idx + 1}`, () => {
      if (state.gm.locations.length <= 1) return;
      state.gm.locations.splice(idx, 1);
      ctx.saveStateToStorage();
      renderGmLocations();
    }, locations.length <= 1);

    const nameField = document.createElement('label');
    nameField.className = 'field';
    const nameLabel = document.createElement('span');
    nameLabel.textContent = 'Location Name';
    const nameInput = document.createElement('input');
    nameInput.type = 'text';
    nameInput.value = location.name || '';
    nameInput.addEventListener('change', () => {
      location.name = nameInput.value;
      ctx.saveStateToStorage();
      renderGmLocations();
    });
    nameField.appendChild(nameLabel);
    nameField.appendChild(nameInput);
    card.appendChild(nameField);

    const descField = document.createElement('label');
    descField.className = 'field';
    const descLabel = document.createElement('span');
    descLabel.textContent = 'Description / Vibe';
    const descInput = document.createElement('textarea');
    descInput.rows = 2;
    descInput.value = location.description || '';
    descInput.addEventListener('change', () => {
      location.description = descInput.value;
      ctx.saveStateToStorage();
    });
    descField.appendChild(descLabel);
    descField.appendChild(descInput);
    card.appendChild(descField);

    const moveField = document.createElement('label');
    moveField.className = 'field';
    const moveLabel = document.createElement('span');
    moveLabel.textContent = 'Custom Environmental Move';
    const moveInput = document.createElement('textarea');
    moveInput.rows = 2;
    moveInput.value = location.customMove || '';
    moveInput.placeholder = 'e.g., When you fight in the museum, collateral damage is devastating.';
    moveInput.addEventListener('change', () => {
      location.customMove = moveInput.value;
      ctx.saveStateToStorage();
    });
    moveField.appendChild(moveLabel);
    moveField.appendChild(moveInput);
    card.appendChild(moveField);

    const factionField = document.createElement('label');
    factionField.className = 'field';
    const factionLabel = document.createElement('span');
    factionLabel.textContent = 'Controlling Faction / NPC';
    const factionInput = document.createElement('input');
    factionInput.type = 'text';
    factionInput.value = location.faction || '';
    factionInput.addEventListener('change', () => {
      location.faction = factionInput.value;
      ctx.saveStateToStorage();
    });
    factionField.appendChild(factionLabel);
    factionField.appendChild(factionInput);
    card.appendChild(factionField);

    root.appendChild(card);
  });
}

function renderGmPanicButton() {
  if (!ctx.els.gmPanicButton) return;
  const root = ctx.els.gmPanicButton;
  root.replaceChildren();

  const toolbar = document.createElement('div');
  toolbar.className = 'gmToolbar';
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'btn primary';
  btn.textContent = '⚡ Generate Hard Move (Panic Button)';
  btn.addEventListener('click', () => {
    const move = GM_HARD_MOVES[Math.floor(Math.random() * GM_HARD_MOVES.length)];
    ctx.showToast(`🎲 Hard Move: "${move}"`);
  });
  toolbar.appendChild(btn);
  root.appendChild(toolbar);
}

function renderGmTools() {
  renderGmVillains();
  renderGmArcs();
  renderGmHooks();
  renderGmSession1();
  renderGmNpcs();
  renderGmLocations();
  renderGmPanicButton();
}

export {
  applyHookTemplate, getPlaybookLabelForGm,
  makeGmToolbar, makeGmCardHeader,
  renderGmVillains, renderGmArcs, renderGmHooks, renderGmSession1,
  renderGmNpcs, renderGmLocations, renderGmPanicButton, renderGmTools,
};
