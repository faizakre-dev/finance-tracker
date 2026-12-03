import { describe, it, expect } from "vite-plus/test";
import {
  getCurrentDate,
  getCurrentMonth,
  parseMonth,
  formatMonth,
  formatMonthShort,
  shiftMonth,
} from "./month";

describe("month utils", () => {
  it("getCurrentMonth returns YYYY-MM", () => {
    expect(getCurrentMonth()).toMatch(/^\d{4}-\d{2}$/);
  });

  it("getCurrentDate returns the local date in YYYY-MM-DD format", () => {
    expect(getCurrentDate()).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  it("parseMonth splits year and month", () => {
    expect(parseMonth("2026-07")).toEqual({ year: 2026, month: 7 });
  });

  it("formatMonth returns a human readable label", () => {
    const label = formatMonth("2026-10");
    expect(label).toContain("2026");
    expect(label).toContain("October");
  });

  it("formatMonthShort returns a compact label", () => {
    const label = formatMonthShort("2026-10");
    expect(label).toContain("2026");
    expect(label).toContain("Oct");
  });

  it("shiftMonth crosses year boundaries in both directions", () => {
    expect(shiftMonth("2026-01", -1)).toBe("2025-12");
    expect(shiftMonth("2026-12", 1)).toBe("2027-01");
    expect(shiftMonth("2026-07", 0)).toBe("2026-07");
    expect(shiftMonth("2026-03", -14)).toBe("2025-01");
  });
});
