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
  const borderColor = selected ? "#6c5ce7" : light ? "#ccc" : "transparent";

  return (
    <div
      style={{
        display: "inline-flex",
        flexDirection: "column",
        alignItems: "center",
        gap: "4px",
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
          transition: "border-color 0.15s, transform 0.15s",
          transform: selected ? "scale(1.1)" : "scale(1)",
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
      {showLabel && name && (
        <span
          style={{
            fontSize: "0.625rem",
            color: "#666",
            textAlign: "center",
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
            maxWidth: `${size + 20}px`,
          }}>
          {name}
        </span>
      )}
    </div>
  );
};
