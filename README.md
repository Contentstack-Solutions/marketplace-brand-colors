# Brand Colors Tool — Contentstack Marketplace App

A Contentstack Marketplace app that lets admins configure named brand color palettes and provides editors with a color picker in Custom Fields and the JSON Rich Text Editor.

## Features

- **Color Group Management** — Organize colors into named groups (e.g. "Primary", "Accent", "Neutral")
- **Pre-built Templates** — Start from popular palettes: Material Design, Tailwind CSS, Bootstrap, IBM Carbon, and more
- **Import / Export** — Share palettes across stacks and teams via JSON files
- **Custom Field** — Drop-in color picker for content entries with configurable output format (hex, rgb, or JSON)
- **JSON RTE Plugin** — Toolbar button to apply text color and/or background highlights using brand colors
- **Flexible Settings** — Allow custom hex/RGB input, full HSL picker, and control RTE color modes

## Quick Start

```bash
npm install
npm run dev
```

See [SETUP.md](SETUP.md) for full deployment and Contentstack configuration instructions.

## UI Locations

| Location | Path | Description |
|---|---|---|
| App Configuration | `/app-configuration` | Admin screen for color groups, templates, import/export, and settings |
| Custom Field | `/custom-field` | Color picker embedded in content entries |
| JSON RTE Plugin | `/json-rte.js` | Toolbar button for text/background color in the Rich Text Editor |

## Tech Stack

- React 18 + TypeScript
- Vite (main app + SystemJS build for RTE plugin)
- @contentstack/app-sdk
- @contentstack/venus-components
- Express production server

## License

MIT
