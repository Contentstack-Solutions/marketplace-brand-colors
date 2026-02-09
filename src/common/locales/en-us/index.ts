const localeTexts = {
  404: {
    title: "404: Not Found",
    body: "The link you tried to access doesn't seem to exist. <br />Please verify and enter the correct URL.",
    button: {
      text: "Learn More",
      url: "https://www.contentstack.com/docs/developers/developer-hub/about-ui-locations/",
    },
  },
  ConfigScreen: {
    title: "Brand Colors Configuration",
    description: "Configure your brand color palette. Add color groups and colors that will be available in Custom Fields and the JSON RTE toolbar.",
    groupSection: {
      title: "Color Groups",
      addGroup: "Add Group",
      groupName: "Group Name",
      groupNamePlaceholder: "e.g. Primary Colors",
      deleteGroup: "Delete Group",
    },
    colorSection: {
      addColor: "Add Color",
      colorName: "Color Name",
      colorNamePlaceholder: "e.g. Ocean Blue",
      hexValue: "Hex Value",
      hexPlaceholder: "#0066CC",
      deleteColor: "Delete",
    },
    settings: {
      title: "Settings",
      allowCustomInput: "Allow Custom Hex/RGB Input",
      allowCustomInputDesc: "Let users enter custom hex or RGB values in addition to the configured palette.",
      allowAllColorsPicker: "Allow All Colors Picker",
      allowAllColorsPickerDesc: "Show an HSL color picker that allows selecting any color.",
      rteMode: "RTE Color Application Mode",
      rteModeText: "Text Color",
      rteModeTextDesc: "Apply color to text foreground",
      rteModeBackground: "Background Highlight",
      rteModeBackgroundDesc: "Apply color as background highlight",
      rteModeBoth: "Both",
      rteModeBothDesc: "Show both text color and background highlight options",
    },
    save: "Save",
    saved: "Saved",
    saveHint: "Click \"Save\" in the top bar to apply your configuration.",
    noGroups: "No color groups configured. Click \"Add Group\" to get started.",
    noColors: "No colors in this group. Click \"Add Color\" to add one.",
  },
  CustomField: {
    title: "Brand Color",
    body: "Select a brand color from the configured palette.",
    noSelection: "No color selected",
    change: "Change",
    clear: "Clear",
    noConfig: "No colors configured. Please configure the app first.",
    button: {
      text: "Learn More",
      url: "https://www.contentstack.com/docs/developers/developer-hub/custom-field-location/",
    },
  },
  AppFailed: {
    Message1: "The App was loaded outside Contentstack Dashboard.",
    Message2: "Please navigate to Your Stack in Contentstack where you just installed the Application ",
    body: "For Assistance, please reach out to us at support@contentstack.com",
    button: {
      text: "Learn More",
      url: "https://www.contentstack.com/docs/developers/developer-hub/marketplace-app-boilerplate/",
    },
  },
};

export default localeTexts;
