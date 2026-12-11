// Chart colors for light and dark mode (same warm grays as the rest of the app)
export function chartTheme(dark) {
  return {
    axis: dark ? "#9a9a90" : "#6b6a63",
    grid: dark ? "#2b2d27" : "#dad6ca",
    tipBg: dark ? "#121410" : "#f6f4ee",
    tipText: dark ? "#ecebe4" : "#1a1a17",
  };
}