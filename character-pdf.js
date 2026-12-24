import { PLAYBOOK_SHEETS } from './playbook-sheet.js';
import {
  STANDARD_ADVANCEMENTS,
  ADULT_ADVANCEMENTS,
  LABEL_DISPLAY,
} from './constants.js';

const ALL_TRACKER_KEYS = new Set([
  'beacon', 'brain', 'bull', 'doomed', 'harbinger', 'innocent', 'janus',
  'joined', 'legacy', 'newborn', 'nomad', 'nova', 'protege', 'reformed',
  'scion', 'soldier', 'star',
]);

const INTERNAL_IGNORED_KEYS = new Set([
  'gm', 'version', 'playbook', 'playbookFields',
  'creation', 'diceMode', 'labelChoiceByBasicMove',
  'houseRulesAdultMoveOverride', 'rejectInfluenceTargetId',
  'rejectInfluenceTargetName', 'advancementChoices',
]);

function fieldName(value) {
  return value
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/[_-]+/g, ' ')
    .replace(/^./, (letter) => letter.toUpperCase());
}

function resolveMoveLabel(playbookId, moveId, gameData) {
  if (!gameData?.playbooks) return moveId;
  const move = gameData.playbooks[playbookId]?.playbook_moves?.find((m) => m.id === moveId);
  if (!move) return moveId;
  return move.description ? `${move.name} — ${move.description}` : move.name;
}

export function characterPdfFields(character, playbookName, gameData = null) {
  const fields = [{ name: 'Playbook', value: playbookName || character.playbook || '' }];
  const activeTrackerKey = character.playbook ? character.playbook.replace(/^the_/, '') : '';
  const playbook = PLAYBOOK_SHEETS[character.playbook];

  for (const [key, label] of playbook?.fields || []) {
    const value = character.playbookFields?.[character.playbook]?.[key];
    if (typeof value === 'string' && value.trim()) fields.push({ name: label, value, section: 'Playbook fields' });
  }

  function visit(value, path) {
    if (value === null || value === undefined) return;
    if (typeof value === 'string' && !value.trim()) return;
    if (Array.isArray(value)) {
      if (!value.length) return;
      value.forEach((item, index) => visit(item, `${path} ${index + 1}`));
    } else if (typeof value === 'object') {
      for (const [key, item] of Object.entries(value)) {
        visit(item, path ? `${path} / ${fieldName(key)}` : fieldName(key));
      }
    } else {
      fields.push({ name: path, value: typeof value === 'boolean' ? (value ? 'Yes' : 'No') : String(value) });
    }
  }

  for (const [key, value] of Object.entries(character)) {
    if (INTERNAL_IGNORED_KEYS.has(key)) continue;

    // Exclude the other 19 playbooks' default tracker objects when a playbook is selected.
    if (ALL_TRACKER_KEYS.has(key) && activeTrackerKey && key !== activeTrackerKey) continue;

    if (key === 'labels' && value && typeof value === 'object') {
      for (const [lKey, lVal] of Object.entries(value)) {
        if (lKey === 'soldier' && character.playbook !== 'the_soldier') continue;
        const num = Number(lVal ?? 0) || 0;
        fields.push({ name: `Labels / ${LABEL_DISPLAY[lKey] || fieldName(lKey)}`, value: num >= 0 ? `+${num}` : String(num) });
      }
      continue;
    }

    if (key === 'conditions' && value && typeof value === 'object') {
      const marked = Object.entries(value).filter(([, v]) => Boolean(v)).map(([k]) => fieldName(k));
      fields.push({ name: 'Conditions', value: marked.length ? marked.join(', ') : 'None' });
      continue;
    }

    if (key === 'potentialTrack' && Array.isArray(value)) {
      const count = value.filter(Boolean).length;
      fields.push({ name: 'Potential', value: `${count}/${value.length}` });
      continue;
    }

    if (key === 'selectedMoves' && Array.isArray(value)) {
      if (value.length) {
        value.forEach((moveId, idx) => {
          fields.push({
            name: `Selected moves ${idx + 1}`,
            value: resolveMoveLabel(character.playbook, moveId, gameData),
          });
        });
      }
      continue;
    }

    if (key === 'otherPlaybookMoves' && Array.isArray(value)) {
      value.forEach((entry, idx) => {
        if (!entry?.playbookId || !entry?.moveId) return;
        const pbLabel = gameData?.playbooks?.[entry.playbookId]?.name || fieldName(entry.playbookId);
        fields.push({
          name: `Other playbook moves ${idx + 1}`,
          value: `[${pbLabel}] ${resolveMoveLabel(entry.playbookId, entry.moveId, gameData)}`,
        });
      });
      continue;
    }

    if (key === 'unlockedAdultMoves' && Array.isArray(value)) {
      value.forEach((moveId, idx) => {
        const move = gameData?.adult_moves?.[moveId];
        fields.push({
          name: `Unlocked adult moves ${idx + 1}`,
          value: move ? (move.description ? `${move.name} — ${move.description}` : move.name) : moveId,
        });
      });
      continue;
    }

    if (key === 'advancements' && value && typeof value === 'object') {
      const stdTaken = (Array.isArray(value.standard) ? value.standard : [])
        .map((checked, idx) => (checked ? (STANDARD_ADVANCEMENTS[idx] || `Standard ${idx + 1}`) : null))
        .filter(Boolean);
      const adultTaken = (Array.isArray(value.adult) ? value.adult : [])
        .map((checked, idx) => (checked ? (ADULT_ADVANCEMENTS[idx] || `Adult ${idx + 1}`) : null))
        .filter(Boolean);
      if (stdTaken.length) fields.push({ name: 'Advancements (Standard)', value: stdTaken.join('; ') });
      if (adultTaken.length) fields.push({ name: 'Advancements (Adult)', value: adultTaken.join('; ') });
      continue;
    }

    if (key === 'advancementsExtraByPlaybook' && value && typeof value === 'object') {
      const extras = Array.isArray(value[character.playbook]) ? value[character.playbook] : [];
      const taken = extras.filter((item) => item?.checked && item?.text).map((item) => item.text);
      if (taken.length) fields.push({ name: 'Advancements (Playbook)', value: taken.join('; ') });
      continue;
    }

    visit(value, fieldName(key));
  }
  return fields;
}

export function pdfSheetSections(character, playbookName, gameData = null) {
  const sections = [
    { title: 'Identity', fields: [] },
    { title: 'Labels & Conditions', fields: [] },
    { title: 'Playbook fields', fields: [] },
    { title: 'Playbook tracker', fields: [] },
    { title: 'Moves & growth', fields: [] },
    { title: 'Story & connections', fields: [] },
    { title: 'Other saved fields', fields: [] },
  ];
  const tracker = character.playbook?.replace(/^the_/, '');
  const sectionFor = (field) => {
    if (field.section === 'Playbook fields') return 2;
    if (/^(Playbook|Character name|Hero name|Real name)$/.test(field.name)) return 0;
    if (/^(Labels|Conditions|Locked labels|Team pool)\b/.test(field.name)) return 1;
    if (tracker && field.name.toLowerCase().startsWith(tracker)) return 3;
    if (/^(Selected moves|Other playbook moves|Unlocked adult moves|Potential|Advancements|Moment|Forward|Ongoing)\b/.test(field.name)) return 4;
    if (/^(Look|Abilities|Backstory|Team history|Relationships|Influence|Notes|End of session)\b/.test(field.name)) return 5;
    return 6;
  };
  for (const field of characterPdfFields(character, playbookName, gameData)) sections[sectionFor(field)].fields.push(field);
  return sections.filter((section) => section.fields.length);
}

export function wrapPdfText(text, measure, maxWidth) {
  const lines = [];
  for (const paragraph of String(text).replace(/\r\n?/g, '\n').split('\n')) {
    let current = '';
    for (const character of Array.from(paragraph.replace(/\t/g, '    '))) {
      const next = current + character;
      if (measure(next) > maxWidth) {
        if (!current) throw new Error('A character is too wide to fit on the PDF page.');
        lines.push(current);
        current = character;
      } else {
        current = next;
      }
    }
    lines.push(current);
  }
  return lines;
}

export async function createCharacterPdf({ character, playbookName, gameData = null, pdfLib, fontkit, fontBytes }) {
  if (!pdfLib?.PDFDocument || !fontkit || !fontBytes) throw new Error('PDF generation resources are unavailable.');
  const pdf = await pdfLib.PDFDocument.create();
  pdf.registerFontkit(fontkit);
  const font = await pdf.embedFont(fontBytes, { subset: true });
  const sections = pdfSheetSections(character, playbookName, gameData);
  const fields = sections.flatMap((section) => section.fields);
  const supported = new Set(font.getCharacterSet());
  for (const { name, value } of fields) {
    for (const ch of Array.from(`${name}${value}`)) {
      const code = ch.codePointAt(0);
      if (ch !== '\n' && ch !== '\r' && ch !== '\t' && !supported.has(code)) {
        throw new Error(`The PDF font cannot display U+${code.toString(16).toUpperCase()} in ${name}. Export JSON to preserve this content.`);
      }
    }
  }

  const width = 612;
  const height = 792;
  const margin = 44;
  const fontSize = 10;
  const lineHeight = 14;
  let page;
  let y;
  let pageNumber = 0;

  function addPage() {
    page = pdf.addPage([width, height]);
    pageNumber += 1;
    page.drawRectangle({ x: 0, y: height - 90, width, height: 90, color: pdfLib.rgb(0.08, 0.15, 0.25) });
    page.drawText('MASK-ON / CHARACTER SHEET', { x: margin, y: height - 33, size: 10, font, color: pdfLib.rgb(0.72, 0.89, 1) });
    page.drawText(playbookName || character.playbook || 'Character', { x: margin, y: height - 60, size: 21, font, color: pdfLib.rgb(1, 1, 1) });
    page.drawText(String(pageNumber), { x: width - margin - 12, y: 25, size: 9, font });
    y = height - margin;
    y -= 65;
  }

  function line(text, size = fontSize, continuation = '') {
    if (y < margin + lineHeight) {
      addPage();
      if (continuation) {
        page.drawText(`${continuation} (continued)`, { x: margin, y, size: 12, font, color: pdfLib.rgb(0.1, 0.3, 0.5) });
        y -= 24;
      }
    }
    if (text) page.drawText(text, { x: margin, y, size, font, color: pdfLib.rgb(0.12, 0.16, 0.21) });
    y -= lineHeight;
  }

  addPage();
  for (const section of sections) {
    if (y < margin + 65) addPage();
    y -= 7;
    line(section.title, 13, section.title);
    for (const { name, value } of section.fields) {
      const text = `${name}: ${value}`;
      for (const part of wrapPdfText(text, (s) => font.widthOfTextAtSize(s, fontSize), width - margin * 2)) {
        line(part, fontSize, `${section.title} / ${name}`);
      }
      y -= 3;
    }
  }
  return pdf.save();
}
