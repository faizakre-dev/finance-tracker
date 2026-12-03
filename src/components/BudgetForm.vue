<template>
  <div class="sheet">
    <div class="sheet__handle" aria-hidden="true"></div>

    <header class="sheet__header">
      <div>
        <p class="eyebrow">{{ isEdit ? "Edit" : "New" }}</p>
        <h2 class="sheet__title">{{ isEdit ? "Edit budget" : "Create a budget" }}</h2>
      </div>
      <button type="button" class="icon-btn" aria-label="Close budget form" @click="emit('cancel')">
        <ion-icon :icon="closeIcon" aria-hidden="true" />
      </button>
    </header>

    <div class="sheet__body">
      <p class="budget-month">
        <ion-icon :icon="calendarOutline" aria-hidden="true" />
        {{ formatMonth(month) }}
      </p>

      <div class="field">
        <span class="field-label">Category</span>

        <div v-if="isEdit" class="selected-category">
          <CategoryAvatar :category="category" size="lg" />
          <div>
            <p class="selected-category__name">{{ category?.name || "Unknown category" }}</p>
            <p class="field-hint">A budget is fixed to its category once created.</p>
          </div>
        </div>

        <div v-else class="category-grid" role="group" aria-label="Budget category">
          <button
            v-for="option in expenseCategories"
            :key="option.id"
            type="button"
            class="category-option"
            :class="{ 'is-active': form.categoryId === option.id }"
            :aria-pressed="form.categoryId === option.id"
            :disabled="saving"
            @click="form.categoryId = option.id"
          >
            <CategoryAvatar :category="option" size="sm" />
            <span class="category-option__name">{{ option.name }}</span>
          </button>
        </div>

        <p v-if="!isEdit && expenseCategories.length === 0" class="field-hint field-hint--error">
          Add an expense category in Settings before creating a budget.
        </p>
      </div>

      <div class="amount-field">
        <label class="field-label" for="budget-limit">Monthly limit</label>
        <div class="amount-input">
          <span class="amount-input__currency" aria-hidden="true">{{ currencySymbol }}</span>
          <input
            id="budget-limit"
            v-model.number="form.limit"
            type="number"
            inputmode="decimal"
            min="0"
            step="0.01"
            placeholder="0.00"
            :disabled="saving"
            :aria-invalid="limitTouched && !amountValid"
            @blur="limitTouched = true"
          />
        </div>
        <p v-if="limitTouched && !amountValid" class="field-hint field-hint--error">
          Enter a monthly limit greater than zero.
        </p>
        <p v-else class="field-hint">You can change this limit at any time.</p>
      </div>

      <p v-if="error" class="form-error" role="alert">{{ error }}</p>
    </div>

    <footer class="sheet__footer">
      <button
        type="button"
        class="btn btn--primary btn--block"
        :disabled="saving || !isValid"
        @click="save"
      >
        {{ saving ? "Saving..." : isEdit ? "Save changes" : "Create budget" }}
      </button>
    </footer>
  </div>
</template>

<script setup lang="ts">
import { IonIcon } from "@ionic/vue";
import { calendarOutline, close as closeIcon } from "ionicons/icons";
import { computed, ref, watch } from "vue";
import CategoryAvatar from "@/components/CategoryAvatar.vue";
import type { Budget, Category } from "@/repositories/types";
import { getCurrencySymbol } from "@/utils/currency";
import { formatMonth } from "@/utils/month";

const props = defineProps<{
  budget?: Budget | null;
  month: string;
  categories: Category[];
  currency?: string;
  saving?: boolean;
  error?: string;
}>();

const emit = defineEmits<{
  (e: "save", budget: Omit<Budget, "id">): void;
  (e: "cancel"): void;
}>();

const form = ref({
  categoryId: "",
  limit: 0 as number | string,
});
const limitTouched = ref(false);

const isEdit = computed(() => !!props.budget);
const currencySymbol = computed(() => getCurrencySymbol(props.currency));
const amountValid = computed(() => Number(form.value.limit) > 0);
const isValid = computed(() => !!form.value.categoryId && amountValid.value);

const expenseCategories = computed(() =>
  props.categories.filter((c) => c.type === "expense" || c.type === "both"),
);

const category = computed(() =>
  props.categories.find((c) => c.id === (props.budget?.categoryId ?? form.value.categoryId)),
);

watch(
  () => props.budget,
  (budget) => {
    limitTouched.value = false;
    if (budget) {
      form.value = { categoryId: budget.categoryId, limit: budget.limit };
    } else {
      form.value = { categoryId: "", limit: 0 };
    }
  },
  { immediate: true },
);

watch(
  expenseCategories,
  (categories) => {
    if (!form.value.categoryId && categories.length > 0) {
      form.value.categoryId = categories[0]?.id ?? "";
    }
  },
  { immediate: true },
);

function save() {
  if (!isValid.value) {
    limitTouched.value = true;
    return;
  }
  emit("save", {
    categoryId: form.value.categoryId,
    month: props.month,
    limit: Number(form.value.limit),
  });
}
</script>

<style scoped>
.budget-month {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  justify-self: start;
  padding: 7px 12px;
  border-radius: var(--r-pill);
  background: var(--primary-soft);
  color: var(--primary);
  font-size: 0.76rem;
  font-weight: 800;
}

.sheet__body {
  display: grid;
  gap: var(--s-5);
  align-content: start;
}

.selected-category {
  display: flex;
  align-items: center;
  gap: var(--s-3);
  padding: var(--s-3);
  border: 1px solid var(--border);
  border-radius: var(--r-md);
  background: var(--surface-2);
}

.selected-category__name {
  font-size: 0.94rem;
  font-weight: 800;
}

.category-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--s-2);
  max-height: 220px;
  overflow-y: auto;
}

.category-option {
  display: flex;
  align-items: center;
  gap: var(--s-2);
  min-height: 56px;
  padding: var(--s-2);
  border: 1px solid var(--border);
  border-radius: var(--r-md);
  background: var(--surface-2);
  text-align: left;
  transition:
    border-color var(--dur) var(--ease),
    background-color var(--dur) var(--ease),
    box-shadow var(--dur) var(--ease);
}

.category-option.is-active {
  border-color: var(--primary);
  background: var(--primary-soft);
  box-shadow: 0 0 0 1px var(--primary) inset;
}

.category-option__name {
  overflow: hidden;
  font-size: 0.76rem;
  font-weight: 700;
  line-height: 1.25;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.amount-field {
  display: grid;
  gap: var(--s-2);
}

.amount-input {
  display: flex;
  align-items: baseline;
  gap: var(--s-2);
  padding: var(--s-3) var(--s-4);
  border: 1px solid var(--border);
  border-radius: var(--r-md);
  background: var(--surface-2);
  transition:
    border-color var(--dur) var(--ease),
    box-shadow var(--dur) var(--ease),
    background-color var(--dur) var(--ease);
}

.amount-input:focus-within {
  border-color: var(--primary);
  background: var(--surface);
  box-shadow: 0 0 0 4px var(--primary-soft);
}

.amount-input__currency {
  color: var(--text-3);
  font-size: 1.25rem;
  font-weight: 800;
}

.amount-input input {
  width: 100%;
  min-width: 0;
  border: 0;
  background: transparent;
  color: var(--text);
  font-size: clamp(1.8rem, 8vw, 2.35rem);
  font-variant-numeric: tabular-nums;
  font-weight: 800;
  letter-spacing: -0.03em;
  outline: none;
}

.amount-input input::placeholder {
  color: var(--text-3);
  opacity: 0.6;
}

.field-hint--error {
  color: var(--negative);
}

@media (min-width: 520px) {
  .category-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}
</style>
