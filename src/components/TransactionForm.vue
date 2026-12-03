<template>
  <ion-header>
    <ion-toolbar>
      <ion-title>{{ isEdit ? "Edit Transaction" : "Add Transaction" }}</ion-title>
      <ion-buttons slot="end">
        <ion-button :disabled="saving" @click="cancel">Cancel</ion-button>
      </ion-buttons>
    </ion-toolbar>
  </ion-header>
  <ion-content class="ion-padding">
    <ion-item>
      <ion-label>Type</ion-label>
      <ion-select v-model="form.type" interface="popover" :disabled="saving">
        <ion-select-option value="expense">Expense</ion-select-option>
        <ion-select-option value="income">Income</ion-select-option>
      </ion-select>
    </ion-item>
    <ion-item>
      <ion-label position="floating">Amount</ion-label>
      <ion-input
        v-model.number="form.amount"
        type="number"
        min="0"
        step="0.01"
        :disabled="saving"
      ></ion-input>
    </ion-item>
    <ion-item>
      <ion-label>Category</ion-label>
      <ion-select v-model="form.categoryId" interface="popover" :disabled="saving">
        <ion-select-option v-for="cat in filteredCategories" :key="cat.id" :value="cat.id">
          {{ cat.name }}
        </ion-select-option>
      </ion-select>
    </ion-item>
    <ion-item>
      <ion-label position="floating">Date</ion-label>
      <ion-input v-model="form.date" type="date" :disabled="saving"></ion-input>
    </ion-item>
    <ion-item>
      <ion-label position="floating">Note</ion-label>
      <ion-input v-model="form.note" type="text" :disabled="saving"></ion-input>
    </ion-item>
    <ion-text v-if="error" color="danger" role="alert">{{ error }}</ion-text>
    <ion-button expand="block" class="ion-margin-top" :disabled="saving || !isValid" @click="save">
      {{ saving ? "Saving..." : isEdit ? "Update" : "Save" }}
    </ion-button>
  </ion-content>
</template>

<script setup lang="ts">
import {
  IonHeader,
  IonToolbar,
  IonTitle,
  IonButtons,
  IonButton,
  IonContent,
  IonItem,
  IonLabel,
  IonSelect,
  IonSelectOption,
  IonInput,
  IonText,
} from "@ionic/vue";
import { ref, computed, watch } from "vue";
import type { Transaction, Category } from "@/repositories/types";
import { getCurrentDate } from "@/utils/month";

const props = defineProps<{
  transaction?: Transaction | null;
  categories: Category[];
  defaultType?: "expense" | "income";
  saving?: boolean;
  error?: string;
}>();
const emit = defineEmits<{
  (e: "save", transaction: Partial<Transaction>): void;
  (e: "cancel"): void;
}>();

const form = ref({
  type: (props.defaultType ?? "expense") as "expense" | "income",
  amount: 0,
  categoryId: "",
  date: getCurrentDate(),
  note: "",
});

const isEdit = computed(() => !!props.transaction);
const isValid = computed(() => form.value.amount > 0 && form.value.categoryId && form.value.date);

const filteredCategories = computed(() =>
  props.categories.filter((c) => c.type === form.value.type || c.type === "both"),
);

watch(
  () => props.transaction,
  (transaction) => {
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

function save() {
  emit("save", {
    type: form.value.type,
    amount: form.value.amount,
    categoryId: form.value.categoryId,
    date: form.value.date,
    note: form.value.note || undefined,
  });
}

function cancel() {
  emit("cancel");
}
</script>
