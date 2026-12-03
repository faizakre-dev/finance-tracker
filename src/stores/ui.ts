import { defineStore } from "pinia";
import { ref } from "vue";
import type { Transaction } from "../repositories/types";

type TransactionType = "income" | "expense";

/**
 * App-level UI state shared across pages: the global transaction composer and
 * lightweight toast feedback. Page-local state stays in its page component.
 */
export const useUiStore = defineStore("ui", () => {
  const composerOpen = ref(false);
  const composerType = ref<TransactionType>("expense");
  const editingTransaction = ref<Transaction | null>(null);

  const toastOpen = ref(false);
  const toastMessage = ref("");
  const toastColor = ref<"success" | "danger">("success");

  function openTransactionComposer(options?: {
    transaction?: Transaction;
    type?: TransactionType;
  }) {
    editingTransaction.value = options?.transaction ?? null;
    composerType.value = options?.type ?? options?.transaction?.type ?? "expense";
    composerOpen.value = true;
  }

  function closeTransactionComposer() {
    composerOpen.value = false;
    editingTransaction.value = null;
  }

  function notify(message: string, color: "success" | "danger" = "success") {
    toastMessage.value = message;
    toastColor.value = color;
    toastOpen.value = true;
  }

  function dismissToast() {
    toastOpen.value = false;
  }

  return {
    composerOpen,
    composerType,
    editingTransaction,
    openTransactionComposer,
    closeTransactionComposer,
    toastOpen,
    toastMessage,
    toastColor,
    notify,
    dismissToast,
  };
});
