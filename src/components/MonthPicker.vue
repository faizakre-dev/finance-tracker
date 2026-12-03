<template>
  <div class="month-switcher">
    <button
      type="button"
      class="month-switcher__nav"
      aria-label="Previous month"
      @click="shift(-1)"
    >
      <ion-icon :icon="chevronBack" aria-hidden="true" />
    </button>

    <button
      type="button"
      class="month-switcher__label money"
      aria-haspopup="dialog"
      :aria-label="`Change month, currently ${formatMonth(modelValue)}`"
      @click="isOpen = true"
    >
      <ion-icon :icon="calendarOutline" aria-hidden="true" />
      <span>{{ formatMonthShort(modelValue) }}</span>
    </button>

    <button type="button" class="month-switcher__nav" aria-label="Next month" @click="shift(1)">
      <ion-icon :icon="chevronForward" aria-hidden="true" />
    </button>

    <ion-modal class="month-modal" :is-open="isOpen" @did-dismiss="isOpen = false">
      <ion-content class="ion-padding">
        <div class="month-modal__head">
          <div>
            <p class="eyebrow">Browse</p>
            <h2 class="month-modal__title">Choose a month</h2>
          </div>
          <button type="button" class="icon-btn" aria-label="Close month picker" @click="close">
            <ion-icon :icon="closeIcon" aria-hidden="true" />
          </button>
        </div>

        <ion-datetime
          class="month-modal__picker"
          presentation="month-year"
          :value="modelValue + '-01'"
          :show-default-buttons="false"
          @ion-change="handleChange"
        />

        <div class="month-modal__actions">
          <button type="button" class="btn btn--secondary" @click="goToCurrent">This month</button>
          <button type="button" class="btn btn--primary" @click="close">Done</button>
        </div>
      </ion-content>
    </ion-modal>
  </div>
</template>

<script setup lang="ts">
import { IonModal, IonContent, IonDatetime, IonIcon } from "@ionic/vue";
import { ref } from "vue";
import { calendarOutline, chevronBack, chevronForward, close as closeIcon } from "ionicons/icons";
import { formatMonth, formatMonthShort, getCurrentMonth, shiftMonth } from "@/utils/month";

const props = defineProps<{ modelValue: string }>();
const emit = defineEmits<{ (e: "update:modelValue", value: string): void }>();

const isOpen = ref(false);

function shift(delta: number) {
  emit("update:modelValue", shiftMonth(props.modelValue, delta));
}

function handleChange(event: CustomEvent) {
  const value = event.detail.value;
  if (typeof value === "string" && value.includes("-")) {
    emit("update:modelValue", value.substring(0, 7));
    close();
  }
}

function goToCurrent() {
  emit("update:modelValue", getCurrentMonth());
  close();
}

function close() {
  isOpen.value = false;
}
</script>

<style scoped>
.month-switcher {
  display: inline-flex;
  flex: none;
  align-items: center;
  gap: 2px;
  padding: 4px;
  border: 1px solid var(--border);
  border-radius: var(--r-pill);
  background: var(--surface-glass);
  box-shadow: var(--shadow-1);
  backdrop-filter: blur(16px);
}

.month-switcher__nav {
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  border-radius: 50%;
  color: var(--text-3);
  font-size: 1.05rem;
  transition:
    background-color var(--dur) var(--ease),
    color var(--dur) var(--ease);
}

.month-switcher__nav:hover {
  background: var(--surface-2);
  color: var(--text);
}

.month-switcher__label {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-height: 44px;
  padding: 0 10px;
  border-radius: var(--r-pill);
  font-size: 0.8rem;
  font-weight: 800;
}

.month-switcher__label ion-icon {
  color: var(--primary);
  font-size: 1rem;
}

ion-modal.month-modal {
  --height: min(620px, 92vh);
  --width: min(420px, 92vw);
  --border-radius: 28px;
  --box-shadow: var(--shadow-2);
}

.month-modal__head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--s-4);
  padding-bottom: var(--s-4);
}

.month-modal__title {
  margin-top: 4px;
  font-size: 1.4rem;
  font-weight: 800;
  letter-spacing: -0.04em;
}

.month-modal__picker {
  --background: var(--surface-2);
  width: 100%;
  margin: 0 auto;
  border-radius: var(--r-lg);
}

.month-modal__actions {
  display: flex;
  gap: var(--s-3);
  margin-top: var(--s-4);
}

.month-modal__actions .btn {
  flex: 1;
}
</style>
