# Brand Colors Tool — Contentstack Marketplace App

## Project Overview

A Contentstack Marketplace app that allows admins to configure named brand color palettes, and end users to select colors from those palettes. The app operates in three UI locations:

1. **App Configuration** (`/app-configuration`) — Admin screen for CRUD on color groups and brand colors, plus settings for custom input, all-colors picker, and RTE mode.
2. **Custom Field** (`/custom-field`) — End-user color picker embedded in content entries. Stores a structured `SelectedColor` object as JSON.
3. **JSON RTE Plugin** (`/json-rte.js`) — Toolbar button in the JSON Rich Text Editor that applies text color and/or background highlight marks using configured brand colors.

## Tech Stack

- **React 18** with TypeScript
- **Vite** for main app build + separate SystemJS build for RTE plugin
- **@contentstack/app-sdk** for SDK integration (init, locations, config, RTE PluginBuilder)
- **@contentstack/venus-components** for admin UI (config screen only — Venus CSS doesn't work in RTE host context)
- **Express** production server (CORS on `/json-rte.js`, SPA fallback)
- **lodash** for utility functions (isEmpty, get, keys, isNull)
- **jsrsasign + node-forge** for app token verification
- **react-router-dom** for client-side routing

## Architecture

### Provider/Context Pattern

```
MarketplaceAppProvider (SDK init, config fetch, DEV mode fallback)
  └─ MarketplaceAppContext (appSdk, appConfig)
      ├─ CustomFieldExtensionProvider (field data get/set)
      │   └─ CustomFieldExtensionContext (customField, setFieldData, loading)
      └─ Routes
```

### Hooks

- `useAppSdk()` — returns appSdk instance from context
- `useAppConfig()` — returns appConfig from context
- `useAppLocation()` — returns active location name and instance
- `useCustomField()` — returns { customField, setFieldData, loading }
- `useSdkDataByPath(path, default)` — generic SDK data accessor
- `useVerifyAppToken(token)` — JWT token verification

### Routing

| Path | Component | Provider |
|------|-----------|----------|
| `/` | DefaultPage | MarketplaceAppProvider |
| `/custom-field` | CustomField | MarketplaceAppProvider > CustomFieldExtensionProvider |
| `/app-configuration` | AppConfiguration | MarketplaceAppProvider |
| `*` | 404 | MarketplaceAppProvider |

### RTE Plugin Build

Separate Vite config (`vite.config.rte.ts`) produces `dist/json-rte.js` as a SystemJS module. This file is loaded cross-origin by the Contentstack RTE host.

## Data Models

```typescript
interface RGBColor { r: number; g: number; b: number }

interface BrandColor {
  id: string;          // UUID
  name: string;        // "Ocean Blue"
  hex: string;         // "#0066CC"
  rgb: RGBColor;
  group: string;       // denormalized group name
}

interface ColorGroup {
  id: string;          // UUID
  name: string;        // "Primary Colors"
  colors: BrandColor[];
}

interface BrandColorsAppConfig {
  colorGroups: ColorGroup[];
  allowCustomInput: boolean;
  allowAllColorsPicker: boolean;
  rteMode: "text" | "background" | "both";
}

interface SelectedColor {
  name: string;
  hex: string;
  rgb: RGBColor;
  group: string;
}
```

## Build & Dev Commands

```bash
npm run dev          # Build RTE plugin, copy to public/, start Vite dev server on port 3000
npm run build        # Main Vite build, then RTE plugin build (order matters!)
npm run build:rte    # RTE plugin build only
npm run start        # Production Express server (port 3000)
npm run typecheck    # TypeScript type checking (tsc --noEmit)
npm run lint         # ESLint
npm run format       # Prettier
```

**Build order matters**: `npm run build` runs main build first (populates `dist/`), then RTE build with `emptyOutDir: false` (adds `json-rte.js` without wiping `dist/`).

## Reference Project

`../marketplace-react-icons` is the architectural reference. Same SDK integration patterns, same provider/context architecture, same RTE PluginBuilder approach. The brand-colors tool adapts the icon picker patterns for color management.

---

## Contentstack SDK — Undocumented Behaviors & Gotchas

### PluginBuilder API

- Import: `import ContentstackAppSDK, { PluginBuilder } from "@contentstack/app-sdk"`
- Chained builder pattern: `new PluginBuilder(elementType).title().icon().display().elementType().render().on("exec", fn).build()`
- `.display(["toolbar"])` — shows button in RTE toolbar
- `.elementType(["inline"])` or `.elementType(["inline", "void"])` — for inline elements
- **Default export must be**: `export default ContentstackAppSDK.registerRTEPlugins(plugin)` — this is how the host discovers the plugin

### Render Function Signature

The `.render()` callback receives a **props object** (not positional args):

```typescript
.render((props: any) => {
  // MUST spread props.attributes on the outermost element
  // MUST include props.children inside the element
  return (
    <span {...props.attributes} style={{ ... }}>
      {props.children}
    </span>
  );
})
```

- `props.element.attrs` contains custom attributes set during insertion
- Forgetting `props.attributes` or `props.children` causes silent rendering failures

### SystemJS Bundle Requirements (vite.config.rte.ts)

1. **`process.env.NODE_ENV` must be statically replaced**: `define: { "process.env.NODE_ENV": JSON.stringify("production") }` — without this, you get "process is not defined" at runtime
2. **Externalize react/react-dom**: `external: ["react", "react-dom"]` — the RTE host provides these via SystemJS
3. **Host provides React 17**: Use `ReactDOM.render()`, NOT `createRoot()` — "createRoot is not a function" error means you're using React 18 API
4. **CSS imports don't work**: The SystemJS bundle can't load CSS. All styles in RTE plugin components must be **inline styles** (no CSS files, no Venus, no CSS modules)
5. **`emptyOutDir: false`**: Critical — without this, the RTE build wipes the main build's `dist/` output
6. **`inlineDynamicImports: true`**: Required for single-file SystemJS output
7. **`cssCodeSplit: false`**: Prevents CSS code splitting in the RTE bundle

### CORS for RTE Plugins

- The RTE host at `rte-extension.contentstack.com` loads your plugin JS **cross-origin**
- The response **must** include `Access-Control-Allow-Origin: *`
- **Contentstack Launch static hosting does NOT set CORS headers** — you must use "Other" framework preset with an Express server
- `server.js` adds CORS header specifically for `/json-rte.js`

### Inline Void Element Insertion

When inserting inline/void elements from the exec handler:

1. **`uid` field is required but undocumented** — nodes without `uid` may cause save failures
2. **Save selection before modal**: `const savedSelection = rte.selection.get()`
3. **Close modal BEFORE restoring selection and inserting** — order matters:
   - Clean up modal DOM
   - Restore selection: `rte.selection.set(savedSelection)`
   - Insert node
4. **Insertion API**: Try `rte._adv.Transforms.insertNodes(editor, node)` first, fall back to `rte.insertNode(node)`

### Mark Application (for non-void elements like colored text)

For applying marks (text color, background color) instead of inserting void elements:

- `rte.addMark("mark-type", value)` applies a mark to the current selection
- The render function reads marks from `props.element.attrs` or leaf properties
- Marks require text to be selected first (restore selection before applying)

### Debugging

- **Console logs appear in the host page console**, not the iframe's — open devtools on the main Contentstack page
- **Common errors**:
  - `process is not defined` → missing `define: { "process.env.NODE_ENV": ... }` in vite.config.rte.ts
  - `createRoot is not a function` → using React 18 API, host has React 17, use `ReactDOM.render()`
  - CORS blocks → server not setting `Access-Control-Allow-Origin: *` on json-rte.js

### Dev Mode Fallback

- `ContentstackAppSDK.init()` fails when not running inside a Contentstack iframe
- `MarketplaceAppProvider` catches this and, in DEV mode (`import.meta.env.DEV`), renders children with null appSdk/appConfig context
- Components must handle `location === null` gracefully for local development

### Frame Resizing

Different location types use different resizing APIs:

```typescript
// Custom Field — auto-resize to fit content
appSdk.location.CustomField?.frame?.enableAutoResizing?.();

// Dashboard Widget — fixed height
appSdk.location.DashboardWidget?.frame?.disableAutoResizing();
await appSdk.location.DashboardWidget?.frame?.updateHeight?.(722);

// Field Modifier — fixed dimensions
appSdk.location.FieldModifierLocation?.frame?.disableAutoResizing();
await appSdk.location.FieldModifierLocation?.frame?.updateDimension({ height: 380, width: 520 });
```

### RTE Plugin JS During Dev

The `dev` script builds the RTE plugin first, then copies `dist/json-rte.js` to `public/json-rte.js` so Vite's dev server can serve it. Without this copy step, the RTE host can't load the plugin during development.

```bash
"dev": "npm run build:rte && cp dist/json-rte.js public/json-rte.js && vite"
```
