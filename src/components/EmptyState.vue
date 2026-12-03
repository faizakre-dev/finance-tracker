<template>
  <div class="empty-state">
    <span class="empty-state__icon" aria-hidden="true">
      <ion-icon :icon="icon" />
    </span>
    <p class="empty-state__title">{{ title }}</p>
    <p v-if="body" class="empty-state__body">{{ body }}</p>
    <div v-if="$slots.default" class="empty-state__actions">
      <slot />
    </div>
  </div>
</template>

<script setup lang="ts">
import { IonIcon } from "@ionic/vue";

withDefaults(
  defineProps<{
    icon: string;
    title: string;
    body?: string;
  }>(),
  { body: "" },
);
</script>

<style scoped>
.empty-state__actions {
  display: flex;
  justify-content: center;
  margin-top: var(--s-2);
}
</style>
