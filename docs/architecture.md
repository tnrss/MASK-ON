# Architecture Index

This is the shortest path into the architecture docs.

## Read This First

- [Architecture Overview](./architecture-overview.md) for module ownership and runtime layers.
- [State Lifecycle](./state-lifecycle.md) for load, normalize, mutate, persist, import, and export flow.
- [Roll Resolution](./roll-resolution.md) for the roll modifier pipeline and outcome tiers.
- [GM Tools Architecture](./gm-tools-architecture.md) for the GM state model and render contract.

## Where To Start

- If you are changing shared modules, start with the overview.
- If you are touching character import/export, read the state lifecycle doc.
- If you are adjusting roll math or move resolution, read the roll doc.
- If you are changing GM panels or trackers, read the GM tools doc.

## Conventions

- `data.js` owns loaded game data.
- `state.js` owns canonical state and normalization.
- `roll.js` owns modifier math and label selection.
- `mechanics.js` owns shared helpers.

## Related Docs

- [docs/README.md](./README.md)
- [Root README](../README.md)