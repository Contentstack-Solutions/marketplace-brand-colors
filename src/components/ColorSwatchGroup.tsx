import React from "react";
import { BrandColor } from "../common/types/types";
import { ColorSwatch } from "./ColorSwatch";

interface ColorSwatchGroupProps {
  groupName: string;
  colors: BrandColor[];
  selectedHex?: string;
  onSelect: (color: BrandColor) => void;
}

export const ColorSwatchGroup: React.FC<ColorSwatchGroupProps> = ({
  groupName,
  colors,
  selectedHex,
  onSelect,
}) => {
  return (
    <div style={{ marginBottom: "1rem" }}>
      <div
        style={{
          fontSize: "0.75rem",
          fontWeight: 600,
          color: "#475161",
          textTransform: "uppercase",
          letterSpacing: "0.05em",
          marginBottom: "0.5rem",
          paddingBottom: "0.25rem",
          borderBottom: "1px solid #eee",
        }}>
        {groupName}
      </div>
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: "6px",
          alignItems: "center",
        }}>
        {colors.map((color) => (
          <ColorSwatch
            key={color.id}
            hex={color.hex}
            name={color.name}
            selected={selectedHex === color.hex}
            onClick={() => onSelect(color)}
          />
        ))}
      </div>
    </div>
  );
};
