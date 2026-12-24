import { joinedPartnerMoves } from './playbook-sheet.js';

export function getSheetMoves(character, gameData, borrowedSlots, filter = '') {
  const selected = new Set(Array.isArray(character.selectedMoves) ? character.selectedMoves : []);
  const playbooks = gameData?.playbooks || {};
  const current = (playbooks[character.playbook]?.playbook_moves || [])
    .filter((move) => selected.has(move.id));
  const borrowed = (character.otherPlaybookMoves || [])
    .slice(0, borrowedSlots)
    .map(({ playbookId, moveId }) => {
      const move = playbooks[playbookId]?.playbook_moves?.find((item) => item.id === moveId);
      return move ? { ...move, id: `other::${playbookId}::${moveId}` } : null;
    })
    .filter(Boolean);
  const query = filter.trim().toLocaleLowerCase();
  return [...current, ...borrowed, ...joinedPartnerMoves(character, gameData)]
    .filter((move) => typeof move.name === 'string' && move.name.toLocaleLowerCase().includes(query));
}
