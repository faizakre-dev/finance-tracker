<template>
  <ion-page>
    <AppHeader>
      <button
        type="button"
        class="icon-btn icon-btn--brand"
        aria-label="Add category"
        @click="openAddModal"
      >
        <ion-icon :icon="add" aria-hidden="true" />
      </button>
    </AppHeader>

    <ion-content>
      <div class="page">
        <header class="page-head">
          <div>
            <p class="eyebrow">Preferences</p>
            <h1 class="page-title">Settings</h1>
            <p class="page-subtitle">Manage currency, categories and your local data.</p>
          </div>
        </header>

        <section class="section" aria-labelledby="preferences-title">
          <div class="section-head">
            <h2 id="preferences-title" class="section-title">Preferences</h2>
          </div>

          <div class="card preference-card">
            <div class="preference-row">
              <span class="setting-icon" aria-hidden="true">
                <ion-icon :icon="cashOutline" />
              </span>
              <div class="preference-copy">
                <p class="preference-title">Display currency</p>
                <p class="preference-sub">Applied to every amount in the app.</p>
              </div>
              <div class="select-shell">
                <select
                  class="select-input money"
                  :value="currency"
                  aria-label="Display currency"
                  @change="changeCurrency"
                >
                  <option v-for="code in currencies" :key="code" :value="code">
                    {{ code }}
                  </option>
                </select>
                <ion-icon :icon="chevronDown" aria-hidden="true" />
              </div>
            </div>

            <div class="currency-preview">
              <div>
                <span class="eyebrow">Preview</span>
                <p class="currency-preview__value money">
                  {{ formatCurrency(1234.5, currency) }}
                </p>
              </div>
              <span class="pill pill--neutral">{{ currency }}</span>
            </div>
          </div>
        </section>

        <section class="section" aria-labelledby="categories-title">
          <div class="section-head">
            <h2 id="categories-title" class="section-title">
              Categories
              <span class="section-count">{{ filteredCategories.length }}</span>
            </h2>
            <button type="button" class="btn btn--secondary btn--compact" @click="openAddModal">
              <ion-icon :icon="add" aria-hidden="true" />
              Add
            </button>
          </div>

          <div class="chip-row" role="group" aria-label="Filter categories by type">
            <button
              v-for="filter in filterOptions"
              :key="filter.value"
              type="button"
              class="chip"
              :class="{ 'is-active': categoryFilter === filter.value }"
              :aria-pressed="categoryFilter === filter.value"
              @click="categoryFilter = filter.value"
            >
              {{ filter.label }}
            </button>
          </div>

          <div v-if="filteredCategories.length > 0" class="card category-card">
            <div v-for="category in filteredCategories" :key="category.id" class="category-row">
              <CategoryAvatar :category="category" />
              <div class="category-row__copy">
                <p class="category-row__name">{{ category.name }}</p>
                <span class="category-row__type">{{ typeLabel(category.type) }}</span>
              </div>
              <div class="category-row__actions">
                <button
                  type="button"
                  class="icon-btn icon-btn--sm"
                  :aria-label="`Edit ${category.name}`"
                  @click="openEditModal(category)"
                >
                  <ion-icon :icon="pencilOutline" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  class="icon-btn icon-btn--sm category-row__delete"
                  :aria-label="`Delete ${category.name}`"
                  @click="confirmDelete(category)"
                >
                  <ion-icon :icon="trashOutline" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>

          <EmptyState
            v-else
            :icon="pricetagsOutline"
            title="No categories here"
            body="Create a category to organise transactions and budgets."
          >
            <button type="button" class="btn btn--primary" @click="openAddModal">
              <ion-icon :icon="add" aria-hidden="true" />
              Add category
            </button>
          </EmptyState>
        </section>

        <section class="section" aria-labelledby="about-title">
          <div class="section-head">
            <h2 id="about-title" class="section-title">About</h2>
          </div>

          <div class="card privacy-card">
            <span class="setting-icon setting-icon--positive" aria-hidden="true">
              <ion-icon :icon="shieldCheckmarkOutline" />
            </span>
            <div>
              <p class="privacy-title">Your data stays on this device</p>
              <p class="privacy-body">
                Transactions, budgets, categories and preferences are stored locally. Nothing is
                uploaded to a server.
              </p>
            </div>
          </div>

          <div class="card meta-card">
            <div class="meta-row">
              <span class="meta-row__label">
                <ion-icon :icon="cloudOfflineOutline" aria-hidden="true" />
                Sync
              </span>
              <span class="meta-row__value">Not enabled</span>
            </div>
            <div class="meta-row">
              <span class="meta-row__label">
                <ion-icon :icon="pricetagsOutline" aria-hidden="true" />
                Categories
              </span>
              <span class="meta-row__value money">{{ categories.length }}</span>
            </div>
            <div class="meta-row">
              <span class="meta-row__label">
                <ion-icon :icon="colorPaletteOutline" aria-hidden="true" />
                Theme
              </span>
              <span class="meta-row__value">Follows system</span>
            </div>
          </div>
        </section>
      </div>

      <ion-modal class="app-sheet" :is-open="isModalOpen" @did-dismiss="closeModal">
        <CategoryForm
          :category="editingCategory"
          :saving="isSaving"
          :error="formError"
          @save="handleSave"
          @cancel="closeModal"
        />
      </ion-modal>

      <ion-alert
        :is-open="isAlertOpen"
        header="Delete category?"
        :message="deleteMessage"
        :buttons="alertButtons"
        @did-dismiss="closeAlert"
      />
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { IonPage, IonContent, IonIcon, IonModal, IonAlert } from "@ionic/vue";
import {
  add,
  cashOutline,
  chevronDown,
  cloudOfflineOutline,
  colorPaletteOutline,
  pencilOutline,
  pricetagsOutline,
  shieldCheckmarkOutline,
  trashOutline,
} from "ionicons/icons";
import { computed, onMounted, ref } from "vue";
import AppHeader from "@/components/AppHeader.vue";
import CategoryAvatar from "@/components/CategoryAvatar.vue";
import CategoryForm from "@/components/CategoryForm.vue";
import EmptyState from "@/components/EmptyState.vue";
import { useCategoriesStore } from "@/stores/categories";
import { useSettingsStore } from "@/stores/settings";
import { useUiStore } from "@/stores/ui";
import { CategoryInUseError } from "@/repositories/repository";
import type { Category } from "@/repositories/types";
import { formatCurrency } from "@/utils/currency";

type CategoryFilter = "all" | Category["type"];

const categoriesStore = useCategoriesStore();
const settingsStore = useSettingsStore();
const ui = useUiStore();

const currencies = ["USD", "EUR", "GBP", "MYR", "IDR", "SGD", "JPY", "INR", "AUD", "CAD"];
const filterOptions: { value: CategoryFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "expense", label: "Expense" },
  { value: "income", label: "Income" },
  { value: "both", label: "Both" },
];

const categoryFilter = ref<CategoryFilter>("all");
const isModalOpen = ref(false);
const editingCategory = ref<Category | null>(null);
const isSaving = ref(false);
const formError = ref("");
const isAlertOpen = ref(false);
const categoryToDelete = ref<Category | null>(null);

const categories = computed(() => categoriesStore.categories);
const currency = computed(() => settingsStore.settings.currency);

const filteredCategories = computed(() =>
  categoryFilter.value === "all"
    ? categories.value
    : categories.value.filter((category: Category) => category.type === categoryFilter.value),
);

const deleteMessage = computed(() =>
  categoryToDelete.value
    ? `Remove ${categoryToDelete.value.name}? Categories still used by transactions or budgets cannot be deleted.`
    : "",
);

const alertButtons = [
  { text: "Cancel", role: "cancel" },
  {
    text: "Delete",
    role: "destructive",
    handler: () => {
      void deleteCategory();
    },
  },
];

onMounted(async () => {
  await Promise.all([categoriesStore.load(), settingsStore.load()]);
});

function typeLabel(type: Category["type"]): string {
  if (type === "income") return "Income";
  if (type === "both") return "Income and expense";
  return "Expense";
}

async function changeCurrency(event: Event) {
  const target = event.target as HTMLSelectElement;
  try {
    await settingsStore.update({ currency: target.value });
    ui.notify(`Currency set to ${target.value}`);
  } catch {
    ui.notify("The currency could not be saved.", "danger");
  }
}

function openAddModal() {
  editingCategory.value = null;
  formError.value = "";
  isModalOpen.value = true;
}

function openEditModal(category: Category) {
  editingCategory.value = category;
  formError.value = "";
  isModalOpen.value = true;
}

function closeModal() {
  isModalOpen.value = false;
  editingCategory.value = null;
  formError.value = "";
}

async function handleSave(data: Omit<Category, "id">) {
  isSaving.value = true;
  formError.value = "";
  try {
    if (editingCategory.value) {
      await categoriesStore.updateCategory(editingCategory.value.id, data);
      ui.notify("Category updated");
    } else {
      await categoriesStore.addCategory(data);
      ui.notify("Category created");
    }
    closeModal();
  } catch {
    formError.value = "The category could not be saved. Please try again.";
  } finally {
    isSaving.value = false;
  }
}

function confirmDelete(category: Category) {
  categoryToDelete.value = category;
  isAlertOpen.value = true;
}

function closeAlert() {
  isAlertOpen.value = false;
  categoryToDelete.value = null;
}

async function deleteCategory() {
  const category = categoryToDelete.value;
  if (!category) return;

  try {
    await categoriesStore.deleteCategory(category.id);
    ui.notify("Category deleted");
  } catch (error) {
    ui.notify(
      error instanceof CategoryInUseError
        ? "This category is used by transactions or budgets. Reassign them before deleting it."
        : "The category could not be deleted. Please try again.",
      "danger",
    );
  } finally {
    closeAlert();
  }
}
</script>

<style scoped>
.section:first-of-type {
  margin-top: 0;
}

.preference-card {
  display: grid;
  gap: var(--s-4);
}

.preference-row {
  display: flex;
  align-items: center;
  gap: var(--s-3);
}

.setting-icon {
  display: grid;
  flex: none;
  place-items: center;
  width: 44px;
  height: 44px;
  border-radius: 14px;
  background: var(--primary-soft);
  color: var(--primary);
  font-size: 1.25rem;
}

.setting-icon--positive {
  background: var(--positive-soft);
  color: var(--positive);
}

.preference-copy {
  display: grid;
  flex: 1;
  gap: 2px;
  min-width: 0;
}

.preference-title {
  font-size: 0.9rem;
  font-weight: 800;
  letter-spacing: -0.02em;
}

.preference-sub {
  color: var(--text-3);
  font-size: 0.74rem;
  line-height: 1.35;
}

.select-shell {
  position: relative;
  flex: none;
}

.select-shell ion-icon {
  position: absolute;
  top: 50%;
  right: 10px;
  color: var(--text-3);
  font-size: 0.9rem;
  pointer-events: none;
  transform: translateY(-50%);
}

.select-input {
  min-width: 86px;
  min-height: 44px;
  padding: 0 30px 0 12px;
  border: 1px solid var(--border);
  border-radius: 12px;
  background: var(--surface-2);
  color: var(--text);
  font-size: 0.82rem;
  font-weight: 800;
  appearance: none;
  cursor: pointer;
}

.select-input:focus {
  border-color: var(--primary);
  box-shadow: 0 0 0 4px var(--primary-soft);
  outline: none;
}

.currency-preview {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--s-3);
  padding: var(--s-3) var(--s-4);
  border-radius: var(--r-md);
  background:
    radial-gradient(80% 140% at 100% 0%, var(--cyan-soft), transparent 70%), var(--surface-2);
}

.currency-preview__value {
  margin-top: 3px;
  font-size: 1.35rem;
  font-weight: 800;
}

.section-title {
  display: inline-flex;
  align-items: center;
  gap: var(--s-2);
}

.section-count {
  display: inline-grid;
  place-items: center;
  min-width: 24px;
  height: 24px;
  padding: 0 7px;
  border-radius: var(--r-pill);
  background: var(--surface-2);
  color: var(--text-3);
  font-size: 0.7rem;
  font-weight: 800;
}

.btn--compact {
  min-height: 40px;
  padding: 0 14px;
  font-size: 0.78rem;
}

.category-card {
  margin-top: var(--s-3);
  padding: var(--s-1) var(--s-4);
}

.category-row {
  display: flex;
  align-items: center;
  gap: var(--s-3);
  min-height: 68px;
  padding: var(--s-2) 0;
  border-bottom: 1px solid var(--border);
}

.category-row:last-child {
  border-bottom: 0;
}

.category-row__copy {
  display: grid;
  flex: 1;
  gap: 3px;
  min-width: 0;
}

.category-row__name {
  overflow: hidden;
  font-size: 0.88rem;
  font-weight: 700;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.category-row__type {
  color: var(--text-3);
  font-size: 0.72rem;
  font-weight: 600;
}

.category-row__actions {
  display: flex;
  gap: var(--s-1);
}

.category-row__delete:hover {
  background: var(--negative-soft);
  color: var(--negative);
}

.privacy-card {
  display: flex;
  align-items: flex-start;
  gap: var(--s-3);
  border-color: transparent;
  background:
    radial-gradient(70% 140% at 0% 0%, var(--positive-soft), transparent 70%), var(--surface);
}

.privacy-title {
  font-size: 0.92rem;
  font-weight: 800;
  letter-spacing: -0.02em;
}

.privacy-body {
  margin-top: 4px;
  color: var(--text-3);
  font-size: 0.8rem;
  line-height: 1.5;
}

.meta-card {
  margin-top: var(--s-3);
  padding: var(--s-1) var(--s-4);
}

.meta-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--s-3);
  min-height: 50px;
  border-bottom: 1px solid var(--border);
  font-size: 0.82rem;
}

.meta-row:last-child {
  border-bottom: 0;
}

.meta-row__label {
  display: inline-flex;
  align-items: center;
  gap: var(--s-2);
  color: var(--text-2);
  font-weight: 700;
}

.meta-row__label ion-icon {
  color: var(--text-3);
  font-size: 1rem;
}

.meta-row__value {
  color: var(--text-3);
  font-weight: 600;
}

.empty-state {
  margin-top: var(--s-3);
}

@media (min-width: 640px) {
  .preference-card {
    grid-template-columns: minmax(0, 1fr) 260px;
    align-items: center;
  }

  .currency-preview {
    height: 100%;
  }

  .category-card,
  .meta-card {
    padding: var(--s-2) var(--s-5);
  }
}
</style>
