import React, { useState, useEffect } from "react";
import { useCustomField } from "../../common/hooks/useCustomField";
import { useAppConfig } from "../../common/hooks/useAppConfig";
import { BrandColorsAppConfig, SelectedColor } from "../../common/types/types";
import { ColorSelector } from "../../components/ColorSelector";
import { ColorSwatch } from "../../components/ColorSwatch";
import localeTexts from "../../common/locales/en-us";
import "./CustomField.css";

const CustomField: React.FC = () => {
  const { customField, setFieldData } = useCustomField();
  const appConfig = useAppConfig();
  const [expanded, setExpanded] = useState(false);
  const [selectedColor, setSelectedColor] = useState<SelectedColor | null>(null);
  const [devMode] = useState(!appConfig);

  // Parse the brand colors config from app config
  const config: BrandColorsAppConfig | null = appConfig
    ? (appConfig as unknown as BrandColorsAppConfig)
    : devMode
      ? {
          colorGroups: [
            {
              id: "dev-group-1",
              name: "Sample Colors",
              colors: [
                { id: "dev-1", name: "Red", hex: "#E74C3C", rgb: { r: 231, g: 76, b: 60 }, group: "Sample Colors" },
                { id: "dev-2", name: "Blue", hex: "#3498DB", rgb: { r: 52, g: 152, b: 219 }, group: "Sample Colors" },
                { id: "dev-3", name: "Green", hex: "#2ECC71", rgb: { r: 46, g: 204, b: 113 }, group: "Sample Colors" },
                { id: "dev-4", name: "Purple", hex: "#9B59B6", rgb: { r: 155, g: 89, b: 182 }, group: "Sample Colors" },
                { id: "dev-5", name: "Orange", hex: "#E67E22", rgb: { r: 230, g: 126, b: 34 }, group: "Sample Colors" },
              ],
            },
          ],
          allowCustomInput: true,
          allowAllColorsPicker: true,
          rteMode: "text",
        }
      : null;

  // Load existing field data on mount
  useEffect(() => {
    if (customField && typeof customField === "object") {
      const data = customField as SelectedColor;
      if (data.hex) {
        setSelectedColor(data);
      }
    }
  }, [customField]);

  const handleSelect = (color: SelectedColor) => {
    setSelectedColor(color);
    setFieldData(color);
    setExpanded(false);
  };

  const handleClear = () => {
    setSelectedColor(null);
    setFieldData(null);
    setExpanded(true);
  };

  const t = localeTexts.CustomField;

  return (
    <div className="color-picker">
      {selectedColor && !expanded ? (
        <div className="color-picker-compact">
          <ColorSwatch hex={selectedColor.hex} size={28} showLabel={false} />
          <div className="color-picker-selected-info">
            <span className="color-picker-selected-name">{selectedColor.name}</span>
            <span className="color-picker-selected-hex">{selectedColor.hex}</span>
          </div>
          <button type="button" className="color-picker-change" onClick={() => setExpanded(true)}>
            {t.change}
          </button>
          <button type="button" className="color-picker-clear" onClick={handleClear}>
            {t.clear}
          </button>
        </div>
      ) : (
        <div className="color-picker-expanded">
          {selectedColor && (
            <div className="color-picker-compact" style={{ marginBottom: "0.75rem" }}>
              <ColorSwatch hex={selectedColor.hex} size={28} showLabel={false} />
              <div className="color-picker-selected-info">
                <span className="color-picker-selected-name">{selectedColor.name}</span>
                <span className="color-picker-selected-hex">{selectedColor.hex}</span>
              </div>
              <button type="button" className="color-picker-clear" onClick={handleClear}>
                {t.clear}
              </button>
            </div>
          )}

          {!selectedColor && (
            <div className="color-picker-no-selection">{t.noSelection}</div>
          )}

          <ColorSelector
            config={config}
            selectedColor={selectedColor}
            onSelect={handleSelect}
          />
        </div>
      )}
    </div>
  );
};

export default CustomField;
