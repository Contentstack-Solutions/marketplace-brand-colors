import ContentstackAppSDK, { PluginBuilder } from "@contentstack/app-sdk";
import React from "react";
import ReactDOM from "react-dom";
import { ColorSelector } from "./components/ColorSelector";
import { BrandColorsAppConfig, SelectedColor } from "./common/types/types";

const ELEMENT_TYPE = "brand-color";

const ToolbarIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="13.5" cy="6.5" r="2.5" />
    <circle cx="17.5" cy="10.5" r="2.5" />
    <circle cx="8.5" cy="7.5" r="2.5" />
    <circle cx="6.5" cy="12.5" r="2.5" />
    <path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z" />
  </svg>
);

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const BrandColorPlugin = new PluginBuilder(ELEMENT_TYPE)
  .title("Brand Colors")
  .icon(<ToolbarIcon />)
  .display(["toolbar"])
  .elementType(["inline"])
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  .render((props: any) => {
    const textColor = props?.element?.attrs?.["brand-text-color"];
    const bgColor = props?.element?.attrs?.["brand-bg-color"];

    const style: React.CSSProperties = {};
    if (textColor) style.color = textColor;
    if (bgColor) style.backgroundColor = bgColor;

    return (
      <span {...props.attributes} style={style}>
        {props.children}
      </span>
    );
  })
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  .on("exec", (rte: any) => {
    // Save selection before opening modal
    const savedSelection = rte.selection.get();

    let modalRoot: HTMLDivElement | null = null;
    let modalContent: HTMLDivElement | null = null;

    const cleanup = () => {
      if (modalContent) {
        ReactDOM.unmountComponentAtNode(modalContent);
        modalContent = null;
      }
      if (modalRoot) {
        modalRoot.remove();
        modalRoot = null;
      }
    };

    const handleSelect = (color: SelectedColor) => {
      // 1. Clean up modal DOM first
      cleanup();

      // 2. Restore selection
      if (savedSelection) {
        rte.selection.set(savedSelection);
      }

      // 3. Get config to determine rteMode
      let rteMode: string = "text";
      try {
        const config = rte.getConfig?.() as BrandColorsAppConfig | undefined;
        if (config?.rteMode) {
          rteMode = config.rteMode;
        }
      } catch {
        // Default to text mode if config not available
      }

      // 4. Apply marks based on rteMode
      if (rteMode === "text" || rteMode === "both") {
        rte.addMark("brand-text-color", color.hex);
      }
      if (rteMode === "background" || rteMode === "both") {
        rte.addMark("brand-bg-color", color.hex);
      }
    };

    // Get config for the color selector
    let config: BrandColorsAppConfig | null = null;
    try {
      config = rte.getConfig?.() as BrandColorsAppConfig | null;
    } catch {
      // Config not available
    }

    // Create modal DOM
    modalRoot = document.createElement("div");
    Object.assign(modalRoot.style, {
      position: "fixed",
      top: "0",
      left: "0",
      right: "0",
      bottom: "0",
      zIndex: "10000",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      background: "rgba(0,0,0,0.4)",
    });

    modalContent = document.createElement("div");
    Object.assign(modalContent.style, {
      background: "white",
      borderRadius: "8px",
      width: "500px",
      maxHeight: "80vh",
      overflow: "auto",
      padding: "1rem",
      boxShadow: "0 4px 24px rgba(0,0,0,0.15)",
    });

    modalRoot.appendChild(modalContent);
    modalRoot.addEventListener("click", (e) => {
      if (e.target === modalRoot) cleanup();
    });

    document.body.appendChild(modalRoot);

    // Mount the color selector into the modal
    ReactDOM.render(
      <div>
        <div style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "0.75rem",
          paddingBottom: "0.5rem",
          borderBottom: "1px solid #eee",
        }}>
          <span style={{ fontWeight: 600, fontSize: "0.875rem" }}>Select Brand Color</span>
          <button
            type="button"
            onClick={cleanup}
            style={{
              background: "none",
              border: "none",
              cursor: "pointer",
              fontSize: "1.25rem",
              color: "#666",
              padding: "0 0.25rem",
            }}>
            &times;
          </button>
        </div>
        <ColorSelector
          config={config}
          selectedColor={null}
          onSelect={handleSelect}
        />
      </div>,
      modalContent
    );
  })
  .build();

export default ContentstackAppSDK.registerRTEPlugins(BrandColorPlugin);
