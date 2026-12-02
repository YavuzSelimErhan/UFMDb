import { Platform } from "react-native";

export const colors = {
  background: "#0b0d12",
  surface: "#12151c",
  surfaceAlt: "#171b24",
  chip: "#1d222d",
  border: "#262b36",
  borderStrong: "#363d4c",
  text: "#f4f5f7",
  textSecondary: "#9ba3b4",
  muted: "#8a92a3",
  accent: "#4a90e2",
  accentText: "#63a2ec",
  accentSoft: "rgba(74,144,226,0.14)",
  onAccent: "#0b0d12",
  danger: "#d3554f",
  dangerText: "#e05c5c",
  dangerSoft: "rgba(220,60,60,0.12)",
  successText: "#4ade80",
  successSoft: "rgba(74,222,128,0.12)",
  overlay: "rgba(10,14,21,0.82)",
  scrim: "rgba(0,0,0,0.55)",
};

export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24 };
export const radius = { sm: 8, md: 14, lg: 20, pill: 999 };
export const font = {
  caption: 13,
  small: 15,
  body: 16,
  heading: 20,
  title: 25,
};
export const mono = Platform.select({ ios: "Menlo", default: "monospace" });
