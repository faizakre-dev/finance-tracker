<template>
  <span
    class="cat-avatar"
    :class="`cat-avatar--${size}`"
    :style="{ color: accent, backgroundColor: tint }"
    aria-hidden="true"
  >
    <ion-icon :icon="icon" />
  </span>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { IonIcon } from "@ionic/vue";
import type { Category } from "@/repositories/types";
import { iconForCategory } from "@/utils/icons";
import { defaultCategoryColor, hexToRgba } from "@/utils/color";

const props = withDefaults(
  defineProps<{
    category?: Category | null;
    size?: "sm" | "md" | "lg";
  }>(),
  { category: null, size: "md" },
);

const accent = computed(() => props.category?.color || defaultCategoryColor);
const tint = computed(() => hexToRgba(accent.value, 0.14));
const icon = computed(() => iconForCategory(props.category?.icon));
</script>

<style scoped>
.cat-avatar {
  display: inline-grid;
  flex: none;
  place-items: center;
  border-radius: 14px;
}

.cat-avatar--sm {
  width: 34px;
  height: 34px;
  border-radius: 11px;
  font-size: 1rem;
}

.cat-avatar--md {
  width: 44px;
  height: 44px;
  font-size: 1.25rem;
}

.cat-avatar--lg {
  width: 54px;
  height: 54px;
  border-radius: 18px;
  font-size: 1.55rem;
}
</style>
