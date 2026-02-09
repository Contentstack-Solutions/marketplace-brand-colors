import React, { useState } from "react";
import { validateHex, hexToRgb, rgbToHex, validateRgb } from "../common/utils/colorUtils";
import { RGBColor } from "../common/types/types";

interface HexRgbInputProps {
  onColorSelect: (hex: string, rgb: RGBColor, name: string) => void;
}

export const HexRgbInput: React.FC<HexRgbInputProps> = ({ onColorSelect }) => {
  const [mode, setMode] = useState<"hex" | "rgb">("hex");
  const [hexInput, setHexInput] = useState("");
  const [rInput, setRInput] = useState("");
  const [gInput, setGInput] = useState("");
  const [bInput, setBInput] = useState("");
  const [error, setError] = useState("");
  const [preview, setPreview] = useState<string | null>(null);

  const handleHexChange = (value: string) => {
    setHexInput(value);
    setError("");
    const normalized = validateHex(value);
    if (normalized) {
      setPreview(normalized);
    } else {
      setPreview(null);
    }
  };

  const handleRgbChange = (channel: "r" | "g" | "b", value: string) => {
    if (channel === "r") setRInput(value);
    if (channel === "g") setGInput(value);
    if (channel === "b") setBInput(value);
    setError("");

    const r = channel === "r" ? Number(value) : Number(rInput);
    const g = channel === "g" ? Number(value) : Number(gInput);
    const b = channel === "b" ? Number(value) : Number(bInput);

    if (validateRgb(r, g, b)) {
      setPreview(rgbToHex(r, g, b));
    } else {
      setPreview(null);
    }
  };

  const handleApply = () => {
    if (mode === "hex") {
      const normalized = validateHex(hexInput);
      if (!normalized) {
        setError("Invalid hex color. Use format like #0066CC or #06C.");
        return;
      }
      const rgb = hexToRgb(normalized);
      if (!rgb) {
        setError("Could not parse hex color.");
        return;
      }
      onColorSelect(normalized, rgb, `Custom (${normalized})`);
    } else {
      const r = Number(rInput);
      const g = Number(gInput);
      const b = Number(bInput);
      if (!validateRgb(r, g, b)) {
        setError("Invalid RGB values. Each must be 0-255.");
        return;
      }
      const hex = rgbToHex(r, g, b);
      onColorSelect(hex, { r, g, b }, `Custom (${hex})`);
    }
  };

  const inputStyle: React.CSSProperties = {
    padding: "0.375rem 0.5rem",
    border: "1px solid #ccc",
    borderRadius: "4px",
    fontSize: "0.8125rem",
    outline: "none",
    width: mode === "hex" ? "120px" : "50px",
  };

  return (
    <div
      style={{
        padding: "0.75rem",
        border: "1px solid #eee",
        borderRadius: "6px",
        background: "#fafafa",
      }}>
      <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.5rem" }}>
        <button
          type="button"
          onClick={() => { setMode("hex"); setError(""); }}
          style={{
            padding: "0.25rem 0.5rem",
            border: "1px solid #ccc",
            borderRadius: "4px",
            background: mode === "hex" ? "#6c5ce7" : "white",
            color: mode === "hex" ? "white" : "#333",
            fontSize: "0.75rem",
            cursor: "pointer",
          }}>
          HEX
        </button>
        <button
          type="button"
          onClick={() => { setMode("rgb"); setError(""); }}
          style={{
            padding: "0.25rem 0.5rem",
            border: "1px solid #ccc",
            borderRadius: "4px",
            background: mode === "rgb" ? "#6c5ce7" : "white",
            color: mode === "rgb" ? "white" : "#333",
            fontSize: "0.75rem",
            cursor: "pointer",
          }}>
          RGB
        </button>

        {preview && (
          <div
            style={{
              width: "24px",
              height: "24px",
              borderRadius: "50%",
              backgroundColor: preview,
              border: "1px solid #ccc",
              marginLeft: "auto",
            }}
          />
        )}
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
        {mode === "hex" ? (
          <input
            type="text"
            value={hexInput}
            onChange={(e) => handleHexChange(e.target.value)}
            placeholder="#0066CC"
            style={inputStyle}
          />
        ) : (
          <>
            <label style={{ fontSize: "0.75rem", color: "#666" }}>R</label>
            <input
              type="number"
              min="0"
              max="255"
              value={rInput}
              onChange={(e) => handleRgbChange("r", e.target.value)}
              style={inputStyle}
            />
            <label style={{ fontSize: "0.75rem", color: "#666" }}>G</label>
            <input
              type="number"
              min="0"
              max="255"
              value={gInput}
              onChange={(e) => handleRgbChange("g", e.target.value)}
              style={inputStyle}
            />
            <label style={{ fontSize: "0.75rem", color: "#666" }}>B</label>
            <input
              type="number"
              min="0"
              max="255"
              value={bInput}
              onChange={(e) => handleRgbChange("b", e.target.value)}
              style={inputStyle}
            />
          </>
        )}
        <button
          type="button"
          onClick={handleApply}
          style={{
            padding: "0.375rem 0.75rem",
            background: "#6c5ce7",
            color: "white",
            border: "none",
            borderRadius: "4px",
            fontSize: "0.8125rem",
            cursor: "pointer",
          }}>
          Apply
        </button>
      </div>

      {error && (
        <div style={{ color: "#e74c3c", fontSize: "0.75rem", marginTop: "0.375rem" }}>
          {error}
        </div>
      )}
    </div>
  );
};
