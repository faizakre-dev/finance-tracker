<template>
  <div
    class="progress-ring"
    :style="{ width: `${size}px`, height: `${size}px` }"
    role="img"
    :aria-label="ariaLabel"
  >
    <svg viewBox="0 0 100 100" aria-hidden="true">
      <circle class="progress-ring__track" cx="50" cy="50" r="42" :stroke-width="stroke" />
      <circle
        class="progress-ring__value"
        cx="50"
        cy="50"
        r="42"
        :stroke-width="stroke"
        :stroke="color"
        :stroke-dasharray="circumference"
        :stroke-dashoffset="offset"
      />
    </svg>
    <span class="progress-ring__label money" aria-hidden="true">
      <slot>{{ Math.round(clamped * 100) }}%</slot>
    </span>
  </div>
</template>

<script setup lang="ts">
import { computed } from "vue";

const props = withDefaults(
  defineProps<{
    value: number;
    size?: number;
    stroke?: number;
    color?: string;
    label?: string;
  }>(),
  { size: 72, stroke: 8, color: "var(--primary)", label: "" },
);

const circumference = 2 * Math.PI * 42;
const clamped = computed(() => Math.min(Math.max(props.value, 0), 1));
const offset = computed(() => circumference * (1 - clamped.value));
const ariaLabel = computed(() => props.label || `${Math.round(clamped.value * 100)} percent`);
</script>

<style scoped>
.progress-ring {
  position: relative;
  display: grid;
  flex: none;
  place-items: center;
}

.progress-ring svg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  transform: rotate(-90deg);
}

.progress-ring__track {
  fill: none;
  stroke: var(--border);
}

.progress-ring__value {
  fill: none;
  stroke-linecap: round;
  transition: stroke-dashoffset var(--dur-slow) var(--ease);
}

.progress-ring__label {
  font-size: 0.82rem;
  font-weight: 800;
}
</style>
