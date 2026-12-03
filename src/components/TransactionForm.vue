<template>
  <div class="sheet">
    <div class="sheet__handle" aria-hidden="true"></div>

    <header class="sheet__header">
      <div>
        <p class="eyebrow">{{ isEdit ? "Edit" : "New" }}</p>
        <h2 class="sheet__title">{{ isEdit ? "Edit transaction" : "Add transaction" }}</h2>
      </div>
      <button type="button" class="icon-btn" aria-label="Close transaction form" @click="cancel">
        <ion-icon :icon="closeIcon" aria-hidden="true" />
      </button>
    </header>

    <div class="sheet__body">
      <div class="segmented" role="group" aria-label="Transaction type">
        <button
          type="button"
          :class="{ 'is-active': form.type === 'expense' }"
          :disabled="saving"
          @click="form.type = 'expense'"
        >
          Expense
        </button>
        <button
          type="button"
          :class="{ 'is-active': form.type === 'income' }"
          :disabled="saving"
          @click="form.type = 'income'"
        >
          Income
        </button>
      </div>

      <div class="amount-field">
        <label class="field-label" for="transaction-amount">Amount</label>
        <div class="amount-input">
          <span class="amount-input__currency" aria-hidden="true">{{ currencySymbol }}</span>
          <input
            id="transaction-amount"
            v-model.number="form.amount"
            type="number"
            inputmode="decimal"
            min="0"
            step="0.01"
            placeholder="0.00"
            :disabled="saving"
            :aria-invalid="amountTouched && !amountValid"
            @blur="amountTouched = true"
          />
        </div>
        <p v-if="amountTouched && !amountValid" class="field-hint field-hint--error">
          Enter an amount greater than zero.
        </p>
      </div>

      <div class="field">
        <span class="field-label">Category</span>
        <div class="category-grid" role="group" aria-label="Transaction category">
          <button
            v-for="category in filteredCategories"
            :key="category.id"
            type="button"
            class="category-option"
            :class="{ 'is-active': form.categoryId === category.id }"
            :aria-pressed="form.categoryId === category.id"
            :disabled="saving"
            @click="form.categoryId = category.id"
          >
            <CategoryAvatar :category="category" size="sm" />
            <span class="category-option__name">{{ category.name }}</span>
          </button>
        </div>
        <p v-if="filteredCategories.length === 0" class="field-hint field-hint--error">
          No {{ form.type }} categories yet. Add one in Settings first.
        </p>
      </div>

      <div class="form-row">
        <div class="field">
          <label class="field-label" for="transaction-date">Date</label>
          <input
            id="transaction-date"
            v-model="form.date"
            class="date-input"
            type="date"
            :disabled="saving"
          />
        </div>

        <div class="field">
          <label class="field-label" for="transaction-note">Note</label>
          <input
            id="transaction-note"
            v-model="form.note"
            class="text-input"
            type="text"
            placeholder="Optional"
            :disabled="saving"
          />
        </div>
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
        {{ saving ? "Saving..." : isEdit ? "Save changes" : "Add transaction" }}
      </button>
    </footer>
  </div>
</template>

<script setup lang="ts">
import { IonIcon } from "@ionic/vue";
import { close as closeIcon } from "ionicons/icons";
import { computed, ref, watch } from "vue";
import CategoryAvatar from "@/components/CategoryAvatar.vue";
import type { Transaction, Category } from "@/repositories/types";
import { getCurrentDate } from "@/utils/month";
import { getCurrencySymbol } from "@/utils/currency";

const props = defineProps<{
  transaction?: Transaction | null;
  categories: Category[];
  defaultType?: "expense" | "income";
  currency?: string;
  saving?: boolean;
  error?: string;
}>();

const emit = defineEmits<{
  (e: "save", transaction: Partial<Transaction>): void;
  (e: "cancel"): void;
}>();

const form = ref({
  type: (props.defaultType ?? "expense") as "expense" | "income",
  amount: 0 as number | string,
  categoryId: "",
  date: getCurrentDate(),
  note: "",
});

const amountTouched = ref(false);
const isEdit = computed(() => !!props.transaction);
const currencySymbol = computed(() => getCurrencySymbol(props.currency));

const filteredCategories = computed(() =>
  props.categories.filter((c) => c.type === form.value.type || c.type === "both"),
);

const amountValid = computed(() => Number(form.value.amount) > 0);
const isValid = computed(() => amountValid.value && form.value.categoryId && form.value.date);

watch(
  () => props.transaction,
  (transaction) => {
    amountTouched.value = false;
    if (transaction) {
      form.value = {
        type: transaction.type,
        amount: transaction.amount,
        categoryId: transaction.categoryId,
        date: transaction.date,
        note: transaction.note || "",
      };
    } else {
      form.value = {
        type: props.defaultType ?? "expense",
        amount: 0,
        categoryId: "",
        date: getCurrentDate(),
        note: "",
      };
    }
  },
  { immediate: true },
);

watch(
  filteredCategories,
  (categories) => {
    if (!categories.some((category) => category.id === form.value.categoryId)) {
      form.value.categoryId = categories[0]?.id ?? "";
    }
  },
  { immediate: true },
);

function save() {
  if (!isValid.value) {
    amountTouched.value = true;
    return;
  }
  emit("save", {
    type: form.value.type,
    amount: Number(form.value.amount),
    categoryId: form.value.categoryId,
    date: form.value.date,
    note: form.value.note.trim() || undefined,
  });
}

function cancel() {
  emit("cancel");
}
</script>

<style scoped>
.sheet__body {
  display: grid;
  gap: var(--s-5);
  align-content: start;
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

.category-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--s-2);
  max-height: 260px;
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

.form-row {
  display: grid;
  gap: var(--s-4);
}

.field-hint--error {
  color: var(--negative);
}

@media (min-width: 520px) {
  .form-row {
    grid-template-columns: minmax(0, 1fr) minmax(0, 1.2fr);
  }

  .category-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}
</style>
