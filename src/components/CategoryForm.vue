<template>
  <div class="sheet">
    <div class="sheet__handle" aria-hidden="true"></div>

    <header class="sheet__header">
      <div>
        <p class="eyebrow">{{ isEdit ? "Edit" : "New" }}</p>
        <h2 class="sheet__title">{{ isEdit ? "Edit category" : "Create a category" }}</h2>
      </div>
      <button
        type="button"
        class="icon-btn"
        aria-label="Close category form"
        @click="emit('cancel')"
      >
        <ion-icon :icon="closeIcon" aria-hidden="true" />
      </button>
    </header>

    <div class="sheet__body">
      <div class="category-preview">
        <CategoryAvatar :category="previewCategory" size="lg" />
        <div class="category-preview__copy">
          <p class="category-preview__name">{{ form.name.trim() || "New category" }}</p>
          <p class="category-preview__type">{{ typeLabel }}</p>
        </div>
      </div>

      <div class="field">
        <label class="field-label" for="category-name">Name</label>
        <input
          id="category-name"
          v-model="form.name"
          class="text-input"
          type="text"
          placeholder="e.g. Coffee"
          :disabled="saving"
          :aria-invalid="nameTouched && !nameValid"
          @blur="nameTouched = true"
        />
        <p v-if="nameTouched && !nameValid" class="field-hint field-hint--error">
          Give the category a name.
        </p>
      </div>

      <div class="field">
        <span class="field-label">Type</span>
        <div class="segmented" role="group" aria-label="Category type">
          <button
            type="button"
            :class="{ 'is-active': form.type === 'expense' }"
            :aria-pressed="form.type === 'expense'"
            :disabled="saving"
            @click="form.type = 'expense'"
          >
            Expense
          </button>
          <button
            type="button"
            :class="{ 'is-active': form.type === 'income' }"
            :aria-pressed="form.type === 'income'"
            :disabled="saving"
            @click="form.type = 'income'"
          >
            Income
          </button>
          <button
            type="button"
            :class="{ 'is-active': form.type === 'both' }"
            :aria-pressed="form.type === 'both'"
            :disabled="saving"
            @click="form.type = 'both'"
          >
            Both
          </button>
        </div>
      </div>

      <div class="field">
        <span class="field-label">Icon</span>
        <div class="icon-grid" role="group" aria-label="Category icon">
          <button
            v-for="iconName in categoryIconOptions"
            :key="iconName"
            type="button"
            class="icon-option"
            :class="{ 'is-active': form.icon === iconName }"
            :aria-pressed="form.icon === iconName"
            :aria-label="`Use ${iconName} icon`"
            :disabled="saving"
            @click="form.icon = iconName"
          >
            <ion-icon :icon="iconForCategory(iconName)" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div class="field">
        <span class="field-label">Color</span>
        <div class="color-grid" role="group" aria-label="Category color">
          <button
            v-for="color in palette"
            :key="color"
            type="button"
            class="color-swatch"
            :class="{ 'is-active': form.color === color }"
            :style="{ backgroundColor: color }"
            :aria-label="`Use color ${color}`"
            :aria-pressed="form.color === color"
            :disabled="saving"
            @click="form.color = color"
          >
            <ion-icon v-if="form.color === color" :icon="checkmark" aria-hidden="true" />
          </button>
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
        {{ saving ? "Saving..." : isEdit ? "Save changes" : "Create category" }}
      </button>
    </footer>
  </div>
</template>

<script setup lang="ts">
import { IonIcon } from "@ionic/vue";
import { checkmark, close as closeIcon } from "ionicons/icons";
import { computed, ref, watch } from "vue";
import CategoryAvatar from "@/components/CategoryAvatar.vue";
import type { Category } from "@/repositories/types";
import { categoryColors, categoryIconOptions, iconForCategory } from "@/utils/icons";

const props = defineProps<{
  category?: Category | null;
  saving?: boolean;
  error?: string;
}>();

const emit = defineEmits<{
  (e: "save", category: Omit<Category, "id">): void;
  (e: "cancel"): void;
}>();

const form = ref({
  name: "",
  type: "expense" as Category["type"],
  icon: "pricetag",
  color: categoryColors[0] ?? "#6d4aff",
});
const nameTouched = ref(false);

const isEdit = computed(() => !!props.category);
const nameValid = computed(() => form.value.name.trim().length > 0);
const isValid = computed(() => nameValid.value);

const typeLabel = computed(() => {
  if (form.value.type === "income") return "Income";
  if (form.value.type === "both") return "Income and expense";
  return "Expense";
});

const previewCategory = computed<Category>(() => ({
  id: props.category?.id ?? "preview",
  name: form.value.name.trim() || "New category",
  type: form.value.type,
  icon: form.value.icon,
  color: form.value.color,
}));

const palette = computed(() =>
  categoryColors.includes(form.value.color)
    ? categoryColors
    : [form.value.color, ...categoryColors],
);

watch(
  () => props.category,
  (category) => {
    nameTouched.value = false;
    if (category) {
      form.value = {
        name: category.name,
        type: category.type,
        icon: category.icon,
        color: category.color,
      };
    } else {
      form.value = {
        name: "",
        type: "expense",
        icon: "pricetag",
        color: categoryColors[0] ?? "#6d4aff",
      };
    }
  },
  { immediate: true },
);

function save() {
  if (!isValid.value) {
    nameTouched.value = true;
    return;
  }
  emit("save", {
    name: form.value.name.trim(),
    type: form.value.type,
    icon: form.value.icon,
    color: form.value.color,
  });
}
</script>

<style scoped>
.sheet__body {
  display: grid;
  gap: var(--s-5);
  align-content: start;
}

.category-preview {
  display: flex;
  align-items: center;
  gap: var(--s-3);
  padding: var(--s-4);
  border: 1px solid var(--border);
  border-radius: var(--r-md);
  background:
    radial-gradient(80% 120% at 100% 0%, var(--primary-soft), transparent 70%), var(--surface-2);
}

.category-preview__copy {
  display: grid;
  gap: 3px;
  min-width: 0;
}

.category-preview__name {
  overflow: hidden;
  font-size: 1.05rem;
  font-weight: 800;
  letter-spacing: -0.02em;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.category-preview__type {
  color: var(--text-3);
  font-size: 0.76rem;
  font-weight: 600;
}

.segmented button {
  min-height: 44px;
}

.icon-grid {
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  gap: var(--s-2);
}

.icon-option {
  display: grid;
  place-items: center;
  aspect-ratio: 1;
  min-height: 44px;
  border: 1px solid var(--border);
  border-radius: 12px;
  background: var(--surface-2);
  color: var(--text-3);
  font-size: 1.2rem;
  transition:
    border-color var(--dur) var(--ease),
    background-color var(--dur) var(--ease),
    color var(--dur) var(--ease);
}

.icon-option.is-active {
  border-color: var(--primary);
  background: var(--primary-soft);
  color: var(--primary);
  box-shadow: 0 0 0 1px var(--primary) inset;
}

.color-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(44px, 1fr));
  gap: var(--s-2);
}

.color-swatch {
  display: grid;
  place-items: center;
  width: 100%;
  aspect-ratio: 1;
  max-width: 52px;
  border: 2px solid transparent;
  border-radius: 50%;
  color: #fff;
  font-size: 1.15rem;
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.24);
  transition:
    transform var(--dur-fast) var(--ease),
    box-shadow var(--dur) var(--ease);
}

.color-swatch:active {
  transform: scale(0.92);
}

.color-swatch.is-active {
  box-shadow:
    0 0 0 2px var(--surface),
    0 0 0 4px var(--primary);
}

.field-hint--error {
  color: var(--negative);
}
</style>
