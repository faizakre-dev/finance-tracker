import type { Transaction } from "@/repositories/types";
import { getCurrentDate } from "./month";

export interface TransactionGroup {
  date: string;
  label: string;
  total: number;
  transactions: Transaction[];
}

function toLocalDate(date: string): Date {
  const [year, month, day] = date.split("-").map(Number);
  return new Date(year, month - 1, day);
}

function dateKey(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(
    date.getDate(),
  ).padStart(2, "0")}`;
}

/** "Today", "Yesterday", or a readable date such as "Mon, 2 Dec". */
export function formatDayLabel(date: string, today: string = getCurrentDate()): string {
  if (date === today) return "Today";

  const todayDate = toLocalDate(today);
  const yesterday = new Date(
    todayDate.getFullYear(),
    todayDate.getMonth(),
    todayDate.getDate() - 1,
  );
  if (date === dateKey(yesterday)) return "Yesterday";

  return new Intl.DateTimeFormat(undefined, {
    weekday: "short",
    day: "numeric",
    month: "short",
  }).format(toLocalDate(date));
}

/** Income minus expenses for a set of transactions. */
export function signedTotal(transactions: Transaction[]): number {
  return transactions.reduce(
    (sum, transaction) =>
      transaction.type === "income" ? sum + transaction.amount : sum - transaction.amount,
    0,
  );
}

/** Newest day first, with a signed total per day. */
export function groupTransactionsByDate(
  transactions: Transaction[],
  today: string = getCurrentDate(),
): TransactionGroup[] {
  const groups = new Map<string, Transaction[]>();

  for (const transaction of transactions) {
    const existing = groups.get(transaction.date);
    if (existing) {
      existing.push(transaction);
    } else {
      groups.set(transaction.date, [transaction]);
    }
  }

  return [...groups.entries()]
    .sort(([a], [b]) => b.localeCompare(a))
    .map(([date, items]) => ({
      date,
      label: formatDayLabel(date, today),
      total: signedTotal(items),
      transactions: items,
    }));
}
