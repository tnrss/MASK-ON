import {
  LABEL_DISPLAY,
  BEACON_DRIVES, BRAIN_SHAME_OPTIONS, DOOMED_DOOMSIGNS,
  NOVA_FLARES, PROTEGE_RESOURCES, SCION_RESPECT_ROLES,
} from '../constants.js';
import { gameData } from '../data.js';
import { clampLabel } from '../mechanics.js';
import { state, ensurePlaybookDataDefaults } from '../state.js';
import { ctx } from './context.js';
import { renderPreRoll, markPotential } from './roll-panel.js';

function renderPlaybookEdgeArea() {
  const pb = gameData?.playbooks?.[state.playbook];
  if (!pb) {
    const empty = document.createElement('div');
    empty.className = 'muted';
    empty.textContent = 'No playbook loaded.';
    ctx.els.playbookEdgeArea.replaceChildren(empty);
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
        ctx.saveStateToStorage();
      });

      const btn = document.createElement('button');
      btn.className = 'btn secondary';
      btn.type = 'button';
      btn.textContent = 'Apply +1';
      btn.addEventListener('click', () => {
        const k = sel.value;
        const before = Number(state.labels[k] ?? 0);
        state.labels[k] = clampLabel(before + 1);
        ctx.saveStateToStorage();
        ctx.renderLabels();
        renderPreRoll();

        state.creation.playbookId = state.playbook;
        state.creation.addOneDone = true;
        ctx.saveStateToStorage();
        renderPlaybookEdgeArea();

        if (before + 1 !== state.labels[k]) {
          ctx.showToast('Label capped. You must mark a Condition.');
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
      ctx.saveStateToStorage();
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
        ctx.saveStateToStorage();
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
        ctx.saveStateToStorage();
        ctx.renderLabels();
        renderPreRoll();
        renderPlaybookEdgeArea();
      } catch (e) {
        ctx.showToast(`Could not import partner: ${e?.message || 'unknown error'}`);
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
          ctx.showToast('Choose different labels for up/down.');
          return;
        }
        ctx.shiftLabel(up.value, down.value);
        state.joined.shifted = true;
        ctx.saveStateToStorage();
        renderPlaybookEdgeArea();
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
      ctx.saveStateToStorage();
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
        ctx.showToast('No conditions are currently marked.');
        return;
      }
      const names = marked.map(([k]) => (gameData?.system?.conditions?.[k]?.name ?? k));
      const picked = window.prompt(`Clear which condition?\n\n${names.join('\n')}`, names[0]);
      if (!picked) return;
      const entry = marked.find(([k]) => (gameData?.system?.conditions?.[k]?.name ?? k) === picked) || marked.find(([k]) => k === picked);
      if (!entry) return;
      state.conditions[entry[0]] = false;
      ctx.saveStateToStorage();
      ctx.renderConditions();
      renderPreRoll();
    };

    const strikeDrive = (id) => {
      if (!active.includes(id)) return;
      state.beacon.activeDriveIds = active.filter((x) => x !== id);
      if (!struck.has(id)) state.beacon.struckDriveIds = [...state.beacon.struckDriveIds, id];
      ctx.saveStateToStorage();
      renderPlaybookEdgeArea();

      if (state.beacon.strikeReward === 'clear_condition') {
        maybeClearCondition();
      } else if (state.beacon.strikeReward === 'potential') {
        ctx.showToast('Drive struck out. Reminder: mark potential.');
      } else {
        ctx.showToast('Drive struck out. Reminder: take Influence over someone involved.');
      }

      if ((state.beacon.struckDriveIds || []).length >= total) {
        ctx.showToast('All Beacon drives are struck out. Change playbooks, retire from the life, or become a paragon of the city.');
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
        ctx.saveStateToStorage();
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
        ctx.saveStateToStorage();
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
      ctx.saveStateToStorage();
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
      ctx.saveStateToStorage();
    });

    addTextInput('Rival', state.bull.rival, (v) => {
      state.bull.rival = v;
      ctx.saveStateToStorage();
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
        ctx.saveStateToStorage();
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
      ctx.saveStateToStorage();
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
        ctx.saveStateToStorage();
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
      ctx.saveStateToStorage();
      renderPlaybookEdgeArea();
    });
    wrap.appendChild(clear);

    addHeading('Doomsigns');

    const doomsignsList = document.createElement('div');
    doomsignsList.className = 'movesChecklist';
    doomsignsList.style.marginTop = '8px';

    for (const sign of DOOMED_DOOMSIGNS) {
      const row = document.createElement('label');
      row.className = 'moveCheck';

      const cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.checked = Boolean(state.doomed.doomsigns?.[sign.key]);
      cb.addEventListener('change', () => {
        state.doomed.doomsigns = { ...(state.doomed.doomsigns || {}), [sign.key]: cb.checked };
        ctx.saveStateToStorage();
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

    renderStringListEditor(
      'Custom Doomsigns',
      state.doomed.doomsigns?.custom || [],
      (next) => {
        state.doomed.doomsigns = { ...(state.doomed.doomsigns || {}), custom: next };
        ctx.saveStateToStorage();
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
        ctx.saveStateToStorage();
      });
    }

    addHeading('Downsides');
    for (let i = 0; i < 2; i += 1) {
      addTextInput(`Downside ${i + 1}`, state.doomed.sanctuary.downsides[i], (v) => {
        const next = [...state.doomed.sanctuary.downsides];
        next[i] = v;
        state.doomed.sanctuary.downsides = next;
        ctx.saveStateToStorage();
      });
    }

    addTextarea('Notes (optional)', state.doomed.sanctuary.notes, (v) => {
      state.doomed.sanctuary.notes = v;
      ctx.saveStateToStorage();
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
        ctx.saveStateToStorage();
      });

      role.addEventListener('change', () => {
        const next = [...state.harbinger.connections];
        next[i] = { ...next[i], futureRole: role.value };
        state.harbinger.connections = next;
        ctx.saveStateToStorage();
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
        ctx.saveStateToStorage();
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
    addTextInput('Future Self', state.innocent.futureSelf, (v) => {
      state.innocent.futureSelf = v;
      ctx.saveStateToStorage();
    });
  }

  if (state.playbook === 'the_janus') {
    addHeading('Janus');
    addTextInput('Secret Identity', state.janus.secretIdentity, (v) => {
      state.janus.secretIdentity = v;
      ctx.saveStateToStorage();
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
        ctx.saveStateToStorage();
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
          ctx.saveStateToStorage();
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
        ctx.saveStateToStorage();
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
      ctx.saveStateToStorage();
    });

    renderStringListEditor(
      'Legacy members',
      state.legacy.members,
      (next) => {
        state.legacy.members = next;
        ctx.saveStateToStorage();
      },
      'Add legacy member...',
      { minItems: 2, maxItems: 4, itemName: 'Member' },
    );
  }

  if (state.playbook === 'the_newborn') {
    addHeading('Lessons');

    const list = document.createElement('div');
    list.className = 'movesChecklist';
    list.style.marginTop = '8px';

    for (let i = 0; i < 4; i += 1) {
      const row = document.createElement('div');
      row.className = 'moveCheck';

      const left = document.createElement('div');
      left.className = 'muted';
      left.textContent = `Lesson ${i + 1}`;

      const right = document.createElement('div');
      right.style.display = 'grid';
      right.style.gap = '8px';

      const mentor = document.createElement('input');
      mentor.type = 'text';
      mentor.placeholder = 'Who taught you?';
      mentor.value = (state.newborn.lessons[i]?.mentor ?? '').toString();

      const lesson = document.createElement('input');
      lesson.type = 'text';
      lesson.placeholder = 'What did they teach you?';
      lesson.value = (state.newborn.lessons[i]?.lesson ?? '').toString();

      mentor.addEventListener('change', () => {
        const next = [...state.newborn.lessons];
        next[i] = { ...next[i], mentor: mentor.value };
        state.newborn.lessons = next;
        ctx.saveStateToStorage();
      });

      lesson.addEventListener('change', () => {
        const next = [...state.newborn.lessons];
        next[i] = { ...next[i], lesson: lesson.value };
        state.newborn.lessons = next;
        ctx.saveStateToStorage();
      });

      right.appendChild(mentor);
      right.appendChild(lesson);

      row.appendChild(left);
      row.appendChild(right);
      list.appendChild(row);
    }

    wrap.appendChild(list);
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
      ctx.saveStateToStorage();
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
          ctx.showToast('Choose up to four flares.');
          return;
        }

        const targetIdx = byId.get(flare.id);
        if (targetIdx == null) return;

        next[targetIdx] = { ...next[targetIdx], checked: cb.checked };
        state.nova.flares = next;
        ctx.saveStateToStorage();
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
      ctx.saveStateToStorage();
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
          ctx.showToast('Choose exactly two resources.');
          return;
        }
        next[i] = cb.checked;
        state.protege.resources = next;
        ctx.saveStateToStorage();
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
      ctx.saveStateToStorage();
    });
  }

  if (state.playbook === 'the_nomad') {
    renderStringListEditor(
      'Past Encounters',
      state.nomad.pastFactions,
      (next) => {
        state.nomad.pastFactions = next;
        ctx.saveStateToStorage();
      },
      'Add a faction...',
      { itemName: 'Faction', hint: "Track the intergalactic or dimensional factions you've run from." },
    );

    addHeading('Putting Down Roots');
    addHint('Track your Influence given out (max 6). Note: Reject Influence is at -2 by default for the Nomad (applied automatically in rolls).');

    addNumberInput('Influence given out (0–6)', state.nomad.influenceGivenOut, (v) => {
      state.nomad.influenceGivenOut = Math.max(0, Math.min(6, Math.floor(Number(v) || 0)));
      ctx.saveStateToStorage();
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
        ctx.saveStateToStorage();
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
        ctx.saveStateToStorage();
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
        ctx.saveStateToStorage();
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
          ctx.saveStateToStorage();
          renderPlaybookEdgeArea();

          if (was < 4 && value === 4) {
            ctx.showToast('Respect track filled. Reminder: the first time you reach 4 Respect on an individual, take an advancement.');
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
        ctx.saveStateToStorage();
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
    renderChecklistEditor('Audience Demands', state.star.audience, (next) => {
      state.star.audience = next;
      ctx.saveStateToStorage();
    }, 'Add a demand...');
  }

  if (wrap.childNodes.length === 0) {
    const msg = document.createElement('div');
    msg.className = 'muted';
    msg.textContent = `${pb.name} trackers: none configured yet.`;
    wrap.appendChild(msg);
  }

  ctx.els.playbookEdgeArea.replaceChildren();
  ctx.els.playbookEdgeArea.appendChild(wrap);
}

export { renderPlaybookEdgeArea };
