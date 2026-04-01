import { ColorGroup } from "../types/types";
import { v4 as uuidv4 } from "uuid";
import { hexToRgb } from "../utils/colorUtils";

export interface ColorTemplate {
  id: string;
  name: string;
  description: string;
  colorGroups: Omit<ColorGroup, "id">[];
}

/** Build a BrandColor with auto-computed RGB. */
function c(name: string, hex: string, group: string) {
  return { id: uuidv4(), name, hex, rgb: hexToRgb(hex) || { r: 0, g: 0, b: 0 }, group };
}

/** Hydrate a template's color groups with fresh UUIDs. */
export function hydrateTemplate(template: ColorTemplate): ColorGroup[] {
  return template.colorGroups.map((g) => ({
    ...g,
    id: uuidv4(),
    colors: g.colors.map((col) => ({ ...col, id: uuidv4() })),
  }));
}

/** Validate that an imported JSON object looks like a valid template. */
export function validateTemplateImport(
  data: unknown
): data is { name: string; description: string; colorGroups: ColorGroup[] } {
  if (!data || typeof data !== "object") return false;
  const obj = data as Record<string, unknown>;
  if (typeof obj.name !== "string") return false;
  if (!Array.isArray(obj.colorGroups)) return false;
  for (const group of obj.colorGroups) {
    if (!group || typeof group !== "object") return false;
    if (typeof group.name !== "string") return false;
    if (!Array.isArray(group.colors)) return false;
    for (const color of group.colors) {
      if (!color || typeof color !== "object") return false;
      if (typeof color.hex !== "string") return false;
      if (typeof color.name !== "string") return false;
    }
  }
  return true;
}

export const COLOR_TEMPLATES: ColorTemplate[] = [
  {
    id: "material-design",
    name: "Material Design",
    description: "Google Material Design core palette — primary, accent, and neutral tones.",
    colorGroups: [
      {
        name: "Primary",
        colors: [
          c("Red", "#F44336", "Primary"),
          c("Pink", "#E91E63", "Primary"),
          c("Purple", "#9C27B0", "Primary"),
          c("Deep Purple", "#673AB7", "Primary"),
          c("Indigo", "#3F51B5", "Primary"),
          c("Blue", "#2196F3", "Primary"),
          c("Teal", "#009688", "Primary"),
          c("Green", "#4CAF50", "Primary"),
        ],
      },
      {
        name: "Accent",
        colors: [
          c("Amber", "#FFC107", "Accent"),
          c("Orange", "#FF9800", "Accent"),
          c("Deep Orange", "#FF5722", "Accent"),
          c("Lime", "#CDDC39", "Accent"),
          c("Yellow", "#FFEB3B", "Accent"),
          c("Light Blue", "#03A9F4", "Accent"),
          c("Cyan", "#00BCD4", "Accent"),
          c("Light Green", "#8BC34A", "Accent"),
        ],
      },
      {
        name: "Neutral",
        colors: [
          c("White", "#FFFFFF", "Neutral"),
          c("Grey 100", "#F5F5F5", "Neutral"),
          c("Grey 300", "#E0E0E0", "Neutral"),
          c("Grey 500", "#9E9E9E", "Neutral"),
          c("Grey 700", "#616161", "Neutral"),
          c("Grey 900", "#212121", "Neutral"),
          c("Black", "#000000", "Neutral"),
        ],
      },
    ],
  },
  {
    id: "tailwind",
    name: "Tailwind CSS",
    description: "Tailwind's default color palette — a curated set of production-ready colors.",
    colorGroups: [
      {
        name: "Blue",
        colors: [
          c("Blue 100", "#DBEAFE", "Blue"),
          c("Blue 300", "#93C5FD", "Blue"),
          c("Blue 500", "#3B82F6", "Blue"),
          c("Blue 700", "#1D4ED8", "Blue"),
          c("Blue 900", "#1E3A5F", "Blue"),
        ],
      },
      {
        name: "Green",
        colors: [
          c("Green 100", "#DCFCE7", "Green"),
          c("Green 300", "#86EFAC", "Green"),
          c("Green 500", "#22C55E", "Green"),
          c("Green 700", "#15803D", "Green"),
          c("Green 900", "#14532D", "Green"),
        ],
      },
      {
        name: "Red",
        colors: [
          c("Red 100", "#FEE2E2", "Red"),
          c("Red 300", "#FCA5A5", "Red"),
          c("Red 500", "#EF4444", "Red"),
          c("Red 700", "#B91C1C", "Red"),
          c("Red 900", "#7F1D1D", "Red"),
        ],
      },
      {
        name: "Slate",
        colors: [
          c("Slate 50", "#F8FAFC", "Slate"),
          c("Slate 200", "#E2E8F0", "Slate"),
          c("Slate 400", "#94A3B8", "Slate"),
          c("Slate 600", "#475569", "Slate"),
          c("Slate 800", "#1E293B", "Slate"),
          c("Slate 950", "#020617", "Slate"),
        ],
      },
      {
        name: "Amber & Purple",
        colors: [
          c("Amber 300", "#FCD34D", "Amber & Purple"),
          c("Amber 500", "#F59E0B", "Amber & Purple"),
          c("Amber 700", "#B45309", "Amber & Purple"),
          c("Purple 300", "#D8B4FE", "Amber & Purple"),
          c("Purple 500", "#A855F7", "Amber & Purple"),
          c("Purple 700", "#7E22CE", "Amber & Purple"),
        ],
      },
    ],
  },
  {
    id: "bootstrap",
    name: "Bootstrap",
    description: "Bootstrap 5 theme colors — the standard set used across millions of sites.",
    colorGroups: [
      {
        name: "Theme Colors",
        colors: [
          c("Primary", "#0D6EFD", "Theme Colors"),
          c("Secondary", "#6C757D", "Theme Colors"),
          c("Success", "#198754", "Theme Colors"),
          c("Danger", "#DC3545", "Theme Colors"),
          c("Warning", "#FFC107", "Theme Colors"),
          c("Info", "#0DCAF0", "Theme Colors"),
          c("Light", "#F8F9FA", "Theme Colors"),
          c("Dark", "#212529", "Theme Colors"),
        ],
      },
      {
        name: "Grays",
        colors: [
          c("Gray 100", "#F8F9FA", "Grays"),
          c("Gray 200", "#E9ECEF", "Grays"),
          c("Gray 300", "#DEE2E6", "Grays"),
          c("Gray 400", "#CED4DA", "Grays"),
          c("Gray 500", "#ADB5BD", "Grays"),
          c("Gray 600", "#6C757D", "Grays"),
          c("Gray 700", "#495057", "Grays"),
          c("Gray 800", "#343A40", "Grays"),
          c("Gray 900", "#212529", "Grays"),
        ],
      },
    ],
  },
  {
    id: "ibm-carbon",
    name: "IBM Carbon",
    description: "IBM's Carbon Design System — enterprise-grade accessibility-first palette.",
    colorGroups: [
      {
        name: "Blue",
        colors: [
          c("Blue 20", "#D0E2FF", "Blue"),
          c("Blue 40", "#78A9FF", "Blue"),
          c("Blue 60", "#0F62FE", "Blue"),
          c("Blue 80", "#002D9C", "Blue"),
        ],
      },
      {
        name: "Status",
        colors: [
          c("Green 50", "#24A148", "Status"),
          c("Yellow 30", "#F1C21B", "Status"),
          c("Red 60", "#DA1E28", "Status"),
          c("Purple 60", "#8A3FFC", "Status"),
        ],
      },
      {
        name: "Gray",
        colors: [
          c("White", "#FFFFFF", "Gray"),
          c("Gray 10", "#F4F4F4", "Gray"),
          c("Gray 30", "#C6C6C6", "Gray"),
          c("Gray 50", "#8D8D8D", "Gray"),
          c("Gray 70", "#525252", "Gray"),
          c("Gray 90", "#262626", "Gray"),
          c("Gray 100", "#161616", "Gray"),
        ],
      },
    ],
  },
  {
    id: "accessible-web",
    name: "Accessible Web",
    description: "WCAG AA-compliant pairs — foreground/background combos that meet 4.5:1 contrast.",
    colorGroups: [
      {
        name: "Text Colors",
        colors: [
          c("Dark Text", "#1A1A2E", "Text Colors"),
          c("Navy", "#16213E", "Text Colors"),
          c("Charcoal", "#2C3E50", "Text Colors"),
          c("Forest", "#1B5E20", "Text Colors"),
          c("Crimson", "#B71C1C", "Text Colors"),
          c("Deep Blue", "#0D47A1", "Text Colors"),
        ],
      },
      {
        name: "Backgrounds",
        colors: [
          c("White", "#FFFFFF", "Backgrounds"),
          c("Light Gray", "#F5F5F5", "Backgrounds"),
          c("Cream", "#FFF8E1", "Backgrounds"),
          c("Light Blue", "#E3F2FD", "Backgrounds"),
          c("Light Green", "#E8F5E9", "Backgrounds"),
          c("Light Rose", "#FCE4EC", "Backgrounds"),
        ],
      },
      {
        name: "Interactive",
        colors: [
          c("Link Blue", "#1565C0", "Interactive"),
          c("Visited Purple", "#6A1B9A", "Interactive"),
          c("Focus Ring", "#FF6F00", "Interactive"),
          c("Error Red", "#C62828", "Interactive"),
          c("Success Green", "#2E7D32", "Interactive"),
        ],
      },
    ],
  },
  {
    id: "warm-neutrals",
    name: "Warm Neutrals",
    description: "Earthy, warm-toned palette — great for editorial, lifestyle, and luxury brands.",
    colorGroups: [
      {
        name: "Earth Tones",
        colors: [
          c("Terracotta", "#C4593A", "Earth Tones"),
          c("Burnt Sienna", "#A0522D", "Earth Tones"),
          c("Rust", "#B7410E", "Earth Tones"),
          c("Clay", "#B66A50", "Earth Tones"),
          c("Olive", "#808000", "Earth Tones"),
          c("Sage", "#9CAF88", "Earth Tones"),
        ],
      },
      {
        name: "Warm Neutrals",
        colors: [
          c("Ivory", "#FFFFF0", "Warm Neutrals"),
          c("Linen", "#FAF0E6", "Warm Neutrals"),
          c("Sand", "#C2B280", "Warm Neutrals"),
          c("Taupe", "#483C32", "Warm Neutrals"),
          c("Charcoal Brown", "#36454F", "Warm Neutrals"),
          c("Espresso", "#3C1414", "Warm Neutrals"),
        ],
      },
    ],
  },
];
