<template>
  <ion-header class="app-header">
    <ion-toolbar>
      <div class="topbar">
        <router-link to="/tabs/dashboard" class="brand" aria-label="Finance Tracker home">
          <span class="brand-mark" aria-hidden="true">
            <ion-icon :icon="sparkles" />
          </span>
          <span class="brand-copy">
            <span class="brand-name">Finance Tracker</span>
            <span class="brand-sub">Personal finance</span>
          </span>
        </router-link>

        <div v-if="$slots.default" class="topbar-actions">
          <slot />
        </div>
      </div>
    </ion-toolbar>
  </ion-header>
</template>

<script setup lang="ts">
import { IonHeader, IonToolbar, IonIcon } from "@ionic/vue";
import { sparkles } from "ionicons/icons";
</script>
