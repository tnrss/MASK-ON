# GM Tools Architecture

GM tools are rendered inside the GM view panel and persist through the same localStorage character payload.

## State Shape

The GM subtree is stored under state.gm and is intended to include:

- villains: repeatable villain cards
- arcs: repeatable arc cards
- hooks: repeatable hook cards
- session1: first-session prompt/incident entries
- npcs: supporting cast cards
- locations: location cards

## Rendering Model

GM tools use container-level re-rendering:

1. Clear section container.
2. Recreate controls and cards from state.
3. Bind event listeners for each control.
4. Persist to localStorage on each mutation.

## Interaction Patterns

- Add/remove card actions for repeatable sections.
- Progressive disclosure for subtype and conditional move details.
- Prompt/reference rendering sourced from constants and game data.
- Panic-button style random hard move generation.

## Integration Contract

- app.js should call GM tools render entrypoint during renderAll.
- ui/context.js should provide callback hooks (save, toast, shared render callbacks).
- state normalization should guarantee state.gm exists with safe defaults.
