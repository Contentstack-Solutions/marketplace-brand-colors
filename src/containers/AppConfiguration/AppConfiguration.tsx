import React, { useEffect, useState, useCallback } from "react";
import { v4 as uuidv4 } from "uuid";
import { useAppLocation } from "../../common/hooks/useAppLocation";
import { BrandColorsAppConfig, ColorGroup, BrandColor, RGBColor } from "../../common/types/types";
import { hexToRgb, validateHex } from "../../common/utils/colorUtils";
import { ColorSwatch } from "../../components/ColorSwatch";
import { ColorPicker } from "../../components/ColorPicker";
import localeTexts from "../../common/locales/en-us";
import "./AppConfiguration.css";

const DEFAULT_CONFIG: BrandColorsAppConfig = {
  colorGroups: [],
  allowCustomInput: false,
  allowAllColorsPicker: false,
  rteMode: "both",
};

interface InstallationData {
  configuration: BrandColorsAppConfig;
  serverConfiguration: Record<string, unknown>;
}

interface AppConfigLocation {
  installation: {
    getInstallationData: () => Promise<InstallationData>;
    setInstallationData: (data: InstallationData) => Promise<unknown>;
    setValidity: (isValid: boolean, options?: { message?: string }) => void;
  };
}

/** Returns true if the name looks auto-generated (empty, or matches a hex pattern) */
function isAutoName(name: string): boolean {
  return name === "" || /^#[0-9A-Fa-f]{6}$/.test(name);
}

const AppConfiguration: React.FC = () => {
  const { location } = useAppLocation();
  const [config, setConfig] = useState<BrandColorsAppConfig>(DEFAULT_CONFIG);
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(true);

  // Load existing config on mount
  useEffect(() => {
    (async () => {
      try {
        if (location && "installation" in location) {
          const loc = location as AppConfigLocation;
          const installationData = await loc.installation.getInstallationData();
          const existingConfig = installationData?.configuration;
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
    if (location && "installation" in location) {
      const loc = location as AppConfigLocation;
      const installationData = await loc.installation.getInstallationData();
      await loc.installation.setInstallationData({
        ...installationData,
        configuration: config,
      });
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
    const defaultHex = "#000000";
    const newColor: BrandColor = {
      id: uuidv4(),
      name: defaultHex,
      hex: defaultHex,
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
                    // Auto-fill name with hex if name was auto-generated
                    if (isAutoName(c.name)) {
                      updated.name = normalized;
                    }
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

  // --- Color Picker for admin rows ---
  const [pickerTarget, setPickerTarget] = useState<{ groupId: string; colorId: string } | null>(null);

  const handlePickerSelect = (hex: string, rgb: RGBColor) => {
    if (!pickerTarget) return;
    const normalizedHex = hex.toUpperCase();
    // Find the current color to check if name is auto-generated
    const group = config.colorGroups.find((g) => g.id === pickerTarget.groupId);
    const color = group?.colors.find((c) => c.id === pickerTarget.colorId);
    const nameUpdate = color && isAutoName(color.name) ? { name: normalizedHex } : {};
    updateColor(pickerTarget.groupId, pickerTarget.colorId, {
      hex: normalizedHex,
      rgb,
      ...nameUpdate,
    });
    setPickerTarget(null);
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
                    className="app-config-btn app-config-btn-picker"
                    title="Pick color"
                    onClick={() => setPickerTarget({ groupId: group.id, colorId: color.id })}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <circle cx="13.5" cy="6.5" r="2.5" />
                      <circle cx="17.5" cy="10.5" r="2.5" />
                      <circle cx="8.5" cy="7.5" r="2.5" />
                      <circle cx="6.5" cy="12.5" r="2.5" />
                      <path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z" />
                    </svg>
                  </button>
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

      {/* Color Picker Modal */}
      {pickerTarget && (
        <ColorPicker
          onColorSelect={handlePickerSelect}
          onClose={() => setPickerTarget(null)}
        />
      )}
    </div>
  );
};

export default AppConfiguration;
