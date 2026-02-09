import { RGBColor } from "../types/types";

/**
 * Convert hex color string to RGBColor object.
 * Supports 3-char and 6-char hex (with or without #).
 */
export function hexToRgb(hex: string): RGBColor | null {
  const cleaned = hex.replace(/^#/, "");
  let fullHex = cleaned;

  if (cleaned.length === 3) {
    fullHex = cleaned[0] + cleaned[0] + cleaned[1] + cleaned[1] + cleaned[2] + cleaned[2];
  }

  if (fullHex.length !== 6) return null;

  const num = parseInt(fullHex, 16);
  if (isNaN(num)) return null;

  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  };
}

/**
 * Convert RGB values to hex string (with #).
 */
export function rgbToHex(r: number, g: number, b: number): string {
  const toHex = (n: number) => {
    const clamped = Math.max(0, Math.min(255, Math.round(n)));
    return clamped.toString(16).padStart(2, "0");
  };
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

/**
 * Validate and normalize a hex color input.
 * Returns the normalized hex string (e.g. "#0066CC") or null if invalid.
 */
export function validateHex(input: string): string | null {
  const cleaned = input.trim().replace(/^#/, "");
  if (!/^[0-9a-fA-F]{3}$|^[0-9a-fA-F]{6}$/.test(cleaned)) return null;

  let fullHex = cleaned;
  if (cleaned.length === 3) {
    fullHex = cleaned[0] + cleaned[0] + cleaned[1] + cleaned[1] + cleaned[2] + cleaned[2];
  }

  return `#${fullHex.toUpperCase()}`;
}

/**
 * Validate RGB values are in range 0-255.
 */
export function validateRgb(r: number, g: number, b: number): boolean {
  return [r, g, b].every((v) => Number.isInteger(v) && v >= 0 && v <= 255);
}

/**
 * Determine if a color is light (for choosing contrast text on swatches).
 * Uses relative luminance formula.
 */
export function isLightColor(hex: string): boolean {
  const rgb = hexToRgb(hex);
  if (!rgb) return false;

  // Relative luminance formula
  const luminance = (0.299 * rgb.r + 0.587 * rgb.g + 0.114 * rgb.b) / 255;
  return luminance > 0.5;
}
