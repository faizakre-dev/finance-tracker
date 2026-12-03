<template>
  <ion-modal
    class="app-sheet"
    :is-open="ui.composerOpen"
    @did-dismiss="ui.closeTransactionComposer()"
  >
    <TransactionForm
      :transaction="ui.editingTransaction"
      :default-type="ui.composerType"
      :categories="categories"
      :currency="currency"
      :saving="isSaving"
      :error="formError"
      @save="handleSave"
      @cancel="ui.closeTransactionComposer()"
    />
  </ion-modal>
</template>

<script setup lang="ts">
import { IonModal } from "@ionic/vue";
import { computed, onMounted, ref, watch } from "vue";
import TransactionForm from "@/components/TransactionForm.vue";
import { useTransactionsStore } from "@/stores/transactions";
import { useCategoriesStore } from "@/stores/categories";
import { useSettingsStore } from "@/stores/settings";
import { useUiStore } from "@/stores/ui";
import type { Transaction } from "@/repositories/types";

const ui = useUiStore();
const transactionsStore = useTransactionsStore();
const categoriesStore = useCategoriesStore();
const settingsStore = useSettingsStore();

const isSaving = ref(false);
const formError = ref("");

const categories = computed(() => categoriesStore.categories);
const currency = computed(() => settingsStore.settings.currency);

onMounted(async () => {
  await Promise.all([categoriesStore.load(), settingsStore.load()]);
});

watch(
  () => ui.composerOpen,
  (isOpen) => {
    if (isOpen) {
      formError.value = "";
      void Promise.all([categoriesStore.load(), settingsStore.load()]);
    }
  },
);

async function handleSave(transactionData: Partial<Transaction>) {
  isSaving.value = true;
  formError.value = "";
  try {
    if (ui.editingTransaction) {
      await transactionsStore.updateTransaction(ui.editingTransaction.id, transactionData);
      ui.notify("Transaction updated");
    } else {
      await transactionsStore.addTransaction(
        transactionData as Omit<Transaction, "id" | "createdAt" | "updatedAt">,
      );
      ui.notify("Transaction added");
    }
    ui.closeTransactionComposer();
  } catch {
    formError.value = "The transaction could not be saved. Please try again.";
  } finally {
    isSaving.value = false;
  }
}
</script>
