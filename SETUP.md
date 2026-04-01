# Contentstack Marketplace Setup Guide — Brand Colors Tool

This guide walks through deploying the Brand Colors Tool and configuring it in the Contentstack Developer Hub.

An example deployment is live at `https://marketplace-brand-colors.contentstackapps.com`.

## 1. Deploy to Contentstack Launch

### Upload the App

1. Go to **Contentstack Launch** and create a new project
2. Connect the GitHub repo (or upload a project zip)
3. Configure deployment settings:

| Setting | Value |
|---|---|
| **Framework Preset** | Other |
| **Output Directory** | `./` |
| **Build Command** | `npm run build` |
| **Server Command** | `npm run start` |

4. Click **Deploy**

> **Important:** The Server Command (`npm run start`) is required. It runs an Express server that handles SPA routing and serves the JSON RTE plugin bundle with the correct CORS headers.

### Note the Deploy URL

After deployment, note the URL (e.g. `https://marketplace-brand-colors.contentstackapps.com`). You'll need this for the next step.

## 2. Create the App in Developer Hub

1. Go to **Contentstack Developer Hub** → **Manage Apps** → **+ New App**
2. Set the app name to **Brand Colors** (or your preferred name)
3. Set **App Type** to **Stack**

### Hosting Settings

1. Select **Custom Hosting**
2. Enter your Launch deploy URL as the **App URL**

> **Critical:** The App URL must **NOT** have a trailing slash. Use `https://marketplace-brand-colors.contentstackapps.com` — not `https://marketplace-brand-colors.contentstackapps.com/`
>
> A trailing slash causes double-slash URLs (`//app-configuration`) which break routing.

## 3. Configure UI Locations

Add the following three UI locations:

### App Configuration

| Setting | Value |
|---|---|
| **Path** | `/app-configuration` |
| **Signed** | Off |
| **Enabled** | On |

This is the admin screen where you configure color groups, brand colors, templates, and display settings.

### Custom Field

| Setting | Value |
|---|---|
| **Name** | Brand Color |
| **Path** | `/custom-field` |
| **Signed** | Off |
| **Enabled** | On |
| **Data Type** | JSON |

This adds a color picker field type that editors can use in content entries to select from the configured brand palette.

### JSON RTE

| Setting | Value |
|---|---|
| **Name** | Brand Colors |
| **Path** | `/json-rte.js` |
| **Signed** | Off |
| **Enabled** | On |

This adds a toolbar button to JSON Rich Text Editor fields that lets editors apply text color and/or background highlight using configured brand colors.

## 4. Install the App

1. Save the app configuration in Developer Hub
2. Go to **Marketplace** in your stack
3. Find **Brand Colors** and click **Install**
4. Once installed, click the **Configuration** tab
5. Add color groups and colors manually, or use a **Template** to start from a pre-built palette (Material Design, Tailwind, Bootstrap, etc.)
6. Configure settings:
   - **Allow Custom Hex/RGB Input** — let editors type custom color values
   - **Allow All Colors Picker** — show a full HSL color picker to editors
   - **RTE Color Application Mode** — text color, background highlight, or both
   - **Custom Field Output Format** — hex string, rgb() string, or full JSON object
7. Click **Save**

### Import / Export Palettes

The configuration screen supports importing and exporting color palettes as JSON files. This makes it easy to share palettes across stacks or teams:

- **Export:** Downloads your current palette as a `.json` file
- **Import:** Upload a previously exported `.json` palette file

## 5. Add the Custom Field to Content Types

1. Go to your **Content Type** settings
2. Add a new **Custom** field
3. Select **Brand Color** as the extension
4. Save the content type

Editors will now see a color picker in the entry editor for that field.

## 6. Enable JSON RTE Plugin on Fields

The JSON RTE toolbar plugin must be enabled per-field:

1. Go to your **Content Type** settings
2. Edit the JSON RTE field you want to enable brand colors on
3. In the field properties, find the **Plugins** section
4. Enable **Brand Colors**
5. Save the content type

## Architecture Overview

```
Contentstack Entry Editor
├── Custom Field → Color picker from configured brand palette
├── JSON RTE → Toolbar button applies text/background color marks
└── App Configuration → Color groups, templates, import/export, settings

Your Server (Launch)
├── Express server (SPA fallback + static files)
└── /json-rte.js → Served with CORS headers for RTE host
```

## Local Development

```bash
npm install          # Install dependencies
npm run dev          # Build RTE plugin + start Vite dev server on port 3000
npm run build        # Production build (main app + RTE plugin)
npm run start        # Production Express server
npm run typecheck    # TypeScript type checking
npm run lint         # ESLint
npm run format       # Prettier
```

> **Note:** `npm run dev` builds the RTE plugin first, copies it to `public/`, then starts the Vite dev server. The app will render placeholder content when running outside a Contentstack iframe.
