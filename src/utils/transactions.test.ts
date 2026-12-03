import { describe, it, expect } from "vite-plus/test";
import type { Transaction } from "@/repositories/types";
import { formatDayLabel, groupTransactionsByDate, signedTotal } from "./transactions";

function transaction(overrides: Partial<Transaction>): Transaction {
  return {
    id: "t1",
    type: "expense",
    amount: 10,
    categoryId: "cat-food",
    date: "2026-12-03",
    createdAt: "2026-12-03T10:00:00.000Z",
    updatedAt: "2026-12-03T10:00:00.000Z",
    ...overrides,
  };
}

const TODAY = "2026-12-03";

describe("transaction utils", () => {
  it("labels today and yesterday", () => {
    expect(formatDayLabel("2026-12-03", TODAY)).toBe("Today");
    expect(formatDayLabel("2026-12-02", TODAY)).toBe("Yesterday");
  });

  it("labels older dates with a readable date", () => {
    const label = formatDayLabel("2026-11-28", TODAY);
    expect(label).not.toBe("Today");
    expect(label).not.toBe("Yesterday");
    expect(label).toContain("28");
  });

  it("computes a signed total", () => {
    const total = signedTotal([
      transaction({ id: "a", type: "income", amount: 100 }),
      transaction({ id: "b", type: "expense", amount: 30 }),
      transaction({ id: "c", type: "expense", amount: 20 }),
    ]);
    expect(total).toBe(50);
  });

  it("groups by day, newest first, with signed day totals", () => {
    const groups = groupTransactionsByDate(
      [
        transaction({ id: "a", date: "2026-12-01", amount: 40 }),
        transaction({ id: "b", date: "2026-12-03", type: "income", amount: 100 }),
        transaction({ id: "c", date: "2026-12-03", amount: 25 }),
      ],
      TODAY,
    );

    expect(groups.map((group) => group.date)).toEqual(["2026-12-03", "2026-12-01"]);
    expect(groups[0]?.label).toBe("Today");
    expect(groups[0]?.total).toBe(75);
    expect(groups[0]?.transactions).toHaveLength(2);
    expect(groups[1]?.total).toBe(-40);
  });
});
