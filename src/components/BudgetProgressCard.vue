<template>
  <article class="budget-card card" :class="{ 'budget-card--over': status.isOver }">
    <header class="budget-card__head">
      <CategoryAvatar :category="category" />
      <div class="budget-card__title">
        <p class="budget-card__name">{{ category?.name || "Unknown category" }}</p>
        <p class="budget-card__spent money">
          {{ formatCurrency(status.spent, currency) }}
          <span>of {{ formatCurrency(budget.limit, currency) }}</span>
        </p>
      </div>
      <span class="pill" :class="pillClass">{{ statusLabel }}</span>
    </header>

    <div
      class="budget-bar"
      role="progressbar"
      :aria-valuenow="percent"
      aria-valuemin="0"
      aria-valuemax="100"
      :aria-label="`${category?.name || 'Budget'} ${percent} percent used`"
    >
      <span
        :style="{
          width: `${Math.min(status.progress * 100, 100)}%`,
          background: barColor,
        }"
      ></span>
    </div>

    <footer class="budget-card__foot">
      <span class="budget-card__remaining money" :class="status.isOver ? 'negative' : ''">
        <ion-icon :icon="status.isOver ? alertCircle : walletOutline" aria-hidden="true" />
        {{ formatCurrency(Math.abs(status.remaining), currency) }}
        {{ status.isOver ? "over" : "left" }}
      </span>
      <div class="budget-card__actions">
        <button
          type="button"
          class="icon-btn icon-btn--sm"
          :aria-label="`Edit ${category?.name || 'budget'}`"
          @click="emit('edit', budget)"
        >
          <ion-icon :icon="pencilOutline" aria-hidden="true" />
        </button>
        <button
          type="button"
          class="icon-btn icon-btn--sm budget-card__delete"
          :aria-label="`Delete ${category?.name || 'budget'}`"
          @click="emit('delete', budget)"
        >
          <ion-icon :icon="trashOutline" aria-hidden="true" />
        </button>
      </div>
    </footer>
  </article>
</template>

<script setup lang="ts">
import { IonIcon } from "@ionic/vue";
import { alertCircle, pencilOutline, trashOutline, walletOutline } from "ionicons/icons";
import { computed } from "vue";
import CategoryAvatar from "@/components/CategoryAvatar.vue";
import type { Budget, Category } from "@/repositories/types";
import { formatCurrency } from "@/utils/currency";
import { computeBudgetStatus } from "@/utils/budget";

const props = defineProps<{
  budget: Budget;
  spent: number;
  currency: string;
  categories: Category[];
}>();

const emit = defineEmits<{
  (e: "edit", budget: Budget): void;
  (e: "delete", budget: Budget): void;
}>();

const category = computed(() => props.categories.find((c) => c.id === props.budget.categoryId));
const status = computed(() => computeBudgetStatus(props.spent, props.budget.limit));
const percent = computed(() => Math.round(status.value.progress * 100));

const statusLabel = computed(() => {
  if (status.value.isOver) return "Over budget";
  if (status.value.color === "warning") return "Near limit";
  return "On track";
});

const pillClass = computed(() => {
  if (status.value.isOver) return "pill--negative";
  if (status.value.color === "warning") return "pill--warning";
  return "pill--positive";
});

const barColor = computed(() => {
  if (status.value.isOver) return "var(--negative)";
  if (status.value.color === "warning") return "var(--warning)";
  return "var(--positive)";
});
</script>

<style scoped>
.budget-card {
  display: grid;
  gap: var(--s-3);
  padding: var(--s-4);
}

.budget-card--over {
  border-color: var(--negative-soft);
}

.budget-card__head {
  display: flex;
  align-items: center;
  gap: var(--s-3);
  min-width: 0;
}

.budget-card__title {
  display: grid;
  flex: 1;
  gap: 2px;
  min-width: 0;
}

.budget-card__name {
  overflow: hidden;
  font-size: 0.9rem;
  font-weight: 800;
  letter-spacing: -0.02em;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.budget-card__spent {
  color: var(--text);
  font-size: 0.82rem;
  font-weight: 700;
}

.budget-card__spent span {
  color: var(--text-3);
  font-weight: 600;
}

.budget-bar {
  height: 8px;
  overflow: hidden;
  border-radius: var(--r-pill);
  background: var(--surface-3);
}

.budget-bar span {
  display: block;
  height: 100%;
  border-radius: inherit;
  transition: width var(--dur-slow) var(--ease);
}

.budget-card__foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--s-3);
}

.budget-card__remaining {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  color: var(--text-3);
  font-size: 0.76rem;
  font-weight: 700;
}

.budget-card__remaining ion-icon {
  font-size: 0.95rem;
}

.budget-card__actions {
  display: flex;
  gap: var(--s-1);
}

.icon-btn--sm {
  width: 44px;
  height: 44px;
  border-radius: 12px;
  background: transparent;
  font-size: 1.1rem;
}

.icon-btn--sm:hover {
  background: var(--surface-2);
  color: var(--text);
}

.budget-card__delete:hover {
  background: var(--negative-soft);
  color: var(--negative);
}

@media (min-width: 640px) {
  .budget-card {
    padding: var(--s-5);
  }

  .budget-card__name {
    font-size: 0.96rem;
  }
}
</style>
