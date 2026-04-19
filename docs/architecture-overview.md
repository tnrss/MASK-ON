# Architecture Overview

MASK-ON is a local-first browser app built with static HTML, CSS, and ES modules.

## Runtime Layers

1. Entry and orchestration
- app.js initializes data, binds events, coordinates rendering, and owns view transitions.

2. Domain constants
- constants.js defines labels, moves metadata, playbook prompts, and UI constants.

3. Runtime data and state modules
- data.js owns loaded masks_game_data.json in module scope.
- state.js defines canonical character state shape, defaults, and normalization utilities.

4. Mechanics and roll logic
- mechanics.js provides reusable utility helpers.
- roll.js contains move lookup and roll modifier calculations.

5. UI modules
- ui/rules-reference.js renders Rules and GM reference panels.
- ui/playbook-edge.js renders playbook-specific trackers and controls.
- ui/roll-panel.js renders pre-roll/roll-resolution interactions.
- ui/gm-tools.js renders GM tracking tools.
- ui/context.js provides callback/context wiring for UI modules.

## Current Consolidation Status

- rules-reference module is integrated.
- data module ownership is integrated for gameData.
- state/roll/ui modules are present but not yet fully wired as the single source of truth across app.js.

## Guiding Refactor Rule

Each concern should have one canonical owner:
- game data: data.js
- mutable state + normalization: state.js
- roll math: roll.js
- cross-cutting helpers: mechanics.js
- panel renderers: ui/* modules
