# State Lifecycle

This document describes how character state is loaded, normalized, rendered, and persisted.

## Load Path

1. App startup loads localStorage payload from masks_character.
2. Parsed payload is normalized against default state shape.
3. Playbook-specific defaults and migrations are applied.
4. Render pipeline hydrates UI fields from normalized state.

## Mutation Path

1. User edits form controls or activates actions.
2. Event handlers mutate in-memory state.
3. State is persisted to localStorage.
4. Targeted renderer or full renderAll updates visible UI.

## Export Path

1. State is deep-cloned for export.
2. Schema version is attached.
3. JSON blob is downloaded to user machine.

## Import Path

1. Uploaded JSON is parsed.
2. Parsed value is normalized using the same load path logic.
3. In-memory state is replaced with normalized value.
4. UI re-renders and persisted storage is updated.

## Invariants

- Labels are clamped to supported range.
- Conditions are normalized to booleans.
- Playbook edge trackers are always present with safe defaults.
- Unknown or legacy fields are tolerated and degraded safely.
