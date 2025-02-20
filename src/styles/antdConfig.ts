import { ThemeConfig } from "antd";

export const antdConfig: ThemeConfig = {
  token: {
    // Colors
    colorPrimary: "var(--color-primary)",
    colorPrimaryHover: "var(--color-secondary)",
    colorBgContainer: "var(--color-background)",
    colorText: "var(--color-text)",

    // Typography
    fontFamily: "var(--font-sans)",
    fontSize: 14,

    // Spacing & Layout
    borderRadius: 4,
    controlHeight: 32,
    paddingContentHorizontal: 16,
    marginXS: 4,
    marginSM: 8,
    marginMD: 16,
    marginLG: 32,
    marginXL: 40,

    // Shadows
    boxShadow: "var(--shadow-sm)",
    boxShadowSecondary: "var(--shadow-md)",
  },
  components: {
    Button: {
      colorPrimary: "var(--color-primary)",
      colorPrimaryHover: "var(--color-secondary)",
      defaultBg: "white",
      defaultColor: "var(--color-primary)",
      defaultBorderColor: "var(--color-primary)",
      borderRadius: 4,
      controlHeight: 32,
    },
    Checkbox: {
      colorPrimary: "var(--color-secondary)",
      borderRadius: 2,
    },
    Radio: {
      buttonBg: "transparent",
      buttonCheckedBg: "var(--color-primary)",
      colorPrimary: "var(--color-primary)",
      colorPrimaryHover: "var(--color-secondary)",
    },
    Input: {
      activeBorderColor: "var(--color-secondary)",
      hoverBorderColor: "var(--color-secondary)",
      boxShadow: "var(--shadow-sm)",
    },
    Select: {
      colorPrimary: "var(--color-secondary)",
      optionSelectedBg: "var(--color-secondary)",
      optionSelectedColor: "var(--color-text-light)",
    },
    Modal: {
      borderRadius: 8,
      boxShadow: "var(--shadow-lg)",
    },
  },
};
