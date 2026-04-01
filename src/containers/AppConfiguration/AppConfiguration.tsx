import React, { useEffect, useRef, useState } from "react";
import { v4 as uuidv4 } from "uuid";
import { useAppLocation } from "../../common/hooks/useAppLocation";
import { BrandColorsAppConfig, ColorGroup, BrandColor, RGBColor } from "../../common/types/types";
import { hexToRgb, validateHex } from "../../common/utils/colorUtils";
import { ColorSwatch } from "../../components/ColorSwatch";
import { ColorPicker } from "../../components/ColorPicker";
import {
  COLOR_TEMPLATES,
  hydrateTemplate,
  validateTemplateImport,
} from "../../common/data/colorTemplates";
import localeTexts from "../../common/locales/en-us";
import "./AppConfiguration.css";

const DEFAULT_CONFIG: BrandColorsAppConfig = {
  colorGroups: [],
  allowCustomInput: false,
  allowAllColorsPicker: false,
  rteMode: "both",
  outputFormat: "json",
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
  const [loading, setLoading] = useState(true);
  const installationRef = useRef<AppConfigLocation["installation"] | null>(null);

  // Load existing config on mount
  useEffect(() => {
    (async () => {
      try {
        if (location && "installation" in location) {
          const loc = location as AppConfigLocation;
          installationRef.current = loc.installation;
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

  // Sync config to the platform whenever it changes so the platform Save button persists it
  useEffect(() => {
    const installation = installationRef.current;
    if (!installation || loading) return;
    installation.setInstallationData({
      configuration: config,
      serverConfiguration: {},
    });
    installation.setValidity(true);
  }, [config, loading]);

  // --- Group CRUD ---
  const addGroup = () => {
    const newGroup: ColorGroup = {
      id: uuidv4(),
      name: "",
      colors: [],
    };
    setConfig((prev) => ({ ...prev, colorGroups: [...prev.colorGroups, newGroup] }));
  };

  const updateGroupName = (groupId: string, name: string) => {
    setConfig((prev) => ({
      ...prev,
      colorGroups: prev.colorGroups.map((g) =>
        g.id === groupId ? { ...g, name, colors: g.colors.map((c) => ({ ...c, group: name })) } : g
      ),
    }));
  };

  const deleteGroup = (groupId: string) => {
    setConfig((prev) => ({
      ...prev,
      colorGroups: prev.colorGroups.filter((g) => g.id !== groupId),
    }));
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
  };

  // --- Templates ---
  const fileInputRef = useRef<HTMLInputElement>(null);

  const applyTemplate = (templateId: string) => {
    const template = COLOR_TEMPLATES.find((t) => t.id === templateId);
    if (!template) return;
    if (!window.confirm(t.templates.confirmApply)) return;
    setConfig((prev) => ({ ...prev, colorGroups: hydrateTemplate(template) }));
  };

  const exportPalette = () => {
    const exportData = {
      name: "Exported Palette",
      description: "Exported from Brand Colors Tool",
      colorGroups: config.colorGroups,
    };
    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "brand-colors-palette.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  const importPalette = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(reader.result as string);
        if (!validateTemplateImport(data)) {
          alert(t.templates.importError);
          return;
        }
        if (!window.confirm(t.templates.confirmImport)) return;
        // Hydrate imported groups with fresh UUIDs and computed RGB
        const groups: ColorGroup[] = data.colorGroups.map((g: ColorGroup) => ({
          ...g,
          id: uuidv4(),
          colors: g.colors.map((c: BrandColor) => {
            const rgb = hexToRgb(c.hex) || { r: 0, g: 0, b: 0 };
            return { ...c, id: uuidv4(), rgb, group: g.name };
          }),
        }));
        setConfig((prev) => ({ ...prev, colorGroups: groups }));
      } catch {
        alert(t.templates.importError);
      }
      // Reset the file input so the same file can be re-imported
      if (fileInputRef.current) fileInputRef.current.value = "";
    };
    reader.readAsText(file);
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
  };

  if (loading) {
    return <div className="app-config">Loading...</div>;
  }

  const t = localeTexts.ConfigScreen;

  return (
    <div className="app-config">
      <h2>{t.title}</h2>
      <p className="app-config-description">{t.description}</p>

      {/* Templates Section */}
      <div className="app-config-section">
        <div className="app-config-section-header">
          <h3>{t.templates.title}</h3>
          <div className="app-config-template-actions">
            <button
              type="button"
              className="app-config-btn app-config-btn-secondary"
              onClick={exportPalette}
              disabled={config.colorGroups.length === 0}
            >
              {t.templates.exportBtn}
            </button>
            <button
              type="button"
              className="app-config-btn app-config-btn-secondary"
              onClick={() => fileInputRef.current?.click()}
            >
              {t.templates.importBtn}
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json"
              onChange={importPalette}
              style={{ display: "none" }}
            />
          </div>
        </div>
        <p className="app-config-template-desc">{t.templates.description}</p>
        <div className="app-config-template-grid">
          {COLOR_TEMPLATES.map((template) => {
            // Collect first few colors from the template for preview swatches
            const previewColors = template.colorGroups
              .flatMap((g) => g.colors)
              .slice(0, 8);
            return (
              <div key={template.id} className="app-config-template-card">
                <div className="app-config-template-card-header">
                  <div className="app-config-template-card-name">{template.name}</div>
                  <button
                    type="button"
                    className="app-config-btn app-config-btn-primary app-config-btn-sm"
                    onClick={() => applyTemplate(template.id)}
                  >
                    {t.templates.apply}
                  </button>
                </div>
                <div className="app-config-template-card-desc">{template.description}</div>
                <div className="app-config-template-swatches">
                  {previewColors.map((color, i) => (
                    <ColorSwatch key={i} hex={color.hex} size={20} showLabel={false} />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>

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
                  <ColorSwatch
                    hex={color.hex}
                    size={28}
                    showLabel={false}
                    onClick={() => setPickerTarget({ groupId: group.id, colorId: color.id })}
                  />
                  <input
                    type="text"
                    value={color.hex}
                    onChange={(e) => updateColor(group.id, color.id, { hex: e.target.value })}
                    placeholder={t.colorSection.hexPlaceholder}
                    className="app-config-input app-config-input-hex"
                  />
                  <input
                    type="text"
                    value={color.name}
                    onChange={(e) => updateColor(group.id, color.id, { name: e.target.value })}
                    placeholder={t.colorSection.colorNamePlaceholder}
                    className="app-config-input app-config-input-color-name"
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

        <div className="app-config-radio-group">
          <div className="app-config-radio-label">{t.settings.outputFormat}</div>
          {(["hex", "rgb", "json"] as const).map((fmt) => {
            const labels = {
              hex: { label: t.settings.outputFormatHex, desc: t.settings.outputFormatHexDesc },
              rgb: { label: t.settings.outputFormatRgb, desc: t.settings.outputFormatRgbDesc },
              json: { label: t.settings.outputFormatJson, desc: t.settings.outputFormatJsonDesc },
            };
            return (
              <label key={fmt} className="app-config-radio">
                <input
                  type="radio"
                  name="outputFormat"
                  value={fmt}
                  checked={config.outputFormat === fmt}
                  onChange={() => {
                    setConfig((prev) => ({ ...prev, outputFormat: fmt }));
                  }}
                />
                <div>
                  <div className="app-config-radio-option-label">{labels[fmt].label}</div>
                  <div className="app-config-radio-option-desc">{labels[fmt].desc}</div>
                </div>
              </label>
            );
          })}
        </div>
      </div>

      {/* Save hint — actual persistence is handled by the platform's Save button */}
      <div className="app-config-actions">
        <p className="app-config-save-hint">{t.saveHint}</p>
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
