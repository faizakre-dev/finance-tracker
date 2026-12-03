<template>
  <ion-page>
    <AppHeader>
      <button
        type="button"
        class="icon-btn icon-btn--brand"
        aria-label="Add transaction"
        @click="ui.openTransactionComposer()"
      >
        <ion-icon :icon="add" aria-hidden="true" />
      </button>
    </AppHeader>

    <ion-content>
      <div class="page">
        <header class="page-head">
          <div>
            <p class="eyebrow">Activity</p>
            <h1 class="page-title">Transactions</h1>
            <p class="page-subtitle">{{ subtitle }}</p>
          </div>
          <MonthPicker v-model="selectedMonth" />
        </header>

        <section class="summary card" aria-label="Monthly summary">
          <div class="summary__item">
            <span class="summary__label">
              <ion-icon :icon="trendingUp" aria-hidden="true" />
              Income
            </span>
            <strong class="summary__value money positive">
              +{{ formatCurrency(monthIncome, currency) }}
            </strong>
          </div>
          <div class="summary__item">
            <span class="summary__label">
              <ion-icon :icon="trendingDown" aria-hidden="true" />
              Expenses
            </span>
            <strong class="summary__value money negative">
              -{{ formatCurrency(monthExpense, currency) }}
            </strong>
          </div>
          <div class="summary__item">
            <span class="summary__label">
              <ion-icon :icon="swapHorizontal" aria-hidden="true" />
              Net
            </span>
            <strong class="summary__value money" :class="monthNet >= 0 ? 'positive' : 'negative'">
              {{ monthNet >= 0 ? "+" : "-" }}{{ formatCurrency(Math.abs(monthNet), currency) }}
            </strong>
          </div>
        </section>

        <section class="filters" aria-label="Filter transactions">
          <div class="input-shell">
            <ion-icon :icon="search" aria-hidden="true" />
            <input
              v-model="searchQuery"
              type="search"
              inputmode="search"
              placeholder="Search note or category"
              aria-label="Search transactions"
            />
            <button
              v-if="searchQuery"
              type="button"
              class="search-clear"
              aria-label="Clear search"
              @click="searchQuery = ''"
            >
              <ion-icon :icon="closeIcon" aria-hidden="true" />
            </button>
          </div>

          <div class="segmented" role="group" aria-label="Transaction type">
            <button
              type="button"
              :class="{ 'is-active': filterType === 'all' }"
              :aria-pressed="filterType === 'all'"
              @click="setType('all')"
            >
              All
            </button>
            <button
              type="button"
              :class="{ 'is-active': filterType === 'expense' }"
              :aria-pressed="filterType === 'expense'"
              @click="setType('expense')"
            >
              Expenses
            </button>
            <button
              type="button"
              :class="{ 'is-active': filterType === 'income' }"
              :aria-pressed="filterType === 'income'"
              @click="setType('income')"
            >
              Income
            </button>
          </div>

          <div class="chip-row" role="group" aria-label="Filter by category">
            <button
              type="button"
              class="chip"
              :class="{ 'is-active': filterCategoryId === '' }"
              :aria-pressed="filterCategoryId === ''"
              @click="filterCategoryId = ''"
            >
              All categories
            </button>
            <button
              v-for="category in categoryOptions"
              :key="category.id"
              type="button"
              class="chip"
              :class="{ 'is-active': filterCategoryId === category.id }"
              :aria-pressed="filterCategoryId === category.id"
              @click="filterCategoryId = category.id"
            >
              {{ category.name }}
            </button>
          </div>
        </section>

        <div v-if="groups.length > 0" class="tx-groups">
          <section
            v-for="group in groups"
            :key="group.date"
            class="day-group"
            :aria-labelledby="`day-${group.date}`"
          >
            <div class="day-head">
              <h2 :id="`day-${group.date}`" class="day-label">{{ group.label }}</h2>
              <span
                class="day-total money"
                :class="group.total > 0 ? 'positive' : group.total < 0 ? 'negative' : ''"
              >
                {{ signedAmount(group.total) }}
              </span>
            </div>
            <div class="card tx-card">
              <TransactionListItem
                v-for="transaction in group.transactions"
                :key="transaction.id"
                :transaction="transaction"
                :categories="categories"
                :currency="currency"
                @edit="ui.openTransactionComposer({ transaction })"
                @menu="openMenu"
              />
            </div>
          </section>
        </div>

        <EmptyState
          v-else-if="monthTransactions.length === 0"
          :icon="receiptOutline"
          title="Nothing here yet"
          body="Transactions for this month will appear here as soon as you add them."
        >
          <button type="button" class="btn btn--primary" @click="ui.openTransactionComposer()">
            <ion-icon :icon="add" aria-hidden="true" />
            Add transaction
          </button>
        </EmptyState>

        <EmptyState
          v-else
          :icon="search"
          title="No matching transactions"
          body="Try a different search, type or category filter."
        >
          <button type="button" class="btn btn--secondary" @click="resetFilters">
            Clear filters
          </button>
        </EmptyState>
      </div>

      <ion-action-sheet
        :is-open="isSheetOpen"
        header="Transaction"
        :buttons="actionButtons"
        @did-dismiss="handleSheetDismiss"
      />

      <ion-alert
        :is-open="isAlertOpen"
        header="Delete transaction?"
        message="This removes the transaction from your records. This cannot be undone."
        :buttons="alertButtons"
        @did-dismiss="clearPendingDelete"
      />
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { IonPage, IonContent, IonIcon, IonActionSheet, IonAlert } from "@ionic/vue";
import {
  add,
  close as closeIcon,
  pencilOutline,
  receiptOutline,
  search,
  swapHorizontal,
  trashOutline,
  trendingDown,
  trendingUp,
} from "ionicons/icons";
import { computed, onMounted, ref, watch } from "vue";
import AppHeader from "@/components/AppHeader.vue";
import MonthPicker from "@/components/MonthPicker.vue";
import TransactionListItem from "@/components/TransactionListItem.vue";
import EmptyState from "@/components/EmptyState.vue";
import { useTransactionsStore } from "@/stores/transactions";
import { useCategoriesStore } from "@/stores/categories";
import { useSettingsStore } from "@/stores/settings";
import { useUiStore } from "@/stores/ui";
import type { Category, Transaction } from "@/repositories/types";
import { formatCurrency } from "@/utils/currency";
import { formatMonth, getCurrentMonth } from "@/utils/month";
import { groupTransactionsByDate } from "@/utils/transactions";

type FilterType = "all" | "expense" | "income";

const transactionsStore = useTransactionsStore();
const categoriesStore = useCategoriesStore();
const settingsStore = useSettingsStore();
const ui = useUiStore();

const selectedMonth = ref(getCurrentMonth());
const searchQuery = ref("");
const filterType = ref<FilterType>("all");
const filterCategoryId = ref("");

const isSheetOpen = ref(false);
const menuTransaction = ref<Transaction | null>(null);
const pendingAction = ref<"edit" | "delete" | null>(null);
const isAlertOpen = ref(false);
const transactionToDelete = ref<Transaction | null>(null);

const categories = computed(() => categoriesStore.categories);
const currency = computed(() => settingsStore.settings.currency);
const transactions = computed(() => transactionsStore.transactions);

const monthTransactions = computed(() =>
  transactions.value.filter((transaction: Transaction) =>
    transaction.date.startsWith(selectedMonth.value),
  ),
);

const monthIncome = computed(() =>
  monthTransactions.value
    .filter((transaction: Transaction) => transaction.type === "income")
    .reduce((sum: number, transaction: Transaction) => sum + transaction.amount, 0),
);

const monthExpense = computed(() =>
  monthTransactions.value
    .filter((transaction: Transaction) => transaction.type === "expense")
    .reduce((sum: number, transaction: Transaction) => sum + transaction.amount, 0),
);

const monthNet = computed(() => monthIncome.value - monthExpense.value);

const categoryOptions = computed(() =>
  categories.value.filter((category: Category) => {
    if (filterType.value === "all") return true;
    return category.type === filterType.value || category.type === "both";
  }),
);

const filteredTransactions = computed(() => {
  const query = searchQuery.value.trim().toLowerCase();

  return monthTransactions.value
    .filter((transaction: Transaction) => {
      if (filterType.value !== "all" && transaction.type !== filterType.value) {
        return false;
      }
      if (filterCategoryId.value && transaction.categoryId !== filterCategoryId.value) {
        return false;
      }
      if (query) {
        const name = categoryFor(transaction.categoryId)?.name.toLowerCase() ?? "";
        const note = transaction.note?.toLowerCase() ?? "";
        if (!name.includes(query) && !note.includes(query)) return false;
      }
      return true;
    })
    .sort((a: Transaction, b: Transaction) =>
      a.date === b.date ? b.createdAt.localeCompare(a.createdAt) : b.date.localeCompare(a.date),
    );
});

const groups = computed(() => groupTransactionsByDate(filteredTransactions.value));

const subtitle = computed(() => {
  if (monthTransactions.value.length === 0) {
    return `Nothing recorded in ${formatMonth(selectedMonth.value)}.`;
  }
  if (filteredTransactions.value.length !== monthTransactions.value.length) {
    return `Showing ${filteredTransactions.value.length} of ${monthTransactions.value.length} entries in ${formatMonth(selectedMonth.value)}.`;
  }
  return `${monthTransactions.value.length} ${
    monthTransactions.value.length === 1 ? "entry" : "entries"
  } in ${formatMonth(selectedMonth.value)}.`;
});

const actionButtons = [
  {
    text: "Edit transaction",
    icon: pencilOutline,
    handler: () => {
      pendingAction.value = "edit";
    },
  },
  {
    text: "Delete",
    icon: trashOutline,
    role: "destructive",
    handler: () => {
      pendingAction.value = "delete";
    },
  },
  { text: "Cancel", role: "cancel" },
];

const alertButtons = [
  { text: "Cancel", role: "cancel" },
  {
    text: "Delete",
    role: "destructive",
    handler: () => {
      void deleteTransaction();
    },
  },
];

watch(filterType, () => {
  if (
    filterCategoryId.value &&
    !categoryOptions.value.some((category) => category.id === filterCategoryId.value)
  ) {
    filterCategoryId.value = "";
  }
});

onMounted(async () => {
  await Promise.all([transactionsStore.load(), categoriesStore.load(), settingsStore.load()]);
});

function categoryFor(id: string): Category | undefined {
  return categories.value.find((category: Category) => category.id === id);
}

function setType(type: FilterType) {
  filterType.value = type;
}

function resetFilters() {
  searchQuery.value = "";
  filterType.value = "all";
  filterCategoryId.value = "";
}

function signedAmount(value: number): string {
  const sign = value > 0 ? "+" : value < 0 ? "-" : "";
  return `${sign}${formatCurrency(Math.abs(value), currency.value)}`;
}

function openMenu(transaction: Transaction) {
  menuTransaction.value = transaction;
  pendingAction.value = null;
  isSheetOpen.value = true;
}

function handleSheetDismiss() {
  isSheetOpen.value = false;
  const action = pendingAction.value;
  const transaction = menuTransaction.value;
  pendingAction.value = null;
  menuTransaction.value = null;

  if (action === "edit" && transaction) {
    ui.openTransactionComposer({ transaction });
  } else if (action === "delete" && transaction) {
    transactionToDelete.value = transaction;
    isAlertOpen.value = true;
  }
}

function clearPendingDelete() {
  isAlertOpen.value = false;
  transactionToDelete.value = null;
}

async function deleteTransaction() {
  const transaction = transactionToDelete.value;
  if (!transaction) return;

  try {
    await transactionsStore.deleteTransaction(transaction.id);
    ui.notify("Transaction deleted");
  } catch {
    ui.notify("The transaction could not be deleted.", "danger");
  } finally {
    clearPendingDelete();
  }
}
</script>

<style scoped>
.summary {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  padding: var(--s-4) var(--s-3);
}

.summary__item {
  display: grid;
  gap: 4px;
  min-width: 0;
  padding: 0 var(--s-2);
}

.summary__item + .summary__item {
  border-left: 1px solid var(--border);
}

.summary__label {
  display: flex;
  align-items: center;
  gap: 4px;
  overflow: hidden;
  color: var(--text-3);
  font-size: 0.62rem;
  font-weight: 800;
  letter-spacing: 0.07em;
  text-overflow: ellipsis;
  text-transform: uppercase;
  white-space: nowrap;
}

.summary__label ion-icon {
  flex: none;
  font-size: 0.85rem;
}

.summary__value {
  overflow: hidden;
  font-size: clamp(0.86rem, 3.6vw, 1.04rem);
  font-weight: 800;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.filters {
  display: grid;
  gap: var(--s-3);
  margin-top: var(--s-4);
}

.search-clear {
  display: grid;
  flex: none;
  place-items: center;
  width: 44px;
  height: 44px;
  margin-right: -8px;
  border-radius: 50%;
  color: var(--text-3);
  font-size: 1rem;
}

.search-clear:hover {
  background: var(--surface-3);
  color: var(--text);
}

.tx-groups {
  display: grid;
  gap: var(--s-5);
  margin-top: var(--s-6);
}

.day-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: var(--s-3);
  margin-bottom: var(--s-2);
  padding: 0 var(--s-1);
}

.day-label {
  color: var(--text-3);
  font-size: 0.72rem;
  font-weight: 800;
  letter-spacing: 0.1em;
  text-transform: uppercase;
}

.day-total {
  color: var(--text-3);
  font-size: 0.76rem;
  font-weight: 700;
}

.tx-card {
  padding: 0 var(--s-4);
}

.empty-state {
  margin-top: var(--s-6);
}

@media (min-width: 640px) {
  .summary {
    padding: var(--s-5);
  }

  .summary__item {
    padding: 0 var(--s-3);
  }

  .summary__value {
    font-size: 1.1rem;
  }

  .filters {
    grid-template-columns: minmax(0, 1fr) auto;
    align-items: center;
  }

  .filters .segmented {
    min-width: 250px;
  }

  .filters .chip-row {
    grid-column: 1 / -1;
    margin: 0;
    padding: 0;
  }

  .tx-card {
    padding: 0 var(--s-5);
  }
}
</style>
