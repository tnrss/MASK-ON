# Architecture Overview

MASK-ON is a 100% local, offline-first browser app built with static HTML, CSS, and ES modules for in-person tabletop play.

## Runtime Layers

1. **Entry & Orchestration**
   - `app.js` initializes game data, binds events, manages debounced local autosave, coordinates view transitions (`home`, `create`, `play`, `gm`), and renders the interactive Playbook Spread and live `2d6 +X` move modifier cards.
2. **Domain Constants & Playbook Definitions**
   - `constants.js` defines Labels, canonical Special/Playbook moves, Label overrides, playbook metadata (`PLAYBOOK_METADATA`), tailored backstory/narrative prompts, advancements, and GM catalogs.
   - `playbook-sheet.js` defines per-playbook custom fields and Joined partner-move helpers.
3. **Runtime Data & State Modules**
   - `data.js` owns loaded `masks_game_data.json` in module scope.
   - `state.js` defines canonical character state shape, defaults, Adult Move slot helpers, and normalization utilities (`sanitizeExternalState`, `ensurePlaybookDataDefaults`).
   - `character-library.js` manages multi-character localStorage persistence and cross-tab conflict detection.
   - `character-pdf.js` generates clean, playbook-scoped printable PDF snapshots locally.
4. **Mechanics & Modifier Logic**
   - `mechanics.js` provides pure helpers (Label shift planning, Potential marking, clamping).
   - `roll.js` owns move lookup (`getMoveById`), shared Label override resolution (`getLabelOverrideInfo`, `getActiveLabelForMove`), and live modifier computation (`getRollContext`).
   - `sheet-moves.js` resolves selected, borrowed, and Joined partner moves for sheet display.
5. **UI Modules (`ui/`)**
   - `ui/character-builder.js` renders the 5-step Guided Character Builder (Playbook Gallery, Ability suggestion chips, starting `+1` Label bonus, and creation progress checklist).
   - `ui/playbook-spotlight.js` renders the pinned Playbook Resource strip on the Play tab for all 20 playbooks.
   - `ui/rules-reference.js` renders the searchable Rules Reference (Basic, Special, Team, Influence, Conditions, End of Session, Adult) and GM reference panels.
   - `ui/gm-tools.js` renders local GM villain, arc, hook, NPC, location, and Session 1 trackers.
   - `ui/context.js` provides shared UI callback/element context wiring.
