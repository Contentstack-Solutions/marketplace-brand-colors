import React, { useRef, useEffect, useState, useCallback } from "react";
import { rgbToHex } from "../common/utils/colorUtils";
import { RGBColor } from "../common/types/types";

interface ColorPickerProps {
  onColorSelect: (hex: string, rgb: RGBColor, name: string) => void;
  onClose: () => void;
}

/**
 * Canvas-based HSL color picker rendered as a modal overlay.
 * Uses inline styles for RTE compatibility.
 */
export const ColorPicker: React.FC<ColorPickerProps> = ({ onColorSelect, onClose }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const hueRef = useRef<HTMLCanvasElement>(null);
  const [hue, setHue] = useState(0);
  const [selectedColor, setSelectedColor] = useState<string>("#FF0000");

  const CANVAS_W = 256;
  const CANVAS_H = 256;
  const HUE_W = 24;
  const HUE_H = 256;

  const drawPalette = useCallback((h: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Draw saturation-lightness gradient
    for (let x = 0; x < CANVAS_W; x++) {
      for (let y = 0; y < CANVAS_H; y++) {
        const s = x / CANVAS_W;
        const l = 1 - y / CANVAS_H;
        ctx.fillStyle = `hsl(${h}, ${s * 100}%, ${l * 100}%)`;
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }, []);

  const drawHueStrip = useCallback(() => {
    const canvas = hueRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    for (let y = 0; y < HUE_H; y++) {
      const h = (y / HUE_H) * 360;
      ctx.fillStyle = `hsl(${h}, 100%, 50%)`;
      ctx.fillRect(0, y, HUE_W, 1);
    }
  }, []);

  useEffect(() => {
    drawHueStrip();
    drawPalette(hue);
  }, [hue, drawHueStrip, drawPalette]);

  const handlePaletteClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const pixel = ctx.getImageData(x, y, 1, 1).data;
    const hex = rgbToHex(pixel[0], pixel[1], pixel[2]);
    setSelectedColor(hex);
  };

  const handleHueClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = hueRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const y = e.clientY - rect.top;
    const h = (y / HUE_H) * 360;
    setHue(h);
  };

  const handleConfirm = () => {
    const cleaned = selectedColor.replace("#", "");
    const r = parseInt(cleaned.substring(0, 2), 16);
    const g = parseInt(cleaned.substring(2, 4), 16);
    const b = parseInt(cleaned.substring(4, 6), 16);
    onColorSelect(selectedColor.toUpperCase(), { r, g, b }, `Custom (${selectedColor.toUpperCase()})`);
  };

  return (
    <div
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 10000,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "rgba(0,0,0,0.4)",
      }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div
        style={{
          background: "white",
          borderRadius: "8px",
          padding: "1rem",
          boxShadow: "0 4px 24px rgba(0,0,0,0.15)",
        }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.75rem" }}>
          <span style={{ fontWeight: 600, fontSize: "0.875rem" }}>Color Picker</span>
          <button
            type="button"
            onClick={onClose}
            style={{
              background: "none",
              border: "none",
              cursor: "pointer",
              fontSize: "1.25rem",
              color: "#666",
            }}>
            &times;
          </button>
        </div>

        <div style={{ display: "flex", gap: "0.75rem" }}>
          <canvas
            ref={canvasRef}
            width={CANVAS_W}
            height={CANVAS_H}
            onClick={handlePaletteClick}
            style={{ cursor: "crosshair", borderRadius: "4px", border: "1px solid #ddd" }}
          />
          <canvas
            ref={hueRef}
            width={HUE_W}
            height={HUE_H}
            onClick={handleHueClick}
            style={{ cursor: "pointer", borderRadius: "4px", border: "1px solid #ddd" }}
          />
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginTop: "0.75rem" }}>
          <div
            style={{
              width: "32px",
              height: "32px",
              borderRadius: "50%",
              backgroundColor: selectedColor,
              border: "1px solid #ccc",
            }}
          />
          <span style={{ fontFamily: "monospace", fontSize: "0.875rem" }}>{selectedColor.toUpperCase()}</span>
          <button
            type="button"
            onClick={handleConfirm}
            style={{
              marginLeft: "auto",
              padding: "0.375rem 1rem",
              background: "#6c5ce7",
              color: "white",
              border: "none",
              borderRadius: "4px",
              fontSize: "0.8125rem",
              cursor: "pointer",
            }}>
            Select
          </button>
        </div>
      </div>
    </div>
  );
};
