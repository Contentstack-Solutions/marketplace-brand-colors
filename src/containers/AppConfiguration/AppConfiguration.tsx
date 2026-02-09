import React, { useEffect, useState, useCallback } from "react";
import { v4 as uuidv4 } from "uuid";
import { useAppLocation } from "../../common/hooks/useAppLocation";
import { BrandColorsAppConfig, ColorGroup, BrandColor } from "../../common/types/types";
import { hexToRgb, validateHex } from "../../common/utils/colorUtils";
import { ColorSwatch } from "../../components/ColorSwatch";
import localeTexts from "../../common/locales/en-us";
import "./AppConfiguration.css";

const DEFAULT_CONFIG: BrandColorsAppConfig = {
  colorGroups: [],
  allowCustomInput: false,
  allowAllColorsPicker: false,
  rteMode: "text",
};

const AppConfiguration: React.FC = () => {
  const { location } = useAppLocation();
  const [config, setConfig] = useState<BrandColorsAppConfig>(DEFAULT_CONFIG);
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(true);

  // Load existing config on mount
  useEffect(() => {
    (async () => {
      try {
        if (location && "getConfig" in location) {
          const existingConfig = await (location as { getConfig: () => Promise<BrandColorsAppConfig> }).getConfig();
          if (existingConfig && existingConfig.colorGroups) {
            setConfig(existingConfig);
          }
        }
      } catch {
        // No existing config, use defaults
      }
      setLoading(false);
    })();
  }, [location]);

  const handleSave = useCallback(async () => {
    if (location && "setConfig" in location) {
      await (location as { setConfig: (c: BrandColorsAppConfig) => Promise<void> }).setConfig(config);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    }
  }, [location, config]);

  // --- Group CRUD ---
  const addGroup = () => {
    const newGroup: ColorGroup = {
      id: uuidv4(),
      name: "",
      colors: [],
    };
    setConfig((prev) => ({ ...prev, colorGroups: [...prev.colorGroups, newGroup] }));
    setSaved(false);
  };

  const updateGroupName = (groupId: string, name: string) => {
    setConfig((prev) => ({
      ...prev,
      colorGroups: prev.colorGroups.map((g) =>
        g.id === groupId ? { ...g, name, colors: g.colors.map((c) => ({ ...c, group: name })) } : g
      ),
    }));
    setSaved(false);
  };

  const deleteGroup = (groupId: string) => {
    setConfig((prev) => ({
      ...prev,
      colorGroups: prev.colorGroups.filter((g) => g.id !== groupId),
    }));
    setSaved(false);
  };

  // --- Color CRUD ---
  const addColor = (groupId: string) => {
    const group = config.colorGroups.find((g) => g.id === groupId);
    const newColor: BrandColor = {
      id: uuidv4(),
      name: "",
      hex: "#000000",
      rgb: { r: 0, g: 0, b: 0 },
      group: group?.name || "",
    };
    setConfig((prev) => ({
      ...prev,
      colorGroups: prev.colorGroups.map((g) =>
        g.id === groupId ? { ...g, colors: [...g.colors, newColor] } : g
      ),
    }));
    setSaved(false);
  };

  const updateColor = (groupId: string, colorId: string, updates: Partial<BrandColor>) => {
    setConfig((prev) => ({
      ...prev,
      colorGroups: prev.colorGroups.map((g) =>
        g.id === groupId
          ? {
              ...g,
              colors: g.colors.map((c) => {
                if (c.id !== colorId) return c;
                const updated = { ...c, ...updates };
                // Auto-compute RGB from hex when hex changes
                if (updates.hex) {
                  const normalized = validateHex(updates.hex);
                  if (normalized) {
                    updated.hex = normalized;
                    const rgb = hexToRgb(normalized);
                    if (rgb) updated.rgb = rgb;
                  }
                }
                return updated;
              }),
            }
          : g
      ),
    }));
    setSaved(false);
  };

  const deleteColor = (groupId: string, colorId: string) => {
    setConfig((prev) => ({
      ...prev,
      colorGroups: prev.colorGroups.map((g) =>
        g.id === groupId ? { ...g, colors: g.colors.filter((c) => c.id !== colorId) } : g
      ),
    }));
    setSaved(false);
  };

  if (loading) {
    return <div className="app-config">Loading...</div>;
  }

  const t = localeTexts.ConfigScreen;

  return (
    <div className="app-config">
      <h2>{t.title}</h2>
      <p className="app-config-description">{t.description}</p>

      {/* Color Groups Section */}
      <div className="app-config-section">
        <div className="app-config-section-header">
          <h3>{t.groupSection.title}</h3>
          <button type="button" className="app-config-btn app-config-btn-primary" onClick={addGroup}>
            + {t.groupSection.addGroup}
          </button>
        </div>

        {config.colorGroups.length === 0 && (
          <p className="app-config-empty">{t.noGroups}</p>
        )}

        {config.colorGroups.map((group) => (
          <div key={group.id} className="app-config-group">
            <div className="app-config-group-header">
              <input
                type="text"
                value={group.name}
                onChange={(e) => updateGroupName(group.id, e.target.value)}
                placeholder={t.groupSection.groupNamePlaceholder}
                className="app-config-input app-config-input-group-name"
              />
              <button
                type="button"
                className="app-config-btn app-config-btn-danger"
                onClick={() => deleteGroup(group.id)}>
                {t.groupSection.deleteGroup}
              </button>
            </div>

            {/* Colors in this group */}
            <div className="app-config-colors">
              {group.colors.length === 0 && (
                <p className="app-config-empty-small">{t.noColors}</p>
              )}

              {group.colors.map((color) => (
                <div key={color.id} className="app-config-color-row">
                  <ColorSwatch hex={color.hex} size={28} showLabel={false} />
                  <input
                    type="text"
                    value={color.name}
                    onChange={(e) => updateColor(group.id, color.id, { name: e.target.value })}
                    placeholder={t.colorSection.colorNamePlaceholder}
                    className="app-config-input app-config-input-color-name"
                  />
                  <input
                    type="text"
                    value={color.hex}
                    onChange={(e) => updateColor(group.id, color.id, { hex: e.target.value })}
                    placeholder={t.colorSection.hexPlaceholder}
                    className="app-config-input app-config-input-hex"
                  />
                  <button
                    type="button"
                    className="app-config-btn app-config-btn-danger-small"
                    onClick={() => deleteColor(group.id, color.id)}>
                    {t.colorSection.deleteColor}
                  </button>
                </div>
              ))}

              <button
                type="button"
                className="app-config-btn app-config-btn-secondary"
                onClick={() => addColor(group.id)}>
                + {t.colorSection.addColor}
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Settings Section */}
      <div className="app-config-section">
        <h3>{t.settings.title}</h3>

        <label className="app-config-checkbox">
          <input
            type="checkbox"
            checked={config.allowCustomInput}
            onChange={(e) => {
              setConfig((prev) => ({ ...prev, allowCustomInput: e.target.checked }));
              setSaved(false);
            }}
          />
          <div>
            <div className="app-config-checkbox-label">{t.settings.allowCustomInput}</div>
            <div className="app-config-checkbox-desc">{t.settings.allowCustomInputDesc}</div>
          </div>
        </label>

        <label className="app-config-checkbox">
          <input
            type="checkbox"
            checked={config.allowAllColorsPicker}
            onChange={(e) => {
              setConfig((prev) => ({ ...prev, allowAllColorsPicker: e.target.checked }));
              setSaved(false);
            }}
          />
          <div>
            <div className="app-config-checkbox-label">{t.settings.allowAllColorsPicker}</div>
            <div className="app-config-checkbox-desc">{t.settings.allowAllColorsPickerDesc}</div>
          </div>
        </label>

        <div className="app-config-radio-group">
          <div className="app-config-radio-label">{t.settings.rteMode}</div>
          {(["text", "background", "both"] as const).map((mode) => {
            const labels = {
              text: { label: t.settings.rteModeText, desc: t.settings.rteModeTextDesc },
              background: { label: t.settings.rteModeBackground, desc: t.settings.rteModeBackgroundDesc },
              both: { label: t.settings.rteModeBoth, desc: t.settings.rteModeBothDesc },
            };
            return (
              <label key={mode} className="app-config-radio">
                <input
                  type="radio"
                  name="rteMode"
                  value={mode}
                  checked={config.rteMode === mode}
                  onChange={() => {
                    setConfig((prev) => ({ ...prev, rteMode: mode }));
                    setSaved(false);
                  }}
                />
                <div>
                  <div className="app-config-radio-option-label">{labels[mode].label}</div>
                  <div className="app-config-radio-option-desc">{labels[mode].desc}</div>
                </div>
              </label>
            );
          })}
        </div>
      </div>

      {/* Save Button */}
      <div className="app-config-actions">
        <button type="button" className="app-config-save" onClick={handleSave}>
          {t.save}
        </button>
        {saved && <span className="app-config-saved">{t.saved}</span>}
      </div>
    </div>
  );
};

export default AppConfiguration;
