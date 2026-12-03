export const defaultCategoryColor = "#64748b";

/** Convert a #rgb/#rrggbb color to an rgba string with the given alpha. */
export function hexToRgba(hex: string, alpha: number): string {
  const value = hex.trim().replace(/^#/, "");
  const full =
    value.length === 3
      ? value
          .split("")
          .map((char) => char + char)
          .join("")
      : value;

  if (!/^[0-9a-f]{6}$/i.test(full)) {
    return `rgba(100, 116, 139, ${alpha})`;
  }

  const number = Number.parseInt(full, 16);
  const red = (number >> 16) & 255;
  const green = (number >> 8) & 255;
  const blue = number & 255;
  return `rgba(${red}, ${green}, ${blue}, ${alpha})`;
}
