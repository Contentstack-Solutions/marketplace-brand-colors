import React from "react";
import { isLightColor } from "../common/utils/colorUtils";

interface ColorSwatchProps {
  hex: string;
  name?: string;
  selected?: boolean;
  size?: number;
  onClick?: () => void;
  showLabel?: boolean;
}

export const ColorSwatch: React.FC<ColorSwatchProps> = ({
  hex,
  name,
  selected = false,
  size = 36,
  onClick,
  showLabel = true,
}) => {
  const light = isLightColor(hex);
  const checkColor = light ? "#000000" : "#FFFFFF";

  // Circle-only mode (admin config rows, compact displays)
  if (!showLabel || !name) {
    const borderColor = selected ? "#6c5ce7" : light ? "#ccc" : "transparent";
    return (
      <div
        style={{
          display: "inline-flex",
          alignItems: "center",
          cursor: onClick ? "pointer" : "default",
        }}
        onClick={onClick}
        title={name ? `${name} (${hex})` : hex}>
        <div
          style={{
            width: `${size}px`,
            height: `${size}px`,
            borderRadius: "50%",
            backgroundColor: hex,
            border: `2px solid ${borderColor}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
            transition: "border-color 0.15s",
            boxShadow: selected ? "0 2px 8px rgba(108, 92, 231, 0.3)" : "0 1px 3px rgba(0,0,0,0.1)",
          }}>
          {selected && (
            <svg
              width={size * 0.4}
              height={size * 0.4}
              viewBox="0 0 24 24"
              fill="none"
              stroke={checkColor}
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round">
              <polyline points="20 6 9 17 4 12" />
            </svg>
          )}
        </div>
      </div>
    );
  }

  // Pill/chip mode (custom field color picker)
  const dotSize = size * 0.6;
  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: "6px",
        padding: "4px 10px 4px 5px",
        borderRadius: "16px",
        border: selected ? "2px solid #6c5ce7" : "1px solid #ddd",
        background: selected ? "#f0edfc" : "#fff",
        cursor: onClick ? "pointer" : "default",
        transition: "border-color 0.15s, background 0.15s",
        // offset padding to keep consistent size between 1px and 2px border
        margin: selected ? "0px" : "1px",
      }}
      onClick={onClick}
      title={`${name} (${hex})`}>
      <div
        style={{
          width: `${dotSize}px`,
          height: `${dotSize}px`,
          borderRadius: "50%",
          backgroundColor: hex,
          border: light ? "1px solid #ccc" : "none",
          flexShrink: 0,
        }}
      />
      <span
        style={{
          fontSize: "0.75rem",
          fontWeight: selected ? 600 : 400,
          color: selected ? "#5a4bd1" : "#333",
          whiteSpace: "nowrap",
        }}>
        {name}
      </span>
      {selected && (
        <svg
          width="12"
          height="12"
          viewBox="0 0 24 24"
          fill="none"
          stroke="#6c5ce7"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
          style={{ flexShrink: 0, marginLeft: "-2px" }}>
          <polyline points="20 6 9 17 4 12" />
        </svg>
      )}
    </div>
  );
};
