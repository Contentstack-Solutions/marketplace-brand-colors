export interface KeyValueObj {
  [key: string]: string;
}

export type ChildProp = {
  children: string | JSX.Element | JSX.Element[];
};

export interface RGBColor {
  r: number;
  g: number;
  b: number;
}

export interface BrandColor {
  id: string;
  name: string;
  hex: string;
  rgb: RGBColor;
  group: string;
}

export interface ColorGroup {
  id: string;
  name: string;
  colors: BrandColor[];
}

export interface BrandColorsAppConfig {
  colorGroups: ColorGroup[];
  allowCustomInput: boolean;
  allowAllColorsPicker: boolean;
  rteMode: "text" | "background" | "both";
  outputFormat: "hex" | "rgb" | "json";
}

export interface SelectedColor {
  name: string;
  hex: string;
  rgb: RGBColor;
  group: string;
}
