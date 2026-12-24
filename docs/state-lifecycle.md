# State Lifecycle

This document describes how character state is loaded, normalized, rendered, and persisted.

## Load Path

1. App startup reads the active character from the local character library.
2. On first use, the previous `masks_character` payload is migrated into the library and a backup is kept under `masks_character_before_library_v1`.
3. Parsed payload is normalized against the default state shape; newer unsupported schema versions are rejected.
4. Playbook-specific defaults and migrations are applied, then renderers hydrate the UI.

## Mutation Path

1. User edits form controls or activates actions.
2. Event handlers mutate in-memory state.
3. State is persisted to the active library entry in localStorage. Concurrent edits from another tab are rejected rather than silently overwritten.
4. Targeted renderer or full renderAll updates visible UI.

## Export Path

1. State is deep-cloned for export.
2. Schema version is attached.
3. JSON blob is downloaded to user machine.

## Import Path

1. Uploaded JSON is parsed.
2. Parsed value is normalized using the same load path logic.
3. A new library entry is created and selected.
4. In-memory state is replaced with the normalized value and the UI re-renders.

The library stores character snapshots locally. Switching characters retains the current GM data; library contents are not added to live-session snapshots. Export JSON backups before clearing browser data or resolving a cross-tab conflict.

## Invariants

- Labels are clamped to supported range.
- Conditions are normalized to booleans.
- Playbook edge trackers are always present with safe defaults.
- Original custom playbook fields are stored by playbook ID under `playbookFields`; switching playbooks retains their values, and JSON import normalizes known fields without dropping unknown top-level legacy data.
- Joined partner moves are stored separately from advancement-borrowed moves and are available only for Delinquent, Outsider, and Transformed partners.
- Unknown or legacy fields are tolerated and degraded safely.
