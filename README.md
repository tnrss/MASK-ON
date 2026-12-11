# MASK-ON

MASK-ON is a local-first smart character sheet and roll calculator for Masks: A New Generation.

## Features

- Character sheet with playbook-specific fields and trackers
- Shared Table Board for the session's Team pool, roster, activity, broadcasts, and references
- Character sheet tabs for play, story and influence, and growth and notes
- GM console tabs for live tools and preparation
- Action engine with manual or virtual 2d6 rolling
- Rule resolution output by result tier (10+, 7-9, 6-)
- Character creation in a native modal dialog over the Home view
- Custom confirm dialog and toast notifications (no browser alert/confirm popups)
- Local autosave in browser
- Export and import character JSON files

## Recent UI updates

- Create flow now opens in a native dialog while keeping Home visible behind it.
- Validation and status notifications use in-app toasts.
- Creation-dialog notifications render inside the dialog top layer so they stay visible during setup.
- Theme contrast was adjusted so text remains readable in both dark and light modes.

## Run locally

This project is static HTML/CSS/JS and must be served over HTTP so the app can load its game data.

### Serve locally

From the project folder:

```bash
python3 -m http.server 8080
```

Then open:

http://localhost:8080

## Downloading from GitHub (for users)

Users can get this app in either way:

- Download ZIP: GitHub repo page -> Code -> Download ZIP
- Clone with git:

```bash
git clone https://github.com/tnrss/MASK-ON.git
cd MASK-ON
```

Then run with one of the local methods above.

## Project structure

- index.html: app layout and UI structure
- styles.css: visual theme and component styling
- app.js: app bootstrap, view orchestration, and event wiring
- constants.js: static rules/constants catalogs
- data.js: module-owned loaded game data
- state.js: default state shape and state normalization helpers
- mechanics.js: shared helper functions
- roll.js: move lookup and roll computation helpers
- ui/: modular panel renderers and UI context wiring
- docs/: architecture and maintenance documentation
- masks_game_data.json: move and rules data
- rules/: user-supplied rules PDFs (not redistributed in this repo)
- playbooks/: user-supplied playbook PDFs (not redistributed in this repo)
- dice_images/: SVG dice faces
- Masks Digital Companion Master Document.md: canonical implementation blueprint

## Architecture docs

- docs/architecture-overview.md: high-level module ownership and layering
- docs/state-lifecycle.md: load/mutate/persist/import/export state flow
- docs/roll-resolution.md: roll and modifier calculation pipeline
- docs/gm-tools-architecture.md: GM tools state and rendering model
- docs/README.md: docs index

## Reference PDFs

PDF files are excluded from Git. Open **Reference Settings** and set a Google Drive folder URL or a site-relative reference URL. Offline, the setting is local to the device. When the GM creates a live session or saves the setting during one, it is shared with the table and shown on the Table Board. Participants still need permission to access the folder; local file paths may not work on other devices. The app does not bundle or host third-party rulebook/playbook PDFs. Google Drive permissions remain controlled by the owner of that folder.

## Tests

Run the core suite with `npm test`. The Firestore rules suite uses the emulator: install the dev dependencies with `npm install`, install a Java runtime, then run `npm run test:rules`. The rules test uses the emulator on port 8081.

## License

This project is licensed under the MIT License. See LICENSE.
