<template>
  <ion-page>
    <AppHeader>
      <router-link to="/tabs/settings" class="icon-btn" aria-label="Open settings">
        <ion-icon :icon="settingsOutline" aria-hidden="true" />
      </router-link>
    </AppHeader>

    <ion-content>
      <div class="page">
        <header class="page-head">
          <div>
            <p class="eyebrow">{{ greeting }}</p>
            <h1 class="page-title">Overview</h1>
            <p class="page-subtitle">Your {{ formatMonth(selectedMonth) }} at a glance.</p>
          </div>
          <MonthPicker v-model="selectedMonth" />
        </header>

        <section class="card card--hero hero-card rise-in" aria-label="Monthly balance">
          <div class="hero-top">
            <span class="hero-label">Net balance</span>
            <span v-if="savingsRate !== null" class="hero-badge">
              <ion-icon :icon="savingsRate >= 0 ? trendingUp : trendingDown" aria-hidden="true" />
              {{ savingsRate >= 0 ? `Saved ${savingsRate}%` : "Over income" }}
            </span>
            <span v-else class="hero-badge">
              <ion-icon :icon="calendarOutline" aria-hidden="true" />
              New month
            </span>
          </div>

          <p class="hero-amount money" :class="{ 'hero-amount--negative': monthBalance < 0 }">
            {{ formatCurrency(monthBalance, currency) }}
          </p>

          <div class="hero-split">
            <div class="hero-split__item">
              <span class="hero-split__label">
                <ion-icon :icon="trendingUp" aria-hidden="true" />
                Income
              </span>
              <strong class="hero-split__value money">
                +{{ formatCurrency(monthIncome, currency) }}
              </strong>
            </div>
            <span class="hero-divider" aria-hidden="true"></span>
            <div class="hero-split__item">
              <span class="hero-split__label">
                <ion-icon :icon="trendingDown" aria-hidden="true" />
                Expenses
              </span>
              <strong class="hero-split__value money">
                -{{ formatCurrency(monthExpense, currency) }}
              </strong>
            </div>
          </div>

          <div class="hero-meter" aria-hidden="true">
            <span :style="{ width: `${expenseShare}%` }"></span>
          </div>
          <p class="hero-foot">{{ heroFoot }}</p>

          <div class="hero-actions">
            <button
              type="button"
              class="hero-action hero-action--primary"
              @click="ui.openTransactionComposer({ type: 'expense' })"
            >
              <ion-icon :icon="addCircleOutline" aria-hidden="true" />
              Add expense
            </button>
            <button
              type="button"
              class="hero-action"
              @click="ui.openTransactionComposer({ type: 'income' })"
            >
              <ion-icon :icon="addCircleOutline" aria-hidden="true" />
              Add income
            </button>
          </div>
        </section>

        <div class="stat-grid">
          <article class="card stat-card">
            <span class="stat-icon stat-icon--positive" aria-hidden="true">
              <ion-icon :icon="trendingUp" />
            </span>
            <div>
              <p class="stat-label">Income</p>
              <p class="stat-value money positive">
                {{ formatCurrency(monthIncome, currency) }}
              </p>
            </div>
            <p class="stat-meta">{{ incomeCount }} {{ incomeCount === 1 ? "entry" : "entries" }}</p>
          </article>

          <article class="card stat-card">
            <span class="stat-icon stat-icon--negative" aria-hidden="true">
              <ion-icon :icon="trendingDown" />
            </span>
            <div>
              <p class="stat-label">Expenses</p>
              <p class="stat-value money negative">
                {{ formatCurrency(monthExpense, currency) }}
              </p>
            </div>
            <p class="stat-meta">
              {{ expenseCount }} {{ expenseCount === 1 ? "entry" : "entries" }}
            </p>
          </article>
        </div>

        <section class="section" aria-labelledby="budget-health-title">
          <div class="section-head">
            <h2 id="budget-health-title" class="section-title">Budget health</h2>
            <router-link to="/tabs/budgets" class="section-link">
              View all
              <ion-icon :icon="chevronForward" aria-hidden="true" />
            </router-link>
          </div>

          <div v-if="monthBudgets.length > 0" class="card budget-health">
            <div class="budget-health__summary">
              <ProgressRing
                :value="budgetProgress"
                :size="78"
                :stroke="8"
                :color="budgetRingColor"
                :label="budgetRingLabel"
              />
              <div class="budget-health__copy">
                <p class="budget-health__spent">
                  <span class="money">{{ formatCurrency(totalBudgetSpent, currency) }}</span>
                  of {{ formatCurrency(totalBudgetLimit, currency) }}
                </p>
                <p class="budget-health__left money">
                  {{ formatCurrency(Math.abs(totalBudgetRemaining), currency) }}
                  {{ totalBudgetRemaining >= 0 ? "left" : "over" }}
                </p>
                <span class="pill" :class="overallPillClass">{{ overallStatusLabel }}</span>
              </div>
            </div>

            <div class="budget-health__list">
              <div v-for="item in topBudgets" :key="item.budget.id" class="budget-mini">
                <div class="budget-mini__head">
                  <span class="budget-mini__name">
                    <CategoryAvatar :category="item.category" size="sm" />
                    {{ item.category?.name || "Uncategorized" }}
                  </span>
                  <span class="budget-mini__values money">
                    {{ formatCurrency(item.spent, currency) }} /
                    {{ formatCurrency(item.limit, currency) }}
                  </span>
                </div>
                <div class="budget-mini__bar">
                  <span
                    :style="{
                      width: `${Math.min(item.progress * 100, 100)}%`,
                      background: item.color,
                    }"
                  ></span>
                </div>
              </div>
            </div>
          </div>

          <EmptyState
            v-else
            :icon="walletOutline"
            title="No budgets yet"
            body="Set monthly limits for your categories and we'll keep an eye on them."
          >
            <router-link to="/tabs/budgets" class="btn btn--primary">Create a budget</router-link>
          </EmptyState>
        </section>

        <section class="section" aria-labelledby="spending-title">
          <div class="section-head">
            <h2 id="spending-title" class="section-title">Spending by category</h2>
            <span class="pill pill--neutral">{{ formatMonthShort(selectedMonth) }}</span>
          </div>
          <div class="card chart-card">
            <CategoryPieChart
              :labels="chartLabels"
              :values="chartValues"
              :colors="chartColors"
              :currency="currency"
            />
          </div>
        </section>

        <section class="section" aria-labelledby="recent-title">
          <div class="section-head">
            <h2 id="recent-title" class="section-title">Recent activity</h2>
            <router-link to="/tabs/transactions" class="section-link">
              See all
              <ion-icon :icon="chevronForward" aria-hidden="true" />
            </router-link>
          </div>

          <div v-if="recentTransactions.length > 0" class="card activity-card">
            <button
              v-for="transaction in recentTransactions"
              :key="transaction.id"
              type="button"
              class="activity-row"
              :aria-label="`Edit ${categoryName(transaction.categoryId)} transaction`"
              @click="ui.openTransactionComposer({ transaction })"
            >
              <CategoryAvatar :category="categoryFor(transaction.categoryId)" size="sm" />
              <span class="activity-copy">
                <span class="activity-name">{{ categoryName(transaction.categoryId) }}</span>
                <span class="activity-meta">
                  {{ formatDayLabel(transaction.date)
                  }}{{ transaction.note ? ` · ${transaction.note}` : "" }}
                </span>
              </span>
              <span
                class="activity-amount money"
                :class="transaction.type === 'income' ? 'positive' : 'negative'"
              >
                {{ transaction.type === "income" ? "+" : "-"
                }}{{ formatCurrency(transaction.amount, currency) }}
              </span>
              <ion-icon class="activity-chevron" :icon="chevronForward" aria-hidden="true" />
            </button>
          </div>

          <EmptyState
            v-else
            :icon="receiptOutline"
            title="No activity yet"
            body="Add your first transaction and your recent activity will show up here."
          >
            <button type="button" class="btn btn--primary" @click="ui.openTransactionComposer()">
              Add transaction
            </button>
          </EmptyState>
        </section>
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { IonPage, IonContent, IonIcon } from "@ionic/vue";
import {
  addCircleOutline,
  calendarOutline,
  chevronForward,
  receiptOutline,
  settingsOutline,
  trendingDown,
  trendingUp,
  walletOutline,
} from "ionicons/icons";
import { computed, onMounted, ref } from "vue";
import AppHeader from "@/components/AppHeader.vue";
import MonthPicker from "@/components/MonthPicker.vue";
import CategoryPieChart from "@/components/CategoryPieChart.vue";
import CategoryAvatar from "@/components/CategoryAvatar.vue";
import EmptyState from "@/components/EmptyState.vue";
import ProgressRing from "@/components/ProgressRing.vue";
import { useTransactionsStore, useBudgetsStore } from "@/stores/transactions";
import { useCategoriesStore } from "@/stores/categories";
import { useSettingsStore } from "@/stores/settings";
import { useUiStore } from "@/stores/ui";
import type { Budget, Transaction, Category } from "@/repositories/types";
import { formatCurrency } from "@/utils/currency";
import { defaultCategoryColor } from "@/utils/color";
import { formatMonth, formatMonthShort, getCurrentMonth } from "@/utils/month";
import { formatDayLabel } from "@/utils/transactions";
import { computeBudgetStatus, sumExpensesByCategory } from "@/utils/budget";

const transactionsStore = useTransactionsStore();
const budgetsStore = useBudgetsStore();
const categoriesStore = useCategoriesStore();
const settingsStore = useSettingsStore();
const ui = useUiStore();

const selectedMonth = ref(getCurrentMonth());

const categories = computed(() => categoriesStore.categories);
const settings = computed(() => settingsStore.settings);
const currency = computed(() => settings.value.currency);

const greeting = computed(() => {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
});

const monthTransactions = computed(() =>
  transactionsStore.transactions.filter((t: Transaction) => t.date.startsWith(selectedMonth.value)),
);

const monthIncome = computed(() =>
  monthTransactions.value
    .filter((t: Transaction) => t.type === "income")
    .reduce((sum: number, t: Transaction) => sum + t.amount, 0),
);

const monthExpense = computed(() =>
  monthTransactions.value
    .filter((t: Transaction) => t.type === "expense")
    .reduce((sum: number, t: Transaction) => sum + t.amount, 0),
);

const monthBalance = computed(() => monthIncome.value - monthExpense.value);

const incomeCount = computed(
  () => monthTransactions.value.filter((t: Transaction) => t.type === "income").length,
);
const expenseCount = computed(
  () => monthTransactions.value.filter((t: Transaction) => t.type === "expense").length,
);

const expenseShare = computed(() => {
  if (monthIncome.value > 0) {
    return Math.min(Math.round((monthExpense.value / monthIncome.value) * 100), 100);
  }
  return monthExpense.value > 0 ? 100 : 0;
});

const savingsRate = computed<number | null>(() =>
  monthIncome.value > 0 ? Math.round((monthBalance.value / monthIncome.value) * 100) : null,
);

const heroFoot = computed(() => {
  if (monthIncome.value > 0) return `${expenseShare.value}% of income spent this month`;
  if (monthExpense.value > 0) return "No income recorded this month";
  return "No activity yet this month";
});

const monthBudgets = computed(() =>
  budgetsStore.budgets.filter((b: Budget) => b.month === selectedMonth.value),
);

const totalBudgetLimit = computed(() =>
  monthBudgets.value.reduce((sum: number, budget: Budget) => sum + budget.limit, 0),
);

const totalBudgetSpent = computed(() =>
  monthBudgets.value.reduce(
    (sum: number, budget: Budget) => sum + spentByCategory(budget.categoryId),
    0,
  ),
);

const totalBudgetRemaining = computed(() => totalBudgetLimit.value - totalBudgetSpent.value);

const budgetProgress = computed(() =>
  totalBudgetLimit.value > 0 ? totalBudgetSpent.value / totalBudgetLimit.value : 0,
);

const overallStatus = computed(() =>
  computeBudgetStatus(totalBudgetSpent.value, totalBudgetLimit.value),
);

const budgetRingColor = computed(() => {
  if (overallStatus.value.isOver) return "var(--negative)";
  if (overallStatus.value.color === "warning") return "var(--warning)";
  return "var(--positive)";
});

const budgetRingLabel = computed(
  () =>
    `${Math.round(budgetProgress.value * 100)} percent of the monthly budget used, ${formatCurrency(
      totalBudgetSpent.value,
      currency.value,
    )} of ${formatCurrency(totalBudgetLimit.value, currency.value)}`,
);

const overallPillClass = computed(() => {
  if (overallStatus.value.isOver) return "pill--negative";
  if (overallStatus.value.color === "warning") return "pill--warning";
  return "pill--positive";
});

const overallStatusLabel = computed(() => {
  if (overallStatus.value.isOver) return "Over budget";
  if (overallStatus.value.color === "warning") return "Close to limit";
  return "On track";
});

const topBudgets = computed(() =>
  monthBudgets.value
    .map((budget: Budget) => {
      const spent = spentByCategory(budget.categoryId);
      const status = computeBudgetStatus(spent, budget.limit);
      return {
        budget,
        category: categoryFor(budget.categoryId),
        spent,
        limit: budget.limit,
        progress: status.progress,
        color: status.isOver
          ? "var(--negative)"
          : status.color === "warning"
            ? "var(--warning)"
            : "var(--positive)",
      };
    })
    .sort((a, b) => b.progress - a.progress)
    .slice(0, 3),
);

const recentTransactions = computed(() =>
  [...monthTransactions.value]
    .sort((a: Transaction, b: Transaction) =>
      a.date === b.date ? b.createdAt.localeCompare(a.createdAt) : b.date.localeCompare(a.date),
    )
    .slice(0, 5),
);

const expenseByCategory = computed(() =>
  sumExpensesByCategory(monthTransactions.value, selectedMonth.value),
);

const chartLabels = computed(() =>
  [...expenseByCategory.value.keys()].map((id) => categoryName(id)),
);
const chartValues = computed(() => [...expenseByCategory.value.values()]);
const chartColors = computed(() =>
  [...expenseByCategory.value.keys()].map(
    (id) => categories.value.find((c: Category) => c.id === id)?.color || defaultCategoryColor,
  ),
);

function categoryName(id: string): string {
  return categoryFor(id)?.name || "Uncategorized";
}

function categoryFor(id: string): Category | null {
  return categories.value.find((c: Category) => c.id === id) || null;
}

function spentByCategory(categoryId: string): number {
  return expenseByCategory.value.get(categoryId) || 0;
}

onMounted(async () => {
  await Promise.all([
    transactionsStore.load(),
    budgetsStore.load(),
    categoriesStore.load(),
    settingsStore.load(),
  ]);
});
</script>

<style scoped>
.page-head {
  flex-wrap: wrap;
}

.hero-card {
  padding: var(--s-5);
}

.hero-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--s-3);
}

.hero-label {
  color: var(--hero-muted);
  font-size: 0.7rem;
  font-weight: 800;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}

.hero-badge {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 6px 10px;
  border: 1px solid var(--hero-border);
  border-radius: var(--r-pill);
  background: var(--hero-card);
  color: var(--hero-text);
  font-size: 0.7rem;
  font-weight: 700;
  white-space: nowrap;
}

.hero-amount {
  position: relative;
  z-index: 1;
  margin-top: var(--s-2);
  color: var(--hero-text);
  font-size: clamp(2.35rem, 9vw, 3.1rem);
  font-weight: 800;
  line-height: 1;
}

.hero-amount--negative {
  color: var(--hero-negative);
}

.hero-split {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
  gap: var(--s-4);
  align-items: center;
  margin-top: var(--s-5);
}

.hero-split__item {
  display: grid;
  gap: 4px;
  min-width: 0;
}

.hero-split__label {
  display: flex;
  align-items: center;
  gap: 5px;
  color: var(--hero-muted);
  font-size: 0.7rem;
  font-weight: 700;
}

.hero-split__value {
  overflow: hidden;
  color: var(--hero-text);
  font-size: 0.95rem;
  font-weight: 800;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.hero-divider {
  width: 1px;
  height: 30px;
  background: var(--hero-border);
}

.hero-meter {
  height: 6px;
  margin-top: var(--s-5);
  overflow: hidden;
  border-radius: var(--r-pill);
  background: var(--hero-meter);
}

.hero-meter span {
  display: block;
  height: 100%;
  border-radius: inherit;
  background: var(--hero-meter-fill);
  transition: width var(--dur-slow) var(--ease);
}

.hero-foot {
  margin-top: var(--s-2);
  color: var(--hero-muted);
  font-size: 0.72rem;
}

.hero-actions {
  display: flex;
  gap: var(--s-2);
  margin-top: var(--s-5);
}

.hero-action {
  display: inline-flex;
  flex: 1;
  align-items: center;
  justify-content: center;
  gap: 6px;
  min-height: 42px;
  padding: 0 10px;
  border: 1px solid var(--hero-border);
  border-radius: 12px;
  background: var(--hero-card);
  color: var(--hero-text);
  font-size: 0.76rem;
  font-weight: 800;
  transition:
    transform var(--dur-fast) var(--ease),
    background-color var(--dur) var(--ease);
}

.hero-action:active {
  transform: scale(0.97);
}

.hero-action--primary {
  border-color: var(--hero-action-bg);
  background: var(--hero-action-bg);
  color: var(--hero-action-text);
}

.stat-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--s-3);
  margin-top: var(--s-3);
}

.stat-card {
  display: grid;
  gap: var(--s-3);
  padding: var(--s-4);
}

.stat-icon {
  display: grid;
  place-items: center;
  width: 38px;
  height: 38px;
  border-radius: 12px;
  font-size: 1.05rem;
}

.stat-icon--positive {
  background: var(--positive-soft);
  color: var(--positive);
}

.stat-icon--negative {
  background: var(--negative-soft);
  color: var(--negative);
}

.stat-label {
  color: var(--text-3);
  font-size: 0.68rem;
  font-weight: 800;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.stat-value {
  margin-top: 2px;
  overflow: hidden;
  font-size: clamp(1rem, 4vw, 1.18rem);
  font-weight: 800;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.stat-meta {
  color: var(--text-3);
  font-size: 0.7rem;
}

.budget-health {
  display: grid;
  gap: var(--s-5);
}

.budget-health__summary {
  display: flex;
  align-items: center;
  gap: var(--s-5);
}

.budget-health__copy {
  display: grid;
  justify-items: start;
  gap: 5px;
  min-width: 0;
}

.budget-health__spent {
  color: var(--text-3);
  font-size: 0.78rem;
  line-height: 1.4;
}

.budget-health__left {
  font-size: 1.1rem;
  font-weight: 800;
}

.budget-health__list {
  display: grid;
  gap: var(--s-4);
  padding-top: var(--s-4);
  border-top: 1px solid var(--border);
}

.budget-mini__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--s-3);
  margin-bottom: 7px;
  font-size: 0.8rem;
}

.budget-mini__name {
  display: flex;
  align-items: center;
  gap: var(--s-2);
  min-width: 0;
  overflow: hidden;
  font-weight: 700;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.budget-mini__values {
  flex: none;
  color: var(--text-3);
  font-size: 0.72rem;
  font-weight: 600;
  white-space: nowrap;
}

.budget-mini__bar {
  height: 7px;
  overflow: hidden;
  border-radius: var(--r-pill);
  background: var(--surface-3);
}

.budget-mini__bar span {
  display: block;
  height: 100%;
  border-radius: inherit;
  transition: width var(--dur-slow) var(--ease);
}

.chart-card {
  padding: var(--s-4);
}

.activity-card {
  padding: var(--s-1) var(--s-4);
}

.activity-row {
  display: flex;
  align-items: center;
  gap: var(--s-3);
  width: 100%;
  min-height: 64px;
  padding: var(--s-2) 0;
  border-bottom: 1px solid var(--border);
  text-align: left;
}

.activity-row:last-child {
  border-bottom: 0;
}

.activity-copy {
  display: grid;
  flex: 1;
  gap: 2px;
  min-width: 0;
}

.activity-name {
  overflow: hidden;
  font-size: 0.86rem;
  font-weight: 700;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.activity-meta {
  overflow: hidden;
  color: var(--text-3);
  font-size: 0.7rem;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.activity-amount {
  flex: none;
  font-size: 0.86rem;
  font-weight: 800;
  white-space: nowrap;
}

.activity-chevron {
  flex: none;
  color: var(--text-3);
  font-size: 0.9rem;
}

@media (min-width: 640px) {
  .hero-card {
    padding: var(--s-6);
  }

  .stat-card {
    grid-template-columns: auto minmax(0, 1fr) auto;
    align-items: center;
  }

  .stat-meta {
    text-align: right;
  }

  .activity-card {
    padding: var(--s-2) var(--s-5);
  }
}
</style>
