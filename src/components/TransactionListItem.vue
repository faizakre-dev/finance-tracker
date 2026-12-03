<template>
  <div class="tx-row">
    <button
      type="button"
      class="tx-main"
      :aria-label="`Edit ${category?.name || 'uncategorized'} transaction`"
      @click="emit('edit', transaction)"
    >
      <CategoryAvatar :category="category" />
      <span class="tx-copy">
        <span class="tx-name">{{ category?.name || "Uncategorized" }}</span>
        <span class="tx-meta">{{ meta }}</span>
      </span>
      <span
        class="tx-amount money"
        :class="transaction.type === 'income' ? 'positive' : 'negative'"
      >
        {{ transaction.type === "income" ? "+" : "-"
        }}{{ formatCurrency(transaction.amount, currency) }}
      </span>
    </button>

    <button
      type="button"
      class="tx-more"
      :aria-label="`More actions for ${category?.name || 'uncategorized'} transaction`"
      @click="emit('menu', transaction)"
    >
      <ion-icon :icon="ellipsisHorizontal" aria-hidden="true" />
    </button>
  </div>
</template>

<script setup lang="ts">
import { IonIcon } from "@ionic/vue";
import { ellipsisHorizontal } from "ionicons/icons";
import { computed } from "vue";
import CategoryAvatar from "@/components/CategoryAvatar.vue";
import type { Transaction, Category } from "@/repositories/types";
import { formatCurrency } from "@/utils/currency";

const props = defineProps<{
  transaction: Transaction;
  categories: Category[];
  currency: string;
}>();

const emit = defineEmits<{
  (e: "edit", transaction: Transaction): void;
  (e: "menu", transaction: Transaction): void;
}>();

const category = computed(() =>
  props.categories.find((c) => c.id === props.transaction.categoryId),
);

const meta = computed(
  () => props.transaction.note || (props.transaction.type === "income" ? "Income" : "Expense"),
);
</script>

<style scoped>
.tx-row {
  display: flex;
  align-items: center;
  gap: var(--s-1);
  border-bottom: 1px solid var(--border);
}

.tx-row:last-child {
  border-bottom: 0;
}

.tx-main {
  display: flex;
  flex: 1;
  align-items: center;
  gap: var(--s-3);
  min-width: 0;
  min-height: 68px;
  padding: var(--s-2) 0;
  text-align: left;
}

.tx-copy {
  display: grid;
  flex: 1;
  gap: 2px;
  min-width: 0;
}

.tx-name {
  overflow: hidden;
  font-size: 0.88rem;
  font-weight: 700;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.tx-meta {
  overflow: hidden;
  color: var(--text-3);
  font-size: 0.72rem;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.tx-amount {
  flex: none;
  font-size: 0.88rem;
  font-weight: 800;
  white-space: nowrap;
}

.tx-more {
  display: grid;
  flex: none;
  place-items: center;
  width: 44px;
  height: 44px;
  border-radius: 12px;
  color: var(--text-3);
  font-size: 1.15rem;
  transition: background-color var(--dur) var(--ease);
}

.tx-more:hover {
  background: var(--surface-2);
  color: var(--text);
}
</style>
