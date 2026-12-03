<template>
  <ion-page>
    <AppHeader>
      <button
        type="button"
        class="icon-btn icon-btn--brand"
        aria-label="Add budget"
        @click="openAddModal"
      >
        <ion-icon :icon="add" aria-hidden="true" />
      </button>
    </AppHeader>

    <ion-content>
      <div class="page">
        <header class="page-head">
          <div>
            <p class="eyebrow">Planning</p>
            <h1 class="page-title">Budgets</h1>
            <p class="page-subtitle">{{ subtitle }}</p>
          </div>
          <MonthPicker v-model="selectedMonth" />
        </header>

        <template v-if="monthBudgets.length > 0">
          <section class="summary-hero card" aria-label="Monthly budget summary">
            <div class="summary-hero__head">
              <div>
                <p class="eyebrow">Monthly plan</p>
                <p class="summary-hero__total money">
                  {{ formatCurrency(totalLimit, currency) }}
                </p>
                <p class="summary-hero__caption">
                  across {{ monthBudgets.length }}
                  {{ monthBudgets.length === 1 ? "category" : "categories" }}
                </p>
              </div>
              <ProgressRing
                :value="totalProgress"
                :size="88"
                :stroke="9"
                :color="ringColor"
                :label="ringLabel"
              />
            </div>

            <div class="summary-hero__metrics">
              <div class="summary-metric">
                <span class="summary-metric__label">Spent</span>
                <strong class="summary-metric__value money">
                  {{ formatCurrency(totalSpent, currency) }}
                </strong>
              </div>
              <div class="summary-metric">
                <span class="summary-metric__label">
                  {{ totalRemaining >= 0 ? "Remaining" : "Over" }}
                </span>
                <strong
                  class="summary-metric__value money"
                  :class="totalRemaining >= 0 ? 'positive' : 'negative'"
                >
                  {{ formatCurrency(Math.abs(totalRemaining), currency) }}
                </strong>
              </div>
              <div class="summary-metric">
                <span class="summary-metric__label">Status</span>
                <span class="pill" :class="statusPillClass">{{ statusLabel }}</span>
              </div>
            </div>
          </section>

          <section class="section" aria-labelledby="category-budgets-title">
            <div class="section-head">
              <h2 id="category-budgets-title" class="section-title">Category budgets</h2>
              <span class="pill pill--neutral">{{ monthBudgets.length }}</span>
            </div>

            <div class="budget-list">
              <BudgetProgressCard
                v-for="budget in sortedBudgets"
                :key="budget.id"
                :budget="budget"
                :spent="spentByCategory(budget.categoryId)"
                :currency="currency"
                :categories="categories"
                @edit="openEditModal"
                @delete="confirmDelete"
              />
            </div>
          </section>
        </template>

        <EmptyState
          v-else
          :icon="walletOutline"
          title="No budgets this month"
          :body="`Set category limits for ${formatMonth(selectedMonth)} and we'll track every expense against them.`"
        >
          <button type="button" class="btn btn--primary" @click="openAddModal">
            <ion-icon :icon="add" aria-hidden="true" />
            Create a budget
          </button>
        </EmptyState>
      </div>

      <ion-modal class="app-sheet" :is-open="isModalOpen" @did-dismiss="closeModal">
        <BudgetForm
          :budget="editingBudget"
          :month="selectedMonth"
          :categories="categories"
          :currency="currency"
          :saving="isSaving"
          :error="formError"
          @save="handleSave"
          @cancel="closeModal"
        />
      </ion-modal>

      <ion-alert
        :is-open="isAlertOpen"
        header="Delete budget?"
        message="The category limit for this month will be removed. Your transactions stay untouched."
        :buttons="alertButtons"
        @did-dismiss="closeAlert"
      />
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { IonPage, IonContent, IonIcon, IonModal, IonAlert } from "@ionic/vue";
import { add, walletOutline } from "ionicons/icons";
import { computed, onMounted, ref } from "vue";
import AppHeader from "@/components/AppHeader.vue";
import MonthPicker from "@/components/MonthPicker.vue";
import BudgetForm from "@/components/BudgetForm.vue";
import BudgetProgressCard from "@/components/BudgetProgressCard.vue";
import EmptyState from "@/components/EmptyState.vue";
import ProgressRing from "@/components/ProgressRing.vue";
import { useTransactionsStore, useBudgetsStore } from "@/stores/transactions";
import { useCategoriesStore } from "@/stores/categories";
import { useSettingsStore } from "@/stores/settings";
import { useUiStore } from "@/stores/ui";
import type { Budget } from "@/repositories/types";
import { formatCurrency } from "@/utils/currency";
import { formatMonth, getCurrentMonth } from "@/utils/month";
import { computeBudgetStatus, sumExpensesByCategory } from "@/utils/budget";

const transactionsStore = useTransactionsStore();
const budgetsStore = useBudgetsStore();
const categoriesStore = useCategoriesStore();
const settingsStore = useSettingsStore();
const ui = useUiStore();

const selectedMonth = ref(getCurrentMonth());
const isModalOpen = ref(false);
const editingBudget = ref<Budget | null>(null);
const isSaving = ref(false);
const formError = ref("");
const isAlertOpen = ref(false);
const budgetToDelete = ref<Budget | null>(null);

const categories = computed(() => categoriesStore.categories);
const currency = computed(() => settingsStore.settings.currency);

const monthBudgets = computed(() =>
  budgetsStore.budgets.filter((budget: Budget) => budget.month === selectedMonth.value),
);

const spendingByCategory = computed(() =>
  sumExpensesByCategory(transactionsStore.transactions, selectedMonth.value),
);

const totalLimit = computed(() =>
  monthBudgets.value.reduce((sum: number, budget: Budget) => sum + budget.limit, 0),
);

const totalSpent = computed(() =>
  monthBudgets.value.reduce(
    (sum: number, budget: Budget) => sum + spentByCategory(budget.categoryId),
    0,
  ),
);

const totalRemaining = computed(() => totalLimit.value - totalSpent.value);
const totalProgress = computed(() =>
  totalLimit.value > 0 ? totalSpent.value / totalLimit.value : 0,
);
const totalStatus = computed(() => computeBudgetStatus(totalSpent.value, totalLimit.value));

const ringColor = computed(() => {
  if (totalStatus.value.isOver) return "var(--negative)";
  if (totalStatus.value.color === "warning") return "var(--warning)";
  return "var(--positive)";
});

const ringLabel = computed(
  () =>
    `${Math.round(totalProgress.value * 100)} percent of the monthly budget used, ${formatCurrency(
      totalSpent.value,
      currency.value,
    )} of ${formatCurrency(totalLimit.value, currency.value)}`,
);

const statusLabel = computed(() => {
  if (totalStatus.value.isOver) return "Over budget";
  if (totalStatus.value.color === "warning") return "Near limit";
  return "On track";
});

const statusPillClass = computed(() => {
  if (totalStatus.value.isOver) return "pill--negative";
  if (totalStatus.value.color === "warning") return "pill--warning";
  return "pill--positive";
});

const subtitle = computed(() => {
  if (monthBudgets.value.length === 0) {
    return "Set monthly category limits to keep spending in check.";
  }
  return `${monthBudgets.value.length} ${
    monthBudgets.value.length === 1 ? "category" : "categories"
  } tracked in ${formatMonth(selectedMonth.value)}.`;
});

const sortedBudgets = computed(() =>
  [...monthBudgets.value].sort((a: Budget, b: Budget) => {
    const aProgress = a.limit > 0 ? spentByCategory(a.categoryId) / a.limit : 0;
    const bProgress = b.limit > 0 ? spentByCategory(b.categoryId) / b.limit : 0;
    return bProgress - aProgress;
  }),
);

const alertButtons = [
  { text: "Cancel", role: "cancel" },
  {
    text: "Delete",
    role: "destructive",
    handler: () => {
      void deleteBudget();
    },
  },
];

onMounted(async () => {
  await Promise.all([
    budgetsStore.load(),
    transactionsStore.load(),
    categoriesStore.load(),
    settingsStore.load(),
  ]);
});

function spentByCategory(categoryId: string): number {
  return spendingByCategory.value.get(categoryId) ?? 0;
}

function openAddModal() {
  editingBudget.value = null;
  formError.value = "";
  isModalOpen.value = true;
}

function openEditModal(budget: Budget) {
  editingBudget.value = budget;
  formError.value = "";
  isModalOpen.value = true;
}

function closeModal() {
  isModalOpen.value = false;
  editingBudget.value = null;
  formError.value = "";
}

async function handleSave(data: Omit<Budget, "id">) {
  isSaving.value = true;
  formError.value = "";
  try {
    if (editingBudget.value) {
      await budgetsStore.updateBudget(editingBudget.value.id, data);
      ui.notify("Budget updated");
    } else {
      await budgetsStore.addBudget(data);
      ui.notify("Budget created");
    }
    closeModal();
  } catch {
    formError.value = "The budget could not be saved. Please try again.";
  } finally {
    isSaving.value = false;
  }
}

function confirmDelete(budget: Budget) {
  budgetToDelete.value = budget;
  isAlertOpen.value = true;
}

function closeAlert() {
  isAlertOpen.value = false;
  budgetToDelete.value = null;
}

async function deleteBudget() {
  const budget = budgetToDelete.value;
  if (!budget) return;

  try {
    await budgetsStore.deleteBudget(budget.id);
    ui.notify("Budget deleted");
  } catch {
    ui.notify("The budget could not be deleted.", "danger");
  } finally {
    closeAlert();
  }
}
</script>

<style scoped>
.summary-hero {
  position: relative;
  display: grid;
  gap: var(--s-5);
  overflow: hidden;
  border-color: var(--border);
  background:
    radial-gradient(48% 70% at 100% 0%, var(--cyan-soft), transparent 70%),
    radial-gradient(46% 70% at 0% 100%, var(--primary-soft), transparent 72%), var(--surface);
}

.summary-hero__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--s-4);
}

.summary-hero__total {
  margin-top: var(--s-2);
  font-size: clamp(1.9rem, 8vw, 2.5rem);
  font-weight: 800;
  letter-spacing: -0.04em;
  line-height: 1.05;
}

.summary-hero__caption {
  margin-top: 4px;
  color: var(--text-3);
  font-size: 0.8rem;
}

.summary-hero__metrics {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  padding-top: var(--s-4);
  border-top: 1px solid var(--border);
}

.summary-metric {
  display: grid;
  gap: 5px;
  min-width: 0;
  padding: 0 var(--s-3);
}

.summary-metric:first-child {
  padding-left: 0;
}

.summary-metric:last-child {
  padding-right: 0;
}

.summary-metric + .summary-metric {
  border-left: 1px solid var(--border);
}

.summary-metric__label {
  color: var(--text-3);
  font-size: 0.64rem;
  font-weight: 800;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.summary-metric__value {
  overflow: hidden;
  font-size: clamp(0.86rem, 3.6vw, 1.02rem);
  font-weight: 800;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.summary-metric .pill {
  justify-self: start;
}

.budget-list {
  display: grid;
  gap: var(--s-3);
}

.empty-state {
  margin-top: var(--s-6);
}

@media (min-width: 640px) {
  .summary-hero {
    padding: var(--s-6);
  }

  .summary-metric {
    padding: 0 var(--s-5);
  }

  .summary-hero__metrics {
    max-width: 520px;
  }

  .budget-list {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
</style>
