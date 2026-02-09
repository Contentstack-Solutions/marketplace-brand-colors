import React, { useState } from "react";
import { BrandColor, BrandColorsAppConfig, RGBColor, SelectedColor } from "../common/types/types";
import { ColorSwatchGroup } from "./ColorSwatchGroup";
import { HexRgbInput } from "./HexRgbInput";
import { ColorPicker } from "./ColorPicker";

interface ColorSelectorProps {
  config: BrandColorsAppConfig | null;
  selectedColor: SelectedColor | null;
  onSelect: (color: SelectedColor) => void;
}

/**
 * Composite color selector: renders color groups, optional hex/rgb input, optional all-colors picker.
 * Shared between CustomField and RTE plugin.
 * Uses inline styles for RTE compatibility.
 */
export const ColorSelector: React.FC<ColorSelectorProps> = ({
  config,
  selectedColor,
  onSelect,
}) => {
  const [showPicker, setShowPicker] = useState(false);

  const handleSwatchSelect = (color: BrandColor) => {
    onSelect({
      name: color.name,
      hex: color.hex,
      rgb: color.rgb,
      group: color.group,
    });
  };

  const handleCustomColor = (hex: string, rgb: RGBColor, name: string) => {
    onSelect({
      name,
      hex,
      rgb,
      group: "Custom",
    });
  };

  if (!config || !config.colorGroups || config.colorGroups.length === 0) {
    return (
      <div style={{ padding: "1rem", color: "#888", fontSize: "0.875rem", textAlign: "center" }}>
        No colors configured. Please configure the app first.
      </div>
    );
  }

  return (
    <div style={{ padding: "0.5rem 0" }}>
      {config.colorGroups.map((group) => (
        <ColorSwatchGroup
          key={group.id}
          groupName={group.name}
          colors={group.colors}
          selectedHex={selectedColor?.hex}
          onSelect={handleSwatchSelect}
        />
      ))}

      {config.allowCustomInput && (
        <div style={{ marginTop: "0.75rem" }}>
          <HexRgbInput onColorSelect={handleCustomColor} />
        </div>
      )}

      {config.allowAllColorsPicker && (
        <div style={{ marginTop: "0.75rem" }}>
          <button
            type="button"
            onClick={() => setShowPicker(true)}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "0.375rem",
              padding: "0.375rem 0.75rem",
              background: "white",
              border: "1px solid #ccc",
              borderRadius: "4px",
              fontSize: "0.8125rem",
              cursor: "pointer",
              color: "#333",
            }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10" />
              <circle cx="12" cy="12" r="4" />
              <line x1="21.17" y1="8" x2="12" y2="8" />
              <line x1="3.95" y1="6.06" x2="8.54" y2="14" />
              <line x1="10.88" y1="21.94" x2="15.46" y2="14" />
            </svg>
            Pick Any Color
          </button>

          {showPicker && (
            <ColorPicker
              onColorSelect={(hex, rgb, name) => {
                handleCustomColor(hex, rgb, name);
                setShowPicker(false);
              }}
              onClose={() => setShowPicker(false)}
            />
          )}
        </div>
      )}
    </div>
  );
};
