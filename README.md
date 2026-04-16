# MASK-ON

MASK-ON is a local-first smart character sheet and roll calculator for Masks: A New Generation.

## Features

- Character sheet with playbook-specific fields and trackers
- Action engine with manual or virtual 2d6 rolling
- Rule resolution output by result tier (10+, 7-9, 6-)
- Local autosave in browser
- Export and import character JSON files

## Run locally

This project is static HTML/CSS/JS, so there are two easy ways to run it.

### Option 1: Open directly

Open index.html in your browser.

### Option 2: Serve locally (recommended)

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
git clone <REPO_URL>
cd MASK-ON
```

Then run with one of the local methods above.

## Project structure

- index.html: app layout and UI structure
- styles.css: visual theme and component styling
- app.js: app logic, rendering, and roll engine
- masks_game_data.json: move and rules data
- rules/: PDF references
- playbooks/: playbook PDFs
- dice_images/: SVG dice faces

## License

This project is licensed under the MIT License. See LICENSE.
