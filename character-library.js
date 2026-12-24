export const LIBRARY_KEY = 'masks_character_library_v1';
export const LEGACY_BACKUP_KEY = 'masks_character_before_library_v1';

function isRecord(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function parseLibrary(raw) {
  const library = JSON.parse(raw);
  if (!isRecord(library) || library.version !== 1 || typeof library.activeId !== 'string'
    || !Array.isArray(library.characters) || !library.characters.length) {
    throw new Error('The character library has an invalid or unsupported format.');
  }
  const ids = new Set();
  for (const entry of library.characters) {
    if (!isRecord(entry) || typeof entry.id !== 'string' || !entry.id
      || ids.has(entry.id) || !isRecord(entry.character)) {
      throw new Error('The character library contains an invalid entry.');
    }
    ids.add(entry.id);
  }
  if (!ids.has(library.activeId)) throw new Error('The active character is missing from the library.');
  return library;
}

export function createCharacterLibrary(storage, legacyKey, makeId) {
  let raw = null;
  let library = null;

  function commit(next) {
    if (storage.getItem(LIBRARY_KEY) !== raw) {
      throw new Error('The character library changed in another tab. Export any unsaved changes and reload.');
    }
    const serialized = JSON.stringify(next);
    storage.setItem(LIBRARY_KEY, serialized);
    library = next;
    raw = serialized;
  }

  function newEntry(character) {
    let id = makeId();
    if (typeof id !== 'string' || !id || library?.characters.some((entry) => entry.id === id)) {
      throw new Error('Could not generate a unique character ID.');
    }
    return { id, character: structuredClone(character) };
  }

  return {
    load(initialCharacter) {
      raw = storage.getItem(LIBRARY_KEY);
      if (raw !== null) {
        library = parseLibrary(raw);
      } else {
        const legacy = storage.getItem(legacyKey);
        if (legacy !== null && storage.getItem(LEGACY_BACKUP_KEY) === null) {
          storage.setItem(LEGACY_BACKUP_KEY, legacy);
        }
        const entry = newEntry(initialCharacter);
        commit({ version: 1, activeId: entry.id, characters: [entry] });
      }
      return this.active();
    },
    active() {
      return structuredClone(library.characters.find((entry) => entry.id === library.activeId).character);
    },
    list() {
      return library.characters.map((entry) => ({
        id: entry.id,
        name: entry.character.characterName || entry.character.heroName || 'Unnamed Character',
        playbook: entry.character.playbook || '',
        active: entry.id === library.activeId,
      }));
    },
    save(character) {
      commit({
        ...library,
        characters: library.characters.map((entry) => entry.id === library.activeId
          ? { ...entry, character: structuredClone(character) } : entry),
      });
    },
    add(character) {
      const entry = newEntry(character);
      commit({ ...library, activeId: entry.id, characters: [...library.characters, entry] });
    },
    switchTo(id, currentCharacter, validate = () => {}) {
      const target = library.characters.find((entry) => entry.id === id);
      if (!target) throw new Error('That character no longer exists.');
      if (id === library.activeId) return structuredClone(currentCharacter);
      const nextCharacter = structuredClone(target.character);
      nextCharacter.gm = structuredClone(currentCharacter.gm);
      validate(nextCharacter);
      commit({
        ...library,
        activeId: id,
        characters: library.characters.map((entry) => {
          if (entry.id === library.activeId) return { ...entry, character: structuredClone(currentCharacter) };
          if (entry.id === id) return { ...entry, character: structuredClone(nextCharacter) };
          return entry;
        }),
      });
      return nextCharacter;
    },
    remove(id) {
      if (id === library.activeId) throw new Error('Switch characters before deleting the active character.');
      if (!library.characters.some((entry) => entry.id === id)) throw new Error('That character no longer exists.');
      commit({ ...library, characters: library.characters.filter((entry) => entry.id !== id) });
    },
    exportLibrary() {
      return {
        format: 'mask-on-library',
        version: 1,
        exportedAt: new Date().toISOString(),
        activeId: library.activeId,
        characters: structuredClone(library.characters),
      };
    },
    importLibrary(payload, sanitizeCharacter = (c) => c) {
      if (!isRecord(payload) || payload.version !== 1 || !Array.isArray(payload.characters) || !payload.characters.length) {
        throw new Error('Invalid library backup file.');
      }
      const seen = new Set();
      const cleaned = [];
      for (const entry of payload.characters) {
        if (!isRecord(entry) || !isRecord(entry.character)) {
          throw new Error('Library backup contains an invalid character entry.');
        }
        let id = typeof entry.id === 'string' && entry.id.trim() ? entry.id.trim() : makeId();
        if (seen.has(id)) id = makeId();
        seen.add(id);
        cleaned.push({ id, character: structuredClone(sanitizeCharacter(entry.character)) });
      }
      const activeId = seen.has(payload.activeId) ? payload.activeId : cleaned[0].id;
      commit({ version: 1, activeId, characters: cleaned });
      return this.active();
    },
  };
}
